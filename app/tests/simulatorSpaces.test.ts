// Fast tests of the simulator's non-breaking spaces (src/frenchSpaces.ts, issue #298): a camera name, a number and its unit,
// or a mode and its letter never split at the end of a line. The composed texts are checked on the page by the routine.
import { test } from "node:test";
import assert from "node:assert/strict";
import { frenchSpaces, simulatorSpaces } from "../src/frenchSpaces";
import { messageKeys, setNameBrand, t } from "../src/texts";

/** Shows each non-breaking space as "_", so that a failure can be read. */
const shown = (text: string) => simulatorSpaces(text).replace(/\u00a0/g, "_");

test("a camera name stays in one piece", () => {
  assert.equal(shown("l'EOS R50, le Nikon Z 6, l'A7 III et l'EOS 90D"), "l'EOS_R50, le Nikon Z_6, l'A7_III et l'EOS_90D");
});

test("a number, or its placeholder, stays with its unit", () => {
  assert.equal(shown("85 mm, 3 cm, 23 µm, 6,2 m, 1,5 px, 12 ms, 1/4000 s"), "85_mm, 3_cm, 23_µm, 6,2_m, 1,5_px, 12_ms, 1/4000_s");
  assert.equal(shown("−0,2 IL, 1/3 d'IL, 40 Mio, 7,6 vps, 12 %"), "−0,2_IL, 1/3_d'IL, 40_Mio, 7,6_vps, 12_%");
  assert.equal(shown("à {f} mm et {d} m."), "à {f}_mm et {d}_m.");
  assert.equal(shown("ISO 100 (ISO 12232)"), "ISO_100 (ISO_12232)");
});

test("a mode, a zone or a drive speed keeps its letters", () => {
  assert.equal(shown("En Av et en Tv, le mode Av"), "En_Av et en_Tv, le mode_Av");
  assert.equal(shown("Continu Lo, Continu Mid, Continu Hi ; en Lo"), "Continu_Lo, Continu_Mid, Continu_Hi\u202f; en_Lo");
  assert.equal(shown("(mode A) En M, en S ; Zone L, Continu H (étendu)"), "(mode_A) En_M, en_S\u202f; Zone_L, Continu_H (étendu)");
});

test("the punctuation keeps the spaces of frenchSpaces", () => {
  assert.equal(simulatorSpaces("« a » : b ?"), frenchSpaces("« a » : b ?"));
});

test("what is no such group keeps its ordinary spaces", () => {
  for (const text of [
    "étape 1 sur 2",
    "les 3 mises au point",
    "WebGL 1 sans",
    "SIT-28 s'ouvre",
    "Zone AF",
    "Mode AF",
    "en AF-C",
    "en Avant",
    "en A7",
    "ISO auto",
    "ISO AUTO Maximum",
    "Canon EOS",
  ]) {
    assert.equal(simulatorSpaces(text), text);
  }
});

test("a second pass changes nothing", () => {
  const once = simulatorSpaces("En A : l'EOS R50 à 85 mm, ISO 100 ?");
  assert.equal(simulatorSpaces(once), once);
});

test("no text of the three brands can split such a group", () => {
  // Written apart from the conversion, on purpose: any digit or placeholder before a short unit, any lone capital or short mode name.
  const breakable = /[\d}] (?:[mcµ]?m|px|m?s|(?:d['’])?IL|Mio|vps|%)(?![\p{L}\p{N}'’])|ISO \d|EOS R?\d|Z 6|A7 III|(?:[Mm]odes?|[Ee]n|Zone|Continu) (?:[A-Z]|Av|Tv|Lo|Mid|Hi)(?![\p{L}\p{N}'’])/u;
  const left: string[] = [];
  let read = 0;
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    for (const key of messageKeys) {
      read++;
      const found = t(key).match(breakable);
      if (found) left.push(`${brand}, ${key}: ${found[0]}`);
    }
  }
  setNameBrand("canon");
  assert.ok(read > 900, `${read} texts read`);
  assert.deepEqual(left, []);
});
