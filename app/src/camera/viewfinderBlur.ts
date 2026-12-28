// How far the blur of the viewfinder reaches in the current image, without rendering (issue #424): the nearest corner of
// a box, the largest blur, then where the spiral of samples of camera/viewfinderDof.ts stops, and its step. Kept apart
// from the passes so that it is tested without a browser (app/tests/viewfinderBlur.test.ts).

import { cocAt, type CameraPoint } from "./optics";

/** Largest radius of the blur, in pixels of the canvas (a diameter of 64 px). */
export const MAX_BLUR_RADIUS_PX = 32;
/**
 * Step of the spiral, in pixels of the half-resolution pass. A spiral of radius R and step p takes about R² / (2p)
 * samples: the step is at most 0.75 (about 170 samples at the cap), and smaller for the small blurs, so that they keep
 * nearly SMALL_BLUR_SAMPLES of them (from 34 for the smallest blur that shows). With too few samples, the blur showed a visible grain on small screens (9 November
 * 2026).
 */
const RADIUS_STEP = 0.75;
const SMALL_BLUR_SAMPLES = 64;
/**
 * Variance, in pixels² of the half-resolution pass, that going through this pass adds to a blur: the shader takes it off
 * each radius, and a radius whose square is under it is sharp (camera/viewfinderDof.ts, blurRadius).
 */
export const RESAMPLING_VARIANCE = 0.92;

/**
 * Depth of the nearest corner of a box along the axis of the camera, in metres, at least minZ: a corner behind the eye
 * counts as very near. corners in the scene; view: Matrix.asArray() of the view.
 */
export function nearestCornerDepth(corners: readonly CameraPoint[], view: ArrayLike<number>, minZ: number): number {
  let nearest = Infinity;
  for (const { x, y, z } of corners) nearest = Math.min(nearest, x * view[2] + y * view[6] + z * view[10] + view[14]);
  return Math.max(minZ, nearest);
}

/**
 * Largest diameter of blur in the image, in pixels of the canvas: that of a point at infinity, or of the nearest of what
 * is shown, the ground (at the bottom of the canvas) and the objects. A depth that is not finite is one that is not seen.
 */
export function largestBlurPx(
  cocAtInfinityPx: number,
  focusDistanceM: number,
  groundDepthsM: readonly number[],
  objectDepthsM: readonly number[],
): number {
  let largest = cocAtInfinityPx;
  for (const depth of [...groundDepthsM, ...objectDepthsM]) {
    if (Number.isFinite(depth) && depth > 0) largest = Math.max(largest, cocAt(cocAtInfinityPx, focusDistanceM, depth));
  }
  return largest;
}

/**
 * Where the spiral stops, in pixels of the canvas, and its step, in pixels of the half-resolution pass, for the largest
 * diameter of blur in the image. Where the shader would make every blur sharp, the step is the whole radius: the loop
 * takes no sample, and the image is the same.
 */
export function spiral(largestPx: number): { radius: number; step: number } {
  // One pixel of margin for the transition between sharp and blurred.
  const radius = Math.min(MAX_BLUR_RADIUS_PX, Math.max(1, largestPx / 2 + 1));
  const half = radius / 2;
  // A diameter in pixels of the canvas is four times the radius in pixels of the half-resolution pass.
  if ((largestPx / 4) ** 2 <= RESAMPLING_VARIANCE) return { radius, step: half };
  return { radius, step: Math.min(RADIUS_STEP, (half * half) / (2 * SMALL_BLUR_SAMPLES)) };
}
