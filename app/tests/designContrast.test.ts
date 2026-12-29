// Fast tests of the contrasts of the site's colours (issue #441, src/design.css): text at 4.5:1 and the outlines
// of controls at 3:1, computed with the WCAG formulas [wcag-22-relative-luminance] [wcag-22-contrast-ratio] in the
// three themes (light, dark, and the graphite of the simulator); yellow never a text or a line on its own.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const DESIGN = read("../src/design.css").replace(/\/\*[\s\S]*?\*\//g, "");
const READERS = ["../src/style.css", "../src/activities/lum02.css", "../scripts/build-pages.mjs"];

/** The custom properties of the one block of design.css that the pattern opens. */
function block(opening: RegExp): Map<string, string> {
  const found = [...DESIGN.matchAll(new RegExp(`${opening.source}([^{}]*)\\}`, "gm"))];
  assert.equal(found.length, 1, `one block for ${opening.source}`);
  return new Map([...found[0][1].matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const LIGHT = block(/^:root \{/);
const DARK = block(/^@media \(prefers-color-scheme: dark\) \{\s*:root \{/);
const GRAPHITE = block(/^:root\[data-theme="graphite"\] \{/);
const THEMES = {
  light: LIGHT,
  dark: new Map([...LIGHT, ...DARK]),
  graphite: new Map([...LIGHT, ...GRAPHITE]),
};

/** The `#rrggbb` value of a property in a theme, its `var()` references followed. */
function colour(theme: Map<string, string>, name: string): string {
  const value = theme.get(name);
  assert.ok(value, `${name} is defined`);
  const reference = /^var\((--[\w-]+)\)$/.exec(value);
  if (reference) return colour(theme, reference[1]);
  assert.match(value, /^#[0-9a-f]{6}$/, `${name} is a #rrggbb colour`);
  return value;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const s = parseInt(hex.slice(start, start + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const PAIRS: [string, string, number][] = [
  ...["--texte", "--discret", "--erreur", "--reussi"].flatMap((text): [string, string, number][] => [
    [text, "--fond", 4.5],
    [text, "--surface", 4.5],
  ]),
  ["--sur-jaune", "--jaune", 4.5],
  ["--bordure", "--fond", 3],
  ["--bordure", "--surface", 3],
  ["--selection", "--fond", 3],
  ["--selection", "--surface", 3],
  // The fiche's action on its graphite bar, at the bottom of a phone.
  ["--jaune", "--graphite", 3],
];

for (const [name, theme] of Object.entries(THEMES)) {
  test(`${name} theme: text at 4.5:1, outlines of controls and selection at 3:1`, () => {
    for (const [front, back, least] of PAIRS) {
      const got = ratio(colour(theme, front), colour(theme, back));
      assert.ok(got >= least, `${front} on ${back}: ${got.toFixed(2)}, less than ${least}`);
    }
  });
}

test("the simulator's graphite is the dark theme, and its page asks for it", () => {
  assert.deepEqual([...GRAPHITE], [...DARK]);
  assert.match(read("../simulateur/index.html"), /<html lang="fr" data-theme="graphite">/);
});

test("yellow is only a fill, under --sur-jaune, in the three style readers", () => {
  for (const path of READERS) {
    const rules = read(path).replace(/\/\*[\s\S]*?\*\//g, "").match(/\{[^{}]*var\(--jaune\)[^{}]*\}/g) ?? [];
    assert.ok(rules.length > 0 || path.endsWith("lum02.css"), `${path}: a yellow rule is found`);
    for (const rule of rules) {
      assert.match(rule, /background: var\(--jaune\)/, `${path}: yellow without its fill in ${rule}`);
      assert.match(rule, /[^-]color: var\(--sur-jaune\)/, `${path}: text on yellow in ${rule}`);
    }
    assert.doesNotMatch(read(path), /#ffc21a/i, `${path}: the yellow is taken from design.css`);
  }
});

test("the handle of LUM-02's sliders, yellow ringed in ink, stands out from the page in every theme", () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    const fill = ratio(colour(theme, "--jaune"), colour(theme, "--fond"));
    const ring = ratio(colour(theme, "--sur-jaune"), colour(theme, "--fond"));
    assert.ok(Math.max(fill, ring) >= 3, `${name}: fill ${fill.toFixed(2)}, ring ${ring.toFixed(2)}`);
  }
});

test("the histograms of the review screen: at least 3:1 on the graphite background", () => {
  const style = read("../src/style.css");
  const fills = [...style.matchAll(/\.histogram\.(?:red|green|blue) path \{\s*fill: (#[0-9a-f]{6});/g)].map((m) => m[1]);
  assert.equal(fills.length, 3, "three channel colours");
  for (const fill of fills) {
    const got = ratio(fill, colour(THEMES.graphite, "--fond"));
    assert.ok(got >= 3, `${fill}: ${got.toFixed(2)}`);
  }
});
