// Tests rapides de ce que l'autofocus lit de lui-même (camera/focusReading.ts ; issue #277).
import { test } from "node:test";
import assert from "node:assert/strict";
import { ownReading } from "../src/camera/focusReading";

test("AF-S : la première lecture place l'objectif sans choisir de sujet, puis plus rien sans toucher", () => {
  assert.equal(ownReading("single", false), "rest");
  assert.equal(ownReading("single", true), null);
});

test("AF-C : l'appareil fait le point en permanence, dès la première lecture", () => {
  assert.equal(ownReading("continuous", false), "focus");
  assert.equal(ownReading("continuous", true), "focus");
});
