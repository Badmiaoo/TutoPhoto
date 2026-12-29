// Autofocus du viseur : mesure de la distance au point de mise au point, en AF ponctuel ou continu (MAP-04,
// décision de Julien du 9 novembre 2026). Comportement des boîtiers, d'après les manuels de Nikon (Z 7 et
// Z 6, « Focus ») et de Sony (α9, « Focus Mode ») [nikon-z6-focus, sony-a9-focus-mode], lus le 9 novembre :
//   https://onlinemanual.nikonimglib.com/z7_z6/en/05_basic_settings_01.html
//   https://helpguide.sony.net/ilc/1650/v1/en/contents/TP0001486782.html
// - AF-S (ponctuel) : la mise au point se fait à mi-course du déclencheur, puis reste verrouillée tant que
//   le déclencheur est tenu à mi-course. Ici, toucher le viseur joue le rôle de la mi-course : la distance
//   est mesurée au point touché, puis verrouillée jusqu'au toucher suivant, comme si le déclencheur restait
//   à mi-course entre les photos. Sans toucher depuis le passage en AF-S, la photo fait le point au
//   déclenchement, et cette distance reste verrouillée. À l'ouverture, une première lecture place l'objectif, sans
//   choisir de sujet en zone automatique (camera/focusReading.ts, issue #277).
// - AF-C (continu) : la mise au point suit le sujet tant que le déclencheur est à mi-course. Ici, la
//   distance est relue au point choisi toutes les 200 ms, comme si le déclencheur était tenu à mi-course en
//   permanence ; la photo mesure la distance au déclenchement.
// Toucher pour faire le point sans déclencher existe sur le Z 6 (« Touch the display to focus on the selected
// point. Lifting your finger from the display does not release the shutter »).
// Modes de zone AF (MAP-05, décision de Julien du 9 novembre 2026), d'après le même manuel :
// - AF point sélectif : la distance au point choisi ;
// - AF zone large (S) et (L) : « If the selected focus area contains subjects at different distances from the
//   camera, the camera will assign priority to the closest subject » ; ici, la plus petite distance de la
//   zone. Le manuel ne donne pas la taille des zones : elle est choisie pour TutoPhoto (ui/panel/view.ts).
// - AF zone automatique (MAP-09, décision du 9 novembre 2026) : priorité aux visages et aux yeux détectés
//   (camera/faces.ts), selon le réglage a4 du Z 6 ; le choix est dans camera/autoChoice.ts. Toucher le viseur
//   choisit le visage le plus proche du point touché, que l'appareil suit ensuite (« the camera will track the
//   selected subject as it moves through the frame ») ; sans toucher, le visage le plus proche du point de mise
//   au point. Sans visage détecté, le sujet le plus proche dans tout le cadre, règle écrite dans le manuel du
//   Nikon COOLPIX P1100 (« the camera automatically selects one or more of the nine focus areas containing the
//   subject closest to the camera ») [nikon-p1100-af-area], faute de règle écrite pour le Z 6.
//   https://onlinemanual.nikonimglib.com/p1100/en/08-31.html
// - Après un toucher sans visage (issue #284), l'endroit touché est gardé, comme une place de la scène, tant
//   qu'il est dans la zone couverte : un visage détecté ailleurs ne la prend pas. L'EOS R50 verrouille son cadre
//   sur le sujet touché et le suit [canon-eos-r50-af-area-fr] ; la place gardée, sans suivi, est l'approximation de
//   TutoPhoto. La place est oubliée quand on change de mode de mise au point, de zone ou de sujet à détecter,
//   et au retour au départ.
// Non simulé : les échecs et les hésitations de l'autofocus (sujet peu contrasté, faible lumière), la
// priorité au déclenchement ou à la mise au point, la prédiction du mouvement (la distance mesurée au
// déclenchement est exacte), la taille minimale d'un sujet pour qu'une zone large le retienne, le suivi d'un
// sujet qui n'est pas un visage.
//
// Carte de profondeur propre au viseur (z dans le repère de la caméra, en mètres), sol invisible compris.
// Rendue à chaque image quand la profondeur de champ du viseur s'en sert, sinon seulement avant chaque
// mesure et chaque lecture de l'indicateur d'équilibre ; redimensionnée avec le canevas (Babylon la crée à la taille du moment). Sur le fond à 360°, la
// distance est celle du plan du sol le long du rayon, comme pour la photo.

