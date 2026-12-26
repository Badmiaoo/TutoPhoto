// Panneau du boîtier virtuel : molettes (ouverture, vitesse, ISO, focale), indicateur d'exposition, boîtier de
// référence, aperçu, mise au point, mode de déclenchement et loupe ; il tient ces parties ensemble, les met à jour quand
// un réglage change, et dit aux autres modules (déclencheur, indicateur d'équilibre, vue de dessus, autofocus) les
// réglages courants et où est le point de mise au point.
// Découpé à la version 0.4.21 (Sujet 52 du plan de corrections, refonte 7 du rapport d'architecture, constat ARC-02 de
// l'audit), sans changer ce qu'il fait : l'état, des fonctions des réglages, dans ui/panel/state.ts ; la vue du viseur
// (cadre, champ de vue, point de mise au point, zone couverte par l'autofocus, grille) dans ui/panel/view.ts ; la loupe
// dans ui/panel/loupe.ts ; une fenêtre par fichier, avec son bouton : ui/panel/bodyDialog.ts, previewDialog.ts,
// focusDialog.ts, releaseDialog.ts et exposureDialog.ts. Les textes fixes des fenêtres sont posés par l'attribut
// data-texte de la page (ui/pageTexts.ts).
// L'aperçu d'exposition multiplie la lumière de la scène par 2^écart (écart en IL, camera/exposure.ts),
// avant l'affichage ; sans courbe de tons, ce qui dépasse le blanc est écrêté.
// Réglages, valeurs de départ et mémoire du navigateur : camera/settings.ts (magasin de réglages, version 0.4.9). Le
// panneau y lit les réglages et y écrit ce que l'on choisit ; il se met à jour par son abonnement (settingsChanged).

import type { Engine } from "@babylonjs/core/Engines/engine";
import type { Scene } from "@babylonjs/core/scene";
import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { BODY } from "../camera/bodies";
import { FOCAL_LENGTHS, SCALES, apertureValue, isoLabel, isoValue } from "../camera/exposure";
import type { ResolvedExposure } from "../camera/exposureModes";
import type { ViewfinderNoise } from "../camera/noise";
import type { ViewfinderDepthOfField } from "../camera/viewfinderDof";
import type { Autofocus, FocusArea, Rect } from "../camera/autofocus";
import type { SettingKey, Settings, SettingsStore } from "../camera/settings";
import type { BalanceIndicator } from "./balance";
import { t, type MessageKey } from "../texts";
import { currentSettings, dialLabel, limitText, previewShows, resolvedExposure, type CurrentSettings, type Dial } from "./panel/state";
import { ViewfinderView, type Point } from "./panel/view";
import { ViewfinderLoupe } from "./panel/loupe";
import { BodyDialog } from "./panel/bodyDialog";
import { PreviewDialog } from "./panel/previewDialog";
import { FocusDialog } from "./panel/focusDialog";
import { ReleaseDialog } from "./panel/releaseDialog";
import { ExposureDialog } from "./panel/exposureDialog";

export type { CurrentSettings } from "./panel/state";

/**
 * Ce que chaque réglage met à jour quand il change (settingsChanged) : tout le panneau ; le seul mode de
 * déclenchement ; la seule mise au point, puis la vue ; rien (affichage de l'écran de revue, ui/reviewInfo.ts). Les
 * mêmes mises à jour qu'avant le magasin de réglages, fenêtre par fenêtre.
 */
const REFRESH: Record<SettingKey, "panel" | "release" | "focus" | "none"> = {
  aperture: "panel",
  shutter: "panel",
  iso: "panel",
  focalIndex: "panel",
  exposureMode: "panel",
  compensation: "panel",
  autoIso: "panel",
  maxIso: "panel",
  minShutter: "panel",
  focusMode: "focus",
  areaMode: "focus",
  detection: "focus",
  release: "release",
  timerDelay: "release",
  // Les noms affichés refont tous les textes de la page, par main.ts (applyTexts), qui refait aussi le panneau.
  names: "none",
  previewAll: "panel",
  previewBrightness: "panel",
  previewNoise: "panel",
  previewDepthOfField: "panel",
  previewBalance: "panel",
  grid: "panel",
  // La tenue de l'appareil (version 1.1.0) ne change que les photos suivantes.
  tripod: "none",
  reviewDisplay: "none",
};

