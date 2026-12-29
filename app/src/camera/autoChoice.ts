// What the automatic area of the autofocus focuses on at a reading (MAP-09), kept apart from camera/autofocus.ts so that
// the fast tests can load it without a browser.
import type { Matrix } from "@babylonjs/core/Maths/math.vector";
import { hold, seen, type HeldTarget } from "./heldTarget";
import { isWithin } from "./viewfinder";
import { nearestFace, type CanvasPoint, type DetectedFace, type DetectionView } from "./faces";

/** What the automatic area keeps from one reading to the next. */
export interface AutoMemory {
  /** Face followed (camera/faces.ts, subject). */
  faceId: string | null;
  /** Place touched where no face was detected. */
  place: HeldTarget | null;
}

export const NO_MEMORY: AutoMemory = { faceId: null, place: null };

export interface AutoReading {
  faces: readonly DetectedFace[];
  view: DetectionView;
  /** Focus point, in the canvas. */
  point: CanvasPoint;
  /** First reading since the viewfinder was touched. */
  touched: boolean;
  /** Projection and view of the image read. */
  projection: readonly number[];
  viewMatrix: Matrix;
  minZ: number;
}

/** point: read the depth there; keep: it becomes the touched place (touchedPlace). */
export type AutoChoice =
  | { kind: "face"; face: DetectedFace }
  | { kind: "point"; point: CanvasPoint; keep: boolean }
  | { kind: "nearest" };

/** The place seen at a point of the canvas, at this depth. */
export function touchedPlace(point: CanvasPoint, distance: number, projection: readonly number[], viewMatrix: Matrix): HeldTarget {
  return hold({ kind: "point", point, size: 0 }, distance, projection, viewMatrix);
}

/** The eye of the person touched is at most this far from the place, on the ground, in metres (chosen for TutoPhoto). */
const SAME_PERSON_M = 0.5;

/** The face touched or followed, else the one nearest to the focus point; without a face, the place kept or the nearest. */
export function chooseAuto(memory: AutoMemory, reading: AutoReading): { choice: AutoChoice; memory: AutoMemory } {
  const { faces, view, point, touched } = reading;
  const follow = (face: DetectedFace) => ({ choice: { kind: "face", face }, memory: { faceId: face.id, place: null } }) as const;
  const nearest = () => nearestFace(faces, point, view.canvasWidth, view.canvasHeight);
  if (touched) {
    const face = nearest();
    return face ? follow(face) : { choice: { kind: "point", point, keep: true }, memory: NO_MEMORY };
  }
  if (memory.place) {
    // Where the view of this reading shows the place; forgotten once out of the area the autofocus covers.
    const at = seen(memory.place, "single", reading.projection, reading.viewMatrix, reading.minZ).point;
    if (at && isWithin(at, view.frame)) {
      const person = faceNear(memory.place, reading);
      if (person) return follow(person);
      return { choice: { kind: "point", point: at, keep: false }, memory: { faceId: null, place: memory.place } };
    }
  }
  const face = faces.find((f) => f.id === memory.faceId) ?? nearest();
  return face ? follow(face) : { choice: { kind: "nearest" }, memory: NO_MEMORY };
}

/** The face nearest to the place, on the ground, if it is near enough to be the person touched; a touch then missed it. */
function faceNear(place: HeldTarget, { faces, projection, viewMatrix }: AutoReading): DetectedFace | null {
  let best: DetectedFace | null = null;
  let bestDistance = SAME_PERSON_M;
  for (const face of faces) {
    const at = hold({ kind: face.target, point: face.point, size: 0 }, face.distance, projection, viewMatrix).place;
    const distance = Math.hypot(at.x - place.place.x, at.z - place.place.z);
    if (distance < bestDistance) {
      best = face;
      bestDistance = distance;
    }
  }
  return best;
}