import type { Scene } from "@babylonjs/core/scene";
import type { Camera } from "@babylonjs/core/Cameras/camera";
import { Constants } from "@babylonjs/core/Engines/constants";
import { Vector3, type Matrix } from "@babylonjs/core/Maths/math.vector";
import { DepthRenderer } from "@babylonjs/core/Rendering/depthRenderer";
import { RenderTargetTexture } from "@babylonjs/core/Materials/Textures/renderTargetTexture";
import { depthOrGround, type GroundInfo } from "./optics";
import { detectFaces, type CanvasPoint, type DetectionView, type FaceSubject } from "./faces";
import { NO_MEMORY, chooseAuto, touchedPlace, type AutoMemory } from "./autoChoice";
import { ownReading, type OwnReading } from "./focusReading";
import { DepthReadings } from "./depthReadings";
import { hold, seen, type FocusTarget, type HeldTarget, type SeenTarget } from "./heldTarget";
import type { FocusMode, SettingsStore } from "./settings";

export type { FocusTarget, SeenTarget };

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Où mesurer, dans le canevas (de 0 à 1, origine en haut à gauche). */
export interface FocusArea {
  /** Point de mise au point. */
  point: CanvasPoint;
  /**
   * Zone large, ou toute la zone couverte par l'autofocus en zone automatique, rognée à cette couverture ;
   * null pour le point sélectif.
   */
  zone: Rect | null;
  /** Zone automatique : réglage de détection et échelle du cadre ; null pour les autres modes. */
  auto: DetectionView | null;
  /** Projection of the viewfinder, magnifier included (camera/viewfinder.ts, viewProjection); null before the first layout. */
  projection: readonly number[] | null;
}

const FOCUS_REFRESH_MS = 200;
/**
 * Attente maximale d'une image de la carte de profondeur avant la lecture : une garde si le rendu s'arrête,
 * large parce qu'une image peut prendre plus d'une seconde en rendu logiciel.
 */
const RENDER_WAIT_MS = 5000;

export class Autofocus {
  private readonly depth: DepthRenderer;
  /** Distance de mise au point en mètres. */
  private focusDistance = 5;
  /** AF-S : distance verrouillée par un toucher ou par une photo. */
  private isLocked = false;
  private suspended = false;
  private everyFrame = false;
  private pixels = new Float32Array(4);
  private readonly readings = new DepthReadings();
  /** False until a reading succeeds: the first one is made in AF-S too, to place the lens (camera/focusReading.ts). */
  private measuredOnce = false;
  private readonly listeners: (() => void)[] = [];
  /** Automatic area: what it keeps from one reading to the next (camera/autoChoice.ts). */
  private memory: AutoMemory = NO_MEMORY;
  /** A touch no reading has seen yet. */
  private pendingTouch = false;
  /** The place touched is to be dropped by the next reading that gets its image. */
  private pendingForget = false;
  private wasAuto = false;
  private focusTarget: HeldTarget | null = null;