/**
 * Effet de chaque bouton de molette, « − » puis « + », pour son nom accessible et son infobulle (constat INT-16 de
 * l'audit, version 0.4.7). Voir step() : « + » augmente le nombre f, la durée de pose, l'ISO et la focale.
 */
const DIAL_EFFECTS: Record<Dial, { decrease: MessageKey; increase: MessageKey }> = {
  aperture: { decrease: "apertureDecrease", increase: "apertureIncrease" },
  shutter: { decrease: "shutterDecrease", increase: "shutterIncrease" },
  iso: { decrease: "isoDecrease", increase: "isoIncrease" },
  focal: { decrease: "focalDecrease", increase: "focalIncrease" },
};
/** Avec l'ISO auto, les boutons de la molette « ISO auto » changent la valeur choisie (relecture de la version 0.4.7, R1). */
const AUTO_ISO_EFFECTS: { decrease: MessageKey; increase: MessageKey } = { decrease: "isoDecreaseAuto", increase: "isoIncreaseAuto" };

interface PanelElements {
  panel: HTMLElement;
  frame: HTMLElement;
  /** Conteneur des lignes de la grille de cadrage, dans le cadre du viseur. */
  grid: HTMLElement;
  meterNeedle: HTMLElement;
  meterValue: HTMLElement;
  bodyButton: HTMLButtonElement;
  bodyDialog: HTMLDialogElement;
  previewButton: HTMLButtonElement;
  previewDialog: HTMLDialogElement;
  previewBadge: HTMLElement;
  loupeButton: HTMLButtonElement;
  loupeBadge: HTMLElement;
  afButton: HTMLButtonElement;
  afDialog: HTMLDialogElement;
  releaseButton: HTMLButtonElement;
  releaseDialog: HTMLDialogElement;
  exposureDialog: HTMLDialogElement;
  afBadge: HTMLElement;
  focusMarker: HTMLElement;
  afCoverage: HTMLElement;
  focusHint: HTMLElement;
}

export class CameraPanel {
  private balance: BalanceIndicator | null = null;
  private dof: ViewfinderDepthOfField | null = null;
  private autofocus: Autofocus | null = null;
  private readonly viewListeners: (() => void)[] = [];
  /** Faux pendant le calcul d'une photo, qui a sa propre projection : la loupe n'y touche pas. */
  private enabled = true;
  private readonly loupe: ViewfinderLoupe;
  private readonly view: ViewfinderView;
  private readonly focus: FocusDialog;
  private readonly release: ReleaseDialog;
  private readonly exposure: ExposureDialog;
  private readonly bodyDialog: BodyDialog;
  private readonly preview: PreviewDialog;

  constructor(
    private readonly engine: Engine,
    private readonly scene: Scene,
    camera: UniversalCamera,
    private readonly el: PanelElements,
    private readonly noise: ViewfinderNoise,
    /** Magasin de réglages (camera/settings.ts), relu dans la mémoire du navigateur avant le panneau. */
    private readonly settings: SettingsStore,
    /** Luminosité de la scène, en IL à ISO 100, que la scène porte (scene.ts, PARK.ev100 ; version 0.4.22). */
    private readonly sceneEv100: number,
  ) {
    this.loupe = new ViewfinderLoupe(engine, camera, { button: el.loupeButton, badge: el.loupeBadge });
    this.view = new ViewfinderView(engine, camera, { frame: el.frame, grid: el.grid, afCoverage: el.afCoverage }, settings, this.loupe);
    el.loupeButton.addEventListener("click", () => this.cycleLoupe());
    // Chaque fenêtre écoute son bouton et ses choix, qu'elle écrit dans le magasin ; l'affichage suit par l'abonnement.
    this.focus = new FocusDialog(
      { button: el.afButton, dialog: el.afDialog, badge: el.afBadge, marker: el.focusMarker, hint: el.focusHint },
      settings,
    );
    this.release = new ReleaseDialog({ button: el.releaseButton, dialog: el.releaseDialog }, settings);
    this.exposure = new ExposureDialog({ meterNeedle: el.meterNeedle, meterValue: el.meterValue, dialog: el.exposureDialog }, settings);
    for (const button of el.panel.querySelectorAll<HTMLButtonElement>("button[data-dial]")) {
      button.addEventListener("click", () => this.step(button.dataset.dial as Dial, Number(button.dataset.step)));
    }
    this.bodyDialog = new BodyDialog({ button: el.bodyButton, dialog: el.bodyDialog }, settings);
    this.preview = new PreviewDialog({ button: el.previewButton, dialog: el.previewDialog, badge: el.previewBadge }, settings);
    settings.subscribe((changed) => this.settingsChanged(changed));
    engine.onResizeObservable.add(() => this.applyView());
    this.update();
  }

