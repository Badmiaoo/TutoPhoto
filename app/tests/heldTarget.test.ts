// Fast tests of camera/heldTarget.ts (issue #282): what the automatic area focused on stays at its place in the scene
// when the camera turns, moves or changes focal length. Expected values: the direction of a fixed point seen from the
// new view, worked out below by trigonometry and similar triangles. Babylon.js computes its matrices in single precision.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { BODY } from "../src/camera/bodies";
import { hold, seen, type FocusTarget } from "../src/camera/heldTarget";
import { fieldOfView, rayThrough } from "../src/camera/optics";
import { WHOLE, aimedPoint, frameFor, viewProjection } from "../src/camera/viewfinder";
import { assertClose } from "./approx";

const CANVAS = [412, 445] as const;
const FRAME = frameFor(...CANVAS, BODY);
const NO_LOUPE = { center: { x: 0, y: 0 }, zoom: 1 };
const projection = (focal: number, loupe = NO_LOUPE) => viewProjection(...CANVAS, FRAME, BODY, focal, loupe);
const EYE = new Vector3(0, 1.5, 0);
/** Camera at a place, turned to the right of the z axis by an angle, in radians; level. */
const view = (yaw: number, from = EYE) =>
  Matrix.LookAtLH(from, from.add(new Vector3(Math.sin(yaw), 0, Math.cos(yaw))), Vector3.Up());
const DISTANCE = 6.5;
const CENTRE: FocusTarget = { kind: "eye", id: "sophia", point: { x: 0.5, y: 0.5 }, size: 0.1 };
const ASIDE: FocusTarget = { kind: "eye", id: "sophia", point: { x: 0.62, y: 0.4 }, size: 0.1 };
const held = (target: FocusTarget) => hold(target, DISTANCE, projection(50), view(0));
/** Direction of the target, in the camera's frame, at z = 1. */
const direction = (target: ReturnType<typeof seen>, focal: number, loupe = NO_LOUPE) => {
  assert.ok(target.point, "in front of the camera");
  return rayThrough(projection(focal, loupe), target.point);
};

test("same view: same point, same size, same subject", () => {
  const now = seen(held(ASIDE), "single", projection(50), view(0), 0.1);
  assert.ok(now.point);
  assertClose(now.point.x, ASIDE.point.x, 1e-5, "x");
  assertClose(now.point.y, ASIDE.point.y, 1e-5, "y");
  assertClose(now.size, ASIDE.size, 1e-5, "size");
  assert.deepEqual([now.kind, now.id], ["eye", "sophia"]);
});

test("camera turned to the right: the target goes to the left by the same angle", () => {
  const ray = direction(seen(held(CENTRE), "single", projection(50), view(0.1), 0.1), 50);
  assertClose(ray.x, -Math.tan(0.1), 1e-5, "x");
  assertClose(ray.y, 0, 1e-5, "y");
});

test("camera moved 1.5 m forward: the target, off centre, goes away from the centre and grows", () => {
  const start = rayThrough(projection(50), ASIDE.point);
  const now = seen(held(ASIDE), "single", projection(50), view(0, new Vector3(0, 1.5, 1.5)), 0.1);
  const ratio = DISTANCE / (DISTANCE - 1.5);
  const ray = direction(now, 50);
  assertClose(ray.x, start.x * ratio, 1e-5, "x");
  assertClose(ray.y, start.y * ratio, 1e-5, "y");
  assertClose(now.size, ASIDE.size * ratio, 1e-5, "size");
});

test("focal length and magnifier: the point is that of the new projection", () => {
  const start = rayThrough(projection(50), ASIDE.point);
  const loupe = { center: { x: 0.1, y: 0.1 }, zoom: 3 };
  for (const [focal, lens] of [[70, NO_LOUPE], [50, loupe]] as const) {
    const ray = direction(seen(held(ASIDE), "single", projection(focal, lens), view(0), 0.1), focal, lens);
    assertClose(ray.x, start.x, 1e-5, `x, ${focal} mm, ×${lens.zoom}`);
    assertClose(ray.y, start.y, 1e-5, `y, ${focal} mm, ×${lens.zoom}`);
  }
});

test("turned past the half field of view: out of the canvas, so the measure is made at the focus point", () => {
  // A half turn of 0.3 rad: more than half the long side of the frame at 50 mm.
  assert.ok(0.3 > fieldOfView(BODY.sensorWidthMm, 50) / 2);
  const now = seen(held(CENTRE), "single", projection(50), view(0.3), 0.1);
  assert.ok(now.point);
  // A focus point apart from the target, so that falling back on it shows.
  const focusPoint = { x: 0.3, y: 0.7 };
  assert.deepEqual(aimedPoint(now.point, WHOLE, focusPoint), focusPoint);
});

test("behind the camera: no point, but the kind and the subject are kept", () => {
  for (const [name, now] of [
    ["walked past it", seen(held(CENTRE), "single", projection(50), view(0, new Vector3(0, 1.5, 7)), 0.1)],
    ["half turn", seen(held(CENTRE), "single", projection(50), view(Math.PI), 0.1)],
  ] as const) {
    assert.equal(now.point, null, name);
    assert.deepEqual([now.kind, now.id, now.size], ["eye", "sophia", 0], name);
  }
});

test("AF Servo: between two readings the target keeps its place in the viewfinder, at the lens of the moment", () => {
  const start = rayThrough(projection(50), ASIDE.point);
  const turned = view(0.1, new Vector3(0, 1.5, 1.5));
  const now = seen(held(ASIDE), "continuous", projection(70), turned, 0.1);
  const ray = direction(now, 70);
  assertClose(ray.x, start.x, 1e-5, "x");
  assertClose(ray.y, start.y, 1e-5, "y");
  assertClose(now.size, (ASIDE.size * 70) / 50, 1e-5, "size");
});
