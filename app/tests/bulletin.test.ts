// Tests rapides de camera/bulletin.ts (Sujet 26 du plan de corrections, constat ARC-05) : mesure d'un sujet (dans le
// cadre, profondeur, netteté, traînée), critères des défis SIT-01, SIT-05 et SIT-06, et, depuis la version 0.4.20
// (Sujet 50, constat ARC-10), ligne « bruit » tirée des mesures de la photo, données ici. Comportement attendu : en-tête
// du module et docs/camera-physique.md, « Défis et bulletin ». Les vecteurs et les matrices sont ceux de Babylon.js,
// qui se chargent sans navigateur ; une matrice de vue identité place l'appareil à l'origine, visant les z positifs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { FULL_FRAME_EXAMPLE } from "./fullFrameExample";
import {
  AIM_SAMPLE_SIDE,
  CHALLENGES,
  CLIPPED_VALUE,
  EXPOSURE_TOLERANCE_EV,
  handShake,
  judgeChallenge,
  judgeDistancePair,
  judgeExposure,
  judgeSelfPortrait,
  measureShot,
  measureThing,
  noiseAtAim,
  type ChallengeScene,
  type PhotoMeasures,
  type SceneThing,
  type ShakeReading,
  type ShotGeometry,
} from "../src/camera/bulletin";
import { DEFAULT_SETTINGS, apertureValue, exposureOffset } from "../src/camera/exposure";
import { GREEN, noiseParameters, noiseSigma, type NoiseParameters } from "../src/camera/noiseModel";
import { PHOTO_LONG_SIDE, blurLimitMm, photoSize, sharpZone } from "../src/camera/optics";
import { blurAtPx, shakePath } from "../src/camera/shake";
import { assertClose } from "./approx";

const z6 = FULL_FRAME_EXAMPLE;
const BLUR_Z6 = blurLimitMm(z6.sensorWidthMm, z6.sensorHeightMm);
/** Rayon de la sphère du fond de la scène du parc (scene.ts, DOME_RADIUS), que l'appelant donne à judgeChallenge. */
const BACKDROP_M = 500;
/**
 * La scène du parc, vue des défis : ses rôles, recopiés de scene.ts (PARK.roles ; version 0.4.22, Sujet 53, constat
 * ARC-03), qui ne se charge pas dans les tests rapides, et la distance de son fond.
 */
const PARK_SCENE: ChallengeScene = {
  roles: { portrait: "sophia", group: ["dennis", "sophia", "fabienne", "percy"], runner: "jim", self: "photographer" },
  backdropDistanceM: BACKDROP_M,
};

/** Vue du Z 6 : 50 mm, f/8, 1/100 s, mise au point à 6,6 m, cadre horizontal, appareil à l'origine. */
function geometry(options: Partial<Omit<ShotGeometry, "things">> = {}): Omit<ShotGeometry, "things"> {
  return {
    view: Matrix.Identity(),
    focalMm: 50,
    aperture: 8,
    shutterSeconds: 1 / 100,
    focusDistance: 6.6,
    sensorWidthMm: z6.sensorWidthMm,
    sensorHeightMm: z6.sensorHeightMm,
    portrait: false,
    ...options,
  };
}

/** Paramètres du bruit d'une photo de 1500 px de grand côté du Z 6, à un ISO donné, comme camera/photo.ts les tire. */
function photoNoise(iso: number): NoiseParameters {
  const size = photoSize(z6.sensorWidthMm, z6.sensorHeightMm, PHOTO_LONG_SIDE, false);
  return noiseParameters(z6, iso, size.width * size.height);
}

/** Mesures d'une photo au point visé, au centre du cadre : valeur du vert avant le bruit, ISO 6400 par défaut. */
function photoMeasures(aimGreen: number | null, noise: NoiseParameters = photoNoise(6400)): PhotoMeasures {
  return { aim: { x: 0.5, y: 0.5 }, aimGreen, noise };
}

/** Sujet immobile ou mobile, d'un point ou de plusieurs, en coordonnées de la scène (mètres). */
function thing(id: string, points: [number, number, number][], velocity: [number, number, number] = [0, 0, 0]): SceneThing {
  return { id, points: points.map(([x, y, z]) => new Vector3(x, y, z)), velocity: new Vector3(...velocity) };
}

test("netteté : profondeur le long de l'axe, entre les limites de la zone nette", () => {
  // 50 mm, f/8, mise au point à 6,6 m : zone de 4,1 m à 16,6 m (docs/camera-physique.md, « Indicateur d'équilibre »).
  const g = geometry();
  const zone = sharpZone(50, 8, 6.6, BLUR_Z6);
  for (const [z, sharp] of [[3, false], [4.5, true], [6.6, true], [10, true], [20, false]] as const) {
    const m = measureThing(thing("sophia", [[0, 0, z]]), g);
    assert.equal(m.inFrame, true, `${z} m`);
    assertClose(m.depth, z, 1e-12, `${z} m`);
    assert.equal(m.sharp, sharp, `${z} m, zone de ${zone.near.toFixed(2)} à ${zone.far.toFixed(2)} m`);
  }
  // La profondeur est la distance le long de l'axe de visée, pas la distance à l'appareil : appareil à 1,6 m du sol
  // visant l'horizontale, un point à 3 m sur le côté et 4 m devant est à 4 m de profondeur, et à 5 m de l'appareil.
  const eye = new Vector3(0, 1.6, 0);
  const aside = measureThing(thing("bench", [[3, 1.6, 4]]), geometry({ view: Matrix.LookAtLH(eye, new Vector3(0, 1.6, 10), Vector3.Up()), focalMm: 18 }));
  assertClose(aside.depth, 4, 1e-9, "profondeur le long de l'axe");
});

