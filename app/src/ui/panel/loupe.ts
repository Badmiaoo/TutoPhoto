// Loupe du viseur (sortie de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de corrections, refonte 7 du
// rapport d'architecture, constat ARC-02 de l'audit). Décision du 9 novembre 2026 : elle grossit l'image autour du point
// de mise au point, jusqu'à 100 % (un pixel CSS pour un photosite depuis la version 0.3.52, zoomAt), comme la fonction
// de grossissement des hybrides. Elle ne change que l'affichage : la photo couvre toujours tout le cadre.
// Elle tient son cran, son grossissement et le centre de la zone grossie ; la vue du viseur (ui/panel/view.ts) les lit
// pour passer d'un point du cadre au canevas, et lui demande sa projection (apply) à chaque mise en page.

import type { Engine } from "@babylonjs/core/Engines/engine";
import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import type { FreeCameraTouchInput } from "@babylonjs/core/Cameras/Inputs/freeCameraTouchInput";
import { Matrix } from "@babylonjs/core/Maths/math.vector";
import { sensorPixels, type Body } from "../../camera/bodies";
import type { Frame } from "../../camera/viewfinder";
import { windowProjection } from "../../camera/optics";
import { t } from "../../texts";
import type { Point } from "./view";

/** Grossissements de la loupe, en fraction de la vue à 100 % ; un cran trop proche de 1 est sauté. */
const LOUPE_LEVELS = [0.5, 1] as const;
const LOUPE_MIN_ZOOM = 1.25;

/** Bouton « Loupe » du panneau et pastille du viseur qui dit le grossissement. */
export interface LoupeElements {
  button: HTMLButtonElement;
  badge: HTMLElement;
}

export class ViewfinderLoupe {
  /** Cran de la loupe dans LOUPE_LEVELS ; -1 : pas de loupe. */
  private level = -1;
  private zoomValue = 1;
  /** Centre de la zone grossie, en coordonnées normalisées du canevas (de -1 à 1, y vers le haut). */
  private centerValue: Point = { x: 0, y: 0 };
  private readonly baseAngularSensibility: number;
  private readonly baseTouchSensibility: number | null;

  constructor(
    private readonly engine: Engine,
    private readonly camera: UniversalCamera,
    private readonly el: LoupeElements,
  ) {
    this.baseAngularSensibility = camera.angularSensibility;
    const touch = camera.inputs.attached["touch"] as FreeCameraTouchInput | undefined;
    this.baseTouchSensibility = touch ? touch.touchAngularSensibility : null;
  }

  /** Grossissement de l'image du viseur : 1 sans loupe. */
  zoom(): number {
    return this.zoomValue;
  }

  /** Centre de la zone grossie, en coordonnées normalisées du canevas (de -1 à 1, y vers le haut). */
  center(): Point {
    return this.centerValue;
  }

  /** Infobulle du bouton « Loupe ». */
  applyTexts(): void {
    this.el.button.title = t("loupeHelp");
  }

  /** Grossissement de la loupe au cran donné : 100 % = définition du capteur / grand côté du cadre. */
  private zoomAt(level: number, frame: Frame, body: Body): number {
    // 100 % : un photosite par pixel CSS. Le cadre est mesuré en pixels calculés ; à la densité de l'écran (version
    // 0.3.52), un pixel CSS en compte 1 / niveau de mise à l'échelle.
    const cssLong = Math.max(frame.width, frame.height) * this.engine.getHardwareScalingLevel();
    const full = sensorPixels(body).long / cssLong;
    return Math.max(1, LOUPE_LEVELS[level] * full);
  }

  /** Cran suivant : pas de loupe, 50 % (si assez grossi), 100 %, puis retour sans loupe ; la vue l'applique ensuite. */
  next(frame: Frame, body: Body): void {
    let next = this.level + 1;
    while (next < LOUPE_LEVELS.length - 1 && this.zoomAt(next, frame, body) < LOUPE_MIN_ZOOM) next++;
    this.level = next >= LOUPE_LEVELS.length ? -1 : next;
  }

  /** Plus de loupe ; la vue l'applique ensuite. */
  off(): void {
    this.level = -1;
  }

  /**
   * Projection du viseur grossie autour du point visé (target, en coordonnées normalisées du canevas) : x' = (x − centre)
   * × grossissement, soit m0 et m5 multipliés et m8, m9 décalés (camera/optics.ts, windowProjection). La zone grossie
   * reste dans le cadre. Le bouton, la pastille et la vitesse de rotation suivent le cran.
   */
  apply(frame: Frame, body: Body, canvasSize: { width: number; height: number }, target: Point): void {
    const tr = t;
    this.camera.unfreezeProjectionMatrix();
    this.zoomValue = this.level < 0 ? 1 : this.zoomAt(this.level, frame, body);
    const touch = this.camera.inputs.attached["touch"] as FreeCameraTouchInput | undefined;
    // On tourne plus lentement quand l'image est grossie.
    this.camera.angularSensibility = this.baseAngularSensibility * this.zoomValue;
    if (touch && this.baseTouchSensibility !== null) touch.touchAngularSensibility = this.baseTouchSensibility * this.zoomValue;
    const percent = this.level < 0 ? 0 : Math.round(LOUPE_LEVELS[this.level] * 100);
    this.el.button.textContent = this.level < 0 ? tr("loupe") : `${tr("loupe")} ${percent}${tr("percent")}`;
    this.el.button.setAttribute("aria-pressed", String(this.level >= 0));
    this.el.badge.hidden = this.level < 0;
    this.el.badge.textContent = `${tr("loupe")} ${percent}${tr("percent")}`;
    if (this.zoomValue <= 1) {
      this.centerValue = { x: 0, y: 0 };
      return;
    }
    const zoom = this.zoomValue;
    const halfX = frame.width / canvasSize.width;
    const halfY = frame.height / canvasSize.height;
    const limit = (half: number) => half - half / zoom;
    const clamp = (value: number, max: number) => Math.min(max, Math.max(-max, value));
    this.centerValue = { x: clamp(target.x, limit(halfX)), y: clamp(target.y, limit(halfY)) };
    const m = windowProjection(this.camera.getProjectionMatrix(true).asArray(), this.centerValue, { x: zoom, y: zoom });
    this.camera.freezeProjectionMatrix(Matrix.FromArray(m));
  }
}
