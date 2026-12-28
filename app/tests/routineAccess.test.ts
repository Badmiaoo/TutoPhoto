// Tests rapides de routineAccess.ts, l'accès de la routine de test au simulateur (Sujet 49 du plan de corrections,
// version 0.4.19) : le paramètre de l'adresse qui le pose, et la remise au départ par un seul appel au magasin de
// réglages, avec l'appareil à sa place et à son orientation de départ, sans élan.
import { test } from "node:test";
import assert from "node:assert/strict";
import { initialSettings, SettingsStore, type Settings } from "../src/camera/settings";
import { routineAccess, routineRequested } from "../src/routineAccess";

test("paramètre « routine » : avec ou sans valeur, seul ou avec d'autres", () => {
  for (const search of ["?routine", "?routine=1", "?lang=en&routine", "?diagnostic&routine"]) {
    assert.equal(routineRequested(search), true, search);
  }
  for (const search of ["", "?", "?diagnostic", "?routines", "?defi=SIT-06", "?r=routine"]) {
    assert.equal(routineRequested(search), false, search);
  }
});

/** Caméra et œil de test, à l'orientation que scene.ts donne au départ (lacet nul, tangage vers le bas). */
function targets() {
  const calls: Partial<Settings>[] = [];
  const store = new SettingsStore(null);
  const settings = {
    set(changes: Partial<Settings>) {
      calls.push(changes);
      store.set(changes);
    },
  };
  const eyeAt = { x: 0, z: 0 };
  const eye = {
    set(x: number, z: number) {
      eyeAt.x = x;
      eyeAt.z = z;
    },
  };
  // Système de mouvement de test : une vitesse de rotation (l'élan), et la rotation de la dernière image.
  const movement = {
    velocity: { x: 0, y: 0 },
    rotationDeltaCurrentFrame: { x: 0, y: 0 },
    resetRotationVelocity() {
      movement.velocity.x = 0;
      movement.velocity.y = 0;
    },
  };
  const camera = { rotation: { x: 0.06, y: 0, z: 0 }, cameraRotation: { x: 0, y: 0 }, movement };
  // Horloge de la scène de test : les instants où elle a été placée.
  const instants: number[] = [];
  const time = { release: (at: number) => void instants.push(at) };
  // Mise au point de test : à chaque remise, ce que le magasin et la place montrent à cet instant.
  const restarts: { iso: number; x: number; yaw: number }[] = [];
  const restartFocus = () => void restarts.push({ iso: store.get("iso"), x: eyeAt.x, yaw: camera.rotation.y });
  return { calls, store, settings, eye, eyeAt, camera, movement, time, instants, restartFocus, restarts };
}

test("remise au départ : un seul appel au magasin, avec les écarts demandés, et l'appareil au départ", () => {
  const t = targets();
  const access = routineAccess(t);
  // Ce qu'une étape a pu changer : des réglages, la place de l'appareil, son orientation et son élan.
  t.store.set({ iso: 18, focusMode: "continuous", grid: "thirds", reviewDisplay: "highlights" });
  t.eye.set(-6, 0);
  t.camera.rotation.x = -0.6;
  t.camera.rotation.y = 0.65;
  t.camera.cameraRotation.x = 0.01;
  t.camera.cameraRotation.y = -0.02;
  t.movement.velocity.x = 0.3;
  t.calls.length = 0;
  access.reset({ autoIso: false, previewDepthOfField: false });
  assert.equal(t.calls.length, 1);
  assert.deepEqual(t.store.all(), { ...initialSettings(), autoIso: false, previewDepthOfField: false });
  assert.deepEqual(t.eyeAt, { x: 0, z: 0 });
  assert.deepEqual(t.camera.rotation, { x: 0.06, y: 0, z: 0 });
  assert.deepEqual(t.camera.cameraRotation, { x: 0, y: 0 });
  assert.deepEqual(t.movement.velocity, { x: 0, y: 0 });
  assert.deepEqual(access.pose(), { yaw: 0, pitch: 0.06, turning: 0 });
  // Sans écart : les réglages de départ, tous.
  access.reset();
  assert.deepEqual(t.store.all(), initialSettings());
  assert.deepEqual(access.initial(), initialSettings());
});

test("remise au départ : la mise au point relancée une fois par appel, après les réglages et la place", () => {
  const t = targets();
  const access = routineAccess(t);
  t.store.set({ iso: 18 });
  t.eye.set(-6, 0);
  t.camera.rotation.y = 0.65;
  access.reset({ iso: 3 });
  assert.deepEqual(t.restarts, [{ iso: 3, x: 0, yaw: 0 }]);
});

test("remise au départ : un réglage refusé lève une exception, sans rien changer", () => {
  const t = targets();
  const access = routineAccess(t);
  t.store.set({ iso: 18 });
  t.camera.rotation.y = 0.65;
  assert.throws(() => access.reset({ iso: -1 }));
  assert.equal(t.store.get("iso"), 18);
  assert.equal(t.camera.rotation.y, 0.65);
  assert.deepEqual(t.restarts, []);
});

test("orientation : lacet, tangage et rotation de la dernière image", () => {
  const t = targets();
  const access = routineAccess(t);
  t.camera.rotation.x = -0.3;
  t.camera.rotation.y = 0.2;
  t.movement.rotationDeltaCurrentFrame.x = 0.003;
  t.movement.rotationDeltaCurrentFrame.y = 0.004;
  const pose = access.pose();
  assert.equal(pose.yaw, 0.2);
  assert.equal(pose.pitch, -0.3);
  assert.ok(Math.abs(pose.turning - 0.005) < 1e-12);
});

test("horloge de la scène : placée à l'instant demandé, et à lui seul", () => {
  const t = targets();
  const access = routineAccess(t);
  access.reset();
  assert.deepEqual(t.instants, []);
  access.sceneTime(12.5);
  assert.deepEqual(t.instants, [12.5]);
});
