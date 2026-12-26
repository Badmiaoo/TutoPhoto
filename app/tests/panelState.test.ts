// Tests rapides de l'état du panneau du boîtier (ui/panel/state.ts, sorti de ui/cameraPanel.ts à la version 0.4.21 :
// Sujet 52 du plan de corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Ce qui est attendu :
// les écritures que disent les commentaires du module (la correction comme l'affiche le Z 6, l'ouverture avec le point
// d'après la décision D5, le résumé de la photo) ; la virgule des autres valeurs décimales, poses longues et IL compris
// (git show e3ed4f6:docs/propositions.md, « Fiches d'exposition : des exercices jouables à la lettre », choix 1) ; et
// docs/camera-physique.md, « Modes d'exposition, correction et ISO auto » : le calcul par indices des échelles, son
// exemple et celui de la légende de la photo, que la photo suit les réglages que retient l'appareil. Le reste de ce que
// l'appareil retient est testé dans tests/exposureModes.test.ts.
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
  dialStep,
  exposureSummary,
  limitSentence,
  previewShows,
  resolvedExposure,
  type Dial,
} from "../src/ui/panel/state";

const indexOf = (label: (i: number) => string, size: number, wanted: string): number => {
  for (let i = 0; i < size; i++) if (label(i) === wanted) return i;
  throw new Error(`${wanted} absent de l'échelle`);
};
const aperture = (wanted: string) => indexOf(apertureLabel, SCALES.aperture, wanted);
const iso = (wanted: string) => indexOf(isoLabel, SCALES.iso, wanted);
const settings = (changes: Partial<Settings>): Settings => ({ ...initialSettings(), ...changes });
const FRAME = { left: 39, top: 0, width: 1202, height: 800, portrait: false } as Frame;
// Luminosité de la scène du parc, que porte la scène depuis la version 0.4.22 (app/src/scene.ts, PARK.ev100 ; Sujet 53,
// constat ARC-03) : scene.ts ne se charge pas dans les tests rapides, le test la donne donc lui-même.
const PARK_EV100 = 12.5;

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

test("boutons des molettes : « + » va vers une vitesse plus rapide (issue #275), un nombre f, un ISO et une focale plus grands", () => {
  const start = settings({ exposureMode: "M", aperture: aperture("8"), shutter: shutterIndexOf("1/100"), iso: iso("100"), focalIndex: FOCAL_LENGTHS.indexOf(50) });
  const after = (dial: Dial, ...deltas: number[]) => {
    const s = deltas.reduce((current, delta) => ({ ...current, ...dialStep(current, dial, delta) }), start);
    return dialLabel(dial, s, s.focalIndex);
  };
  assert.equal(after("shutter", 1), "1/125 s");
  assert.equal(after("shutter", 1, 1, 1), "1/200 s");
  assert.equal(after("shutter", -1), "1/80 s");
  assert.equal(after("aperture", 1), "f/9");
  assert.equal(after("aperture", -1), "f/7.1");
  assert.equal(after("iso", 1), "125");
  assert.equal(after("focal", 1), "70 mm");
  assert.equal(after("focal", -1), "35 mm");
});

test("boutons des molettes : rien ne dépasse le bout de l'échelle, ni ne change ce que règle l'appareil", () => {
  const fastest = settings({ exposureMode: "M", shutter: shutterIndexOf("1/4000") });
  const slowest = settings({ exposureMode: "M", shutter: shutterIndexOf("30") });
  assert.deepEqual(dialStep(fastest, "shutter", 1), { shutter: shutterIndexOf("1/4000") });
  assert.deepEqual(dialStep(slowest, "shutter", -1), { shutter: shutterIndexOf("30") });
  assert.deepEqual(dialStep(settings({ exposureMode: "A" }), "shutter", 1), {});
  assert.deepEqual(dialStep(settings({ exposureMode: "S" }), "aperture", 1), {});
});

test("noms des boutons de la vitesse : « + » dit plus rapide et pose plus courte, « − » plus lente et pose plus longue", () => {
  assert.match(t("shutterIncrease"), /plus rapide.*pose plus courte/);
  assert.match(t("shutterDecrease"), /plus lente.*pose plus longue/);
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
  assert.equal(exposureSummary(manual, resolvedExposure(manual, PARK_EV100)), "M · f/8 · 1/100 s · ISO 100 · 50 mm");
  const corrected = { ...manual, compensation: 3 };
  assert.equal(exposureSummary(corrected, resolvedExposure(corrected, PARK_EV100)), "M · f/8 · 1/100 s · ISO 100 · corr. +1,0 IL · 50 mm");
  // ISO auto, en M : la sensibilité donne l'exposition visée (docs/camera-physique.md). En indices des échelles, a + s − i
  // = 49,5 (f/8 : a = 15 ; 1/100 s : s = 35), d'où i = 0,5 : à égalité entre ISO 100 et ISO 125, l'appareil prend celui
  // qui assombrit la photo, ISO 100 ; la valeur retenue, suivie de « (auto) ».
  const auto = { ...manual, autoIso: true };
  assert.equal(exposureSummary(auto, resolvedExposure(auto, PARK_EV100)), "M · f/8 · 1/100 s · ISO 100 (auto) · 50 mm");
});

