// What the automatic area of the autofocus focused on, as it is kept between two readings: a place in the scene. A place
// in the canvas would leave the subject when the phone is turned, the focal length changed or the magnifier opened
// (issue #299), and a direction in the camera's frame when the camera turns or moves (issue #282): AF-S reads nothing
// more once locked. The place is where the focus was made: a subject that moves leaves it, and the locked distance is
// not measured again. AF Servo reads again every 200 ms: between two readings the target keeps its place in the
// viewfinder, so it does not trail behind a subject the camera follows. Kept apart from camera/autofocus.ts so that the
// fast tests can load it without a browser.
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { pointAlong, rayThrough } from "./optics";
import type { CanvasPoint } from "./faces";
import type { FocusMode } from "./settings";

/** Ce sur quoi la zone automatique a fait le point, pour le repère du viseur. */
export interface FocusTarget {
  kind: "eye" | "face" | "nearest" | "point";
  /** Sujet du visage retenu (camera/faces.ts), pour l'œil ou le visage. */
  id?: string;
  point: CanvasPoint;
  /** Côté du repère, en fraction de la largeur du canevas ; 0 : taille de la feuille de style. */
  size: number;
}

/** Place in the scene and width, in metres; view: that of the image read. */
export interface HeldTarget {
  kind: FocusTarget["kind"];
  id?: string;
  place: Vector3;
  width: number;
  view: Matrix;
}

/** The target as the current view shows it; point null once it is behind the camera. */
export type SeenTarget = Omit<FocusTarget, "point"> & { point: CanvasPoint | null };

/** distance: depth of the target (z in the camera's frame); projection and view (not rewritten later): those of the image it was read in. */
export function hold(target: FocusTarget, distance: number, projection: readonly number[], view: Matrix): HeldTarget {
  const ray = rayThrough(projection, target.point);
  const place = Vector3.TransformCoordinates(new Vector3(ray.x * distance, ray.y * distance, distance), Matrix.Invert(view));
  return { kind: target.kind, id: target.id, place, width: (target.size * 2 * distance) / projection[0], view };
}

/** view: the current one; minZ: nothing nearer is rendered. */
export function seen(held: HeldTarget, mode: FocusMode, projection: readonly number[], view: Matrix, minZ: number): SeenTarget {
  const at = Vector3.TransformCoordinates(held.place, mode === "continuous" ? held.view : view);
  // The kind and the subject stay: the badge and the caption read them.
  if (!(at.z > minZ)) return { kind: held.kind, id: held.id, point: null, size: 0 };
  const point = pointAlong(projection, { x: at.x / at.z, y: at.y / at.z });
  return { kind: held.kind, id: held.id, point, size: (held.width * projection[0]) / (2 * at.z) };
}
