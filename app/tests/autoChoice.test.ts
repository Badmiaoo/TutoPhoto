// Fast tests of camera/autoChoice.ts (MAP-09, issue #284): what the automatic area focuses on at a reading. The faces are
// placed in the scene and projected into the canvas, so that a touched place and a face are compared as in the park.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { BODY } from "../src/camera/bodies";
import { NO_MEMORY, chooseAuto, touchedPlace, type AutoMemory, type AutoReading } from "../src/camera/autoChoice";
import type { CanvasPoint, DetectedFace, DetectionView } from "../src/camera/faces";
import { pointAlong } from "../src/camera/optics";
import { frameFor, viewProjection } from "../src/camera/viewfinder";
import { assertClose } from "./approx";

const CANVAS = [412, 445] as const;
const PROJECTION = viewProjection(...CANVAS, frameFor(...CANVAS, BODY), BODY, 50, { center: { x: 0, y: 0 }, zoom: 1 });
const VIEW: DetectionView = {
  detection: "faceEye",
  frame: { left: 0.05, top: 0.2, right: 0.95, bottom: 0.8 },
  frameLongSidePx: CANVAS[0],
  zoom: 1,
  canvasWidth: CANVAS[0],
  canvasHeight: CANVAS[1],
};
const HEIGHT = 1.5;
/** Camera at eye height over the origin, level, turned to the right of the z axis by an angle, in radians. */
const camera = (yaw = 0) => {
  const eye = new Vector3(0, HEIGHT, 0);
  return Matrix.LookAtLH(eye, eye.add(new Vector3(Math.sin(yaw), 0, Math.cos(yaw))), Vector3.Up());
};
/** Point of the canvas and depth of a place of the scene, for a level camera turned by yaw. */
const shown = (world: Vector3, yaw = 0) => {
  const at = Vector3.TransformCoordinates(world, camera(yaw));
  return { point: pointAlong(PROJECTION, { x: at.x / at.z, y: at.y / at.z }), distance: at.z };
};
const face = (id: string, x: number, z: number, height = HEIGHT): DetectedFace => ({
  id,
  target: "eye",
  ...shown(new Vector3(x, height, z)),
  spacing: 0.02,
});
const CENTRE: CanvasPoint = { x: 0.5, y: 0.5 };
const reading = (faces: DetectedFace[], changes: Partial<AutoReading> = {}): AutoReading => ({
  faces,
  view: VIEW,
  point: CENTRE,
  touched: false,
  projection: PROJECTION,
  viewMatrix: camera(),
  minZ: 0.1,
  ...changes,
});
/** Memory of a touch at the centre, 3.4 m ahead: the place (0, 1.5, 3.4). */
const kept: AutoMemory = { faceId: null, place: touchedPlace(CENTRE, 3.4, PROJECTION, camera()) };
/** "face <id>", "point", "nearest": what a reading chose. */
const chosen = ({ choice }: ReturnType<typeof chooseAuto>) => (choice.kind === "face" ? `face ${choice.face.id}` : choice.kind);

const NEAR = face("near", 0.1, 6);
const FAR = face("far", 1.2, 9.4);

test("without a touch or a face: the nearest subject", () => {
  const result = chooseAuto(NO_MEMORY, reading([]));
  assert.equal(chosen(result), "nearest");
  assert.deepEqual(result.memory, NO_MEMORY);
});

test("without a touch: the face nearest to the focus point, then followed", () => {
  const first = chooseAuto(NO_MEMORY, reading([FAR, NEAR]));
  assert.equal(chosen(first), "face near");
  const second = chooseAuto(first.memory, reading([FAR, NEAR], { point: FAR.point }));
  assert.equal(chosen(second), "face near", "the face followed stays, though another is nearer to the point");
});

test("followed face lost: the face nearest to the focus point", () => {
  assert.equal(chosen(chooseAuto({ faceId: "near", place: null }, reading([FAR]))), "face far");
});

test("touch with a face detected: the face nearest to the touch, even far from it", () => {
  const result = chooseAuto({ faceId: "near", place: null }, reading([NEAR, FAR], { touched: true, point: FAR.point }));
  assert.equal(chosen(result), "face far");
  assert.equal(chosen(chooseAuto(kept, reading([FAR], { touched: true }))), "face far");
});

test("touch without a face: the depth of the touched point, to keep", () => {
  const touched = { x: 0.3, y: 0.6 };
  const { choice } = chooseAuto({ faceId: "near", place: null }, reading([], { touched: true, point: touched }));
  assert.deepEqual(choice, { kind: "point", point: touched, keep: true });
});

test("place kept: a face detected elsewhere does not take it", () => {
  const result = chooseAuto(kept, reading([FAR]));
  assert.equal(chosen(result), "point");
  assert.equal(result.memory.place, kept.place);
});

test("a face within 0.5 m of the place, on the ground, takes over; at 0.51 m it does not", () => {
  const close = chooseAuto(kept, reading([face("dennis", 0.49, 3.4)]));
  assert.equal(chosen(close), "face dennis");
  assert.deepEqual(close.memory, { faceId: "dennis", place: null });
  assert.equal(chosen(chooseAuto(kept, reading([face("dennis", 0.51, 3.4)]))), "point");
  assert.equal(chosen(chooseAuto(kept, reading([face("dennis", 0, 3.91)]))), "point", "0.51 m in depth");
});

test("the height of the face above the touched place does not count", () => {
  assert.equal(chosen(chooseAuto(kept, reading([face("dennis", 0, 3.4, HEIGHT + 0.6)]))), "face dennis");
});

test("two faces within 0.5 m of the place: the nearest to it", () => {
  assert.equal(chosen(chooseAuto(kept, reading([face("a", -0.4, 3.4), face("b", 0.2, 3.4)]))), "face b");
});

test("place in the scene, camera turned: read where it is now seen", () => {
  const result = chooseAuto(kept, reading([], { viewMatrix: camera(0.1), point: { x: 0.9, y: 0.3 } }));
  assert.ok(result.choice.kind === "point" && !result.choice.keep);
  const expected = shown(new Vector3(0, HEIGHT, 3.4), 0.1).point;
  assertClose(result.choice.point.x, expected.x, 1e-5, "x");
  assertClose(result.choice.point.y, expected.y, 1e-5, "y");
});

test("canvas to scene and back, camera turned", () => {
  const touched = { x: 0.62, y: 0.45 };
  const place = touchedPlace(touched, 5, PROJECTION, camera(0.3));
  const { choice } = chooseAuto({ faceId: null, place }, reading([], { viewMatrix: camera(0.3) }));
  assert.ok(choice.kind === "point");
  assertClose(choice.point.x, touched.x, 1e-5, "x");
  assertClose(choice.point.y, touched.y, 1e-5, "y");
});

test("place out of the covered area: forgotten", () => {
  const result = chooseAuto(kept, reading([FAR], { viewMatrix: camera(0.35) }));
  assert.equal(chosen(result), "face far");
  assert.equal(result.memory.place, null);
});

test("place behind the camera: forgotten", () => {
  const result = chooseAuto(kept, reading([], { viewMatrix: camera(Math.PI) }));
  assert.equal(chosen(result), "nearest");
  assert.deepEqual(result.memory, NO_MEMORY);
});
