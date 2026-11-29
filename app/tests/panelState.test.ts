// Tests rapides de l'état du panneau du boîtier (ui/panel/state.ts, sorti de ui/cameraPanel.ts à la version 0.4.21 :
// Sujet 52 du plan de corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Ce qui est attendu :
// les écritures que disent les commentaires du module (la correction comme l'affiche le Z 6, l'ouverture avec le point
// d'après la décision D5, les poses longues avec la virgule, le résumé de la photo) et ce que dit docs/camera-physique.md
// (« Modes d'exposition, correction et ISO auto ») : la photo suit les réglages que retient l'appareil. Ce que
// l'appareil retient est testé dans tests/exposureModes.test.ts, et n'est pas refait ici.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FOCAL_LENGTHS, SCALES, apertureLabel, apertureValue, isoLabel, isoValue, shutterIndexOf, shutterSeconds } from "../src/camera/exposure";
import { initialSettings, type Settings } from "../src/camera/settings";
import type { Frame } from "../src/camera/viewfinder";
import { t } from "../src/texts";
import {
  compensationText,
  currentSettings,
  dialLabel,
  exposureSummary,
  limitSentence,
  previewShows,
  resolvedExposure,
} from "../src/ui/panel/state";

const indexOf = (label: (i: number) => string, size: number, wanted: string): number => {
  for (let i = 0; i < size; i++) if (label(i) === wanted) return i;
  throw new Error(`${wanted} absent de l'échelle`);
};
const aperture = (wanted: string) => indexOf(apertureLabel, SCALES.aperture, wanted);
const iso = (wanted: string) => indexOf(isoLabel, SCALES.iso, wanted);
const settings = (changes: Partial<Settings>): Settings => ({ ...initialSettings(), ...changes });
const FRAME = { left: 39, top: 0, width: 1202, height: 800, portrait: false } as Frame;

test("correction : un chiffre après la virgule et son signe, comme l'affiche le Z 6 (« ±0.0 »), avec la virgule", () => {
  assert.equal(compensationText(0), "±0,0");
  assert.equal(compensationText(3), "+1,0");
  assert.equal(compensationText(-1), "−0,3");
  assert.equal(compensationText(2), "+0,7");
  assert.equal(compensationText(-15), "−5,0");
});

test("molettes : « f/5.6 » avec le point (D5), « 1/100 s », une pose longue avec la virgule, l'ISO, la focale", () => {
  const exposure = { aperture: aperture("5.6"), shutter: shutterIndexOf("1/100"), iso: iso("800") };
  assert.equal(dialLabel("aperture", exposure, 0), "f/5.6");
  assert.equal(dialLabel("shutter", exposure, 0), "1/100 s");
  assert.equal(dialLabel("shutter", { ...exposure, shutter: shutterIndexOf("2.5") }, 0), "2,5 s");
  assert.equal(dialLabel("shutter", { ...exposure, shutter: shutterIndexOf("30") }, 0), "30 s");
  assert.equal(dialLabel("iso", exposure, 0), "800");
  for (const [i, mm] of FOCAL_LENGTHS.entries()) assert.equal(dialLabel("focal", exposure, i), `${mm} mm`);
});

test("résumé de la photo : mode, ouverture, vitesse, ISO, correction s'il y en a une, focale", () => {
  const manual = settings({
    exposureMode: "M",
    autoIso: false,
    compensation: 0,
    aperture: aperture("8"),
    shutter: shutterIndexOf("1/100"),
    iso: iso("100"),
    focalIndex: FOCAL_LENGTHS.indexOf(50),
  });
  // En M sans ISO auto, l'appareil retient les réglages choisis : l'exemple du type CurrentSettings.
  assert.equal(exposureSummary(manual, resolvedExposure(manual)), "M · f/8 · 1/100 s · ISO 100 · 50 mm");
  const corrected = { ...manual, compensation: 3 };
  assert.equal(exposureSummary(corrected, resolvedExposure(corrected)), "M · f/8 · 1/100 s · ISO 100 · corr. +1,0 IL · 50 mm");
  // ISO auto : la valeur retenue, suivie de « (auto) ».
  const auto = { ...manual, autoIso: true };
  const resolved = resolvedExposure(auto);
  assert.match(exposureSummary(auto, resolved), new RegExp(`^M · f/8 · 1/100 s · ISO ${isoLabel(resolved.settings.iso)} \\(auto\\) · 50 mm$`));
});

test("clignotement : aucune phrase sans clignotement ; en A, trop de lumière pour 1/4000 s, la phrase de la vitesse", () => {
  const quiet = settings({ exposureMode: "M", autoIso: false, aperture: aperture("8"), shutter: shutterIndexOf("1/100"), iso: iso("100") });
  assert.equal(resolvedExposure(quiet).flashing, null);
  assert.equal(limitSentence(quiet, resolvedExposure(quiet)), "");
  // Scène à 12,5 IL (camera/exposure.ts), f/1.4 et ISO 6400 : il faudrait une pose bien plus courte que 1/4000 s.
  const bright = settings({ exposureMode: "A", autoIso: false, compensation: 0, aperture: aperture("1.4"), iso: iso("6400") });
  const resolved = resolvedExposure(bright);
  assert.equal(resolved.flashing, "shutter");
  assert.equal(limitSentence(bright, resolved), `${t("limitShutter")}\u00a0: ${t("tooBright")}.`);
});

test("aperçu : un effet montré seulement quand l'interrupteur général et le sien sont en marche", () => {
  assert.deepEqual(previewShows(settings({})), { brightness: true, noise: true, depthOfField: true, balance: true });
  assert.deepEqual(previewShows(settings({ previewAll: false })), { brightness: false, noise: false, depthOfField: false, balance: false });
  assert.deepEqual(previewShows(settings({ previewNoise: false, previewBalance: false })), {
    brightness: true,
    noise: false,
    depthOfField: true,
    balance: false,
  });
});

test("réglages courants : la photo suit ce que retient l'appareil, avec le boîtier, la focale et le cadre", () => {
  // Mode A avec ISO auto : l'appareil choisit la vitesse et peut changer l'ISO.
  const s = settings({ exposureMode: "A", autoIso: true, brand: "canon", focalIndex: FOCAL_LENGTHS.indexOf(85) });
  const resolved = resolvedExposure(s);
  const current = currentSettings(s, FRAME);
  assert.equal(current.body.model, "Canon EOS R50");
  assert.equal(current.focalMm, 85);
  assert.equal(current.frame, FRAME);
  assert.equal(current.aperture, apertureValue(resolved.settings.aperture));
  assert.equal(current.shutterSeconds, shutterSeconds(resolved.settings.shutter));
  assert.equal(current.iso, isoValue(resolved.settings.iso));
  assert.equal(current.exposure, 2 ** resolved.offset);
  assert.equal(current.summary, exposureSummary(s, resolved));
  assert.deepEqual(current.labels, {
    aperture: `f/${apertureLabel(resolved.settings.aperture)}`,
    shutter: dialLabel("shutter", resolved.settings, s.focalIndex),
    iso: `ISO ${isoLabel(resolved.settings.iso)}`,
    focal: "85 mm",
  });
});
