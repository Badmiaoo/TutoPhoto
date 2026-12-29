// Déclencheur : choix du point de mise au point en touchant le viseur, calcul de la photo, écran de revue.
// Loupe de l'écran de revue (décision du 9 novembre 2026) : toucher la photo recalcule, autour du point
// touché, une fenêtre à 100 % (un pixel de l'image pour un photosite, affiché sur un pixel CSS).
// Mise au point (camera/autofocus.ts) : en AF-S, la photo prend la distance verrouillée ; sans verrou,
// l'autofocus fait le point au déclenchement, avec le mode de zone choisi, et cette distance est verrouillée.
// En AF-C, il fait le point au déclenchement.
// Mode de déclenchement (BOI-12, ui/panel/releaseDialog.ts) : vue par vue au toucher ; en rafale, des vues tant que le
// déclencheur reste appuyé, une par intervalle (1 / cadence, jamais moins que la durée de pose), chacune
// calculée à son instant et avec l'orientation de l'appareil à cet instant (on peut suivre le sujet). En AF-C,
// la mise au point est refaite à chaque vue ; en AF-S, elle reste celle de la première (verrouillée à
// mi-course, manuel du Z 6). Au plus MAX_BURST vues, pour le temps de calcul. Retardateur : une vue après le
// délai. L'écran de revue fait défiler la série, pour la trier.
// Histogrammes et hautes lumières (MES-06, MES-07 ; version 0.3.57) : chaque photo garde ses mesures
// (camera/histogram.ts), la fenêtre de la loupe a les siennes ; ui/reviewInfo.ts les affiche selon le bouton « Infos ».
// Bulletin (camera/bulletin.ts, ui/challenges.ts) : un par vue, de la géométrie de la scène à l'instant de la vue et des
// mesures de sa photo ; sa ligne « bruit » est mesurée sur la photo, au point visé (Sujet 50 du plan de corrections,
// version 0.4.20), et ne dépend plus de l'indicateur d'équilibre.
// Bougé de la main (MVT-02 ; version 1.1.0 ; camera/shake.ts) : à main levée, une graine par prise, tirée au premier
// appui d'une rafale, ou à la fin du compte du retardateur ; chaque vue d'une rafale couvre sa fenêtre du même chemin,
// à partir de l'écart de son instant à celui de la première vue. Sur trépied, ou au retardateur du défi SIT-28 (appareil
// posé pendant le compte), rien n'est tiré et l'appareil ne bouge pas. La loupe reprend la graine de sa vue.

import type { Engine } from "@babylonjs/core/Engines/engine";
import type { Observer } from "@babylonjs/core/Misc/observable";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { SceneNotReadyError, takePhoto, type PhotoRequest, type PhotoResult, type SceneTimeControl } from "../camera/photo";
import type { GroundInfo } from "../camera/optics";
import { sensorPixels } from "../camera/bodies";
import type { CameraPanel, CurrentSettings } from "./cameraPanel";
import type { ViewfinderNoise } from "../camera/noise";
import type { ViewfinderDepthOfField } from "../camera/viewfinderDof";
import type { Autofocus } from "../camera/autofocus";
import { releaseMode, type AreaMode, type FocusMode, type ReleaseMode, type SettingsStore } from "../camera/settings";
import { simulatorSpaces } from "../frenchSpaces";
import { t, type MessageKey } from "../texts";
import {
  handShake,
  judgeChallenge,
  judgeDistancePair,
  judgeExposure,
  judgeSelfPortrait,
  measureShot,
  otherPairFocal,
  portraitView,
  type Bulletin,
  type ChallengeId,
  type PortraitView,
  type Reach,
  type SceneThing,
  type ShakeReading,
  type ShotGeometry,
} from "../camera/bulletin";
import { MOVE_AREA } from "./topView";
import { drawSeed, shakePath } from "../camera/shake";
import { holdFor } from "./balanceShake";
import { WHOLE, aimedPoint, isWithin } from "../camera/viewfinder";
import type { FaceSubject } from "../camera/faces";
import { EYE_HEIGHT, LANDMARKS, type EyeControl, type Photographer, type SceneDescription } from "../scene";
import { renderBulletin } from "./challenges";
import { Countdown } from "./countdown";
import type { ReviewInfo } from "./reviewInfo";

/** Un toucher qui bouge de moins de 6 px et dure moins de 0,4 s choisit le point ; au-delà, on tourne. */
const TAP_MAX_MOVE_PX = 6;
const TAP_MAX_MS = 400;
/** Plus grand côté de la fenêtre de la loupe, en pixels. */
const LOUPE_MAX_SIDE = 1500;
/** Vues calculées au plus par rafale (limite de TutoPhoto, pour le temps de calcul ; le Z 6 va jusqu'à 200). */
const MAX_BURST = 20;

interface ShutterElements {
  canvas: HTMLCanvasElement;
  frame: HTMLElement;
  marker: HTMLElement;
  button: HTMLButtonElement;
  progress: HTMLElement;
  progressLabel: HTMLElement;
  progressBar: HTMLElement;
  review: HTMLElement;
  reviewImage: HTMLImageElement;
  reviewCaption: HTMLElement;
  reviewHint: HTMLElement;
  reviewBack: HTMLButtonElement;
  reviewWhole: HTMLButtonElement;
  reviewSave: HTMLAnchorElement;
  reviewSeries: HTMLElement;
  reviewPrev: HTMLButtonElement;
  reviewNext: HTMLButtonElement;
  reviewCompare: HTMLButtonElement;
  reviewCount: HTMLElement;
  reviewBulletin: HTMLElement;
  /** Ce que l'écran de revue couvre quand il prend tout l'écran : en-tête, panneau, vue de dessus, indicateur d'équilibre. */
  covered: HTMLElement[];
  /** Ce qui est grisé pendant un calcul : le panneau, et la case « Sur trépied » de la vue de dessus. */
  greyed: HTMLElement[];
}

/** Instant d'une vue : début de la pose sur l'horloge de la scène, et orientation de l'appareil alors. */
interface Moment {
  t0: number;
  rotation: Vector3;
}

/** Dernière photo : réglages, demande et résultat, pour la loupe ; mode de mise au point et verrou. */
interface Shot {
  settings: CurrentSettings;
  request: PhotoRequest;
  photo: PhotoResult;
  focusMode: FocusMode;
  areaMode: AreaMode;
  focusLocked: boolean;
  /** Zone automatique : œil, visage, sujet le plus proche ou point touché. */
  target: "eye" | "face" | "nearest" | "point" | null;
  /** Vue d'une rafale : rang, nombre de vues, écart au début de la rafale en secondes. */
  frame: { index: number; count: number; offset: number } | null;
  /** Bulletin de la vue (camera/bulletin.ts), bruit mesuré sur sa photo compris, et défi en cours. */
  bulletin: Bulletin;
  challenge: ChallengeId | null;
  /** Défi SIT-28 : vue prise au retardateur, le photographe à sa place, tourné vers ce point du sol ; sinon null. */
  self: { x: number; z: number } | null;
  /**
   * Place de l'appareil au déclenchement (version 1.0.133) : la loupe de la photo à comparer du défi SIT-V2-02, prise
   * d'ailleurs, se recalcule de là, pas de la place de l'appareil au moment de la loupe.
   */
  place: { x: number; z: number };
}

/** Fenêtre affichée par la loupe, dans l'image à la définition du capteur. */
interface LoupeView {
  url: string;
  left: number;
  top: number;
  width: number;
  height: number;
  fullWidth: number;
  fullHeight: number;
}

/** Photo refusée ou interrompue : la phrase dite avant le détail technique (relecture du Sujet 10, version 0.3.70). */
class PhotoRefused extends Error {
  constructor(
    readonly hint: MessageKey,
    detail: string,
  ) {
    super(detail);
    this.name = "PhotoRefused";
  }
}