test("appareil tourné : profondeur, netteté et traînée se lisent dans le repère de l'appareil, pas dans celui de la scène", () => {
  // Appareil à l'origine, visant les x positifs de la scène. Un chien à 8 m devant, qui court à 3,5 m/s le long des z
  // de la scène, passe en travers du cadre : profondeur 8 m, et la traînée d'un sujet en travers,
  // 50 × 3,5 / 8 × 1/500 = 0,04375 mm.
  const view = Matrix.LookAtLH(Vector3.Zero(), new Vector3(1, 0, 0), Vector3.Up());
  const m = measureThing(thing("jim", [[8, 0, 0]], [0, 0, 3.5]), geometry({ view, shutterSeconds: 1 / 500, focusDistance: 8 }));
  assert.equal(m.inFrame, true);
  assertClose(m.depth, 8, 1e-9, "profondeur");
  assert.equal(m.sharp, true);
  assertClose(m.trailMm, 0.04375, 1e-9, "traînée");
  assert.equal(m.frozen, false);
});

test("dans le cadre : x = f X / Z et y = f Y / Z dans les demi-côtés du capteur ; en cadre vertical, ils s'échangent", () => {
  // Demi-côtés du Z 6 : 17,95 mm et 11,95 mm. À 50 mm et 10 m, |X| ≤ 3,59 m et |Y| ≤ 2,39 m en cadre horizontal.
  const g = geometry();
  assert.equal(measureThing(thing("bin", [[3.5, 0, 10]]), g).inFrame, true);
  assert.equal(measureThing(thing("bin", [[3.7, 0, 10]]), g).inFrame, false);
  assert.equal(measureThing(thing("bin", [[0, 2.3, 10]]), g).inFrame, true);
  assert.equal(measureThing(thing("bin", [[0, 2.5, 10]]), g).inFrame, false);
  const portrait = geometry({ portrait: true });
  assert.equal(measureThing(thing("bin", [[3.5, 0, 10]]), portrait).inFrame, false);
  assert.equal(measureThing(thing("bin", [[2.3, 0, 10]]), portrait).inFrame, true);
  assert.equal(measureThing(thing("bin", [[0, 3.5, 10]]), portrait).inFrame, true);
});

test("plusieurs points : le plus proche donne la profondeur ; un seul dans le cadre suffit ; ceux de derrière ne comptent pas", () => {
  const g = geometry();
  // Le point à 6 m est hors du cadre (x = 50 × 5 / 6 ≈ 41,7 mm), celui à 8 m dedans.
  const m = measureThing(thing("dennis", [[0, 0, 8], [5, 0, 6]]), g);
  assert.equal(m.inFrame, true);
  assertClose(m.depth, 6, 1e-12, "point le plus proche");
  // Un point derrière l'appareil est ignoré.
  const half = measureThing(thing("dennis", [[0, 0, -2], [0, 0, 8]]), g);
  assertClose(half.depth, 8, 1e-12, "point derrière ignoré");
  // Aucun point devant : hors du cadre, profondeur infinie, ni net ni traînée.
  const behind = measureThing(thing("dennis", [[0, 0, -5]], [3, 0, 0]), g);
  assert.deepEqual(behind, { id: "dennis", inFrame: false, depth: Infinity, sharp: false, trailMm: 0, trailPx: 0, frozen: true });
});

test("traînée : f (vX Z − X vZ) / Z² × t sur le capteur ; figé si elle ne dépasse pas le flou acceptable", () => {
  // Chien à 3,5 m/s (vitesse de jim dans app/src/scene.ts), en travers, à 8 m, au 50 mm : 50 × 3,5 / 8 = 21,9 mm/s.
  const dog = thing("jim", [[0, 0.3, 8]], [3.5, 0, 0]);
  const at1000 = measureThing(dog, geometry({ shutterSeconds: 1 / 1000, focusDistance: 8 }));
  assertClose(at1000.trailMm, 0.021875, 1e-12, "à 1/1000 s");
  assert.equal(at1000.frozen, true, "0,0219 mm ≤ 0,0288 mm");
  const at500 = measureThing(dog, geometry({ shutterSeconds: 1 / 500, focusDistance: 8 }));
  assertClose(at500.trailMm, 0.04375, 1e-12, "à 1/500 s");
  assert.equal(at500.frozen, false);
  // En pixels d'une photo de 1500 px de grand côté : traînée × 1500 / grand côté du capteur.
  assertClose(at500.trailPx, (0.04375 * 1500) / z6.sensorWidthMm, 1e-12, "en pixels");
  // Limite du figé en pixels : (d / 1500) × 1500 / grand côté = d / grand côté, « soit 43,1 / 35,9 ≈ 1,2 px pour le
  // Z 6 » (docs/camera-physique.md, « Défis et bulletin ») ; au dixième près, comme la page l'écrit.
  assertClose((BLUR_Z6 * 1500) / z6.sensorWidthMm, 1.2, 0.05, "limite en pixels");
  // Un point sur l'axe qui avance sur l'axe ne bouge pas sur le capteur ; hors de l'axe, il glisse :
  // X = 1 m, Z = 5 m, vZ = −2 m/s : 50 × (0 × 5 − 1 × (−2)) / 25 = 4 mm/s, soit 0,04 mm à 1/100 s.
  assert.equal(measureThing(thing("nathan", [[0, 0, 5]], [0, 0, -2]), geometry()).trailMm, 0);
  assertClose(measureThing(thing("nathan", [[1, 0, 5]], [0, 0, -2]), geometry()).trailMm, 0.04, 1e-12, "hors de l'axe");
});