  /** Abonnement au magasin de réglages : les mises à jour que demandent les réglages changés (REFRESH). */
  private settingsChanged(changed: ReadonlySet<SettingKey>): void {
    const kinds = new Set([...changed].map((key) => REFRESH[key]));
    // update() refait aussi la mise au point, le mode de déclenchement et la vue.
    if (kinds.has("panel")) {
      this.update();
      return;
    }
    if (kinds.has("release")) this.release.update();
    if (kinds.has("focus")) {
      this.updateFocus();
      // La zone couverte peut changer avec le mode de zone (EOS R50, afCoverageAuto) : applyView la redessine, y
      // ramène le point et prévient les écouteurs.
      if (changed.has("areaMode")) this.applyView();
      else for (const listener of this.viewListeners) listener();
    }
  }

  applyTexts(): void {
    this.update();
  }

  current(): CurrentSettings {
    if (!this.view.frame()) this.applyView();
    return currentSettings(this.settings.all(), this.view.frame()!, this.sceneEv100);
  }

  /** Indicateur d'équilibre, créé après le panneau. */
  attachBalance(balance: BalanceIndicator): void {
    this.balance = balance;
    this.update();
  }

  /** Rapport entre l'image réelle et l'image affichée : 2^écart quand l'aperçu de la luminosité est coupé. */
  displayGain(): number {
    const s = this.settings.all();
    return previewShows(s).brightness ? 1 : 2 ** resolvedExposure(s, this.sceneEv100).offset;
  }

  /** Autofocus du viseur, créé après le panneau (il lit le point de mise au point, et son mode dans le magasin). */
  attachAutofocus(autofocus: Autofocus): void {
    this.autofocus = autofocus;
    autofocus.onChange(() => this.updateFocus());
    this.updateFocus();
  }

  /** Profondeur de champ du viseur, créée après le panneau (elle lit le point de mise au point). */
  attachDepthOfField(dof: ViewfinderDepthOfField): void {
    this.dof = dof;
    this.update();
  }

  /** Point de mise au point dans le cadre complet (de 0 à 1, origine en haut à gauche). */
  focusPointInFrame(): Point {
    return this.view.focusPointInFrame();
  }

  /** Point de mise au point dans le canevas (de 0 à 1, origine en haut à gauche), loupe comprise. */
  focusOnCanvas(): Point {
    return this.view.focusOnCanvas();
  }

  /**
   * Point du canevas (de 0 à 1, origine en haut à gauche), loupe comprise, vers le point du cadre complet qu'il montre :
   * l'inverse de focusOnCanvas (ui/panel/view.ts). Pour le point visé de la zone automatique, où la photo mesure le
   * bruit du bulletin (ui/shutter.ts, version 0.4.20).
   */
  canvasToFrame(point: Point): Point {
    return this.view.canvasToFrame(point);
  }

  /**
   * Point et zone de mise au point dans le canevas, loupe comprise : zone large rognée à la zone couverte par
   * l'autofocus, ou toute cette zone et le réglage de détection en zone automatique.
   */
  focusArea(): FocusArea {
    return this.view.focusArea();
  }

  /** Zone couverte par l'autofocus dans le canevas (fractions), loupe comprise ; null avant la première mise en page. */
  coverageOnCanvas(): Rect | null {
    return this.view.coverageOnCanvas();
  }

  /** Taille de la zone large dans le canevas (fractions de sa largeur et de sa hauteur) ; null pour un point. */
  zoneOnCanvas(): { width: number; height: number } | null {
    return this.view.zoneOnCanvas();
  }

