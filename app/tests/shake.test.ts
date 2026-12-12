// Tests rapides du bougé de la main (camera/shake.ts ; version 1.0.136 ; docs/specifications/bouge-main.md, « Essais »).
import { test } from "node:test";
import assert from "node:assert/strict";
import { assertClose } from "./approx";
import {
  ROLL_DEG,
  TABLE_SECONDS,
  YAW_PITCH_DEG,
  anglesAt,
  blurAtPx,
  localSpreadPx,
  meanAngleDeg,
  meanCenterBlurPx,
  shakePath,
  shakeSmoothingPx,
  windowAngles,
  windowExtent,
  type ShakeGeometry,
} from "../src/camera/shake";

const R50: Omit<ShakeGeometry, "focalMm"> = { sensorWidthMm: 22.3, sensorHeightMm: 14.9, portrait: false, longSide: 1500 };

test("même graine, mêmes phases ; graines différentes, phases différentes", () => {
  assert.deepEqual(shakePath(42).phases, shakePath(42).phases);
  assert.notDeepEqual(shakePath(42).phases, shakePath(43).phases);
  assert.equal(shakePath(42).phases.length, 69);
});

test("table : 17 vitesses de 1/2048 à 32 s, interpolation en log₂ de la durée", () => {
  assert.equal(TABLE_SECONDS.length, 17);
  assert.equal(TABLE_SECONDS[0], 1 / 2048);
  assert.equal(TABLE_SECONDS[16], 32);
  assertClose(meanAngleDeg(YAW_PITCH_DEG, 1), 0.371, 1e-12, "1 s");
  assertClose(meanAngleDeg(YAW_PITCH_DEG, Math.SQRT2), (0.371 + 0.528) / 2, 1e-12, "√2 s");
  assertClose(meanAngleDeg(YAW_PITCH_DEG, 1 / 4096), 0.0003, 1e-12, "1/4096 s, proportionnel");
  assert.equal(meanAngleDeg(YAW_PITCH_DEG, 64), 1.056);
});

test("chaque vue part du cadrage visé", () => {
  const w = { path: shakePath(7), tau: 0.37, seconds: 0.5 };
  const a = windowAngles(w, 0);
  assert.deepEqual([a.yaw, a.pitch, a.roll], [0, 0, 0]);
  const b = windowAngles(w, 1);
  const p = anglesAt(w.path, 0.87);
  const q = anglesAt(w.path, 0.37);
  assertClose(b.yaw, p.yaw - q.yaw, 1e-12, "lacet en fin de pose");
});

test("moyenne de l'étendue rapportée à la table du critère I", () => {
  // Tirages : 2000 jusqu'à 0,5 s, 300 au-delà (les poses longues varient moins d'une photo à l'autre).
  for (const k of [-7, -5, -3, -1, 1, 3, 5]) {
    const seconds = 2 ** k;
    const draws = k <= -1 ? 2000 : 300;
    let yawPitch = 0;
    let roll = 0;
    for (let i = 0; i < draws; i++) {
      const e = windowExtent({ path: shakePath(1000 + i), tau: 0, seconds });
      yawPitch += Math.hypot(e.yaw, e.pitch);
      roll += e.roll;
    }
    const ratio = yawPitch / draws / meanAngleDeg(YAW_PITCH_DEG, seconds);
    const rollRatio = roll / draws / meanAngleDeg(ROLL_DEG, seconds);
    assert.ok(ratio >= 0.92 && ratio <= 1.08, `lacet et tangage à 2^${k} s : ${ratio}`);
    assert.ok(rollRatio >= 0.8 && rollRatio <= 1.25, `roulis à 2^${k} s : ${rollRatio}`);
  }
});

test("flou au centre : f × tan θ ramené aux pixels de la photo, celui de la spécification", () => {
  // Spécification, table de l'EOS R50 : 1,07 px à 1/60 s au 50 mm, 23,34 px à 1/8 s au 200 mm (vitesses réelles 1/64, 1/8).
  assertClose(meanCenterBlurPx(1 / 64, { ...R50, focalMm: 50 }), 1.07, 0.005, "50 mm, 1/64 s");
  assertClose(meanCenterBlurPx(1 / 8, { ...R50, focalMm: 200 }), 23.34, 0.005, "200 mm, 1/8 s");
});

test("le flou d'un point au centre suit l'étendue de lacet et tangage", () => {
  const g = { ...R50, focalMm: 200 };
  const w = { path: shakePath(5), tau: 0, seconds: 0.25 };
  const e = windowExtent(w);
  const expected = 200 * Math.tan((Math.hypot(e.yaw, e.pitch) * Math.PI) / 180) * (1500 / 22.3);
  assertClose(blurAtPx(w, { x: 0.5, y: 0.5 }, g), expected, expected * 0.03, "200 mm, 1/4 s, centre");
});

test("écart local et lissage", () => {
  const g = { ...R50, focalMm: 200 };
  const w = { path: shakePath(9), tau: 0, seconds: 2 };
  const spread = localSpreadPx(w, g);
  assert.ok(spread >= blurAtPx(w, { x: 0.5, y: 0.5 }, g), "l'écart local couvre au moins l'étendue");
  assert.equal(shakeSmoothingPx(3 * 16, 16), 0);
  assert.equal(shakeSmoothingPx(10 * 16, 16), 5);
  assert.equal(shakeSmoothingPx(40 * 16, 16), 12);
});