test("clignotement : aucune phrase sans clignotement ; en A, trop de lumière pour 1/4000 s, la phrase de la vitesse", () => {
  const quiet = settings({ exposureMode: "M", autoIso: false, aperture: aperture("8"), shutter: shutterIndexOf("1/100"), iso: iso("100") });
  assert.equal(resolvedExposure(quiet, PARK_EV100).flashing, null);
  assert.equal(limitSentence(quiet, resolvedExposure(quiet, PARK_EV100)), "");
  // Scène à 12,5 IL (PARK_EV100), f/1.4 et ISO 6400 : il faudrait une pose bien plus courte que 1/4000 s.
  const bright = settings({ exposureMode: "A", autoIso: false, compensation: 0, aperture: aperture("1.4"), iso: iso("6400") });
  const resolved = resolvedExposure(bright, PARK_EV100);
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
  // Les exemples de docs/camera-physique.md, « Modes d'exposition, correction et ISO auto » : en A à f/4 (a = 9) et
  // ISO 100, s = 40,5, et l'appareil prend 1/400 s (s = 41) ; avec +1 IL, s = 49,5 − 3 − 9 = 37,5, d'où 1/200 s
  // (s = 38, le cran qui assombrit), et la légende « A · f/4 · 1/200 s · ISO 100 (auto) · corr. +1,0 IL · 50 mm ». La
  // vitesse choisie, celle de départ (1/100 s), n'est pas celle que retient l'appareil.
  const s = settings({ exposureMode: "A", autoIso: true, aperture: aperture("4"), iso: iso("100"), compensation: 3, focalIndex: FOCAL_LENGTHS.indexOf(50) });
  assert.equal(s.shutter, shutterIndexOf("1/100"));
  const current = currentSettings(s, FRAME, PARK_EV100);
  assert.equal(current.summary, "Av · f/4 · 1/200 s · ISO 100 (auto) · corr. +1,0 IL · 50 mm");
  assert.deepEqual(current.labels, { aperture: "f/4", shutter: "1/200 s", iso: "ISO 100", focal: "50 mm" });
  assert.equal(current.shutterSeconds, shutterSeconds(shutterIndexOf("1/200")));
  assert.equal(current.aperture, apertureValue(aperture("4")));
  assert.equal(current.iso, isoValue(iso("100")));
  // Exposition : 2^écart, l'écart étant la différence entre 12,5 et EV100 = (a + s − i − 12) / 3 = (9 + 38 − 0 − 12) / 3.
  assert.ok(Math.abs(current.exposure - 2 ** (12.5 - 35 / 3)) < 1e-12, String(current.exposure));
  assert.equal(current.body.model, "Canon EOS R50");
  assert.equal(current.focalMm, 50);
  assert.equal(current.frame, FRAME);
  const plain = currentSettings({ ...s, compensation: 0 }, FRAME, PARK_EV100);
  assert.equal(plain.summary, "Av · f/4 · 1/400 s · ISO 100 (auto) · 50 mm");
  assert.equal(plain.labels.shutter, "1/400 s");
});

test("réglages courants : en S, l'ouverture que retient l'appareil ; en M avec ISO auto, l'ISO qu'il retient", () => {
  // En A, l'ouverture retenue est l'ouverture choisie, et l'ISO auto du test d'au-dessus retient ISO 100, l'ISO choisi :
  // ces deux cas voient l'ouverture et l'ISO (contrôle final de la version 0.4.21). Même règle, a + s − i = 49,5 − c
  // (docs/camera-physique.md), et le cran qui assombrit la photo. En S à 1/400 s (s = 41), ISO 100 (i = 0), ISO auto
  // coupé : a = 8,5, d'où f/4 (a = 9), l'ouverture choisie étant f/8.
  const shutterPriority = settings({
    exposureMode: "S",
    autoIso: false,
    compensation: 0,
    aperture: aperture("8"),
    shutter: shutterIndexOf("1/400"),
    iso: iso("100"),
    focalIndex: FOCAL_LENGTHS.indexOf(50),
  });
  const inS = currentSettings(shutterPriority, FRAME, PARK_EV100);
  assert.equal(inS.summary, "Tv · f/4 · 1/400 s · ISO 100 · 50 mm");
  assert.equal(inS.labels.aperture, "f/4");
  assert.equal(inS.aperture, apertureValue(aperture("4")));
  // En M à f/8 (a = 15) et 1/400 s, ISO auto : i = 6,5, d'où ISO 400 (i = 6), l'ISO choisi étant ISO 100.
  const manualAutoIso = { ...shutterPriority, exposureMode: "M" as const, autoIso: true };
  const inM = currentSettings(manualAutoIso, FRAME, PARK_EV100);
  assert.equal(inM.summary, "M · f/8 · 1/400 s · ISO 400 (auto) · 50 mm");
  assert.equal(inM.labels.iso, "ISO 400");
  assert.equal(inM.iso, isoValue(iso("400")));
});