  /**
   * settings : magasin de réglages (camera/settings.ts), où se lit le mode de mise au point ; focusArea : point ou zone
   * de mise au point, dans le canevas, loupe comprise.
   */
  constructor(
    private readonly scene: Scene,
    private readonly camera: Camera,
    private readonly ground: GroundInfo,
    private readonly settings: SettingsStore,
    private readonly focusArea: () => FocusArea,
    private readonly subjects: readonly FaceSubject[] = [],
  ) {
    this.depth = new DepthRenderer(scene, Constants.TEXTURETYPE_FLOAT, camera, false, Constants.TEXTURE_NEAREST_SAMPLINGMODE, true, "viseur-profondeur");
    this.depth.forceDepthWriteTransparentMeshes = true;
    const map = this.depth.getDepthMap();
    map.wrapU = Constants.TEXTURE_CLAMP_ADDRESSMODE;
    map.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
    this.applyRefreshRate();
    scene.customRenderTargets.push(map);
    // Squelettes à la pose de l'image avant la carte de profondeur du viseur (constat FMA-23 de l'audit, version
    // 0.3.66). Babylon.js 9.35.0 rend les cibles de scene.customRenderTargets, dont cette carte, avant de choisir
    // les maillages de l'image, où il recalcule les os (Scene.render, puis _evaluateActiveMeshes) : sans cela,
    // la carte montrait Sophia, le promeneur et le chien à leur place du moment, mais dans la pose de l'image
    // précédente, et la détection cherchait l'œil du chien sur une tête décalée d'une image. La carte de la
    // photo (camera/photo.ts, scene.enableDepthRenderer) est rendue après ce choix : elle n'avait pas ce retard.
    // L'observable est appelé deux fois par image (avant ces cibles, puis avant celles de la caméra) : seul le
    // premier appel compte, et rien pendant le calcul d'une photo, où la carte du viseur n'est pas rendue. Coût :
    // Babylon.js recalcule les os une seconde fois dans l'image (le report des nœuds animés sur les os les marque
    // modifiés) ; il n'est pas mesuré.
    let preparedFrame = -1;
    scene.onBeforeRenderTargetsRenderObservable.add(() => {
      if (this.suspended || scene.getFrameId() === preparedFrame) return;
      preparedFrame = scene.getFrameId();
      for (const skeleton of scene.skeletons) skeleton.prepare(true);
    });
    const engine = scene.getEngine();
    engine.onResizeObservable.add(() => {
      const width = engine.getRenderWidth();
      const height = engine.getRenderHeight();
      const size = map.getSize();
      if (width > 0 && height > 0 && (size.width !== width || size.height !== height)) {
        map.resize({ width, height });
        map.resetRefreshCounter();
      }
    });
    setInterval(() => {
      const reading = ownReading(this.mode(), this.measuredOnce);
      if (reading && !this.readings.measuring() && !this.suspended) void this.measure(undefined, reading);
    }, FOCUS_REFRESH_MS);
    // Passage en AF-S : l'objectif reste à la distance courante, sans verrou. Passage en AF-C : plus de verrou.
    settings.subscribe((changed) => {
      if (changed.has("focusMode") || changed.has("areaMode") || changed.has("detection")) this.forgetPlace();
      if (!changed.has("focusMode")) return;
      this.isLocked = false;
      this.notify();
    });
  }

  /** Carte de profondeur du viseur, pour la profondeur de champ. */
  depthMap(): RenderTargetTexture {
    return this.depth.getDepthMap();
  }

  /** La profondeur de champ du viseur lit la carte à chaque image. */
  setDepthEveryFrame(everyFrame: boolean): void {
    if (everyFrame === this.everyFrame) return;
    this.everyFrame = everyFrame;
    this.applyRefreshRate();
  }

  /** Mode de mise au point, réglé dans la fenêtre « Mise au point » et lu dans le magasin de réglages. */
  mode(): FocusMode {
    return this.settings.get("focusMode");
  }

  /** Distance de mise au point courante, en mètres. */
  distance(): number {
    return this.focusDistance;
  }

  /** AF-S : distance verrouillée. */
  locked(): boolean {
    return this.mode() === "single" && this.isLocked;
  }

  /**
   * What the automatic area focused on, where the viewfinder shows its place now, out of the canvas perhaps, or behind the
   * camera (point null); null in the other modes. In AF Servo, where the reading showed it (camera/heldTarget.ts).
   */
  target(): SeenTarget | null {
    const held = this.focusTarget;
    if (!held) return null;
    // AF-S reads nothing after a change of area mode: the target held is still the automatic area's (issue #311).
    const { auto, projection } = this.focusArea();
    if (!auto || !projection) return null;
    return seen(held, this.mode(), projection, this.camera.getViewMatrix(), this.camera.minZ);
  }

  /**
   * Toucher le viseur : en zone automatique, choisir le visage le plus proche du point touché ; en AF-S,
   * faire le point et verrouiller.
   */
  touch(): Promise<void> {
    this.pendingTouch = true;
    if (this.mode() === "single") return this.focusNow();
    return this.measure();
  }