  /** Appelé à chaque changement du viseur (taille, focale, boîtier, loupe). */
  onViewChange(listener: () => void): void {
    this.viewListeners.push(listener);
  }

  /**
   * Point de mise au point choisi, dans le cadre complet : ramené dans la zone couverte par l'autofocus (le plus
   * près du point touché), puis la loupe se centre dessus ; en AF-S, le toucher fait le point. Renvoie le point
   * retenu.
   */
  setFocusPoint(point: Point): Point {
    this.view.setFocusPoint(point);
    this.applyView();
    void this.autofocus?.touch();
    return this.view.focusPointInFrame();
  }

  /** Vue de départ : point de mise au point au centre, sans loupe ; l'autofocus n'est pas appelé (il verrouillerait). */
  resetView(): void {
    this.view.setFocusPoint({ x: 0.5, y: 0.5 });
    this.loupe.off();
    this.applyView();
  }

  /** Remet la projection du viseur (et la loupe) après le calcul d'une photo, qui la remplace. */
  restoreView(): void {
    this.applyView();
  }

  /** Point touché dans le cadre affiché (de 0 à 1) vers le point correspondant du cadre complet. */
  displayedToFrame(point: Point): Point {
    return this.view.displayedToFrame(point);
  }

  /** Point du cadre complet vers sa position dans le cadre affiché (hors de 0 à 1 s'il n'est pas visible). */
  frameToDisplayed(point: Point): Point {
    return this.view.frameToDisplayed(point);
  }

  /** Faux pendant le calcul d'une photo. */
  isEnabled(): boolean {
    return this.enabled;
  }

