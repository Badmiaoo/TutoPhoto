// The gestures that turn the camera (src/cameraInputs.ts): a finger turns it as a mouse does (issue #310).
// The events go through the scene's pointer observable, which Babylon.js's own inputs listen to; the frames are those of
// NullEngine, without a browser. Not covered here: what a real browser sends (scripts/test_app.cjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { NullEngine } from "@babylonjs/core/Engines/nullEngine";
import { Scene } from "@babylonjs/core/scene";
import { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { PointerEventTypes, PointerInfo } from "@babylonjs/core/Events/pointerEvents";
import type { IPointerEvent } from "@babylonjs/core/Events/deviceInputEvents";
import type { PickingInfo } from "@babylonjs/core/Collisions/pickingInfo";
import { turnOnly } from "../src/cameraInputs";

type Pointer = "mouse" | "touch";

/** 150 px at 1/4000 rad per pixel, carried to ten times as much by the inertia (0.9). */
const TURN_150_PX = 0.375;

function rig(pointer: Pointer) {
  const scene = new Scene(new NullEngine());
  const camera = new UniversalCamera("camera", Vector3.Zero(), scene);
  turnOnly(camera);
  camera.attachControl(true);
  const send = (type: number, x: number, y: number, pointerId = 1) => {
    const event = { pointerType: pointer, pointerId, button: type === PointerEventTypes.POINTERMOVE ? -1 : 0, clientX: x, clientY: y, target: null, preventDefault() {} };
    scene.onPointerObservable.notifyObservers(new PointerInfo(type, event as unknown as IPointerEvent, null as unknown as PickingInfo), type);
  };
  const frames = (count: number) => {
    for (let i = 0; i < count; i++) camera.update();
  };
  return {
    camera,
    down: (x: number, y: number, id?: number) => send(PointerEventTypes.POINTERDOWN, x, y, id),
    move: (x: number, y: number, id?: number) => send(PointerEventTypes.POINTERMOVE, x, y, id),
    up: (x: number, y: number, id?: number) => send(PointerEventTypes.POINTERUP, x, y, id),
    frames,
    /** Lets the inertia die out. */
    settle: () => frames(300),
  };
}

const near = (actual: number, expected: number, what: string) =>
  assert.ok(Math.abs(actual - expected) < 0.001, `${what}: ${actual.toFixed(4)} rad, expected ${expected}`);

for (const pointer of ["mouse", "touch"] as const) {
  for (const steps of [1, 30]) {
    test(`${pointer}: a drag of 150 px over ${steps} frame(s) turns the camera by 0.375 rad`, () => {
      const r = rig(pointer);
      r.down(100, 100);
      for (let i = 1; i <= steps; i++) {
        r.move(100 + (150 * i) / steps, 100 + (150 * i) / steps);
        r.frames(1);
      }
      r.up(250, 250);
      r.settle();
      near(r.camera.rotation.y, TURN_150_PX, "to the right");
      near(r.camera.rotation.x, TURN_150_PX, "downwards");
    });
  }

  test(`${pointer}: held still away from where it landed, it no longer turns the camera`, () => {
    const r = rig(pointer);
    r.down(100, 100);
    r.move(250, 100);
    r.settle();
    const held = r.camera.rotation.y;
    r.frames(60);
    assert.equal(r.camera.rotation.y, held);
  });
}

test("a second finger does not turn the camera, the first one lifted before it", () => {
  const r = rig("touch");
  r.down(100, 100, 1);
  r.down(300, 300, 2);
  r.move(400, 400, 2);
  r.settle();
  assert.equal(r.camera.rotation.y, 0);
  r.up(100, 100, 1);
  r.move(500, 500, 2);
  r.up(500, 500, 2);
  r.settle();
  assert.equal(r.camera.rotation.y, 0);
  assert.equal(r.camera.rotation.x, 0);
});

test("a second finger lifted leaves the drag of the first one as it was", () => {
  const r = rig("touch");
  r.down(100, 100, 1);
  r.down(300, 300, 2);
  r.up(300, 300, 2);
  r.move(250, 100, 1);
  r.up(250, 100, 1);
  r.settle();
  near(r.camera.rotation.y, TURN_150_PX, "to the right");
});

test("a finger down while the controls are detached is ignored until it lands again", () => {
  const r = rig("touch");
  r.down(100, 100);
  r.camera.detachControl();
  r.move(150, 100);
  r.camera.attachControl(true);
  r.move(250, 100);
  r.settle();
  assert.equal(r.camera.rotation.y, 0);
  r.up(250, 100);
  r.down(100, 100);
  r.move(250, 100);
  r.up(250, 100);
  r.settle();
  near(r.camera.rotation.y, TURN_150_PX, "after a new touch");
});