test("bulletin : limites de la zone nette et mesure de chaque sujet, sans critère avant le défi", () => {
  const things = [thing("sophia", [[0, 0, 6.6]]), thing("bin", [[3.2, 0, 10.5]])];
  const b = measureShot({ ...geometry(), things }, null);
  const zone = sharpZone(50, 8, 6.6, BLUR_Z6);
  assert.equal(b.near, zone.near);
  assert.equal(b.far, zone.far);
  assert.equal(b.blurMm, BLUR_Z6);
  assert.deepEqual(b.measures.map((m) => m.id), ["sophia", "bin"]);
  assert.deepEqual(b.criteria, []);
  // Sans mesures de la photo, la ligne « bruit » dit « non mesuré » : elle ne disparaît pas.
  assert.deepEqual(b.noise, { kind: "unknown" });
  assert.equal(b.aim, null);
});

test("ligne « bruit » : tirée des mesures de la photo de la vue ; deux vues de valeurs différentes, deux lignes différentes", () => {
  // Le carré lu autour du point visé fait 5 pixels de côté, comme celui de l'indicateur d'équilibre dans le viseur.
  assert.equal(AIM_SAMPLE_SIDE, 5);
  const g = { ...geometry(), things: [thing("sophia", [[0, 0, 6.6]])] };
  const first = measureShot(g, photoMeasures(0.1));
  const second = measureShot(g, photoMeasures(0.2));
  assert.deepEqual(first.noise, noiseAtAim(photoMeasures(0.1)));
  assert.deepEqual(second.noise, noiseAtAim(photoMeasures(0.2)));
  // Le point visé où la photo a mesuré est gardé avec le bulletin.
  assert.deepEqual(measureShot(g, { ...photoMeasures(0.1), aim: { x: 0.3, y: 0.7 } }).aim, { x: 0.3, y: 0.7 });
  // Même géométrie, mêmes réglages : seule la ligne « bruit » change, de vue en vue (une valeur par vue d'une rafale).
  assert.deepEqual(first.measures, second.measures);
  assert.ok(first.noise.kind === "measured" && second.noise.kind === "measured" && second.noise.snr > first.noise.snr);
});

test("bruit au point visé : rapport signal sur bruit d'un pixel de la photo, canal vert, aux seuils 40:1 et 10:1", () => {
  // Exemple de docs/camera-physique.md (« Bruit numérique ») : Z 6 à ISO 6400, v = 0,10, photo de 1500 px ; bruit
  // relatif du vert d'environ 3,1 %, soit un rapport d'environ 32:1 (1 / 0,031), « acceptable ».
  const reading = noiseAtAim(photoMeasures(0.1));
  assert.ok(reading.kind === "measured");
  assert.equal(reading.value, 0.1);
  assertClose(reading.snr, 0.1 / noiseSigma(0.1, photoNoise(6400), GREEN), 1e-12, "v / σ du vert");
  assertClose(reading.snr, 1 / 0.031, 0.6, "environ 32:1");
  assert.equal(reading.level, "warn");
  // Même valeur à ISO 100 : environ 260:1, « excellent » ; à ISO 6400 et v = 0,005 : environ 6,6:1, « insuffisant » ;
  // noir : 0:1, « insuffisant ».
  const low = noiseAtAim(photoMeasures(0.1, photoNoise(100)));
  assert.ok(low.kind === "measured" && low.snr > 40 && low.level === "ok");
  const dark = noiseAtAim(photoMeasures(0.005));
  assert.ok(dark.kind === "measured" && dark.snr < 10 && dark.level === "bad");
  assert.deepEqual(noiseAtAim(photoMeasures(0)), { kind: "measured", value: 0, snr: 0, level: "bad" });
});

test("bruit au point visé : écrêté à la saturation, non mesuré quand la lecture de la photo a échoué", () => {
  assert.equal(CLIPPED_VALUE, 1);
  assert.deepEqual(noiseAtAim(photoMeasures(1)), { kind: "clipped", value: 1 });
  assert.deepEqual(noiseAtAim(photoMeasures(3.2)), { kind: "clipped", value: 3.2 });
  assert.equal(noiseAtAim(photoMeasures(0.999)).kind, "measured");
  assert.deepEqual(noiseAtAim(photoMeasures(null)), { kind: "unknown" });
  assert.deepEqual(noiseAtAim(photoMeasures(Number.NaN)), { kind: "unknown" });
  assert.deepEqual(noiseAtAim(null), { kind: "unknown" });
});

test("défis : SIT-01, SIT-05, SIT-06, SIT-V2-02 depuis la version 1.0.130, SIT-28 depuis la 1.0.131", () => {
  assert.deepEqual([...CHALLENGES], ["SIT-01", "SIT-05", "SIT-06", "SIT-V2-02", "SIT-28"]);
});