  /** Grise les réglages pendant le calcul d'une photo. */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    for (const button of this.el.panel.querySelectorAll<HTMLButtonElement>("button")) button.disabled = !enabled;
    // Les molettes que l'appareil règle lui-même (vitesse en A, ouverture en S) restent grisées.
    if (enabled) this.update();
  }

  private body() {
    return BODY;
  }

  /** « + » augmente la valeur affichée : nombre f, durée de pose, ISO, focale. */
  private step(dial: Dial, delta: number): void {
    const clamp = (value: number, size: number) => Math.min(size - 1, Math.max(0, value));
    const s = this.settings.all();
    // En S, l'appareil choisit l'ouverture ; en A, la vitesse.
    if (dial === "aperture" && s.exposureMode !== "S") this.settings.set({ aperture: clamp(s.aperture + delta, SCALES.aperture) });
    // L'échelle des vitesses va de 30 s à 1/4000 s : une pose plus longue est un indice plus petit.
    if (dial === "shutter" && s.exposureMode !== "A") this.settings.set({ shutter: clamp(s.shutter - delta, SCALES.shutter) });
    if (dial === "iso") this.settings.set({ iso: clamp(s.iso + delta, SCALES.iso) });
    if (dial === "focal") this.settings.set({ focalIndex: clamp(s.focalIndex + delta, FOCAL_LENGTHS.length) });
    // Au bout d'une échelle, rien ne change et le magasin ne prévient personne : le panneau est redessiné quand même,
    // comme avant le magasin de réglages, et la valeur récrite dans sa zone vivante (relecture de la version 0.4.9, R3).
    if (this.settings.all() === s) this.update();
  }

  /** Les quatre molettes : nom, valeur retenue, valeur réglée par l'appareil ou qui clignote, boutons et leur effet. */
  private updateDials(s: Settings, resolved: ResolvedExposure): void {
    const tr = t;
    for (const dial of ["aperture", "shutter", "iso", "focal"] as const) {
      const box = this.el.panel.querySelector<HTMLElement>(`[data-box="${dial}"]`);
      if (!box) continue;
      const byCamera = (dial === "aperture" && s.exposureMode === "S") || (dial === "shutter" && s.exposureMode === "A");
      const name = dial === "iso" && s.autoIso ? tr("isoAuto") : byCamera ? `${tr(dial)} (${tr("setByCamera")})` : tr(dial);
      box.querySelector(".dial-name")!.textContent = name;
      const output = box.querySelector("output")!;
      output.textContent = dialLabel(dial, resolved.settings, s.focalIndex);
      output.classList.toggle("by-camera", byCamera || (dial === "iso" && resolved.isoAltered));
      output.classList.toggle("flashing", resolved.flashing === dial);
      output.title =
        dial === "iso" && resolved.isoAltered ? `${tr("isoChosen")}\u00a0: ${isoLabel(s.iso)}` : resolved.flashing === dial ? limitText(s, resolved) : "";
      for (const button of box.querySelectorAll<HTMLButtonElement>("button[data-step]")) button.disabled = !this.enabled || byCamera;
      // Nom et infobulle : la molette, le signe affiché, puis l'effet (constat INT-16 de l'audit, version 0.4.7). Les
      // signes ne changent pas : « + » augmente le nombre affiché pour les quatre molettes.
      const effects = dial === "iso" && s.autoIso ? AUTO_ISO_EFFECTS : DIAL_EFFECTS[dial];
      for (const [step, sign, effect] of [["-1", "decrease", effects.decrease], ["1", "increase", effects.increase]] as const) {
        const button = box.querySelector<HTMLButtonElement>(`[data-step="${step}"]`)!;
        const text = `${name}, ${tr(sign)}\u00a0: ${tr(effect)}`;
        button.setAttribute("aria-label", text);
        button.title = text;
      }
    }
  }

  /**
   * Tout le panneau, dans l'ordre d'avant le découpage : molettes, loupe, mise au point, mode de déclenchement,
   * indicateur et fenêtre « Exposition », aperçu dans le viseur (luminosité, bruit, profondeur de champ, indicateur
   * d'équilibre) et sa fenêtre, boîtier de référence, puis la vue.
   */
  private update(): void {
    const s = this.settings.all();
    const resolved = resolvedExposure(s, this.sceneEv100);
    this.updateDials(s, resolved);
    this.loupe.applyTexts();
    this.updateFocus();
    this.release.update();
    this.exposure.update(resolved);
    // Aperçu de la luminosité coupé : exposition correcte quels que soient les réglages.
    const shows = previewShows(s);
    this.scene.imageProcessingConfiguration.exposure = shows.brightness ? 2 ** resolved.offset : 1;
    this.noise.setEnabled(shows.noise);
    this.dof?.setEnabled(shows.depthOfField);
    this.balance?.setEnabled(shows.balance);
    this.preview.update();
    this.bodyDialog.update();
    this.applyView();
  }

  /**
   * Cadre du viseur et champ de vue, loupe et grille (ui/panel/view.ts), puis le bruit et la profondeur de champ du
   * viseur, le cadre et la zone couverte à l'écran, et les écouteurs.
   */
  private applyView(): void {
    const frame = this.view.layout(this.enabled);
    if (!frame) return;
    const body = this.body();
    const s = this.settings.all();
    const resolved = resolvedExposure(s, this.sceneEv100);
    const zoom = this.loupe.zoom();
    // Bruit du viseur : chaque pixel du cadre regroupe effectivePixels / (largeur × hauteur × grossissement²)
    // photosites, compté par pixel calculé, ou par pixel CSS quand un pixel calculé compte moins d'un photosite de
    // rouge ou de bleu (loupe, à une densité supérieure à 1 : viewfinderNoiseGrid, camera/noiseModel.ts).
    const gain = previewShows(s).brightness ? 1 : 2 ** resolved.offset;
    this.noise.update(body, isoValue(resolved.settings.iso), frame.width * frame.height * zoom ** 2, this.engine.getHardwareScalingLevel(), gain);
    // Profondeur de champ : pixels du canevas par millimètre de capteur, loupe comprise.
    this.dof?.update({
      focalMm: FOCAL_LENGTHS[s.focalIndex],
      aperture: apertureValue(resolved.settings.aperture),
      pixelsPerMm: (Math.max(frame.width, frame.height) / body.sensorWidthMm) * zoom,
    });
    this.view.place();
    for (const listener of this.viewListeners) listener();
  }

  /** Crans successifs de la loupe (ui/panel/loupe.ts), puis la vue, qui l'applique. */
  private cycleLoupe(): void {
    if (!this.view.frame()) this.applyView();
    this.loupe.next(this.view.frame()!, this.body());
    this.applyView();
  }

  /** Bouton et fenêtre « Mise au point », consigne, pastille et repère du viseur (ui/panel/focusDialog.ts). */
  private updateFocus(): void {
    this.focus.update(this.autofocus);
  }
}
