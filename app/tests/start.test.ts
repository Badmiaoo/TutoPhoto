// Tests rapides de start.ts (issue #274) : la remise de l'appareil à sa place et à sa direction de départ, et « Tout
// remettre au départ », qui rend tout l'état du simulateur sauf les noms affichés.
import { test } from "node:test";
import assert from "node:assert/strict";
import { initialSettings, readSettings, SettingsStore, type Settings, type SettingsStorage } from "../src/camera/settings";
import { resetToStart, startPose } from "../src/start";
import { Countdown } from "../src/ui/countdown";

/** Mémoire de test : un dictionnaire. */
function memory(): SettingsStorage {
  const items = new Map<string, string>();
  return { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => void items.set(key, value) };
}

/** Un choix différent de la valeur de départ pour chaque réglage : ceux qu'un exercice peut laisser derrière lui. */
const LEFT_BEHIND: Settings = {
  aperture: 3,
  shutter: 20,
  iso: 18,
  focalIndex: 0,
  focusMode: "continuous",
  areaMode: "auto",
  detection: "animal",
  release: "ch",
  timerDelay: 2,
  exposureMode: "A",
  compensation: 3,
  autoIso: false,
  maxIso: 12,
  minShutter: 33,
  names: "nikon",
  previewAll: false,
  previewBrightness: false,
  previewNoise: false,
  previewDepthOfField: false,
  previewBalance: false,
  grid: "thirds",
  tripod: true,
  reviewDisplay: "histograms",
};

/** Simulateur de test : l'appareil à l'orientation que scene.ts donne au départ, et l'état que chaque partie tient. */
function simulator({ enabled = true, shooting = false } = {}) {
  const storage = memory();
  const settings = new SettingsStore(storage);
  const eye = { x: 0, z: 0, set: (x: number, z: number) => void Object.assign(eye, { x, z }) };
  const velocity = { x: 0, y: 0 };
  const camera = {
    rotation: { x: 0.06, y: 0, z: 0 },
    cameraRotation: { x: 0, y: 0 },
    movement: { resetRotationVelocity: () => void Object.assign(velocity, { x: 0, y: 0 }) },
  };
  const state = { challenge: null as string | null, viewAtStart: true, focusAtStart: true };
  // Le compte du retardateur, comme ui/shutter.ts : dans le défi SIT-28, le panneau est grisé jusqu'à son arrêt.
  const countdown = new Countdown();
  const timer = { photos: 0, greyed: false };
  const startTimer = (seconds: number, alone: boolean) => {
    timer.greyed = alone;
    countdown.start(seconds, () => undefined, () => void timer.photos++);
  };
  const stopCountdown = () => {
    if (countdown.stop()) timer.greyed = false;
  };
  const targets = {
    settings,
    backToStart: startPose({ eye, camera }),
    panel: { isEnabled: () => enabled && !timer.greyed, resetView: () => void (state.viewAtStart = true) },
    shutter: { isShooting: () => shooting, stopCountdown },
    autofocus: { restart: () => void (state.focusAtStart = true) },
    challenges: { choose: (id: null) => void (state.challenge = id) },
  };
  /** Ce qu'un exercice laisse : tout ailleurs qu'au départ. */
  const play = () => {
    settings.set(LEFT_BEHIND);
    eye.set(-6, 2);
    Object.assign(camera.rotation, { x: -0.6, y: 0.65, z: 0.1 });
    Object.assign(camera.cameraRotation, { x: 0.01, y: -0.02 });
    Object.assign(velocity, { x: 0.3, y: -0.4 });
    Object.assign(state, { challenge: "SIT-05", viewAtStart: false, focusAtStart: false });
  };
  const pose = () => ({ x: eye.x, z: eye.z, rotation: { ...camera.rotation }, pending: { ...camera.cameraRotation }, velocity: { ...velocity } });
  return { storage, settings, targets, state, play, pose, countdown, timer, startTimer };
}

const START_POSE = { x: 0, z: 0, rotation: { x: 0.06, y: 0, z: 0 }, pending: { x: 0, y: 0 }, velocity: { x: 0, y: 0 } };

test("le jeu d'essai change chaque réglage", () => {
  const initial = initialSettings();
  const same = (Object.keys(initial) as (keyof Settings)[]).filter((key) => LEFT_BEHIND[key] === initial[key]);
  assert.deepEqual(same, []);
});

test("« Retour au départ » : place et direction de départ, sans élan, réglages gardés", () => {
  const s = simulator();
  s.play();
  s.targets.backToStart();
  assert.deepEqual(s.pose(), START_POSE);
  assert.deepEqual(s.settings.all(), LEFT_BEHIND);
  assert.equal(s.state.challenge, "SIT-05");
});

test("« Tout remettre au départ » : tout l'état revient, sauf les noms affichés, et la visite suivante le relit", () => {
  const s = simulator();
  s.play();
  assert.equal(resetToStart(s.targets), true);
  const expected = { ...initialSettings(), names: "nikon" };
  assert.deepEqual(s.settings.all(), expected);
  assert.deepEqual(readSettings(s.storage), expected);
  assert.deepEqual(s.pose(), START_POSE);
  assert.deepEqual(s.state, { challenge: null, viewAtStart: true, focusAtStart: true });
});

for (const [moment, options] of [
  ["pendant le calcul d'une photo", { enabled: false }],
  ["au début d'une prise, avant que le panneau soit grisé", { shooting: true }],
] as const) {
  test(`« Tout remettre au départ » ${moment} : refusé, rien ne change`, () => {
    const s = simulator(options);
    s.play();
    const before = { pose: s.pose(), settings: { ...s.settings.all() }, state: { ...s.state } };
    assert.equal(resetToStart(s.targets), false);
    assert.deepEqual({ pose: s.pose(), settings: { ...s.settings.all() }, state: { ...s.state } }, before);
  });
}

for (const [where, alone] of [
  ["en entraînement libre", false],
  ["dans le défi SIT-28, panneau grisé", true],
] as const) {
  test(`« Tout remettre au départ » pendant le compte du retardateur, ${where} : tout revient, aucune photo dans les 12 s (issue #446)`, (context) => {
    context.mock.timers.enable({ apis: ["setTimeout"] });
    const s = simulator();
    s.play();
    s.startTimer(10, alone);
    context.mock.timers.tick(3000);
    assert.equal(resetToStart(s.targets), true);
    assert.equal(s.countdown.running(), false);
    assert.equal(s.targets.panel.isEnabled(), true);
    assert.deepEqual(s.settings.all(), { ...initialSettings(), names: "nikon" });
    for (let second = 0; second < 12; second++) context.mock.timers.tick(1000);
    assert.equal(s.timer.photos, 0);
  });
}
