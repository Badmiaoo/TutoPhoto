// Vue du viseur (sortie de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de corrections, refonte 7 du
// rapport d'architecture, constat ARC-02 de l'audit) : le cadre du viseur et le champ de vue, selon la taille du
// canevas, le capteur et la focale ; le point de mise au point et la zone couverte par l'autofocus ; le passage d'un
// point du cadre au canevas et retour, loupe comprise (ui/panel/loupe.ts) ; la grille de cadrage.
// Collimateurs (MAP-06, version 0.3.34 ; par boîtier depuis la version 0.3.43) : le point et les zones restent
// dans la zone couverte par l'autofocus (afMargins), affichée en pointillés dans le viseur.
// Grilles de cadrage (CMP-02, version 0.3.56) : une aide du viseur, choisie dans la fenêtre « Aperçu », la même
// pour tous les boîtiers (GRIDS, camera/viewfinder.ts ; décision de Julien du 12 novembre 2026 : les grilles sont des
// outils de composition, les mêmes partout). Choix de TutoPhoto, non sourcés, confirmés par Julien : la grille est masquée
// quand la loupe agrandit l'image, et elle n'est dessinée ni sur la photo ni sur l'écran de revue (aucune page lue
// ne dit ce que fait un boîtier). Non simulé : le quadrillage du Nikon Z 6, dont le manuel ne décrit pas le tracé ;
// les grilles « Square Grid » et « Diag. + Square Grid » de Sony, non décrites.

import type { Engine } from "@babylonjs/core/Engines/engine";
import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { findBody } from "../../camera/bodies";
import { FOCAL_LENGTHS } from "../../camera/exposure";
import { cameraFov, frameFor, gridLines, type Frame } from "../../camera/viewfinder";
import type { FocusArea, Rect } from "../../camera/autofocus";
import type { SettingsStore } from "../../camera/settings";
import type { ViewfinderLoupe } from "./loupe";

/**
 * Couverture de l'autofocus (MAP-06) : environ 90 % du cadre en largeur et en hauteur, au centre. Nikon, pour
 * le Z 6 : « 273 focus points*, enabling broad coverage of approximately 90% of the imaging area both
 * horizontally and vertically », avec « * With FX (36x24) format and single-point AF » (communiqué du
 * 23 août 2018) [nikon-z6-launch-2018] ; même chiffre dans le communiqué du 15 août 2019 [nikon-z6-eisa-2019]
 * et sur la page du produit [nikon-z6-product]. Appliquée à tous les modes de zone du Z 6. Chaque boîtier a sa
 * couverture quand elle est sourcée (camera/bodies.ts, afCoverage, depuis la version 0.3.43) : le Canon EOS R50,
 * 90 % sur le grand côté et 100 % sur le petit pour le collimateur choisi, 100 % sur les deux en zone automatique
 * (afCoverageAuto, version 0.3.80) ; le Sony A6000, dont la page ne donne pas de pourcentage, garde celle du Z 6,
 * ce qui n'est pas sourcé pour lui. La disposition des points n'est pas dans ces sources : le point se place
 * partout dans la zone couverte, sans grille.
 *   https://www.nikon.com/news/2018/0823_mirrorless_01.htm
 *   https://www.nikon.com/news/2019/0815_award_01.htm
 *   https://imaging.nikon.com/imaging/lineup/mirrorless/z_6/
 */
export const AF_COVERAGE = { horizontal: 0.9, vertical: 0.9 };

/**
 * Côté des zones larges, en fraction du grand côté du cadre : zones carrées. Le manuel du Z 6 dit seulement
 * que les zones (L) sont plus grandes que les zones (S) ; ces tailles sont choisies pour TutoPhoto.
 */
const WIDE_AREA_SIZE: Record<"wideS" | "wideL", number> = { wideS: 0.1, wideL: 0.2 };

const SVG_NS = "http://www.w3.org/2000/svg";

export type Point = { x: number; y: number };

/** Cadre du viseur, lignes de la grille de cadrage qu'il contient, zone couverte par l'autofocus. */
export interface ViewElements {
  frame: HTMLElement;
  /** Conteneur des lignes de la grille de cadrage, dans le cadre du viseur. */
  grid: HTMLElement;
  afCoverage: HTMLElement;
}