  /** Toucher le viseur en AF-S, l'équivalent de la mi-course : mesure au point choisi, puis verrou. */
  focusNow(): Promise<void> {
    if (this.mode() !== "single") return this.readings.settled();
    return this.measure(() => {
      if (this.mode() === "single") this.isLocked = true;
    });
  }

  /** Mesure immédiate (au déclenchement, sans verrou) ; faux si elle n'a pas abouti. */
  async measureNow(): Promise<boolean> {
    let measured = false;
    await this.measure(() => {
      measured = true;
    });
    return measured;
  }

  /** Photo prise en AF-S sans verrou : l'objectif a fait le point au déclenchement, la distance est verrouillée. */
  lockAt(distance: number): void {
    if (this.mode() !== "single") return;
    this.focusDistance = distance;
    this.measuredOnce = true;
    this.isLocked = true;
    this.notify();
  }

  /**
   * Comme au chargement : plus de verrou ni de sujet suivi, et une nouvelle mesure, en AF-S aussi. Après les mesures en
   * cours : celle d'un toucher verrouillerait encore.
   */
  restart(): void {
    void this.readings.inTurn(() => {
      this.isLocked = false;
      this.pendingTouch = false;
      this.wasAuto = false;
      this.measuredOnce = false;
      this.notify();
    });
  }

  /**
   * The place touched is no longer focused; what the viewfinder shows stays. Applied by the next reading before it
   * chooses, not queued after the readings under way: queued, it would drop the place of a touch made after this call.
   */
  forgetPlace(): void {
    this.pendingForget = true;
  }

  /** Fin des mesures en cours (avant le déclenchement). */
  settled(): Promise<void> {
    return this.readings.settled();
  }

  /** Appelé quand la distance, le mode ou le verrou changent. */
  onChange(listener: () => void): void {
    this.listeners.push(listener);
  }

  /** Pendant le calcul d'une photo, qui a sa propre carte de profondeur : plus de rendu ni de mesure. */
  suspend(): void {
    if (this.suspended) return;
    this.suspended = true;
    const targets = this.scene.customRenderTargets;
    const index = targets.indexOf(this.depthMap());
    if (index >= 0) targets.splice(index, 1);
  }

  resume(): void {
    if (!this.suspended) return;
    this.suspended = false;
    const map = this.depthMap();
    if (!this.scene.customRenderTargets.includes(map)) this.scene.customRenderTargets.push(map);
    this.applyRefreshRate();
  }

  private applyRefreshRate(): void {
    // 0 : rendue une fois, puis seulement après resetRefreshCounter() (Babylon.js, ObjectRenderer).
    this.depthMap().refreshRate = this.everyFrame ? 1 : RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
  }

  /**
   * Reads the distance at the chosen point, after the readings under way; done is called if the reading succeeded.
   * reading: "rest" for the first reading in AF-S (camera/focusReading.ts).
   */
  private measure(done?: () => void, reading: OwnReading = "focus"): Promise<void> {
    return this.readings.inTurn(async () => {
      // A touch or a photo queued before this reading has placed the lens: its distance stays.
      if (reading === "rest" && ownReading(this.mode(), this.measuredOnce) !== "rest") return;
      const result = await this.read(reading);
      if (result === null) return;
      this.focusDistance = result.distance;
      this.focusTarget = result.target;
      this.measuredOnce = true;
      done?.();
      this.notify();
    });
  }

  /**
   * Distance de mise au point, lue dans une image rendue après la demande (la projection a pu changer avec la
   * loupe) : au point choisi, plus petite distance de la zone large, ou zone automatique (au point de mise au
   * point, sans choisir de sujet, pour la première lecture en AF-S). Null si la lecture échoue.
   */
  private async read(reading: OwnReading): Promise<{ distance: number; target: HeldTarget | null } | null> {
    if (!(await this.freshImage())) return null;
    // A copy, taken before any wait: the view of the image read, though the camera may turn while its pixels come.
    const viewMatrix = this.camera.getViewMatrix().clone();
    const size = this.depthMap().getSize();
    if (!size.width || !size.height) return null;
    if (this.pendingForget) {
      this.pendingForget = false;
      this.memory = { ...this.memory, place: null };
    }
    const area = this.focusArea();
    if (!area.auto || reading === "rest") {
      this.wasAuto = false;
      // A touch made outside the automatic area leaves no place to keep there.
      if (reading === "focus") this.pendingTouch = false;
      const zone = area.auto ? null : area.zone;
      const distance = zone ? ((await this.nearestIn(zone))?.distance ?? null) : await this.depthAt(area.point);
      return distance === null ? null : { distance, target: null };
    }
    // Taken with the focus point: a touch made while the pixels come is for the next reading.
    const touched = this.pendingTouch;
    this.pendingTouch = false;
    const found = await this.readAuto(area, area.auto, viewMatrix, touched);
    if (!found) this.pendingTouch ||= touched;
    return found && { distance: found.distance, target: area.projection && hold(found.target, found.distance, area.projection, viewMatrix) };
  }

