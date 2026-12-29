// Tests rapides du compte à rebours du retardateur (ui/countdown.ts) : ce qu'il affiche, sa fin et son arrêt (issue #446).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Countdown } from "../src/ui/countdown";

test("compte de 3 s : 3, 2, 1, puis une seule fin", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const countdown = new Countdown();
  const seen: (number | string)[] = [];
  countdown.start(3, (left) => void seen.push(left), () => void seen.push(countdown.running() ? "en cours" : "fin"));
  assert.deepEqual(seen, [3]);
  assert.equal(countdown.running(), true);
  for (let second = 0; second < 5; second++) context.mock.timers.tick(1000);
  assert.deepEqual(seen, [3, 2, 1, "fin"]);
  assert.equal(countdown.running(), false);
});

test("compte arrêté : plus rien n'est affiché, la fin n'arrive pas, et un nouveau compte peut partir", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const countdown = new Countdown();
  const seen: (number | string)[] = [];
  const start = () => countdown.start(2, (left) => void seen.push(left), () => void seen.push("fin"));
  start();
  context.mock.timers.tick(1000);
  assert.equal(countdown.stop(), true);
  assert.equal(countdown.running(), false);
  for (let second = 0; second < 5; second++) context.mock.timers.tick(1000);
  assert.deepEqual(seen, [2, 1]);
  assert.equal(countdown.stop(), false);
  start();
  for (let second = 0; second < 2; second++) context.mock.timers.tick(1000);
  assert.deepEqual(seen, [2, 1, 2, 1, "fin"]);
});
