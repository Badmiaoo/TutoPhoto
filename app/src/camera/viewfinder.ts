// Viseur : cadre aux proportions du capteur, et champ de vue de la caméra 3D réglé pour que ce cadre
// montre exactement ce que verrait le capteur avec la focale choisie ; positions des lignes des grilles de cadrage
// (depuis la version 0.3.87, sorties de ui/cameraPanel.ts pour les tests rapides).

import type { Body } from "./bodies";
import { fieldOfView, windowProjection } from "./optics";

export interface Frame {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Appareil tenu à la verticale : le grand côté du capteur est vertical. */
  portrait: boolean;
}

export interface CameraFov {
  /** Champ de vue de la caméra 3D, en radians, le long de l'axe donné. */
  fov: number;
  axis: "horizontal" | "vertical";
}

/** Plus grand cadre aux proportions du capteur qui tient dans le canevas, centré. */
export function frameFor(canvasWidth: number, canvasHeight: number, body: Body): Frame {
  const portrait = canvasHeight > canvasWidth;
  const ratio = body.sensorWidthMm / body.sensorHeightMm; // grand côté / petit côté
  const frameRatio = portrait ? 1 / ratio : ratio; // largeur / hauteur du cadre
  let width = canvasWidth;
  let height = width / frameRatio;
  if (height > canvasHeight) {
    height = canvasHeight;
    width = height * frameRatio;
  }
  return { left: (canvasWidth - width) / 2, top: (canvasHeight - height) / 2, width, height, portrait };
}

/**
 * Champ de vue de la caméra 3D : le cadre couvre le champ du capteur le long de son grand côté,
 * 2 × atan(grand côté / (2 × focale)), le champ d'une mise au point à l'infini (camera/optics.ts, fieldOfView) ; le
 * canevas, plus grand que le cadre, voit un peu plus.
 */
export function cameraFov(canvasWidth: number, canvasHeight: number, frame: Frame, body: Body, focalMm: number): CameraFov {
  const half = Math.tan(fieldOfView(body.sensorWidthMm, focalMm) / 2);
  return frame.portrait
    ? { axis: "vertical", fov: 2 * Math.atan((half * canvasHeight) / frame.height) }
    : { axis: "horizontal", fov: 2 * Math.atan((half * canvasWidth) / frame.width) };
}

/**
 * Projection of the viewfinder, magnifier included, in the layout of Babylon.js: only the terms rayThrough and
 * pointAlong read (camera/optics.ts) are those of the camera. Computed from the frame and not read on the camera, whose
 * projection is the photo's own while one is computed.
 */
export function viewProjection(
  canvasWidth: number,
  canvasHeight: number,
  frame: Frame,
  body: Body,
  focalMm: number,
  loupe: { center: { x: number; y: number }; zoom: number },
): number[] {
  const focalPx = (Math.max(frame.width, frame.height) * focalMm) / body.sensorWidthMm;
  const m = new Array<number>(16).fill(0);
  m[0] = (2 * focalPx) / canvasWidth;
  m[5] = (2 * focalPx) / canvasHeight;
  m[10] = 1;
  m[11] = 1;
  return windowProjection(m, loupe.center, { x: loupe.zoom, y: loupe.zoom });
}

type Place = { x: number; y: number };
type Area = { left: number; top: number; right: number; bottom: number };

/** The whole frame, or the whole image: both sides from 0 to 1. */
export const WHOLE: Area = { left: 0, top: 0, right: 1, bottom: 1 };
const EDGE_TOLERANCE = 0.002;

/** True if a point is in a rectangle, both in fractions of the image; one on its edge, to a rounding or a pixel, is in. */
export function isWithin(point: Place, rect: Area): boolean {
  return (
    point.x >= rect.left - EDGE_TOLERANCE &&
    point.x <= rect.right + EDGE_TOLERANCE &&
    point.y >= rect.top - EDGE_TOLERANCE &&
    point.y <= rect.bottom + EDGE_TOLERANCE
  );
}

/** Where to measure: at the target of the autofocus while it is in the area seen, else at the focus point. */
export function aimedPoint(target: Place | null, seen: Area, focusPoint: Place): Place {
  return target && isWithin(target, seen) ? target : focusPoint;
}

/**
 * Framing grids (CMP-02): positions of the lines, as fractions of the long side and of the short side of the frame.
 * The same grids whatever the names displayed (Julien, 12 November 2026). Quotes and measures: docs/camera-physique.md,
 * « Grilles de cadrage ».
 * - "thirds": two lines each way, at the thirds. Sony A6000, « Grille règle des tiers » [sony-a6000-grid-line-fr]: the
 *   number of lines is deduced from its text, « divise l'image en trois ». Canon EOS R50, « 3x3 ».
 * - "sixteen": three lines each way, at the quarters. An approximation: no page read of the three cameras' manuals
 *   describes it, only an illustration of the Nikon D5600, which is not one of them [nikon-d5600-digitutor-framing-grid].
 * - "twentyFour": Canon EOS R50, « 6x4 ». Six cells on the long side and four on the short one, as on the icon of the
 *   menu; the exact places are deduced, an approximation.
 * - "thirdsDiagonals": Canon EOS R50, « 3x3+diag ». Two diagonals from corner to corner, deduced from the icon of the
 *   menu, an approximation.
 * The manual of the EOS R50 shows the three values of its shooting grid on a capture of the menu only
 * [canon-eos-r50-shooting-info-display-fr].
 * No grid by default, as on the Z 6 [nikon-z6-defaults] and the A6000 [sony-a6000-grid-line]. The manual of the Z 6
 * does not describe its grid [nikon-z6-d9]: it is not simulated.
 */
export type GridKind = "none" | "thirds" | "sixteen" | "twentyFour" | "thirdsDiagonals";
export interface GridLayout {
  /** Lignes qui divisent le grand côté du cadre, puis le petit côté, en fractions de ce côté. */
  long: readonly number[];
  short: readonly number[];
  diagonals: boolean;
}
const THIRDS = [1 / 3, 2 / 3] as const;
const QUARTERS = [1 / 4, 1 / 2, 3 / 4] as const;
export const GRIDS: Record<GridKind, GridLayout> = {
  none: { long: [], short: [], diagonals: false },
  thirds: { long: THIRDS, short: THIRDS, diagonals: false },
  sixteen: { long: QUARTERS, short: QUARTERS, diagonals: false },
  twentyFour: { long: [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6], short: QUARTERS, diagonals: false },
  thirdsDiagonals: { long: THIRDS, short: THIRDS, diagonals: true },
};
export const isGridKind = (value: unknown): value is GridKind => typeof value === "string" && Object.prototype.hasOwnProperty.call(GRIDS, value);

/**
 * Lignes d'une grille dans le cadre, en fractions de sa largeur (lignes verticales) et de sa hauteur (lignes
 * horizontales). Cadre vertical, plus haut que large : le grand côté du capteur est vertical, et les lignes du grand
 * côté (les six cases de « 6 × 4 ») le suivent.
 */
export function gridLines(kind: GridKind, tall: boolean): { vertical: readonly number[]; horizontal: readonly number[]; diagonals: boolean } {
  const layout = GRIDS[kind];
  return { vertical: tall ? layout.short : layout.long, horizontal: tall ? layout.long : layout.short, diagonals: layout.diagonals };
}