test("SIT-01 : l'œil de Sophia net, et rien de net à plus de 1 m derrière lui, fond photo à 500 m compris", () => {
  const sophia = thing("sophia", [[0, 0, 6.6]]);
  const bench = thing("bench", [[-1, 0, 9]]); // 2,4 m derrière, dans le cadre
  const fabienne = thing("fabienne", [[0.5, 0, 7.1]]); // 0,5 m derrière : pas « derrière »
  const walker = thing("nathan", [[8, 0, 9]]); // derrière, hors du cadre (x ≈ 44 mm)
  const judge = (aperture: number, things: SceneThing[]) => judgeChallenge("SIT-01", measureShot({ ...geometry({ aperture }), things }, null), PARK_SCENE);
  // f/1.4 : zone d'environ 6,0 à 7,4 m ; le banc à 9 m est flou, le fond aussi.
  const open = judge(apertureValue(0), [sophia, bench, fabienne, walker]);
  assert.deepEqual(open.map((c) => [c.key, c.ok]), [["eyeSharp", true], ["backgroundBlurred", true], ["noShake", true]]);
  // Notions à revoir : MAP-04 pour l'œil, qui reste flou quand l'AF One-Shot garde la distance verrouillée après que
  // l'appareil a avancé (issue #280).
  assert.deepEqual(open.map((c) => c.notions), [["MAP-04", "MAP-06", "MAP-09", "NET-01"], ["NET-01", "NET-06"], ["MVT-02"]]);
  // f/8 : zone jusqu'à 16,6 m ; le banc est net. Fabienne, nette mais à moins de 1 m, et le promeneur, hors du
  // cadre, ne comptent pas.
  const closed = judge(8, [sophia, bench, fabienne, walker]);
  assert.equal(closed[0].ok, true);
  assert.equal(closed[1].ok, false);
  assert.deepEqual(closed[1].values, { sharp: "bench" });
  assert.deepEqual(closed[1].notions, ["NET-01", "NET-06"]);
  // f/22 : zone jusqu'à l'infini ; le fond photo, à 500 m, est net aussi.
  const deep = judge(apertureValue(24), [sophia, bench]);
  assert.equal(deep[1].values.sharp, "bench, backdrop");
  // Sophia nette mais hors du cadre (x = 50 × 5 / 6,6 ≈ 37,9 mm, pour un demi-côté de 17,95 mm) : l'œil ne compte pas.
  // Le fond n'est alors pas jugé : manqué, sans nommer ce qui reste net ni donner de fiche à revoir, qu'il soit flou
  // (f/1.4) ou net (f/8, le banc), l'œil à côté du cadre, au-dessus ou derrière l'appareil (issue #391).
  const notJudged = { key: "backgroundBlurred", ok: false, values: {}, notions: [] };
  for (const eye of [[5, 0, 6.6], [0, 2, 6.6], [0, 0, -6.6]] as [number, number, number][]) {
    for (const aperture of [apertureValue(0), 8]) {
      const out = judge(aperture, [thing("sophia", [eye]), bench]);
      assert.equal(out[0].ok, false);
      assert.deepEqual(out[1], notJudged, `œil en ${eye.join(", ")}, f/${aperture}`);
    }
  }
  // Seuil de 1 m : à f/8, la poubelle à 0,9 m derrière Sophia ne compte pas, le banc à 1,1 m derrière compte.
  const threshold = judge(8, [sophia, thing("bin", [[0.5, 0, 7.5]]), thing("bench", [[-0.5, 0, 7.7]])]);
  assert.equal(threshold[1].values.sharp, "bench");
  // Fond photo à 500 m : mise au point telle que la limite lointaine tombe à 490 m, puis à 510 m (inverse de
  // S₁ / (1 − q), d'où S₁ = F (1 + c N / f) / (1 + F c N / f²), en mm) ; le fond n'est net que la seconde fois.
  const focusForFar = (farM: number) => {
    const far = farM * 1000;
    const k = BLUR_Z6 * 8;
    return (far * (1 + k / 50)) / (1 + (far * k) / 2500) / 1000;
  };
  for (const [farM, sharp] of [[490, ""], [510, "backdrop"]] as const) {
    const focus = focusForFar(farM);
    const b = measureShot({ ...geometry({ focusDistance: focus }), things: [thing("sophia", [[0, 0, focus]])] }, null);
    assertClose(b.far, farM, 1e-6, "limite lointaine");
    const criteria = judgeChallenge("SIT-01", b, PARK_SCENE);
    assert.equal(criteria[0].ok, true, `${farM} m`);
    assert.equal(criteria[1].values.sharp, sharp, `${farM} m`);
    // La distance du fond est celle que donne l'appelant (version 0.3.87) : un fond vu à 600 m reste flou à 510 m.
    assert.equal(judgeChallenge("SIT-01", b, { ...PARK_SCENE, backdropDistanceM: 600 })[1].values.sharp, "", `${farM} m, fond à 600 m`);
  }
  // L'œil dans le cadre mais flou (à 4 m, f/1.4, mise au point à 6,6 m) : le fond reste jugé, et réussi.
  const blurred = judge(apertureValue(0), [thing("sophia", [[0, 0, 4]]), bench]);
  assert.deepEqual(blurred.map((c) => [c.key, c.ok]), [["eyeSharp", false], ["backgroundBlurred", true], ["noShake", true]]);
  // Sans Sophia dans les mesures, ni l'un ni l'autre critère ne passe.
  const absent = judge(apertureValue(0), [bench]);
  assert.equal(absent[0].ok, false);
  assert.ok(Number.isNaN(absent[0].values.depth));
  assert.deepEqual(absent[1], notJudged);
});

