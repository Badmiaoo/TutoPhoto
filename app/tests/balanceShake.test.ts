// Quick tests of the expected hand shake in the balance indicator (ui/balanceShake.ts ; docs/specifications/bouge-main.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { assertClose } from "./approx";
import { expectedShake, holdFor, worse } from "../src/ui/balanceShake";
import { normBlurPx } from "../src/camera/shake";

const frame = (focalMm: number) => ({ focalMm, sensorWidthMm: 22.3, sensorHeightMm: 14.9, portrait: false, longSide: 1500 });
/** Acceptable blur of the simulated body, d / 1500, in pixels of the photo. */
const LIMIT = Math.hypot(22.3, 14.9) / 22.3;
/** Speed of a step of a third of a stop. */
const speed = (thirds: number) => 2 ** (-thirds / 3);

test("blur threshold of the standard: 20 µm on a 36 mm wide frame, in pixels of the photo", () => {
  assertClose(normBlurPx(1500), 0.8333, 1e-4, "1500 px");
});

test("expected shake, hand-held: value, words and colour on each side of the two thresholds", () => {
  const read = (focalMm: number, thirds: number) => expectedShake("hand", speed(thirds), frame(focalMm), LIMIT);
  assert.deepEqual(read(50, 20), { status: "ok", text: "bougé attendu au centre\u00a0: 0,7 px en moyenne, sous le seuil de la norme" });
  assert.deepEqual(read(50, 19), { status: "warn", text: "bougé attendu au centre\u00a0: 0,9 px en moyenne, au-delà du seuil de la norme" });
  // At 200 mm: 1.13 px at 1/250 s, 1.53 px at 1/200 s, for a limit of 1.20 px.
  assert.equal(read(200, 24).status, "warn");
  assert.equal(read(200, 23).status, "bad");
  assert.deepEqual(read(200, 9), { status: "bad", text: "bougé attendu au centre\u00a0: 23,3 px en moyenne, au-delà du flou acceptable" });
});

test("expected shake: none, and no colour, on a tripod or laid down during the self-timer", () => {
  assert.deepEqual(expectedShake("tripod", 1, frame(200), LIMIT), { status: "neutral", text: "sur trépied" });
  assert.deepEqual(expectedShake("rested", 1, frame(200), LIMIT), { status: "neutral", text: "appareil posé" });
});

test("hold of the next photo: tripod first, then laid down for the self-timer of challenge SIT-28 only, else by hand", () => {
  assert.equal(holdFor(false, null, false), "hand");
  assert.equal(holdFor(false, "SIT-28", false), "hand");
  assert.equal(holdFor(false, "SIT-01", true), "hand");
  assert.equal(holdFor(false, null, true), "hand");
  assert.equal(holdFor(false, "SIT-28", true), "rested");
  assert.equal(holdFor(true, "SIT-28", true), "tripod");
});

test("shutter vertex: the worse of shake and trail, a state without judgement giving way", () => {
  assert.equal(worse("neutral", "ok"), "ok");
  assert.equal(worse("warn", "ok"), "warn");
  assert.equal(worse("warn", "bad"), "bad");
  assert.equal(worse("bad", "ok"), "bad");
  assert.equal(worse("neutral", "neutral"), "neutral");
});
