// Fast tests of the contrast of the viewfinder's guides with the scene (issue #307): the framing grids and the
// autofocus coverage zone are a light line beside a dark one, both translucent, drawn over a scene of any colour.
// The WCAG "Non-text Contrast" criterion asks 3:1 against adjacent colours [wcag-22-non-text-contrast]; as with
// technique C40 [wcag-c40-two-color], applied by analogy, it is enough that one of the two lines reaches it. The
// test reads the colours in style.css, lays each over every grey from 0 to 255 without rounding, and computes the
// ratio with the WCAG formulas [wcag-22-relative-luminance] [wcag-22-contrast-ratio].
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const STYLE = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

type Colour = { rgb: [number, number, number]; alpha: number };

/** The top-level rules of the style sheet: the selector, written on one line at the start of it, and the body. */
const RULES = [...STYLE.matchAll(/^([^\s{}][^{}\n]*) \{([^}]*)\}/gm)].map((m) => ({ selector: m[1], body: m[2] }));

/** The first `rgb(R G B / A)` colour of a property in the rule of a selector, which must be written exactly once. */
function colour(selector: string, property: string): Colour {
  const rules = RULES.filter((rule) => rule.selector === selector);
  assert.equal(rules.length, 1, `one rule for ${selector}`);
  const value = rules[0].body
    .split(";")
    .map((declaration) => declaration.trim())
    .find((declaration) => declaration.startsWith(`${property}:`))
    ?.slice(property.length + 1);
  assert.ok(value, `${property} in ${selector}`);
  const m = /rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/.exec(value);
  assert.ok(m, `rgb() colour in ${selector} ${property}: ${value}`);
  return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: Number(m[4]) };
}

function luminance(rgb: readonly number[]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: readonly number[], b: readonly number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function over(top: Colour, below: readonly number[]): number[] {
  return top.rgb.map((v, k) => top.alpha * v + (1 - top.alpha) * below[k]);
}

/**
 * The grey where the better of the two lines has the least contrast with the scene, and that contrast. `onDark`: the
 * light line is drawn on the dark one (the diagonals) rather than on the scene.
 */
function worstGrey(light: Colour, dark: Colour, onDark = false): { grey: number; ratio: number } {
  let worst = { grey: -1, ratio: Infinity };
  for (let grey = 0; grey <= 255; grey++) {
    const scene = [grey, grey, grey];
    const shade = over(dark, scene);
    const best = Math.max(ratio(over(light, onDark ? shade : scene), scene), ratio(shade, scene));
    if (best < worst.ratio) worst = { grey, ratio: best };
  }
  return worst;
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

test("framing grid, straight lines: at least 3:1 with any grey scene, 3.435:1 at grey 126", () => {
  const light = colour(".grid-line", "background");
  for (const selector of [".grid-line.vertical", ".grid-line.horizontal"]) {
    const worst = worstGrey(light, colour(selector, "box-shadow"));
    assert.ok(worst.ratio >= 3, `${selector}: ${worst.ratio} at grey ${worst.grey}`);
    assert.deepEqual({ grey: worst.grey, ratio: round3(worst.ratio) }, { grey: 126, ratio: 3.435 }, selector);
  }
});

test("framing grid, diagonals: at least 3:1 with any grey scene, 3.282:1 at grey 121", () => {
  const worst = worstGrey(colour(".grid-diagonal.light", "stroke"), colour(".grid-diagonal.shade", "stroke"), true);
  assert.ok(worst.ratio >= 3, `${worst.ratio} at grey ${worst.grey}`);
  assert.deepEqual({ grey: worst.grey, ratio: round3(worst.ratio) }, { grey: 121, ratio: 3.282 });
});

test("autofocus coverage zone, where a dash is drawn: at least 3:1 with any grey scene, 3.435:1 at grey 126", () => {
  const worst = worstGrey(colour(".af-coverage", "border"), colour(".af-coverage", "box-shadow"));
  assert.ok(worst.ratio >= 3, `${worst.ratio} at grey ${worst.grey}`);
  assert.deepEqual({ grey: worst.grey, ratio: round3(worst.ratio) }, { grey: 126, ratio: 3.435 });
});