test("SIT-05 : les yeux des quatre personnages dans le cadre et nets ; les manqués nommés", () => {
  // 85 mm, f/1.4, mise au point à 6,6 m : zone d'environ 6,37 à 6,85 m. Dennis à 6,2 m et Percy à 7,4 m en sortent.
  const group = [
    thing("dennis", [[-1, 0, 6.2]]),
    thing("sophia", [[-0.2, 0, 6.6]]),
    thing("fabienne", [[0.5, 0, 6.8]]),
    thing("percy", [[1.2, 0, 7.4]]),
  ];
  const open = judgeChallenge("SIT-05", measureShot({ ...geometry({ focalMm: 85, aperture: apertureValue(0) }), things: group }, null), PARK_SCENE);
  assert.deepEqual(open.map((c) => c.key), ["groupSharp", "noShake"]);
  assert.equal(open[0].ok, false);
  assert.equal(open[0].values.missed, "dennis, percy");
  // À f/8, tous nets.
  const closed = judgeChallenge("SIT-05", measureShot({ ...geometry({ focalMm: 85 }), things: group }, null), PARK_SCENE);
  assert.equal(closed[0].ok, true);
  assert.equal(closed[0].values.missed, "");
  // Percy net mais hors du cadre (x = 85 × 5 / 6,6 ≈ 64 mm) : manqué.
  const outside = group.slice(0, 3).concat(thing("percy", [[5, 0, 6.6]]));
  const out = judgeChallenge("SIT-05", measureShot({ ...geometry({ focalMm: 85 }), things: outside }, null), PARK_SCENE);
  assert.equal(out[0].values.missed, "percy");
  // Un personnage absent des mesures compte comme manqué, nommé « ? ».
  const three = judgeChallenge("SIT-05", measureShot({ ...geometry({ focalMm: 85 }), things: group.slice(0, 3) }, null), PARK_SCENE);
  assert.equal(three[0].values.missed, "?");
});

test("SIT-06 : le chien dans le cadre, net et figé", () => {
  const run = (shutterSeconds: number, x: number, z = 8) =>
    judgeChallenge("SIT-06", measureShot({ ...geometry({ shutterSeconds, focusDistance: 8 }), things: [thing("jim", [[x, 0.3, z]], [3.5, 0, 0])] }, null), PARK_SCENE);
  const ok = (criteria: ReturnType<typeof run>) => criteria.map((c) => [c.key, c.ok]);
  assert.deepEqual(ok(run(1 / 1000, 0)), [["runnerInFrame", true], ["runnerSharp", true], ["runnerFrozen", true], ["noShake", true]]);
  // Dans le cadre et pas figé : la traînée (50 × 3,5 / 8 / 500 = 0,044 mm) et les fiches du figé sont données.
  const slow = run(1 / 500, 0);
  assert.deepEqual(ok(slow), [["runnerInFrame", true], ["runnerSharp", true], ["runnerFrozen", false], ["noShake", true]]);
  assert.deepEqual(slow[1].values, { depth: 8 });
  assert.deepEqual(slow[1].notions, ["MAP-04", "MAP-05", "NET-01"]);
  assertClose(slow[2].values.px as number, ((50 * 3.5) / 8 / 500) * (1500 / z6.sensorWidthMm), 1e-9, "traînée du chien, en pixels");
  assert.deepEqual(slow[2].notions, ["MVT-01", "BOI-08", "MES-10"]);
  // Hors du cadre, ni la netteté ni le figé ne sont jugés : manqués, sans valeur ni fiche à revoir (issue #281), à une
  // vitesse qui figerait le chien comme à une vitesse trop lente.
  const notJudged = [
    { key: "runnerInFrame", ok: false, values: {}, notions: ["MAP-04", "BOI-12"] },
    { key: "runnerSharp", ok: false, values: {}, notions: [] },
    { key: "runnerFrozen", ok: false, values: {}, notions: [] },
    // Vue sur trépied : sans bougé, que le chien soit dans le cadre ou non.
    { key: "noShake", ok: true, values: {}, notions: ["MVT-02"] },
  ];
  // À côté du cadre (x = 50 × 5 / 8 ≈ 31 mm), puis derrière l'appareil.
  assert.deepEqual(run(1 / 1000, 5), notJudged);
  assert.deepEqual(run(1 / 500, 5), notJudged);
  assert.deepEqual(run(1 / 1000, 0, -8), notJudged);
  // Sans le chien dans les mesures : rien ne passe.
  assert.deepEqual(judgeChallenge("SIT-06", measureShot({ ...geometry(), things: [] }, null), PARK_SCENE), notJudged);
});

