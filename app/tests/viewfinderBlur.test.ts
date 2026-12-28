// Reach of the blur of the viewfinder (app/src/camera/viewfinderBlur.ts, issue #424), without a browser. The figures are
// those of the screen where the defect was measured: a frame of 909 px for the 22.3 mm of the sensor.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { cocAt, cocAtInfinityMm } from "../src/camera/optics";
import { largestBlurPx, MAX_BLUR_RADIUS_PX, nearestCornerDepth, RESAMPLING_VARIANCE, spiral } from "../src/camera/viewfinderBlur";
import { assertClose } from "./approx";

const PIXELS_PER_MM = 909 / 22.3;
const infinityPx = (focalMm: number, aperture: number, focusM: number, density = 1) =>
  cocAtInfinityMm(focalMm, aperture, focusM) * PIXELS_PER_MM * density;

/** Samples taken by the loop of the shader (camera/viewfinderDof.ts): copied here, since GLSL does not run without a browser. */
function samples({ radius, step }: { radius: number; step: number }): number {
  let count = 0;
  for (let r = step; r < radius / 2 && count < 400; r += step / r) count++;
  return count;
}

test("un premier plan plus proche que le sol en bas du cadre fixe la borne du flou (issue #424)", () => {
  const infinity = infinityPx(135, Math.SQRT2, 500);
  // Opening direction, focus on the backdrop: the ground at 13.92 m, the group at 6.21 m, over the cap.
  const group = largestBlurPx(infinity, 500, [13.92], [6.21]);
  assertClose(group, cocAt(infinity, 500, 6.21), 1e-9, "groupe");
  assert.equal(spiral(group).radius, MAX_BLUR_RADIUS_PX);
  // The bins at 10.98 m, the ground at 16.3 m: 23.4 px of radius, under the cap, and one pixel of margin.
  assertClose(spiral(largestBlurPx(infinity, 500, [16.3], [10.98])).radius, 24.4, 0.05, "poubelles");
});

test("la borne ne change pas quand aucun objet n'est plus flou que le fond ou le sol", () => {
  const infinity = infinityPx(50, 8, 6.6);
  assert.equal(largestBlurPx(infinity, 6.6, [7.67], [6.21]), infinity);
  assert.equal(largestBlurPx(infinity, 6.6, [7.67], []), infinity);
  assert.equal(largestBlurPx(infinity, 6.6, [Infinity], [Infinity]), infinity);
  const ground = infinityPx(135, Math.SQRT2, 500);
  assertClose(largestBlurPx(ground, 500, [16.3, 15, Infinity], [40]), cocAt(ground, 500, 15), 1e-9, "sol");
});

test("aux réglages de départ, le groupe n'ajoute aucun échantillon (issue #424)", () => {
  for (const density of [1, 2]) {
    const infinity = infinityPx(50, 8, 26.7, density);
    const before = samples(spiral(largestBlurPx(infinity, 26.7, [7.67], [])));
    const after = samples(spiral(largestBlurPx(infinity, 26.7, [7.67], [6.21])));
    assert.ok(after <= before, `densité ${density} : ${after} échantillon(s) pour ${before}`);
    assert.equal(after, 0, `densité ${density}`);
  }
});

test("la spirale ne prend d'échantillon que si un flou se voit, et environ 170 au plus", () => {
  // The shader makes a diameter d sharp when (d / 4)² is under the variance of the half-resolution pass.
  const visible = 4 * Math.sqrt(RESAMPLING_VARIANCE);
  assert.equal(samples(spiral(0)), 0);
  assert.equal(samples(spiral(visible - 0.01)), 0);
  assert.ok(samples(spiral(visible + 0.01)) > 30);
  const cap = samples(spiral(1000));
  assert.ok(cap >= 165 && cap <= 175, `${cap}`);
  assert.equal(spiral(1000).radius, MAX_BLUR_RADIUS_PX);
});

test("profondeur du coin le plus proche d'une boîte, dans le repère de la caméra", () => {
  // The camera at eye level, tilted towards the feet of the group; the box is that of Dennis.
  const view = Matrix.LookAtLH(new Vector3(0, 1.6, 0), new Vector3(0, 1, 10), Vector3.Up()).asArray();
  const box = [-1.29, -0.65].flatMap((x) => [0, 1.861].flatMap((y) => [6.275, 6.725].map((z) => ({ x, y, z }))));
  // By hand: the axis is (0, -0.6, 10) / √100.36, and the nearest corner the top of the front face.
  assertClose(nearestCornerDepth(box, view, 0.1), (6.275 * 10 - 0.6 * (1.861 - 1.6)) / Math.sqrt(100.36), 1e-5, "Dennis");
  assert.equal(nearestCornerDepth([...box, { x: 0, y: 1.6, z: -2 }], view, 0.1), 0.1);
});