export class ViewfinderView {
  private frameValue: Frame | null = null;
  /** Grille dont les lignes sont tracées dans le cadre ; null avant le premier tracé. */
  private drawnGrid: string | null = null;
  /** Point de mise au point, dans le cadre complet (de 0 à 1, origine en haut à gauche). */
  private focusPoint: Point = { x: 0.5, y: 0.5 };
  private canvasSize = { width: 1, height: 1 };

  constructor(
    private readonly engine: Engine,
    private readonly camera: UniversalCamera,
    private readonly el: ViewElements,
    private readonly settings: SettingsStore,
    private readonly loupe: ViewfinderLoupe,
  ) {}

  /** Cadre du viseur dans le canevas, à la dernière mise en page ; null avant la première. */
  frame(): Frame | null {
    return this.frameValue;
  }

  /**
   * Cadre du viseur et champ de vue, selon la taille du canevas, le capteur et la focale ; la loupe, quand le panneau
   * n'est pas grisé par le calcul d'une photo (enabled), puis la grille. Rend le cadre, ou null tant que le canevas n'a
   * pas de taille : rien ne change alors.
   */
  layout(enabled: boolean): Frame | null {
    const width = this.engine.getRenderWidth();
    const height = this.engine.getRenderHeight();
    if (width === 0 || height === 0) return null;
    const body = this.body();
    const frame = frameFor(width, height, body);
    this.frameValue = frame;
    this.canvasSize = { width, height };
    // Le boîtier ou le cadrage a pu changer : le point reste dans la zone couverte.
    this.focusPoint = this.clampToCoverage(this.focusPoint);
    const focalMm = FOCAL_LENGTHS[this.settings.get("focalIndex")];
    const fov = cameraFov(width, height, frame, body, focalMm);
    this.camera.fovMode = fov.axis === "vertical" ? Camera.FOVMODE_VERTICAL_FIXED : Camera.FOVMODE_HORIZONTAL_FIXED;
    this.camera.fov = fov.fov;
    if (enabled) this.loupe.apply(frame, body, this.canvasSize, this.frameToNdc(this.focusPoint));
    this.updateGrid();
    return frame;
  }

  /** Cadre du viseur et zone couverte par l'autofocus placés sur le canevas, après la mise en page (layout). */
  place(): void {
    const frame = this.frameValue;
    if (!frame) return;
    const { width, height } = this.canvasSize;
    // Le canevas peut être dessiné à une autre résolution que sa taille à l'écran : on passe en pourcentages.
    const style = this.el.frame.style;
    style.left = `${(frame.left / width) * 100}%`;
    style.top = `${(frame.top / height) * 100}%`;
    style.width = `${(frame.width / width) * 100}%`;
    style.height = `${(frame.height / height) * 100}%`;
    // Zone couverte par l'autofocus, loupe comprise : une aide de TutoPhoto, le manuel lu ne dit pas si le Z 6
    // l'affiche.
    const coverage = this.coverageOnCanvas();
    const covered = this.el.afCoverage.style;
    if (coverage) {
      covered.left = `${coverage.left * 100}%`;
      covered.top = `${coverage.top * 100}%`;
      covered.width = `${(coverage.right - coverage.left) * 100}%`;
      covered.height = `${(coverage.bottom - coverage.top) * 100}%`;
    }
  }

  /** Point de mise au point dans le cadre complet (de 0 à 1, origine en haut à gauche). */
  focusPointInFrame(): Point {
    return { ...this.focusPoint };
  }

  /** Point de mise au point choisi, ramené dans la zone couverte par l'autofocus, au plus près du point donné. */
  setFocusPoint(point: Point): void {
    this.focusPoint = this.clampToCoverage(point);
  }

  /** Point de mise au point dans le canevas (de 0 à 1, origine en haut à gauche), loupe comprise. */
  focusOnCanvas(): Point {
    if (!this.frameValue) return { x: 0.5, y: 0.5 };
    const shown = this.frameToDisplayed(this.focusPoint);
    const frame = this.frameValue;
    return {
      x: (frame.left + shown.x * frame.width) / this.canvasSize.width,
      y: (frame.top + shown.y * frame.height) / this.canvasSize.height,
    };
  }