  /** Zone automatique : le choix (camera/autoChoice.ts), puis sa distance et son repère. */
  private async readAuto(area: FocusArea, view: DetectionView, viewMatrix: Matrix, touched: boolean): Promise<{ distance: number; target: FocusTarget } | null> {
    if (!this.wasAuto) {
      this.wasAuto = true;
      this.memory = NO_MEMORY;
    }
    // A copy: Babylon.js rewrites its matrix in place when the view changes, and the detection waits for pixels.
    const projection = this.camera.getProjectionMatrix().clone();
    const faces = await detectFaces(this.subjects, viewMatrix, projection, this.camera.minZ, view, (p) =>
      this.depthsAround(p),
    );
    const lens = Array.from(projection.asArray());
    const { choice, memory } = chooseAuto(this.memory, {
      faces,
      view,
      point: area.point,
      touched,
      projection: lens,
      viewMatrix,
      minZ: this.camera.minZ,
    });
    if (choice.kind === "point") {
      const distance = await this.depthAt(choice.point);
      if (distance === null) return null;
      this.memory = choice.keep ? { faceId: null, place: touchedPlace(choice.point, distance, lens, viewMatrix) } : memory;
      return { distance, target: { kind: "point", point: choice.point, size: 0 } };
    }
    this.memory = memory;
    if (choice.kind === "face") {
      const { face } = choice;
      // Repère autour de l'œil (0,8 écart des yeux) ou du visage (2,5 écarts) : tailles choisies pour l'affichage.
      return {
        distance: face.distance,
        target: { kind: face.target, id: face.id, point: face.point, size: face.spacing * (face.target === "eye" ? 0.8 : 2.5) },
      };
    }
    const nearest = area.zone ? await this.nearestIn(area.zone) : null;
    return nearest ? { distance: nearest.distance, target: { kind: "nearest", point: nearest.at, size: 0 } } : null;
  }

  /**
   * Depth (z of the camera, in metres) of what is seen at the point of the canvas, read in an image of the map rendered
   * after the call, for the balance indicator (ui/balance.ts, finding PHY-17). The measures do not wait for it (issue
   * #288). Null while a photo is computed, or if the reading fails.
   */
  depthUnder(point: CanvasPoint): Promise<number | null> {
    return this.readings.aside(async () => ((await this.freshImage()) ? this.depthAt(point, new Float32Array(4)) : null));
  }

  /** Distance au point donné du canevas ; sur le fond à 360°, distance du plan du sol le long du rayon. */
  private async depthAt(point: CanvasPoint, buffer?: Float32Array): Promise<number | null> {
    const found = await this.nearestIn({ left: point.x, right: point.x, top: point.y, bottom: point.y }, buffer);
    return found?.distance ?? null;
  }

  /**
   * Valeurs brutes de la carte (z dans le repère de la caméra, en mètres) sur les 3 × 3 pixels centrés sur le
   * point du canevas, rognés au bord de la carte, pour la détection des yeux (camera/faces.ts). Null si la
   * lecture échoue.
   */
  private async depthsAround(point: CanvasPoint): Promise<number[] | null> {
    const map = this.depthMap();
    const { width: W, height: H } = map.getSize();
    if (!W || !H) return null;
    const cx = Math.min(W - 1, Math.max(0, Math.round(point.x * (W - 1))));
    const cy = Math.min(H - 1, Math.max(0, Math.round((1 - point.y) * (H - 1))));
    const x0 = Math.max(0, cx - 1);
    const y0 = Math.max(0, cy - 1);
    const w = Math.min(W - 1, cx + 1) - x0 + 1;
    const h = Math.min(H - 1, cy + 1) - y0 + 1;
    const pixels = this.measureBuffer(w * h * 4);
    try {
      await map.readPixels(0, 0, pixels, true, false, x0, y0, w, h);
    } catch {
      return null;
    }
    const values: number[] = [];
    for (let i = 0; i < w * h; i++) {
      const z = pixels[i * 4];
      if (z > this.camera.minZ) values.push(z);
    }
    return values;
  }