/**
 * Loupe arrêtée en cours de calcul parce que sa vue a changé (relecture du Sujet 11, version 0.3.71) : levée par le
 * suivi de la progression, elle interrompt takePhoto, dont le bloc finally rend la scène et libère les textures.
 */
class LoupeDropped extends Error {
  constructor() {
    super("loupe jetée");
    this.name = "LoupeDropped";
  }
}

export class Shutter {
  private busy = false;
  /**
   * Élément qui avait le focus quand il a été grisé, au départ d'un calcul ou du compte du retardateur (défi SIT-28) :
   * grisé, il le perd. L'écran de revue le donne alors à « Revenir au viseur » à son ouverture, et oublie l'élément
   * (« Déclencher », version 0.4.7 ; tout le panneau et la case « Sur trépied », issue #308). Rien de tel après un clic
   * de souris dans Safari, qui ne donne pas le focus à un bouton cliqué, ni après une loupe. Ou ce qui a le focus quand
   * une fenêtre, fermée pendant le calcul, ne peut pas le rendre à son bouton, grisé (issue #366).
   */
  private refocusFrom: Element | null = null;
  /** Contexte WebGL perdu, et nombre de pertes depuis l'ouverture (relecture du Sujet 10). */
  private contextLost = false;
  private losses = 0;

  /**
   * Contexte perdu : le drapeau, et le contexte lui-même, perdu avant que l'événement de la perte n'arrive.
   */
  private lost(): boolean {
    return this.contextLost || this.engine._gl.isContextLost();
  }
  /** Prise de vue en cours (une vue, une rafale ou un retardateur). */
  private shooting = false;
  private shots: Shot[] = [];
  private shotIndex = 0;
  /** Déclencheur tenu en rafale : début, orientations relevées à chaque image, observateur. */
  /**
   * Déclencheur tenu en rafale : début, intervalle lu à l'appui (gardé pour le relâchement : relevés et vues suivent
   * le même intervalle, relecture du Sujet 11), orientations relevées à chaque image, observateur.
   */
  private press: { start: number; interval: number; samples: Moment[]; observer: Observer<Scene> | null; mode: ReleaseMode } | null = null;
  private readonly countdown = new Countdown();
  private loupe: LoupeView | null = null;
  private lastCaption: (() => string) | null = null;
  /**
   * Numéro de la vue affichée par l'écran de revue (version 0.3.71, constat COD-08 de l'audit) : augmenté par
   * showWhole (donc par showFrame), closeReview et showError. Une loupe dont la vue a changé pendant son calcul est
   * jetée : avant, « Revenir au viseur », « Vue suivante » ou « Photo entière » touchés pendant ce calcul étaient
   * suivis de la fenêtre de la loupe, écran de revue rouvert, sous le compteur d'une autre vue.
   */
  private view = 0;
  /**
   * Rafale tronquée par une vue en échec (version 0.3.71, constat COD-05) : la phrase mise en tête de la légende de
   * chaque vue calculée, sur sa ligne, ou null. Avant, le message d'erreur était aussitôt remplacé par la première vue
   * réussie.
   */
  private truncation: (() => string) | null = null;
  /**
   * Défi SIT-V2-02 : dernière vue du défi gardée à chacune des deux focales, 24 et 85 mm (camera/bulletin.ts,
   * judgeDistancePair). Perdues au rechargement de la page ; une vue du défi à la même focale remplace la précédente.
   */
  private readonly keptPortraits = new Map<number, PortraitView>();
  /**
   * Défi SIT-V2-02 (version 1.0.133) : la vue gardée à chaque focale, photo comprise, que « Comparer » montre ; sa photo
   * n'est libérée qu'une fois la vue remplacée. Et l'état de « Comparer » : la photo à comparer est montrée.
   */
  private readonly keptShots = new Map<number, Shot>();
  private comparing = false;