  /**
   * Point du canevas (de 0 à 1, origine en haut à gauche), loupe comprise, vers le point du cadre complet qu'il montre :
   * l'inverse de focusOnCanvas. Pour le point visé de la zone automatique (camera/autofocus.ts, FocusTarget), où la
   * photo mesure le bruit du bulletin (ui/shutter.ts, version 0.4.20).
   */
  canvasToFrame(point: Point): Point {
    if (!this.frameValue) return { ...point };
    const frame = this.frameValue;
    return this.displayedToFrame({
      x: (point.x * this.canvasSize.width - frame.left) / frame.width,
      y: (point.y * this.canvasSize.height - frame.top) / frame.height,
    });
  }

  /**
   * Point et zone de mise au point dans le canevas, loupe comprise : zone large rognée à la zone couverte par
   * l'autofocus, ou toute cette zone et le réglage de détection en zone automatique.
   */
  focusArea(): FocusArea {
    const point = this.focusOnCanvas();
    const bounds = this.coverageOnCanvas();
    if (!this.frameValue || !bounds) return { point, zone: null, auto: null };
    const frame = this.frameValue;
    const { width, height } = this.canvasSize;
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    if (this.settings.get("areaMode") === "auto") {
      return {
        point,
        zone: bounds,
        auto: {
          detection: this.settings.get("detection"),
          frame: bounds,
          frameLongSidePx: Math.max(frame.width, frame.height),
          zoom: this.loupe.zoom(),
          canvasWidth: width,
          canvasHeight: height,
        },
      };
    }
    const size = this.zoneOnCanvas();
    if (!size) return { point, zone: null, auto: null };
    return {
      point,
      zone: {
        left: clamp(point.x - size.width / 2, bounds.left, bounds.right),
        right: clamp(point.x + size.width / 2, bounds.left, bounds.right),
        top: clamp(point.y - size.height / 2, bounds.top, bounds.bottom),
        bottom: clamp(point.y + size.height / 2, bounds.top, bounds.bottom),
      },
      auto: null,
    };
  }

  /**
   * Zone couverte par l'autofocus dans le canevas (fractions), loupe comprise, rognée à la partie visible du
   * cadre ; null avant la première mise en page.
   */
  coverageOnCanvas(): Rect | null {
    if (!this.frameValue) return null;
    const frame = this.frameValue;
    const { width, height } = this.canvasSize;
    const onCanvas = (point: Point) => {
      const shown = this.frameToDisplayed(point);
      return {
        x: (frame.left + Math.min(1, Math.max(0, shown.x)) * frame.width) / width,
        y: (frame.top + Math.min(1, Math.max(0, shown.y)) * frame.height) / height,
      };
    };
    const margin = this.afMargins();
    const start = onCanvas({ x: margin.x, y: margin.y });
    const end = onCanvas({ x: 1 - margin.x, y: 1 - margin.y });
    return { left: start.x, top: start.y, right: end.x, bottom: end.y };
  }

  /**
   * Marges de la zone couverte par l'autofocus, en fractions du cadre (x en largeur, y en hauteur) : couverture du
   * boîtier, celle de sa zone automatique quand sa fiche en donne une à part, ou celle du Z 6 quand elle n'est pas
   * sourcée ; grand et petit côtés échangés en cadrage vertical.
   */
  private afMargins(): { x: number; y: number } {
    const body = this.body();
    const coverage = (this.settings.get("areaMode") === "auto" ? body.afCoverageAuto : undefined) ?? body.afCoverage ?? AF_COVERAGE;
    const portrait = this.frameValue?.portrait ?? false;
    const across = portrait ? coverage.vertical : coverage.horizontal;
    const down = portrait ? coverage.horizontal : coverage.vertical;
    return { x: (1 - across) / 2, y: (1 - down) / 2 };
  }

  /** Point du cadre ramené dans la zone couverte par l'autofocus, au plus près. */
  private clampToCoverage(point: Point): Point {
    const margin = this.afMargins();
    const clamp = (value: number, m: number) => Math.min(1 - m, Math.max(m, value));
    return { x: clamp(point.x, margin.x), y: clamp(point.y, margin.y) };
  }

  /** Taille de la zone large dans le canevas (fractions de sa largeur et de sa hauteur) ; null pour un point. */
  zoneOnCanvas(): { width: number; height: number } | null {
    const areaMode = this.settings.get("areaMode");
    if (areaMode === "point" || areaMode === "auto" || !this.frameValue) return null;
    const side = WIDE_AREA_SIZE[areaMode] * Math.max(this.frameValue.width, this.frameValue.height) * this.loupe.zoom();
    return { width: side / this.canvasSize.width, height: side / this.canvasSize.height };
  }