  /**
   * Plus petite distance d'un rectangle du canevas, et son emplacement. Sur le fond à 360°, chaque pixel prend
   * la distance du plan du sol le long de son rayon. Null si la lecture échoue. buffer: see measureBuffer.
   */
  private async nearestIn(rect: Rect, buffer?: Float32Array): Promise<{ distance: number; at: CanvasPoint } | null> {
    const map = this.depthMap();
    const { width: W, height: H } = map.getSize();
    if (!W || !H) return null;
    // Rectangle à lire, en pixels de la carte ; les lignes de la carte commencent en bas.
    const column = (x: number) => Math.min(W - 1, Math.max(0, Math.round(x * (W - 1))));
    const row = (y: number) => Math.min(H - 1, Math.max(0, Math.round((1 - y) * (H - 1))));
    const x0 = column(rect.left);
    const x1 = column(rect.right);
    const y0 = row(rect.bottom);
    const y1 = row(rect.top);
    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;
    const pixels = buffer ?? this.measureBuffer(w * h * 4);
    try {
      await map.readPixels(0, 0, pixels, true, false, x0, y0, w, h);
    } catch {
      // Lecture impossible pendant un changement de taille : on garde la distance précédente.
      return null;
    }
    const upInCamera = Vector3.TransformNormal(Vector3.Up(), this.camera.getViewMatrix());
    const projection = this.camera.getProjectionMatrix();
    const single = w === 1 && h === 1;
    let nearest = Infinity;
    let at: CanvasPoint = { x: rect.left, y: rect.top };
    // Distances égales à 5 mm près (le sol en bas du cadre, appareil horizontal) : le point le plus proche du
    // centre du rectangle, pour un repère lisible.
    const cx = (rect.left + rect.right) / 2;
    const cy = (rect.top + rect.bottom) / 2;
    const offCenter = (p: CanvasPoint) => (p.x - cx) ** 2 + (p.y - cy) ** 2;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const point = single ? { x: rect.left, y: rect.top } : { x: (x0 + i) / Math.max(1, W - 1), y: 1 - (y0 + j) / Math.max(1, H - 1) };
        const z = depthOrGround(pixels[(j * w + i) * 4], this.camera.minZ, projection, upInCamera, this.ground, point);
        if (z > 0 && (z < nearest - 0.005 || (z <= nearest + 0.005 && offCenter(point) < offCenter(at)))) {
          nearest = Math.min(nearest, z);
          at = point;
        }
      }
    }
    return Number.isFinite(nearest) ? { distance: nearest, at } : null;
  }

  /**
   * Buffer of the measures, kept from one to the next: a wide area holds many pixels. Only for the measures, which read
   * one after the other: a reading made aside would overwrite it before it is used.
   */
  private measureBuffer(length: number): Float32Array {
    if (this.pixels.length !== length) this.pixels = new Float32Array(length);
    return this.pixels;
  }

  /** Waits for an image of the map rendered after the call; false during a photo, or if none came in time. */
  private async freshImage(): Promise<boolean> {
    if (this.suspended) return false;
    this.depthMap().resetRefreshCounter();
    return (await this.nextRender()) && !this.suspended;
  }

  /** Attend la fin de la prochaine image ; faux si aucune image n'a été rendue à temps. */
  private nextRender(): Promise<boolean> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.scene.onAfterRenderObservable.remove(observer);
        resolve(false);
      }, RENDER_WAIT_MS);
      const observer = this.scene.onAfterRenderObservable.addOnce(() => {
        clearTimeout(timer);
        resolve(true);
      });
    });
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}
