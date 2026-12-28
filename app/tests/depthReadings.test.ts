// Tests rapides de l'ordre des lectures de la carte de profondeur (camera/depthReadings.ts ; issue #288). Une « image »
// est une promesse que le test résout : ni horloge, ni navigateur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DepthReadings } from "../src/camera/depthReadings";

/** Lets every promise already resolved run its course. */
const pause = () => new Promise<void>((resolve) => setImmediate(resolve));

function viewfinder() {
  let waiting: (() => void)[] = [];
  return {
    image: () => new Promise<void>((resolve) => void waiting.push(resolve)),
    async render() {
      await pause();
      const seen = waiting;
      waiting = [];
      for (const resolve of seen) resolve();
      await pause();
    },
  };
}

function setup() {
  const readings = new DepthReadings();
  const view = viewfinder();
  const ended: string[] = [];
  const read = (name: string) => async () => {
    await view.image();
    ended.push(name);
  };
  return { readings, view, ended, read };
}

test("une mesure demandée pendant la lecture de l'indicateur lit la même image", async () => {
  const { readings, view, ended, read } = setup();
  void readings.aside(read("indicateur"));
  void readings.inTurn(read("mesure"));
  await view.render();
  assert.deepEqual([...ended].sort(), ["indicateur", "mesure"]);
});

test("la lecture de l'indicateur demandée pendant une mesure lit la même image", async () => {
  const { readings, view, ended, read } = setup();
  void readings.inTurn(read("mesure"));
  void readings.aside(read("indicateur"));
  await view.render();
  assert.deepEqual([...ended].sort(), ["indicateur", "mesure"]);
});

test("le déclencheur n'attend pas la lecture de l'indicateur", async () => {
  const { readings, ended, read } = setup();
  void readings.aside(read("indicateur"));
  void readings.settled().then(() => ended.push("déclencheur"));
  await pause();
  assert.deepEqual(ended, ["déclencheur"]);
});

test("le déclencheur attend la mesure en cours, celle d'un toucher par exemple", async () => {
  const { readings, view, ended, read } = setup();
  void readings.inTurn(read("toucher"));
  void readings.settled().then(() => ended.push("déclencheur"));
  await pause();
  assert.deepEqual(ended, []);
  await view.render();
  assert.deepEqual(ended, ["toucher", "déclencheur"]);
});

test("les mesures périodiques ne s'empilent pas pendant la lecture de l'indicateur, et un toucher passe après une seule", async () => {
  const { readings, view, ended, read } = setup();
  void readings.aside(read("indicateur"));
  for (let beat = 0; beat < 5; beat++) {
    if (!readings.measuring()) void readings.inTurn(read("mesure"));
    await pause();
  }
  void readings.inTurn(read("toucher"));
  await view.render();
  await view.render();
  assert.deepEqual(ended.filter((name) => name !== "indicateur"), ["mesure", "toucher"]);
});

test("les mesures et la remise au départ gardent l'ordre demandé, une image par mesure", async () => {
  const { readings, view, ended, read } = setup();
  void readings.inTurn(read("toucher"));
  void readings.inTurn(() => void ended.push("remise au départ"));
  void readings.inTurn(read("mesure"));
  assert.deepEqual(ended, []);
  await view.render();
  assert.deepEqual(ended, ["toucher", "remise au départ"]);
  await view.render();
  assert.deepEqual(ended, ["toucher", "remise au départ", "mesure"]);
});

test("une lecture en erreur rend null, une mesure en erreur laisse passer la suivante", async (context) => {
  // The errors are logged on purpose; the run's output stays readable.
  const logged = context.mock.method(console, "error", () => undefined);
  const { readings, ended } = setup();
  const fail = () => Promise.reject(new Error("lecture impossible"));
  assert.equal(await readings.aside(fail), null);
  await readings.inTurn(fail);
  assert.equal(readings.measuring(), false);
  await readings.inTurn(() => void ended.push("mesure suivante"));
  assert.deepEqual(ended, ["mesure suivante"]);
  assert.equal(logged.mock.callCount(), 2);
});