  /** Point touché dans le cadre affiché (de 0 à 1) vers le point correspondant du cadre complet. */
  displayedToFrame(point: Point): Point {
    const zoom = this.loupe.zoom();
    if (zoom <= 1) return point;
    const center = this.loupe.center();
    const ndc = this.frameToNdc(point);
    return this.ndcToFrame({ x: ndc.x / zoom + center.x, y: ndc.y / zoom + center.y });
  }

  /** Point du cadre complet vers sa position dans le cadre affiché (hors de 0 à 1 s'il n'est pas visible). */
  frameToDisplayed(point: Point): Point {
    const zoom = this.loupe.zoom();
    if (zoom <= 1) return point;
    const center = this.loupe.center();
    const ndc = this.frameToNdc(point);
    return this.ndcToFrame({ x: (ndc.x - center.x) * zoom, y: (ndc.y - center.y) * zoom });
  }

  /** Point du cadre (de 0 à 1, origine en haut à gauche) vers les coordonnées normalisées du canevas. */
  private frameToNdc(point: Point): Point {
    const frame = this.frameValue!;
    const { width, height } = this.canvasSize;
    return {
      x: ((frame.left + point.x * frame.width) / width) * 2 - 1,
      y: 1 - ((frame.top + point.y * frame.height) / height) * 2,
    };
  }

  private ndcToFrame(ndc: Point): Point {
    const frame = this.frameValue!;
    const { width, height } = this.canvasSize;
    return {
      x: (((ndc.x + 1) / 2) * width - frame.left) / frame.width,
      y: (((1 - ndc.y) / 2) * height - frame.top) / frame.height,
    };
  }

  /**
   * Grille de cadrage : lignes placées en pourcentages du cadre, qu'elles suivent quand il change de forme (boîtier,
   * zone du viseur plus haute que large). Masquée quand la loupe agrandit l'image : le cadre garde sa place alors que l'image est
   * grossie, et les lignes ne diviseraient plus l'image entière (choix de TutoPhoto, non sourcé).
   */
  private updateGrid(): void {
    const kind = this.settings.get("grid");
    const grid = this.el.grid;
    // Cadre vertical (zone du viseur plus haute que large) : le grand côté du capteur est vertical, les six cases de
    // « 6 × 4 » aussi.
    const tall = this.frameValue !== null && this.frameValue.height > this.frameValue.width;
    const key = `${kind}:${tall ? "vertical" : "horizontal"}`;
    if (this.drawnGrid !== key) {
      const layout = gridLines(kind, tall);
      const line = (direction: "vertical" | "horizontal", at: number) => {
        const element = document.createElement("div");
        element.className = `grid-line ${direction}`;
        element.style.setProperty(direction === "vertical" ? "left" : "top", `${at * 100}%`);
        return element;
      };
      // Diagonales : un dessin vectoriel étiré aux dimensions du cadre, traits d'épaisseur constante.
      const diagonals = () => {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("class", "grid-diagonals");
        svg.setAttribute("viewBox", "0 0 100 100");
        svg.setAttribute("preserveAspectRatio", "none");
        for (const [x1, x2] of [[0, 100], [100, 0]]) {
          for (const tone of ["shade", "light"]) {
            const stroke = document.createElementNS(SVG_NS, "line");
            stroke.setAttribute("class", `grid-diagonal ${tone}`);
            stroke.setAttribute("x1", String(x1));
            stroke.setAttribute("y1", "0");
            stroke.setAttribute("x2", String(x2));
            stroke.setAttribute("y2", "100");
            svg.append(stroke);
          }
        }
        return svg;
      };
      grid.replaceChildren(
        ...layout.vertical.map((at) => line("vertical", at)),
        ...layout.horizontal.map((at) => line("horizontal", at)),
        ...(layout.diagonals ? [diagonals()] : []),
      );
      grid.dataset.grid = kind;
      this.drawnGrid = key;
    }
    grid.hidden = kind === "none" || this.loupe.zoom() > 1;
  }

  private body() {
    return findBody(this.settings.get("brand"));
  }
}