test("scène factice : les critères jugent les sujets qui tiennent les rôles que donne la scène, pas les noms du parc", () => {
  // Rôles tenus par d'autres sujets que ceux du parc (Sujet 53, refonte 8 du rapport d'architecture : « Tests rapides
  // des critères sur une scène factice ») ; des sujets portent les noms du parc sans tenir ses rôles.
  const fake: ChallengeScene = { roles: { portrait: "ada", group: ["ada", "ben", "cyd"], runner: "rex", self: "zed" }, backdropDistanceM: 300 };
  const shot = (things: SceneThing[], options: Partial<Omit<ShotGeometry, "things">> = {}) => measureShot({ ...geometry(options), things }, null);
  // SIT-01, f/8 (zone jusqu'à 16,6 m) : l'œil jugé est celui d'Ada ; « sophia », nette à 2,4 m derrière, compte parmi ce
  // qui est derrière le sujet, et le portrait est à reprendre.
  const ada = thing("ada", [[0, 0, 6.6]]);
  const portrait = judgeChallenge("SIT-01", shot([ada, thing("sophia", [[-1, 0, 9]])]), fake);
  assert.deepEqual(portrait.map((c) => [c.key, c.ok]), [["eyeSharp", true], ["backgroundBlurred", false], ["noShake", true]]);
  assert.equal(portrait[1].values.sharp, "sophia");
  // Sans le sujet du portrait, « sophia » seule ne le remplace pas : rien ne passe.
  assert.deepEqual(judgeChallenge("SIT-01", shot([thing("sophia", [[0, 0, 6.6]])]), fake).map((c) => c.ok), [false, false, true]);
  // Le fond de la scène factice, vu à 300 m : la limite lointaine à 400 m le laisse net, quand le fond du parc, à 500 m,
  // resterait flou (mise au point d'après la limite lointaine, comme au test de SIT-01).
  const k = BLUR_Z6 * 8;
  const focus = (400000 * (1 + k / 50)) / (1 + (400000 * k) / 2500) / 1000;
  const far = shot([thing("ada", [[0, 0, focus]])], { focusDistance: focus });
  assertClose(far.far, 400, 1e-6, "limite lointaine");
  assert.equal(judgeChallenge("SIT-01", far, fake)[1].values.sharp, "backdrop");
  assert.equal(judgeChallenge("SIT-01", far, { ...fake, backdropDistanceM: BACKDROP_M })[1].values.sharp, "");
  // SIT-05 : le groupe est celui de la scène, trois sujets ; sans Dennis ni Percy, il est réussi, et un manqué est nommé
  // par son identifiant.
  const trio = [ada, thing("ben", [[-0.8, 0, 6.5]]), thing("cyd", [[0.8, 0, 6.7]])];
  assert.deepEqual(judgeChallenge("SIT-05", shot(trio), fake).map((c) => [c.ok, c.values.missed]), [[true, ""], [true, undefined]]);
  assert.equal(judgeChallenge("SIT-05", shot(trio), PARK_SCENE)[0].values.missed, "?, ?, ?, ?");
  const cydAside = trio.slice(0, 2).concat(thing("cyd", [[5, 0, 6.6]]));
  assert.equal(judgeChallenge("SIT-05", shot(cydAside), fake)[0].values.missed, "cyd");
  // SIT-06 : le sujet qui court est Rex, dans le cadre ; « jim », hors du cadre, n'est pas jugé. Avec les rôles du parc,
  // c'est l'inverse.
  const runners = [thing("rex", [[0, 0.3, 8]], [3.5, 0, 0]), thing("jim", [[5, 0.3, 8]], [3.5, 0, 0])];
  const geometry8 = { shutterSeconds: 1 / 1000, focusDistance: 8 };
  const keys = (criteria: ReturnType<typeof judgeChallenge>) => criteria.map((c) => [c.key, c.ok]);
  assert.deepEqual(keys(judgeChallenge("SIT-06", shot(runners, geometry8), fake)), [["runnerInFrame", true], ["runnerSharp", true], ["runnerFrozen", true], ["noShake", true]]);
  assert.deepEqual(keys(judgeChallenge("SIT-06", shot(runners, geometry8), PARK_SCENE)), [["runnerInFrame", false], ["runnerSharp", false], ["runnerFrozen", false], ["noShake", true]]);
});

test("bougé à main levée : lu aux yeux de chaque sujet, là où ils sont dans le cadre, et au point visé", () => {
  // Pose de 2 s : le roulis donne un flou différent selon la place dans le cadre. Graine choisie pour que le centre et les
  // points lus aux quarts du cadre aient des flous distincts d'au moins 0,4 px, dans les deux orientations.
  const w = { path: shakePath(30), tau: 0, seconds: 2 };
  const flat = { focalMm: 50, sensorWidthMm: z6.sensorWidthMm, sensorHeightMm: z6.sensorHeightMm, longSide: 1500 };
  // À 50 mm et 10 m : X = 1,795 m donne 8,975 mm, le quart de 35,9 ; Y = 1,195 m donne 5,975 mm, le quart de 23,9. En cadre
  // vertical, les côtés s'échangent : X = 1,195 m et Y = 1,795 m sont au même endroit du cadre.
  for (const [portrait, x, y] of [[false, 1.795, 1.195], [true, 1.195, 1.795]] as const) {
    const things = [
      thing("sophia", [[0, 0, 10], [x, y, 10]]),
      thing("percy", [[-x, -y, 10], [9, 0, 10]]),
      thing("bin", [[9, 0, 10]]),
      thing("nathan", [[0, 0, -10]]),
    ];
    const reading = handShake(w, { x: 0.25, y: 0.25 }, { ...geometry({ portrait, shutterSeconds: 2 }), things });
    assert.equal(reading.kind, "hand");
    if (reading.kind !== "hand") return;
    const at = (px: number, py: number) => blurAtPx(w, { x: px, y: py }, { ...flat, portrait });
    const blurs = [at(0.5, 0.5), at(0.25, 0.25), at(0.75, 0.25), at(0.25, 0.75)].sort((a, b) => a - b);
    assert.ok(blurs.slice(1).every((b, i) => b - blurs[i] > 0.4), "les quatre points lus ont des flous différents");
    assertClose(reading.aimPx, at(0.25, 0.25), 1e-9, "point visé");
    // Le plus grand flou des yeux dans le cadre ; ni l'œil hors du cadre, ni un sujet hors du cadre ou derrière l'appareil.
    assert.deepEqual([...reading.thingsPx.keys()], ["sophia", "percy"]);
    assertClose(reading.thingsPx.get("sophia")!, Math.max(at(0.5, 0.5), at(0.75, 0.25)), 1e-6, "sophia");
    assertClose(reading.thingsPx.get("percy")!, at(0.25, 0.75), 1e-6, "percy");
  }
});