  constructor(
    private readonly engine: Engine,
    private readonly scene: Scene,
    private readonly camera: UniversalCamera,
    private readonly time: SceneTimeControl,
    private readonly ground: GroundInfo,
    private readonly panel: CameraPanel,
    /** Magasin de réglages (camera/settings.ts) : mode de déclenchement, mode de mise au point, mode de zone AF. */
    private readonly settings: SettingsStore,
    private readonly el: ShutterElements,
    private readonly resumeRendering: () => void,
    private readonly noise: ViewfinderNoise,
    private readonly dof: ViewfinderDepthOfField,
    private readonly autofocus: Autofocus,
    private readonly subjects: readonly FaceSubject[],
    /** Ce que la scène dit d'elle-même (scene.ts, PARK) : quel sujet tient chaque rôle des défis, noms du bulletin. */
    private readonly description: SceneDescription,
    private readonly challenge: () => ChallengeId | null,
    /** Le photographe du défi SIT-28 (scene.ts) : sur les photos prises au retardateur dans ce défi. */
    private readonly photographer: Photographer,
    /** Place de l'appareil dans la zone de déplacement (scene.ts) : la loupe d'une vue la reprend le temps du calcul. */
    private readonly eye: EyeControl,
    private readonly info: ReviewInfo,
    /** État du chargement : un fichier en échec (failed), et la scène toujours pas prête après (stuck). */
    private readonly sceneState: () => { failed: boolean; stuck: boolean },
    /**
     * Capacités de rendu en flottants qui manquent à l'appareil (diagnosticModel.ts, lues par main.ts au démarrage) :
     * si la liste n'est pas vide, le déclencheur est grisé et aucune photo n'est calculée (constat ARC-13 de l'audit,
     * version 0.3.88 ; refusedForCapabilities).
     */
    private readonly missingFloatRender: readonly string[] = [],
  ) {
    // Appareil sans rendu en flottants : déclencheur grisé dès le départ ; la ligne des problèmes, en haut du viseur, dit
    // pourquoi (main.ts). Rien ne le réactive : CameraPanel.setEnabled(true) n'est appelé qu'à la fin d'un calcul.
    if (missingFloatRender.length > 0) el.button.disabled = true;
    // Perte du contexte WebGL (relecture du Sujet 10, version 0.3.70) : pendant la perte, le rendu donnait une photo
    // toute noire, avec son bulletin ; perdu pendant le calcul, le contexte peut aussi fausser la photo.
    engine.onContextLostObservable.add(() => {
      this.contextLost = true;
      this.losses++;
    });
    engine.onContextRestoredObservable.add(() => (this.contextLost = false));
    // Durée du toucher d'après l'horodatage des événements : une image longue entre l'appui et le relâchement
    // ne transforme pas un toucher en glissé. Un appui fait pendant le calcul d'une photo n'est pas retenu, même
    // relâché après la fin du calcul (version 0.3.63) ; un relâchement pendant le calcul est écarté par choosePoint.
    let down: { x: number; y: number; at: number } | null = null;
    el.canvas.addEventListener("pointerdown", (e) => (down = this.panel.isEnabled() ? { x: e.clientX, y: e.clientY, at: e.timeStamp } : null));
    el.canvas.addEventListener("pointerup", (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (moved < TAP_MAX_MOVE_PX && e.timeStamp - down.at < TAP_MAX_MS) this.choosePoint(e.clientX, e.clientY);
      down = null;
    });
    // Déclencheur : appui et relâchement (rafale) ; au clavier, un clic sans pointeur vaut un appui bref. Le
    // pointeur est capturé à l'appui : le relâchement arrive au bouton même si celui-ci change de taille sous le
    // doigt ou le curseur (son texte affiche le nombre de vues pendant la rafale).
    // Bouton principal seul (version 0.3.71, constat COD-13) : le clic droit et le clic du milieu ne déclenchent pas.
    // Un toucher émulé dans Chromium donne button 0 (essai du 20 novembre 2026) ; non essayé sur un téléphone.
    el.button.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      el.button.setPointerCapture(e.pointerId);
      this.pressStart();
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) el.button.addEventListener(type, () => void this.pressEnd());
    el.button.addEventListener("click", (e) => {
      if (e.detail !== 0) return;
      this.pressStart();
      void this.pressEnd();
    });
    el.reviewPrev.addEventListener("click", () => this.showFrame(this.shotIndex - 1));
    el.reviewNext.addEventListener("click", () => this.showFrame(this.shotIndex + 1));
    el.reviewCompare.addEventListener("click", () => this.toggleCompare());
    el.reviewBack.addEventListener("click", () => this.closeReview());
    // Tourné, un téléphone peut passer d'une mise en page à l'autre : ce que couvre l'écran de revue est revu.
    window.addEventListener("resize", () => this.updateCovered());
    // Marge de défilement de l'écran de revue : la hauteur réelle de la barre collée en bas, qui fait deux ou trois
    // rangées sur un téléphone étroit (contrôle final de la version 0.4.10, F3 ; style.css, .review).
    const bar = el.review.querySelector<HTMLElement>(":scope > .review-actions:last-child");
    if (bar && typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => (el.review.style.scrollPaddingBottom = `${bar.offsetHeight + 8}px`)).observe(bar);
    }
    el.reviewWhole.addEventListener("click", () => this.showWhole());
    el.reviewImage.addEventListener("click", (e) => void this.magnify(e));
    panel.onViewChange(() => this.placeMarker());
    autofocus.onChange(() => this.placeMarker());
    // In AF-S the target of the automatic area is a place in the scene: the marker follows the camera as it turns or moves
    // (issue #282). Not while a photo is computed: its renders move the camera, and restoreView places the marker afterwards.
    camera.onViewMatrixChangedObservable.add(() => {
      if (panel.isEnabled()) this.placeMarker();
    });
    this.applyTexts();
    requestAnimationFrame(() => this.placeMarker());
  }

  applyTexts(): void {
    const tr = t;
    this.el.button.textContent = tr("shutterButton");
    this.el.progressLabel.textContent = tr("computing");
    this.el.reviewBack.textContent = tr("reviewBack");
    this.el.reviewWhole.textContent = tr("reviewWhole");
    this.el.reviewHint.textContent = tr("reviewHint");
    this.el.reviewSave.textContent = tr("save");
    this.el.reviewPrev.textContent = tr("reviewPrev");
    this.el.reviewNext.textContent = tr("reviewNext");
    this.el.reviewCompare.textContent = tr("reviewCompare");
    if (this.shots.length > 1) this.el.reviewCount.textContent = this.countText();
    if (this.lastCaption) this.el.reviewCaption.textContent = simulatorSpaces(this.lastCaption());
    if (!this.el.reviewBulletin.hidden) this.showBulletin();
    this.info.applyTexts();
  }

  /** Toucher le viseur : avec la loupe, le point touché est ramené au cadre complet. */
  private choosePoint(clientX: number, clientY: number): void {
    const rect = this.el.frame.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    // Pendant le calcul d'une photo, l'autofocus est suspendu : le toucher déplacerait le repère sans faire le point.
    if (!this.panel.isEnabled()) return;
    // Hors de la zone couverte par l'autofocus, le point est ramené au bord de cette zone (ui/panel/view.ts).
    this.panel.setFocusPoint(this.panel.displayedToFrame({ x, y }));
  }

  /** Le repère du point suit le cadre (en pourcentage du canevas, comme le cadre) et la loupe. */
  private placeMarker(): void {
    const frame = this.el.frame.style;
    const left = parseFloat(frame.left) || 0;
    const top = parseFloat(frame.top) || 0;
    const width = parseFloat(frame.width) || 100;
    const height = parseFloat(frame.height) || 100;
    const shown = this.panel.frameToDisplayed(this.panel.focusPointInFrame());
    this.el.marker.hidden = shown.x < 0 || shown.x > 1 || shown.y < 0 || shown.y > 1;
    const style = this.el.marker.style;
    // Zone automatique : le repère entoure ce sur quoi l'appareil a fait le point (œil, visage, sujet).
    const area = this.panel.focusArea();
    const target = area.auto ? this.autofocus.target() : null;
    if (area.auto) {
      const point = target ? target.point : area.point;
      // The target leaves the view as the camera turns or moves, after a change of focal length or in the magnifier; behind
      // the camera it has no place on the canvas.
      this.el.marker.hidden = !point || !isWithin(point, area.auto.frame);
      if (!point) return;
      style.left = `${point.x * 100}%`;
      style.top = `${point.y * 100}%`;
      const side = target && target.size > 0 ? target.size : 0;
      style.width = side ? `${side * 100}%` : "";
      style.height = side ? `${side * area.auto.canvasWidth * (100 / area.auto.canvasHeight)}%` : "";
      return;
    }
    // Zone large : le repère montre la zone mesurée, rognée à la zone couverte par l'autofocus ; point sélectif : un carré centré sur le
    // point, à la taille de la feuille de style.
    const zone = area.zone;
    style.left = zone ? `${((zone.left + zone.right) / 2) * 100}%` : `${left + shown.x * width}%`;
    style.top = zone ? `${((zone.top + zone.bottom) / 2) * 100}%` : `${top + shown.y * height}%`;
    style.width = zone ? `${(zone.right - zone.left) * 100}%` : "";
    style.height = zone ? `${(zone.bottom - zone.top) * 100}%` : "";
  }

  /**
   * Calcul sans affichage du viseur : boucle de rendu arrêtée, bruit du viseur retiré, réglages grisés, commandes
   * de la caméra détachées. À la reprise, les commandes sont rattachées et ce que les gestes ont accumulé est
   * effacé : un geste fait pendant le calcul ne tourne pas le viseur ; un doigt resté posé ne le tourne plus tant
   * qu'il n'est pas relevé puis reposé.
   */
  private async compute(request: PhotoRequest, label: string, abandoned: () => boolean = () => false): Promise<PhotoResult> {
    if (this.lost()) throw new PhotoRefused("photoContextLost", "contexte WebGL perdu");
    const losses = this.losses;
    this.busy = true;
    this.greyPanel();
    this.el.progressLabel.textContent = label;
    this.el.progress.hidden = false;
    this.el.progressBar.style.width = "0%";
    this.engine.stopRenderLoop();
    this.noise.suspend();
    this.dof.suspend();
    this.autofocus.suspend();
    this.camera.detachControl();
    try {
      let photo: PhotoResult | null = null;
      try {
        // Un calcul abandonné (loupe dont la vue a changé) s'arrête au point de progression suivant.
        photo = await takePhoto(this.engine, this.scene, this.camera, this.time, this.ground, request, (fraction) => {
          if (abandoned()) throw new LoupeDropped();
          this.el.progressBar.style.width = `${Math.round(fraction * 100)}%`;
        });
      } catch (error) {
        if (this.losses === losses && !this.lost()) throw error;
      }
      // Contexte perdu pendant le calcul : la photo, si elle est finie, n'est pas gardée.
      if (photo === null || this.losses !== losses || this.lost()) {
        if (photo) URL.revokeObjectURL(photo.url);
        throw new PhotoRefused("photoContextLost", "contexte WebGL perdu pendant le calcul");
      }
      return photo;
    } finally {
      this.camera.attachControl(this.el.canvas, true);
      this.camera.cameraRotation.set(0, 0);
      this.el.progress.hidden = true;
      this.autofocus.resume();
      this.dof.resume();
      this.noise.resume();
      this.noise.moveToEnd();
      this.panel.setEnabled(true);
      this.panel.restoreView();
      this.resumeRendering();
      this.busy = false;
    }
  }

  /** Grise les réglages, et retient l'élément grisé qui avait le focus (refocusFrom). */
  private greyPanel(): void {
    const active = document.activeElement;
    if (this.el.greyed.some((element) => element.contains(active))) this.refocusFrom = active;
    this.panel.setEnabled(false);
  }

  /** Appui sur le déclencheur : vue par vue tout de suite, rafale jusqu'au relâchement, ou retardateur. */
  private pressStart(): void {
    if (this.busy || this.shooting || this.press || this.countdown.running()) return;
    // Appareil sans rendu en flottants : refus dès l'appui, sans compte à rebours ni rafale (version 0.3.88).
    if (this.refusedForCapabilities()) return;
    const mode = releaseMode(this.settings.all());
    if (mode.kind === "timer") {
      this.startCountdown(mode.delay);
      return;
    }
    const start = this.time.now();
    const samples: Moment[] = [{ t0: start, rotation: this.camera.rotation.clone() }];
    let observer: Observer<Scene> | null = null;
    const interval = mode.kind === "single" ? 0 : this.interval(mode);
    if (mode.kind !== "single") {
      // Instant de la dernière vue possible : au-delà, une orientation relevée ne servirait à aucune vue (pressEnd
      // prend, pour chaque vue, la plus récente relevée avant son instant). Le texte du bouton n'est réécrit que quand
      // le nombre de vues change (version 0.3.71, constat COD-13).
      const last = start + (MAX_BURST - 1) * interval;
      let shown = 0;
      observer = this.scene.onBeforeRenderObservable.add(() => {
        const now = this.time.now();
        if (now <= last + 1e-9) samples.push({ t0: now, rotation: this.camera.rotation.clone() });
        const count = Math.min(MAX_BURST, 1 + Math.floor((now - start) / interval + 1e-9));
        if (count === shown) return;
        shown = count;
        this.el.button.textContent = `${t("burstCount")} ${count} ${t(count === 1 ? "burstFrame" : "burstFrames")}`;
      });
    }
    this.press = { start, interval, samples, observer, mode };
    if (mode.kind === "single") void this.pressEnd();
  }

  /** Relâchement : les instants des vues, puis leur calcul. */
  private async pressEnd(): Promise<void> {
    const press = this.press;
    if (!press) return;
    this.press = null;
    if (press.observer) this.scene.onBeforeRenderObservable.remove(press.observer);
    this.el.button.textContent = t("shutterButton");
    if (press.mode.kind === "single") {
      await this.shootSeries([press.samples[0]], null);
      return;
    }
    const end = this.time.now();
    const interval = press.interval;
    const count = Math.min(MAX_BURST, 1 + Math.floor((end - press.start) / interval + 1e-9));
    const moments: Moment[] = [];
    for (let i = 0; i < count; i++) {
      const t0 = press.start + i * interval;
      // Orientation relevée la plus récente à cet instant.
      let rotation = press.samples[0].rotation;
      for (const sample of press.samples) if (sample.t0 <= t0 + 1e-9) rotation = sample.rotation;
      moments.push({ t0, rotation: rotation.clone() });
    }
    await this.shootSeries(moments, Math.max(end, press.start + (count - 1) * interval));
  }

  /** Intervalle entre deux vues d'une rafale : 1 / cadence, et jamais moins que la durée de pose. */
  private interval(mode: ReleaseMode): number {
    return Math.max(1 / mode.fps, this.panel.current().shutterSeconds);
  }

  /**
   * Retardateur : compte à rebours en secondes, puis une vue. Dans le défi SIT-28 (version 1.0.131), tu quittes
   * l'appareil pendant le compte : il ne se tourne, ne se déplace et ne se règle plus jusqu'à la fin du calcul (réglages
   * grisés, commandes de la caméra détachées), et le modèle du photographe se charge s'il ne l'est pas encore. Choix de
   * TutoPhoto, non sourcé : rien n'empêche de toucher un vrai appareil pendant le compte ; c'est l'usage qui veut qu'on
   * ne le touche plus.
   */
  private startCountdown(delay: number): void {
    const alone = this.challenge() === "SIT-28";
    if (alone) {
      this.greyPanel();
      this.camera.detachControl();
      this.camera.cameraRotation.set(0, 0);
      this.photographer.load().catch(() => undefined);
    }
    const show = (left: number) => (this.el.button.textContent = `${t("timerCountdown")} ${left}\u00a0s`);
    this.countdown.start(delay, show, () => {
      this.endCountdown();
      void this.shootSeries([{ t0: this.time.now(), rotation: this.camera.rotation.clone() }], null, true).finally(() => {
        // Vue refusée avant tout calcul (contexte perdu, scène en échec) : l'appareil se reprend en main.
        if (alone && !this.busy) this.giveCameraBack();
      });
    });
    // Pas de loupe pendant le compte (magnify) : la consigne « Touche la photo… » est masquée jusqu'à la fin du compte
    // (relecture du Sujet 11, constat B6).
    this.el.reviewHint.hidden = true;
  }

  /** Arrête le compte du retardateur, sans photo (« Tout remettre au départ », start.ts) ; sans compte, ne fait rien. */
  stopCountdown(): void {
    if (!this.countdown.stop()) return;
    this.endCountdown();
    this.giveCameraBack();
    this.refocusFrom = null;
  }

  private endCountdown(): void {
    this.el.button.textContent = t("shutterButton");
    this.el.reviewHint.hidden = this.el.reviewImage.hidden;
  }

  /** Rend les réglages et les gestes que le compte du défi SIT-28 a retirés. */
  private giveCameraBack(): void {
    if (this.panel.isEnabled()) return;
    this.panel.setEnabled(true);
    this.camera.attachControl(this.el.canvas, true);
  }

  /**
   * Calcule les vues aux instants donnés. Mise au point : verrou AF-S tel quel ; sinon mesure à l'instant de
   * la vue (horloge figée, appareil orienté comme alors), avec le mode de zone, puis verrou en AF-S. Si la
   * mesure échoue, la photo mesure elle-même la distance au point. resumeAt : instant où l'horloge repart. timer : vues
   * prises au retardateur ; dans le défi SIT-28, le photographe est alors sur la photo, à sa place (scene.ts), montré
   * seulement pendant le calcul de la photo, après la mesure de la mise au point, qui se fait donc sans lui.
   */
  /**
   * Bougé de la vue pour le bulletin : à main levée, lu sur le chemin de la photo (camera/bulletin.ts, handShake) ; sinon,
   * sur trépied ou appareil posé.
   */
  private shakeReading(request: PhotoRequest, geometry: ShotGeometry, tripod: boolean): ShakeReading {
    if (!request.shake) return { kind: tripod ? "tripod" : "rested" };
    const window = { path: shakePath(request.shake.seed), tau: request.shake.tau, seconds: request.shutterSeconds };
    return handShake(window, request.aim ?? { x: 0.5, y: 0.5 }, geometry);
  }

  /** Une prise est en cours, de l'attente de la mise au point à la dernière vue. */
  isShooting(): boolean {
    return this.shooting;
  }

  private async shootSeries(moments: Moment[], resumeAt: number | null, timer = false): Promise<void> {
    if (this.busy || this.shooting || this.refusedForCapabilities()) return;
    // Refus immédiat (relecture du Sujet 10) : contexte perdu, ou scène en échec restée pas prête 20 s après l'arrivée
    // ou l'échec du dernier fichier ; la photo aurait été noire, ou aurait attendu 20 s pour échouer.
    const refusal = this.refusal();
    if (refusal) {
      this.showError(refusal);
      return;
    }
    this.shooting = true;
    const settings = this.panel.current();
    const { focusMode, areaMode } = this.settings.all();
    const current = this.camera.rotation.clone();
    const challenge = this.challenge();
    const selfPortrait = challenge === "SIT-28" && timer;
    // Bougé : une graine pour toute la prise, à main levée seulement (rien n'est tiré sur trépied).
    const tripod = this.settings.get("tripod");
    const seed = holdFor(tripod, challenge, timer) === "hand" ? drawSeed() : null;
    const shots: Shot[] = [];
    // Vues gardées du défi SIT-V2-02 remplacées par cette série : leur photo est libérée à la fin.
    const replaced: Shot[] = [];
    let failure: unknown = null;
    try {
      if (selfPortrait) await this.photographer.load();
      await this.autofocus.settled();
      for (let i = 0; i < moments.length; i++) {
        const moment = moments[i];
        const focusLocked = this.autofocus.locked();
        let measured = focusLocked;
        // Scène à l'instant de la vue, appareil orienté comme alors : pour la mesure et pour le bulletin.
        this.time.setFrozenTime(moment.t0);
        this.camera.rotation.copyFrom(moment.rotation);
        if (!focusLocked) measured = await this.autofocus.measureNow();
        else this.scene.render();
        const snapshot = this.snapshot();
        // Défi SIT-28 : le photographe, tourné vers l'appareil, à sa place pour la photo et pour le bulletin.
        const self = selfPortrait ? { x: this.camera.position.x, z: this.camera.position.z } : null;
        if (self) snapshot.things.push({ id: this.description.roles.self, points: this.photographer.eyesToward(self.x, self.z), velocity: Vector3.Zero() });
        // Point visé, où la photo mesure le bruit du bulletin : œil, visage, sujet le plus proche ou point touché de la
        // zone automatique, là où le viseur en montre le repère, sinon point de mise au point (version 0.4.20).
        // Out of the frame, the target is not in the photo: the focus point is measured instead.
        const focused = areaMode === "auto" ? this.autofocus.target() : null;
        const aimed = focused?.point ? this.panel.canvasToFrame(focused.point) : null;
        const request: PhotoRequest = {
          body: settings.body,
          focalMm: settings.focalMm,
          aperture: settings.aperture,
          shutterSeconds: settings.shutterSeconds,
          iso: settings.iso,
          exposure: settings.exposure,
          focusPoint: this.panel.focusPointInFrame(),
          focusDistance: measured ? this.autofocus.distance() : undefined,
          portrait: settings.frame.portrait,
          moment,
          aim: aimedPoint(aimed, WHOLE, this.panel.focusPointInFrame()),
          shake: seed === null ? undefined : { seed, tau: moment.t0 - moments[0].t0 },
        };
        const series = moments.length > 1 ? { index: i, count: moments.length } : null;
        this.photographer.show(self);
        const photo = await this.compute(request, series ? `${t("computingFrame")} ${i + 1}/${moments.length}…` : t("computing")).finally(() =>
          this.photographer.show(null),
        );
        if (focusMode === "single" && !focusLocked) this.autofocus.lockAt(photo.focusDistance);
        const target = areaMode === "auto" ? (this.autofocus.target()?.kind ?? null) : null;
        const frame = series ? { ...series, offset: moment.t0 - moments[0].t0 } : null;
        const geometry: ShotGeometry = {
          ...snapshot,
          focalMm: settings.focalMm,
          aperture: settings.aperture,
          shutterSeconds: settings.shutterSeconds,
          focusDistance: photo.focusDistance,
          sensorWidthMm: settings.body.sensorWidthMm,
          sensorHeightMm: settings.body.sensorHeightMm,
          portrait: settings.frame.portrait,
        };
        const bulletin = measureShot(geometry, photo.measures, this.shakeReading(request, geometry, tripod));
        // Critères de la scène, puis celui de l'exposition, commun aux trois défis (version 1.0.129).
        // SIT-V2-02 se juge avec la vue gardée à l'autre focale ; une étape, sans elle, n'a pas de verdict (version 1.0.130).
        let keep = false;
        if (challenge === "SIT-V2-02") {
          const view = portraitView(bulletin, this.description.roles, settings.focalMm);
          const other = otherPairFocal(settings.focalMm);
          const judged = judgeDistancePair(view, other === null ? null : (this.keptPortraits.get(other) ?? null), this.reach(snapshot.things));
          bulletin.criteria = judged.criteria.length > 0 ? [...judged.criteria, judgeExposure(Math.log2(settings.exposure))] : [];
          bulletin.pair = judged.pair;
          if (other !== null && Number.isFinite(view.depth)) {
            this.keptPortraits.set(settings.focalMm, view);
            keep = true;
          }
        } else if (challenge === "SIT-28") {
          bulletin.criteria = [
            ...judgeSelfPortrait(bulletin, this.description.roles, timer, photo.focusDistance),
            judgeExposure(Math.log2(settings.exposure)),
          ];
        } else if (challenge) {
          bulletin.criteria = [
            ...judgeChallenge(challenge, bulletin, { roles: this.description.roles, backdropDistanceM: this.ground.domeRadius }),
            judgeExposure(Math.log2(settings.exposure)),
          ];
        }
        const shot: Shot = { settings, request, photo, focusMode, areaMode, focusLocked, target, frame, bulletin, challenge, self, place: this.eye.get() };
        shots.push(shot);
        if (keep) {
          const old = this.keptShots.get(settings.focalMm);
          if (old) replaced.push(old);
          this.keptShots.set(settings.focalMm, shot);
        }
      }
    } catch (error) {
      this.report(error);
      failure = error;
    } finally {
      this.camera.rotation.copyFrom(current);
      if (resumeAt !== null) this.time.release(resumeAt);
      this.shooting = false;
    }
    // Rafale tronquée (version 0.3.71, constat COD-05) : la vue en échec est la première non calculée ; la phrase dit
    // laquelle, et combien de vues sont montrées (relecture du Sujet 11, constats B3 et A4).
    const done = shots.length;
    const requested = moments.length;
    const truncated = () => {
      const shown = done === 0 ? t("burstShownNone") : (done === 1 ? t("burstShownOne") : t("burstShown")).replace("{done}", String(done));
      return `${t("burstTruncated").replace("{failed}", String(done + 1))}\u202f; ${shown.replace("{count}", String(requested))}`;
    };
    if (shots.length === 0) {
      if (failure !== null) this.showError(failure, requested > 1 ? truncated : undefined);
      return;
    }
    // Les photos de la série d'avant et les vues gardées remplacées sont libérées, sauf celles qu'une vue gardée garde.
    const kept = new Set([...shots, ...this.keptShots.values()].map((s) => s.photo.url));
    for (const old of [...this.shots, ...replaced]) if (!kept.has(old.photo.url)) URL.revokeObjectURL(old.photo.url);
    this.shots = shots;
    this.truncation = failure === null ? null : () => this.errorText(failure, truncated());
    this.showFrame(0);
  }

  /**
   * Erreur du calcul dans la console, sauf un refus, une scène pas prête après la borne de 20 s ou une loupe jetée : ce
   * ne sont pas des fautes du programme ; l'écran de revue dit les deux premiers en clair (version 0.3.71 pour la scène
   * pas prête et la loupe jetée).
   */
  private report(error: unknown): void {
    if (!(error instanceof PhotoRefused) && !(error instanceof SceneNotReadyError) && !(error instanceof LoupeDropped)) console.error(error);
  }

  /**
   * Relevé de la scène à l'instant présent (horloge figée) : matrice de vue de l'appareil, yeux des personnages et
   * du chien, banc et poubelle ; vitesses du promeneur et du chien.
   */
  private snapshot(): { view: ReturnType<UniversalCamera["getViewMatrix"]>; things: SceneThing[] } {
    const view = this.camera.getViewMatrix(true).clone();
    const movers = this.time.movers();
    const velocityOf = (id: string) => movers.find((m) => m.id === id)?.velocity.clone() ?? Vector3.Zero();
    const things: SceneThing[] = this.subjects.map((s) => ({ id: s.id, points: s.eyes().map((e) => e.clone()), velocity: velocityOf(s.id) }));
    for (const l of LANDMARKS) {
      if (l.kind === "object") things.push({ id: l.id, points: [new Vector3(l.x, 0.5, l.z)], velocity: Vector3.Zero() });
    }
    return { view, things };
  }

  /**
   * Distances de l'œil le plus proche du sujet du portrait que l'appareil peut prendre dans la zone de déplacement
   * (ui/topView.ts, MOVE_AREA) : la plus courte et la plus longue, à la hauteur de l'œil de l'appareil (EYE_HEIGHT).
   * La profondeur le long de la visée n'excède pas la distance ; l'appareil tourné vers le sujet, elle l'égale.
   */
  private reach(things: SceneThing[]): Reach {
    const eyes = things.find((x) => x.id === this.description.roles.portrait)?.points ?? [];
    if (eyes.length === 0) return { min: 0, max: Infinity };
    const p = eyes[0];
    const dy = p.y - EYE_HEIGHT;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    const nx = clamp(p.x, MOVE_AREA.minX, MOVE_AREA.maxX) - p.x;
    const nz = clamp(p.z, MOVE_AREA.minZ, MOVE_AREA.maxZ) - p.z;
    const fx = Math.max(Math.abs(MOVE_AREA.minX - p.x), Math.abs(MOVE_AREA.maxX - p.x));
    const fz = Math.max(Math.abs(MOVE_AREA.minZ - p.z), Math.abs(MOVE_AREA.maxZ - p.z));
    return { min: Math.hypot(nx, nz, dy), max: Math.hypot(fx, fz, dy) };
  }

  /**
   * Bulletin de la vue affichée, sous la légende. Sa liste est refaite : le lien de fiche qui avait le focus disparaît, et
   * le focus passe à « Revenir au viseur », comme dans keepFocus (issue #372).
   */
  private showBulletin(): void {
    const shot = this.displayed();
    if (!shot) return;
    const hadFocus = this.el.reviewBulletin.contains(document.activeElement);
    renderBulletin(this.el.reviewBulletin, shot.bulletin, {
      exposureOffset: Math.log2(shot.settings.exposure),
      focusDistance: shot.photo.focusDistance,
      challenge: shot.challenge,
      names: this.description.names,
    });
    if (hadFocus) this.el.reviewBack.focus({ preventScroll: true });
  }

  /**
   * Compteur de la série : rang parmi les vues demandées, comme la légende (relecture du Sujet 11, constat B3) ; avant,
   * une rafale tronquée disait « Vue 1/2 » au compteur et « Vue 1/5 » dans la légende.
   */
  private countText(): string {
    const frame = this.shots[this.shotIndex]?.frame;
    return frame ? `${t("reviewFrame")} ${frame.index + 1}/${frame.count}` : `${t("reviewFrame")} ${this.shotIndex + 1}/${this.shots.length}`;
  }

  /**
   * Défi SIT-V2-02 (version 1.0.133) : la vue gardée à l'autre focale, 85 ou 24 mm, pour une vue du défi à l'une des deux ;
   * sinon null.
   */
  private compared(shot: Shot): Shot | null {
    if (shot.challenge !== "SIT-V2-02") return null;
    const other = otherPairFocal(shot.settings.focalMm);
    const kept = other === null ? undefined : this.keptShots.get(other);
    return kept && kept !== shot ? kept : null;
  }

  /** Vue montrée : la vue de la série, ou la photo à comparer quand « Comparer » est enfoncé. */
  private displayed(): Shot | undefined {
    const shot = this.shots[this.shotIndex];
    return shot && this.comparing ? (this.compared(shot) ?? shot) : shot;
  }

  /** « Comparer » : la photo à comparer, puis la vue de la série ; le compteur reste celui de la série. */
  private toggleCompare(): void {
    const shot = this.shots[this.shotIndex];
    if (!shot || this.compared(shot) === null) return;
    this.comparing = !this.comparing;
    this.el.reviewCompare.setAttribute("aria-pressed", String(this.comparing));
    this.showWhole();
  }

  /** Vue de la série à afficher, avec les boutons de la série. */
  private showFrame(index: number): void {
    if (index < 0 || index >= this.shots.length) return;
    const focused = document.activeElement;
    this.shotIndex = index;
    const shot = this.shots[index];
    const many = this.shots.length > 1;
    // « Comparer », dans la barre collée en bas, toujours visible sur un téléphone : seulement quand une photo à
    // comparer existe (défi SIT-V2-02).
    this.comparing = false;
    this.el.reviewCompare.hidden = this.compared(shot) === null;
    this.el.reviewCompare.setAttribute("aria-pressed", "false");
    this.el.reviewSeries.hidden = !many;
    this.el.reviewCount.textContent = many ? this.countText() : "";
    this.el.reviewPrev.disabled = index === 0;
    this.el.reviewNext.disabled = index === this.shots.length - 1;
    // Dernière « Vue suivante » ou première « Vue précédente » : le bouton grisé perdait le focus, qui tombait sur la
    // page ; il passe à l'autre bouton de la série (défaut « Focus clavier perdu », Sujet 38, version 0.4.7).
    if (focused === this.el.reviewNext && this.el.reviewNext.disabled && !this.el.reviewPrev.disabled) this.el.reviewPrev.focus({ preventScroll: true });
    if (focused === this.el.reviewPrev && this.el.reviewPrev.disabled && !this.el.reviewNext.disabled) this.el.reviewNext.focus({ preventScroll: true });
    this.showWhole();
  }

  /** Photo entière : réglages, mode et distance de mise au point, rendus et durée du calcul. */
  private showWhole(): void {
    const shot = this.displayed();
    if (!shot) return;
    const focused = document.activeElement;
    // La fenêtre de la loupe est oubliée : le toucher suivant porte sur la photo entière, pas sur l'ancienne fenêtre.
    this.dropLoupe();
    this.view++;
    const { photo, settings, focusMode, areaMode, focusLocked, target, frame } = shot;
    // Tenue de l'appareil (version 1.1.0) : à main levée, sur trépied, ou posé au retardateur du défi SIT-28.
    const hold: MessageKey = shot.request.shake ? "holdHand" : shot.bulletin.shake.kind === "rested" ? "holdRested" : "holdTripod";
    this.setImage(photo.url, photo.width, photo.height);
    // « Enregistrer la photo » enregistre la photo montrée, celle à comparer comprise.
    this.el.reviewSave.href = photo.url;
    // Ce que showError a masqué revient avec la photo.
    this.showPhotoParts(true);
    this.el.reviewWhole.hidden = true;
    // La photo à comparer n'est pas de cette série : ni la phrase d'une rafale tronquée, ni son rang dans la série ;
    // sa légende commence par ce qu'elle est.
    const comparing = this.comparing;
    const truncation = comparing ? null : this.truncation;
    this.lastCaption = () => {
      const tr = t;
      const areaKeys: Record<AreaMode, MessageKey> = { point: "areaPointShort", wideS: "areaWideSShort", wideL: "areaWideLShort", auto: "areaAutoShort" };
      const targetKeys: Record<NonNullable<Shot["target"]>, MessageKey> = { eye: "targetEye", face: "targetFace", nearest: "targetNearest", point: "targetPoint" };
      const what = target ? ` · ${tr(targetKeys[target])}` : "";
      const mode = `${tr(focusMode === "single" ? "afSingleShort" : "afContinuousShort")} · ${tr(areaKeys[areaMode])}${what}`;
      const focus = `${tr(focusLocked ? "focusLockedAt" : "focusedAt")} ${this.decimal(photo.focusDistance, 1)} m`;
      const series = frame && !comparing ? `${tr("reviewFrame")} ${frame.index + 1}/${frame.count} · +${this.decimal(frame.offset, 2)} s · ` : "";
      const compared = comparing ? `${tr("reviewCompared")} · ` : "";
      const caption = `${compared}${series}${settings.summary} · ${settings.body.model} · ${tr(hold)} · ${mode} · ${focus} · ${this.computedText(photo)}`;
      return truncation ? `${truncation()}\n${caption}` : caption;
    };
    this.showCaption();
    this.showBulletin();
    this.info.show(photo.tones);
    this.keepFocus(focused);
  }

  /** Toucher la photo, ou la fenêtre de la loupe : fenêtre à 100 % centrée sur le point touché. */
  private async magnify(event: MouseEvent): Promise<void> {
    const shot = this.displayed();
    // Pas de loupe pendant un compte à rebours du retardateur (version 0.3.71, constat COD-02) : si le compte finissait
    // pendant le calcul de la loupe, la vue n'était pas prise, sans message.
    if (!shot || this.busy || this.shooting || this.countdown.running()) return;
    const view = this.view;
    const image = this.el.reviewImage;
    const u = event.offsetX / image.clientWidth;
    const v = event.offsetY / image.clientHeight;
    // Point touché, en fraction de l'image complète.
    const at = this.loupe
      ? { x: (this.loupe.left + u * this.loupe.width) / this.loupe.fullWidth, y: (this.loupe.top + v * this.loupe.height) / this.loupe.fullHeight }
      : { x: u, y: v };
    const pixels = sensorPixels(shot.request.body);
    const fullWidth = Math.round(shot.request.portrait ? pixels.short : pixels.long);
    const fullHeight = Math.round(shot.request.portrait ? pixels.long : pixels.short);
    // Fenêtre de la taille de la zone d'affichage, en pixels CSS, sans dépasser l'image complète.
    // Largeur de la zone d'affichage : celle de l'écran de revue moins ses marges intérieures (0,75rem de chaque côté,
    // aucune sur un téléphone, où la photo prend toute la largeur : relecture de la version 0.4.10, R6).
    const pad = getComputedStyle(this.el.review);
    const inner = this.el.review.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
    const width = Math.min(fullWidth, LOUPE_MAX_SIDE, Math.max(64, Math.floor(inner)));
    const height = Math.min(fullHeight, LOUPE_MAX_SIDE, Math.max(64, Math.floor(this.el.review.clientHeight - 140)));
    const clamp = (value: number, max: number) => Math.min(max, Math.max(0, Math.round(value)));
    const left = clamp(at.x * fullWidth - width / 2, fullWidth - width);
    const top = clamp(at.y * fullHeight - height / 2, fullHeight - height);
    try {
      // Loupe dont la vue a changé : son calcul s'arrête au point de progression suivant, et le viseur revient
      // (relecture du Sujet 11, constat B2 ; avant, il restait sous la bande de calcul jusqu'à la fin de la loupe).
      // Défi SIT-28 : le photographe revient à sa place pour la loupe d'une vue où il était.
      this.photographer.show(shot.self);
      // La vue reprend sa place le temps du calcul (version 1.0.133 : la photo à comparer est prise d'ailleurs) ; la
      // scène recopie la place de l'appareil depuis eye à chaque image (scene.ts). Elle revient ensuite, sauf si
      // l'appareil a été déplacé entre-temps.
      const here = this.eye.get();
      this.eye.set(shot.place.x, shot.place.z);
      const photo = await this.compute(
        { ...shot.request, view: { longSide: Math.round(pixels.long), crop: { left, top, width, height } }, replay: shot.photo.replay },
        t("computingLoupe"),
        () => this.view !== view,
      ).finally(() => {
        this.photographer.show(null);
        const now = this.eye.get();
        if (now.x === shot.place.x && now.z === shot.place.z) this.eye.set(here.x, here.z);
      });
      // La vue a changé pendant le calcul (écran de revue fermé, autre vue, photo entière) : la loupe est jetée.
      if (this.view !== view) {
        URL.revokeObjectURL(photo.url);
        return;
      }
      this.dropLoupe();
      this.loupe = { url: photo.url, left, top, width, height, fullWidth: photo.fullWidth, fullHeight: photo.fullHeight };
      this.setImage(photo.url, photo.width, photo.height);
      this.el.reviewWhole.hidden = false;
      this.el.reviewHint.hidden = false;
      this.lastCaption = () => `${t("loupe")} 100${t("percent")} · ${this.computedText(photo)}`;
      this.el.reviewBulletin.hidden = true;
      this.showCaption();
      // Avec la loupe, histogrammes et zones écrêtées portent sur la partie affichée, comme sur le Z 6.
      this.info.show(photo.tones, true);
    } catch (error) {
      this.report(error);
      // Vue changée pendant le calcul : l'erreur ne rouvre pas l'écran de revue. Sinon, la photo est masquée comme
      // pour toute erreur, et « Photo entière » la remontre.
      if (this.view !== view) return;
      // Loupe en échec : la photo, gardée, n'est pas perdue ; le message le dit (relecture du Sujet 11, constat B4).
      this.showError(error, () => t("loupeError"));
      this.el.reviewWhole.hidden = false;
    }
  }

  private setImage(url: string, width: number, height: number): void {
    this.el.reviewImage.src = url;
    this.el.reviewImage.width = width;
    this.el.reviewImage.height = height;
  }

  private showCaption(): void {
    const caption = simulatorSpaces(this.lastCaption!());
    this.el.reviewCaption.textContent = caption;
    this.el.reviewImage.alt = caption;
    this.openReview();
  }

  /**
   * Affiche l'écran de revue, défilement remis à zéro : chaque vue s'ouvre en haut, la photo visible (constat
   * INT-17 de l'audit, version 0.3.59). Masqué entre deux photos, l'écran de revue gardait le défilement de la vue
   * d'avant. Et la photo n'avait aucune hauteur tant qu'elle n'était pas chargée : dans Chromium, quand une image
   * était rendue avant ce chargement, l'ancrage du défilement ajoutait la hauteur de la photo au défilement gardé,
   * et la photo sortait de l'écran. La remise à zéro vient après l'affichage : sur un élément masqué, elle n'a pas
   * d'effet.
   */
  private openReview(): void {
    this.el.review.hidden = false;
    this.el.review.scrollTop = 0;
    // Un élément grisé pendant le calcul perdait le focus, qui tombait sur la page : s'il l'avait quand il a été grisé
    // et que rien ne l'a pris depuis, le focus va à « Revenir au viseur », comme dans keepFocus (« Déclencher »,
    // version 0.4.7 ; les autres, issue #308). L'élément grisé peut aussi garder le focus jusqu'au rendu suivant.
    const active = document.activeElement;
    if (this.refocusFrom && (active === null || active === document.body || active === this.refocusFrom)) {
      this.el.reviewBack.focus({ preventScroll: true });
    }
    this.refocusFrom = null;
    this.updateCovered();
  }

  /**
   * Écran de revue sur tout l'écran (téléphone, fenêtre basse ; style.css, version 0.4.10) : ce qu'il couvre, viseur
   * compris, sort de la tabulation et des technologies d'assistance (`inert`), et un focus resté dessous passe à
   * « Revenir au viseur ». Sans cela, la touche Tab menait à des boutons cachés sous lui (relecture de la version 0.4.10,
   * R3 ; critère « Focus Not Obscured (Minimum) » du WCAG 2.2 [wcag-22-focus-not-obscured-minimum]). L'attribut est
   * appliqué par Chrome depuis la version 102, Firefox depuis 112 et Safari depuis 15.5 [mdn-bcd-8-1-10-layout]. Revu à
   * chaque changement de taille de la fenêtre : tourné, un téléphone peut passer d'une mise en page à l'autre.
   */
  /**
   * Focus tombé sur la page à la fermeture d'une fenêtre dont le bouton d'ouverture ne peut pas le reprendre. Inerte,
   * sous l'écran de revue qui couvre tout l'écran : le focus passe à « Revenir au viseur » (contrôle final de la version
   * 0.4.10, F9). Grisé par un calcul : il y passera à l'ouverture de l'écran de revue (issue #366). Disparu, un lien de
   * fiche du bulletin que la photo suivante a refait : il y passe aussi (issue #372). Pour une fiche seulement (fiche) :
   * dans Safari, une autre fenêtre ouverte à la souris n'a pas non plus de bouton à qui rendre le focus.
   */
  keepFocusInReview(fiche: boolean): void {
    // À l'événement « close », le focus peut être encore sur un élément de la fenêtre fermée ; il tombe sur la page
    // ensuite (essayé dans Chromium).
    const active = document.activeElement;
    const dialog = active?.closest("dialog");
    const stranded = active === null || active === document.body || (dialog !== null && dialog !== undefined && !dialog.open);
    if (!stranded) return;
    if (this.el.canvas.inert) this.el.reviewBack.focus({ preventScroll: true });
    else if (!this.panel.isEnabled()) this.refocusFrom = active ?? document.body;
    else if (fiche && !this.el.review.hidden) this.el.reviewBack.focus({ preventScroll: true });
  }

  private updateCovered(): void {
    const covers = !this.el.review.hidden && getComputedStyle(this.el.review).position === "fixed";
    const elements = [...this.el.covered, this.el.canvas];
    const stranded = covers && elements.some((element) => element.contains(document.activeElement));
    for (const element of elements) element.inert = covers;
    if (stranded) this.el.reviewBack.focus({ preventScroll: true });
  }

  /**
   * Refus d'un appareil sans rendu en flottants (constat ARC-13 de l'audit, version 0.3.88) : la photo aurait été
   * presque noire, livrée avec sa légende ordinaire. Le refus est tenu ici, et pas seulement par le bouton grisé :
   * CameraPanel.setEnabled(true) réactive tous les boutons du panneau (contre-vérification d'ARC-13). Il ne dit rien et
   * n'ouvre pas l'écran de revue : la ligne des problèmes, en haut du viseur, le dit déjà, et, l'écran de revue ouvert
   * sur un message, son bouton « Revenir au viseur » tombait sous cette ligne, qui prend les touchers (relecture de la
   * version 0.3.88, constat C1). Le bouton, s'il a été réactivé, est grisé de nouveau.
   */
  private refusedForCapabilities(): boolean {
    if (this.missingFloatRender.length === 0) return false;
    this.el.button.disabled = true;
    return true;
  }

  /** Raison de refuser une photo avant tout calcul, ou null. */
  private refusal(): PhotoRefused | null {
    if (this.lost()) return new PhotoRefused("photoContextLost", "contexte WebGL perdu");
    if (this.sceneState().stuck && !this.scene.isReady()) return new PhotoRefused("photoNotReadyFile", "fichier non reçu, scène pas prête");
    return null;
  }

  /**
   * Message d'erreur à la place de la photo (errorText), après la phrase lead si elle est donnée. La vue affichée
   * change : une loupe en calcul sera jetée.
   */
  private showError(error: unknown, lead?: () => string): void {
    const focused = document.activeElement;
    this.view++;
    this.dropLoupe();
    this.el.reviewBulletin.hidden = true;
    this.info.show(null);
    // Rien de la photo d'avant ne reste sous le message (version 0.3.71, constat B10 de la relecture de la version
    // 0.3.70) : ni l'image, ni la série, ni « Touche la photo… », ni « Enregistrer la photo », qui l'aurait sauvée.
    this.showPhotoParts(false);
    this.el.reviewWhole.hidden = true;
    this.lastCaption = () => this.errorText(error, lead?.());
    this.el.reviewCaption.textContent = simulatorSpaces(this.lastCaption());
    this.el.reviewImage.alt = "";
    this.openReview();
    this.keepFocus(focused);
  }

  /**
   * Focus clavier gardé dans l'écran de revue (relecture du Sujet 11, constat B8) : quand l'élément qui l'avait vient
   * d'être masqué (« Enregistrer la photo » sous un message d'erreur, « Photo entière » après son appui), il passe à
   * « Revenir au viseur », sans faire défiler l'écran de revue. Avant, il tombait sur la page.
   */
  private keepFocus(focused: Element | null): void {
    if (!(focused instanceof HTMLElement) || !this.el.review.contains(focused) || this.el.review.hidden) return;
    if (focused.getClientRects().length > 0) return;
    this.el.reviewBack.focus({ preventScroll: true });
  }

  /** Image, lien « Enregistrer la photo », phrase de la loupe, boutons de la série et « Comparer » : affichés ou masqués. */
  private showPhotoParts(shown: boolean): void {
    this.el.reviewImage.hidden = !shown;
    this.el.reviewSave.hidden = !shown;
    // During a self-timer countdown, magnify ignores the touch, so the sentence must not invite to it (issue #294).
    this.el.reviewHint.hidden = !shown || this.countdown.running();
    this.el.reviewSeries.hidden = !shown || this.shots.length <= 1;
    const shot = this.shots[this.shotIndex];
    this.el.reviewCompare.hidden = !shown || !shot || this.compared(shot) === null;
  }

  /**
   * Texte d'une erreur : la phrase de tête (« La photo n'a pas pu être calculée. » par défaut), une phrase en clair
   * quand la cause est connue (relecture du Sujet 10), puis le détail technique pour le diagnostic sur téléphone.
   */
  private errorText(error: unknown, lead: string = t("photoError")): string {
    const detail = error instanceof Error ? error.message : String(error);
    const hint: MessageKey | null =
      error instanceof PhotoRefused
        ? error.hint
        : error instanceof SceneNotReadyError
          ? this.sceneState().failed
            ? "photoNotReadyFile"
            : "photoNotReady"
          : lead === t("loupeError")
            ? null // la phrase de la loupe dit déjà quoi faire
            : "photoUnknown"; // cause inconnue : ce que l'on peut faire, sans deviner la cause (Sujet 13)
    return hint ? `${lead} ${t(hint)} (${detail})` : `${lead} (${detail})`;
  }

  /** « 64 rendus, calculée en 1,2 s » ; « 120/256 » si le calcul a été arrêté par la limite de temps. */
  private computedText(photo: PhotoResult): string {
    const tr = t;
    const samples = photo.samples < photo.plannedSamples ? `${photo.samples}/${photo.plannedSamples}` : `${photo.samples}`;
    return `${samples} ${tr("renders")}, ${tr("computedIn")} ${this.decimal(photo.milliseconds / 1000, 1)} s`;
  }

  private decimal(value: number, digits: number): string {
    const text = value.toFixed(digits);
    return text.replace(".", ",");
  }

  private dropLoupe(): void {
    if (this.loupe) URL.revokeObjectURL(this.loupe.url);
    this.loupe = null;
  }

  private closeReview(): void {
    this.view++;
    const hadFocus = this.el.review.contains(document.activeElement);
    this.el.review.hidden = true;
    this.updateCovered();
    // « Revenir au viseur » masqué avec l'écran de revue : le focus tombait sur la page. Il revient à « Déclencher »,
    // ou au viseur si le bouton est grisé (défaut « Focus clavier perdu », Sujet 38, version 0.4.7).
    if (hadFocus) (this.el.button.disabled ? this.el.canvas : this.el.button).focus({ preventScroll: true });
  }
}