test("défis SIT-01, SIT-05, SIT-06 : photo sans bougé, au plus le flou acceptable aux yeux des sujets jugés", () => {
  // Limite du Z 6 : d / grand côté = 43,13 / 35,9 = 1,2013 px (« figé », plus haut).
  const things = [
    thing("sophia", [[0, 0, 6.6]]),
    thing("dennis", [[-1, 0, 6.6]]),
    thing("fabienne", [[0.5, 0, 6.6]]),
    thing("percy", [[1, 0, 6.6]]),
    thing("jim", [[0.2, 0, 6.6]]),
  ];
  const judge = (id: "SIT-01" | "SIT-05" | "SIT-06", px: Record<string, number>, aimPx = 0) => {
    const shake: ShakeReading = { kind: "hand", aimPx, meanPx: 0, thingsPx: new Map(Object.entries(px)) };
    return judgeChallenge(id, measureShot({ ...geometry(), things }, null, shake), PARK_SCENE).filter((c) => c.key === "noShake");
  };
  const criterion = (ok: boolean, values: Record<string, number | string>) => [{ key: "noShake", ok, values, notions: ["MVT-02"] }];
  // Le sujet du défi seul est jugé, ni le point visé, ni un autre sujet.
  assert.deepEqual(judge("SIT-01", { sophia: 1.2, jim: 9 }, 9), criterion(true, { px: 1.2 }));
  assert.deepEqual(judge("SIT-01", { sophia: 1.21, jim: 0 }), criterion(false, { px: 1.21 }));
  assert.deepEqual(judge("SIT-06", { sophia: 9, jim: 1.2 }), criterion(true, { px: 1.2 }));
  assert.deepEqual(judge("SIT-06", { sophia: 0, jim: 1.21 }), criterion(false, { px: 1.21 }));
  // Le groupe : le plus grand flou, et le nom de ceux qui dépassent.
  assert.deepEqual(judge("SIT-05", { dennis: 1.1, sophia: 1, fabienne: 1, percy: 1.2 }), criterion(true, { px: 1.2, missed: "" }));
  assert.deepEqual(judge("SIT-05", { dennis: 1.5, sophia: 1, fabienne: 1, percy: 1.3 }), criterion(false, { px: 1.5, missed: "dennis, percy" }));
  // Un membre du groupe hors du cadre n'est pas jugé ; personne dans le cadre : manqué, sans valeur ni fiche à revoir.
  assert.deepEqual(judge("SIT-05", { sophia: 1 }), criterion(true, { px: 1, missed: "" }));
  for (const id of ["SIT-01", "SIT-05", "SIT-06"] as const) assert.deepEqual(judge(id, { bin: 0 }), [{ key: "noShake", ok: false, values: {}, notions: [] }], id);
  // Le retardateur de SIT-28 et la comparaison de SIT-V2-02 ne jugent pas le bougé.
  const b = measureShot({ ...geometry(), things }, null, { kind: "hand", aimPx: 9, meanPx: 9, thingsPx: new Map([["sophia", 9]]) });
  assert.deepEqual([...judgeChallenge("SIT-28", b, PARK_SCENE), ...judgeChallenge("SIT-V2-02", b, PARK_SCENE)], []);
});

test("défis : critère d'exposition à 1/3 d'IL près (D20, version 1.0.129)", () => {
  assertClose(EXPOSURE_TOLERANCE_EV, 1 / 3, 1e-12, "tolérance de la méthode SOS, ±1/3 IL");
  // Scène du parc à 12,5 IL (scene.ts, PARK.ev100) : les réglages de départ (f/8, 1/100 s, ISO 100) sont à −1/6 IL ;
  // un tiers de vitesse plus lent, à +1/6 IL ; deux tiers, à +1/2 IL ; un tiers plus rapide, à −1/2 IL.
  const PARK_EV = 12.5;
  const at = (shutterSteps: number) => exposureOffset({ ...DEFAULT_SETTINGS, shutter: DEFAULT_SETTINGS.shutter + shutterSteps }, PARK_EV);
  const verdict = (shutterSteps: number) => {
    const c = judgeExposure(at(shutterSteps));
    return [c.key, c.ok, Math.round(Number(c.values.ev) * 6)];
  };
  assert.deepEqual(verdict(0), ["exposure", true, -1]);
  assert.deepEqual(verdict(-1), ["exposure", true, 1]);
  assert.deepEqual(verdict(-2), ["exposure", false, 3]);
  assert.deepEqual(verdict(1), ["exposure", false, -3]);
  // Bornes : 1/3 IL pile réussit, de part et d'autre ; au-delà, non ; un écart non fini manque le critère.
  assert.equal(judgeExposure(1 / 3).ok, true);
  assert.equal(judgeExposure(-1 / 3).ok, true);
  assert.equal(judgeExposure(0.34).ok, false);
  assert.equal(judgeExposure(-0.34).ok, false);
  assert.equal(judgeExposure(Number.NaN).ok, false);
  // Notions à revoir : l'indicateur en manuel, la correction d'exposition.
  assert.deepEqual(judgeExposure(1).notions, ["MES-09", "MES-04"]);
});

test("SIT-V2-02 : étape sans photo gardée, puis paire 24 et 85 mm jugée à 10 % près (version 1.0.130)", () => {
  const reach = { min: 1.58, max: 14 };
  const at24 = { focalMm: 24, depth: 1.6, inFrame: true, sharp: true };
  // Sans photo gardée à l'autre focale : pas de critère, une étape ; même taille au 85 mm à 1,6 × 85 / 24 m.
  const step = judgeDistancePair(at24, null, reach);
  assert.equal(step.criteria.length, 0);
  assert.equal(step.pair?.kind, "step");
  if (step.pair?.kind === "step") {
    assert.equal(step.pair.otherFocalMm, 85);
    assert.ok(Math.abs(step.pair.target - (1.6 * 85) / 24) < 1e-9);
    assert.equal(step.pair.out, null);
  }
  // Au 85 mm à 1,4 m, le 24 mm demanderait 0,40 m, sous la zone : refaire de plus loin.
  const tooNear = judgeDistancePair({ focalMm: 85, depth: 1.4, inFrame: true, sharp: true }, null, reach);
  assert.equal(tooNear.pair?.kind === "step" && tooNear.pair.out, "near");
  // Au 24 mm à 5 m, le 85 mm demanderait 17,7 m, au-delà : refaire de plus près.
  const tooFar = judgeDistancePair({ focalMm: 24, depth: 5, inFrame: true, sharp: true }, null, reach);
  assert.equal(tooFar.pair?.kind === "step" && tooFar.pair.out, "far");
  // Sophia derrière l'appareil : photo non gardée.
  assert.equal(judgeDistancePair({ focalMm: 24, depth: Infinity, inFrame: false, sharp: false }, null, reach).pair?.kind, "unmeasured");
  // Au 85 mm à 5,67 m : même taille ; à 5,0 m, 13 % plus grand ; à 6,4 m, 11 % plus petit.
  const keys = (r: ReturnType<typeof judgeDistancePair>) => r.criteria.map((c) => `${c.key}:${c.ok}`).join(" ");
  const same = judgeDistancePair({ focalMm: 85, depth: (1.6 * 85) / 24, inFrame: true, sharp: true }, at24, reach);
  assert.equal(keys(same), "focalPair:true sameSize:true eyeSharpBoth:true");
  assert.equal(same.pair?.kind, "compare");
  const larger = judgeDistancePair({ focalMm: 85, depth: 5.0, inFrame: true, sharp: true }, at24, reach);
  assert.equal(keys(larger), "focalPair:true sameSize:false eyeSharpBoth:true");
  assert.equal(larger.criteria[1].values.size, 13);
  const smaller = judgeDistancePair({ focalMm: 85, depth: 6.4, inFrame: true, sharp: true }, at24, reach);
  assert.equal(smaller.criteria[1].values.size, -11);
  // Œil flou sur la photo gardée : critère 3 manqué ; Sophia hors du cadre : critère 2 manqué.
  const blurredKept = judgeDistancePair({ focalMm: 85, depth: 5.67, inFrame: true, sharp: true }, { ...at24, sharp: false }, reach);
  assert.equal(keys(blurredKept), "focalPair:true sameSize:true eyeSharpBoth:false");
  const outOfFrame = judgeDistancePair({ focalMm: 85, depth: 5.67, inFrame: false, sharp: true }, at24, reach);
  assert.equal(keys(outOfFrame), "focalPair:true sameSize:false eyeSharpBoth:false");
  assert.equal(outOfFrame.criteria[1].values.outOfFrame, 1);
  // Une autre focale : les trois critères manqués, la focale dite.
  const at50 = judgeDistancePair({ focalMm: 50, depth: 3, inFrame: true, sharp: true }, null, reach);
  assert.equal(keys(at50), "focalPair:false sameSize:false eyeSharpBoth:false");
  assert.equal(at50.criteria[0].values.focal, 50);
  assert.equal(at50.pair, undefined);
});

test("SIT-28 : au retardateur, tes yeux dans le cadre et dans la zone nette ; sans retardateur, absent (version 1.0.131)", () => {
  const roles = PARK_SCENE.roles;
  // 50 mm, f/8, mise au point à 6,6 m : zone de 4,1 m à 16,6 m. Toi à 8 m devant l'appareil, dans le cadre et net.
  const you = thing("photographer", [[0, 0, 8]]);
  const shot = (things: SceneThing[], options: Partial<Omit<ShotGeometry, "things">> = {}) => measureShot({ ...geometry(options), things }, null);
  const ok = judgeSelfPortrait(shot([you]), roles, true, 6.6);
  assert.deepEqual(ok.map((c) => [c.key, c.ok]), [["timer", true], ["youInFrame", true], ["youSharp", true]]);
  // Le détail de la netteté donne les deux distances, la tienne et celle de la mise au point.
  assert.deepEqual(ok[2].values, { you: 8, focus: 6.6 });
  // Mise au point à 2 m (zone de 1,7 m à 2,5 m environ) : dans le cadre, pas net.
  const near = judgeSelfPortrait(shot([you], { focusDistance: 2 }), roles, true, 2);
  assert.deepEqual(near.map((c) => c.ok), [true, true, false]);
  // Hors du cadre (à 10 m sur le côté) : la netteté n'est pas jugée, manquée d'office.
  const aside = judgeSelfPortrait(shot([thing("photographer", [[10, 0, 8]])]), roles, true, 6.6);
  assert.deepEqual(aside.map((c) => c.ok), [true, false, false]);
  assert.deepEqual(aside[1].values, {});
  // Sans retardateur, tu restes derrière l'appareil : absent, même si une mesure à ton nom traînait dans le bulletin.
  const single = judgeSelfPortrait(shot([you]), roles, false, 6.6);
  assert.deepEqual(single.map((c) => c.ok), [false, false, false]);
  assert.deepEqual(single[1].values, { absent: 1 });
  // Notions à revoir : BOI-12 pour le retardateur, MAP-08 pour le cadre et la mise au point.
  assert.deepEqual(single.map((c) => c.notions), [["BOI-12"], ["MAP-08"], ["MAP-08", "MAP-04", "NET-01"]]);
  // judgeChallenge ne juge pas SIT-28 : il lui faut le mode de déclenchement.
  assert.deepEqual(judgeChallenge("SIT-28", shot([you]), PARK_SCENE), []);
});
