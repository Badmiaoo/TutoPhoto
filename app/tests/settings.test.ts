// Tests rapides de camera/settings.ts, le magasin de réglages (Sujet 41 du plan de corrections, constat ARC-02, premier
// temps ; version 0.4.9) : la validation de chaque réglage, l'aller et retour avec la mémoire du navigateur, et la
// relecture de ce que la mémoire contient aujourd'hui, écrit par les versions d'avant le magasin. Ce qui est attendu :
// les valeurs de départ, les clés, les champs, les valeurs et l'ordre des champs de la version 0.4.8 (champs de
// CameraPanel et de ReviewInfo ; saveBody et savePreview de ui/cameraPanel.ts, next de ui/reviewInfo.ts), recopiés ici
// en chaînes JSON ; et chacun des formats plus anciens, relus dans l'historique de git : tutophoto.boitier à 2 champs
// (versions 0.3.13 à 0.3.25 : marque et format), 3 (0.3.26), 4 (0.3.27 et 0.3.28), 5 (0.3.29 à 0.3.32), 8 (0.3.33 à
// 0.3.35) et 13 (0.3.36 à 0.3.79, format compris) ; tutophoto.apercu à 3 interrupteurs (0.3.16 à 0.3.21), 4 (0.3.22 à
// 0.3.30) et 5 (0.3.31 à 0.3.55), puis avec la grille ; tutophoto.revue depuis la version 0.3.57.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SETTINGS,
  STORAGE,
  SettingsStore,
  initialSettings,
  readSettings,
  releaseMode,
  type SettingKey,
  type Settings,
  type SettingsStorage,
} from "../src/camera/settings";
import { FOCAL_LENGTHS, apertureLabel, isoLabel, shutterLabel } from "../src/camera/exposure";

/** Mémoire de test : un dictionnaire, avec la liste des clés écrites. */
class MemoryStorage implements SettingsStorage {
  readonly items = new Map<string, string>();
  readonly writes: string[] = [];
  constructor(initial: Record<string, string> = {}) {
    for (const [key, value] of Object.entries(initial)) this.items.set(key, value);
  }
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.writes.push(key);
    this.items.set(key, value);
  }
}

const BOX = "tutophoto.boitier";
const PREVIEW = "tutophoto.apercu";
const REVIEW = "tutophoto.revue";

/** Valeurs de départ de la version 0.4.8, telles que l'interface les montre. */
function assertInitial(settings: Readonly<Settings>, what: string): void {
  assert.equal(apertureLabel(settings.aperture), "8", what);
  assert.equal(shutterLabel(settings.shutter), "1/100", what);
  assert.equal(isoLabel(settings.iso), "100", what);
  assert.equal(FOCAL_LENGTHS[settings.focalIndex], 50, what);
  assert.equal(isoLabel(settings.maxIso), "6400", what);
  assert.equal(shutterLabel(settings.minShutter), "1/30", what);
  const { aperture, shutter, iso, focalIndex, maxIso, minShutter, ...rest } = settings;
  void [aperture, shutter, iso, focalIndex, maxIso, minShutter];
  assert.deepEqual(
    rest,
    {
      exposureMode: "M",
      compensation: 0,
      autoIso: true,
      focusMode: "single",
      areaMode: "point",
      detection: "faceEye",
      release: "single",
      timerDelay: 10,
      names: "canon",
      previewAll: true,
      previewBrightness: true,
      previewNoise: true,
      previewDepthOfField: true,
      previewBalance: true,
      // Tenue de l'appareil, non mémorisée (version 1.1.0) : à main levée.
      tripod: false,
      grid: "none",
      reviewDisplay: "photo",
    },
    what,
  );
}

test("valeurs de départ : celles de la version 0.4.8, sans mémoire, mémoire vide ou indisponible", () => {
  assertInitial(initialSettings(), "initialSettings");
  assertInitial(new SettingsStore(null).all(), "sans mémoire");
  assertInitial(new SettingsStore(new MemoryStorage()).all(), "mémoire vide");
  const failing: SettingsStorage = {
    getItem: () => {
      throw new Error("mémoire indisponible");
    },
    setItem: () => {
      throw new Error("mémoire indisponible");
    },
  };
  assertInitial(new SettingsStore(failing).all(), "mémoire qui lève une exception");
  // Chaque valeur de départ est permise par sa propre validation.
  for (const key of Object.keys(SETTINGS) as SettingKey[]) assert.ok(SETTINGS[key].valid(SETTINGS[key].initial), key);
});

/** Pour chaque réglage : des valeurs permises, puis des valeurs refusées. */
const CASES: Record<SettingKey, [accepted: unknown[], refused: unknown[]]> = {
  aperture: [[0, 15, 24], [-1, 25, 1.5, "15", null]],
  shutter: [[0, 35, 51], [-1, 52, 35.5, "35"]],
  iso: [[0, 18], [-1, 19, "0"]],
  focalIndex: [[0, 4, 9], [-1, 10, 4.5]],
  exposureMode: [["M", "A", "S"], ["P", "m", "", undefined]],
  compensation: [[-15, -1, 0, 1, 15], [-16, 16, 1.5, "3", null, true]],
  autoIso: [[true, false], ["true", 1, 0, null]],
  maxIso: [[6, 12, 18], [5, 3, 19, 0, 12.5, "12"]],
  minShutter: [[0, 30, 51], [-1, 52, 30.5, "30"]],
  focusMode: [["single", "continuous"], ["manual", "Single", "AF-S"]],
  // ["auto"] : un tableau, que la version 0.4.8 acceptait (hasOwnProperty le convertit en « auto ») et gardait tel quel.
  areaMode: [["point", "wideS", "wideL", "auto"], ["Auto", "wide", ["auto"], "toString"]],
  detection: [["faceEye", "face", "animal", "off"], ["eye", "", "Off"]],
  release: [["single", "cl", "ch", "chx", "timer"], ["burst", "CL", ""]],
  timerDelay: [[2, 10], [0, 3, 5, 20, "10"]],
  names: [["canon", "nikon", "sony"], ["Sony", "Nikon", "", null, "pentax"]],
  previewAll: [[true, false], ["false", 0]],
  previewBrightness: [[true, false], [null, 1]],
  previewNoise: [[true, false], ["true"]],
  previewDepthOfField: [[true, false], [undefined]],
  previewBalance: [[true, false], [0]],
  tripod: [[true, false], ["true", 1, null]],
  grid: [["none", "thirds", "sixteen", "twentyFour", "thirdsDiagonals"], ["golden", "toString", "", null]],
  reviewDisplay: [["photo", "histograms", "highlights"], ["info", "Photo", ""]],
};

test("validation : chaque réglage accepte ses valeurs et refuse les autres", () => {
  assert.deepEqual(Object.keys(CASES).sort(), Object.keys(SETTINGS).sort());
  for (const key of Object.keys(CASES) as SettingKey[]) {
    const [accepted, refused] = CASES[key];
    for (const value of accepted) assert.ok(SETTINGS[key].valid(value), `${key} = ${JSON.stringify(value)} doit être permis`);
    for (const value of refused) assert.ok(!SETTINGS[key].valid(value), `${key} = ${JSON.stringify(value)} doit être refusé`);
  }
});

test("écriture refusée : réglage inconnu ou valeur refusée, une exception et rien ne change", () => {
  const memory = new MemoryStorage();
  const store = new SettingsStore(memory);
  const before = store.all();
  let calls = 0;
  store.subscribe(() => calls++);
  assert.throws(() => store.set({ timerDelay: 5 }), /Valeur refusée pour le réglage timerDelay\u00a0: 5/);
  // Une valeur valide avant une valeur refusée, dans la même écriture : rien n'est pris.
  assert.throws(() => store.set({ timerDelay: 2, compensation: 1.5 }), /compensation\u00a0: 1.5/);
  // La cadence de Continu L du Nikon Z 6 n'est plus un réglage depuis la version 1.0.126.
  assert.throws(() => store.set({ clRate: 4 } as unknown as Partial<Settings>), /Réglage inconnu\u00a0: clRate/);
  assert.throws(() => store.set({ lang: "en" } as unknown as Partial<Settings>), /Réglage inconnu\u00a0: lang/);
  assert.equal(store.all(), before);
  assert.deepEqual(store.all(), initialSettings());
  assert.equal(calls, 0);
  assert.deepEqual(memory.writes, []);
});

test("aller et retour avec la mémoire : mêmes clés, mêmes champs, dans le même ordre, mêmes valeurs", () => {
  const memory = new MemoryStorage();
  const store = new SettingsStore(memory);
  const chosen: Partial<Settings> = {
    aperture: 0,
    shutter: 51,
    iso: 18,
    focalIndex: 9,
    exposureMode: "A",
    compensation: -2,
    autoIso: false,
    maxIso: 12,
    minShutter: 33,
    focusMode: "continuous",
    areaMode: "wideL",
    detection: "animal",
    release: "cl",
    timerDelay: 2,
    names: "nikon",
    previewAll: false,
    previewBrightness: false,
    previewNoise: true,
    previewDepthOfField: false,
    previewBalance: false,
    grid: "thirdsDiagonals",
    reviewDisplay: "highlights",
  };
  store.set(chosen);
  // Les chaînes qu'écrivaient saveBody, savePreview (ui/cameraPanel.ts) et next (ui/reviewInfo.ts) à la version 0.4.8,
  // sans le champ « brand » depuis la version 1.0.125 (un seul boîtier), ni « clRate » depuis la version 1.0.126 ; avec
  // « noms », les noms affichés, depuis la version 1.0.127.
  assert.equal(
    memory.getItem(BOX),
    '{"focusMode":"continuous","areaMode":"wideL","detection":"animal","release":"cl","timerDelay":2,"exposureMode":"A","compensation":-2,"autoIso":false,"maxIso":12,"minShutter":33,"noms":"nikon"}',
  );
  assert.equal(memory.getItem(PREVIEW), '{"all":false,"brightness":false,"noise":true,"depthOfField":false,"balance":false,"grid":"thirdsDiagonals"}');
  assert.equal(memory.getItem(REVIEW), '{"display":"highlights"}');
  assert.deepEqual([...memory.items.keys()].sort(), [BOX, PREVIEW, REVIEW].sort());
  // Relu au chargement suivant : tout, sauf les molettes, qui reviennent à leur valeur de départ.
  const reloaded = new SettingsStore(memory).all();
  const initial = initialSettings();
  for (const key of Object.keys(chosen) as SettingKey[]) {
    const dial = key === "aperture" || key === "shutter" || key === "iso" || key === "focalIndex";
    assert.equal(reloaded[key], dial ? initial[key] : chosen[key], key);
  }
  // Toute la table est couverte : chaque réglage mémorisé a un champ, et un seul.
  const stored = STORAGE.flatMap((entry) => entry.fields.map(([, setting]) => setting));
  assert.equal(new Set(stored).size, stored.length);
  assert.deepEqual(
    (Object.keys(SETTINGS) as SettingKey[]).filter((key) => !stored.includes(key)),
    ["aperture", "shutter", "iso", "focalIndex", "tripod"],
  );
});

test("écriture : une clé en entier quand l'un de ses réglages change ; rien au chargement, pour les molettes ou sans changement", () => {
  // Une mémoire au contenu en partie refusé n'est pas récrite au chargement : elle reste telle quelle.
  const memory = new MemoryStorage({ [BOX]: '{"brand":"pentax","clRate":4,"timerDelay":2}' });
  const store = new SettingsStore(memory);
  assert.deepEqual(memory.writes, []);
  assert.equal(store.get("timerDelay"), 2);
  store.set({ aperture: 3, focalIndex: 8 });
  assert.deepEqual(memory.writes, []);
  store.set({ previewNoise: false });
  assert.deepEqual(memory.writes, [PREVIEW]);
  store.set({ previewNoise: false, timerDelay: 2 });
  assert.deepEqual(memory.writes, [PREVIEW]);
  store.set({ release: "cl", timerDelay: 10 });
  assert.deepEqual(memory.writes, [PREVIEW, BOX]);
  // La clé s'écrit en entier, avec les seuls champs de la table : la marque, que la version 1.0.125 ne lit plus, et la
  // cadence de Continu L, que la version 1.0.126 ne lit plus, disparaissent.
  assert.equal(
    memory.getItem(BOX),
    '{"focusMode":"single","areaMode":"point","detection":"faceEye","release":"cl","timerDelay":10,"exposureMode":"M","compensation":0,"autoIso":true,"maxIso":18,"minShutter":30,"noms":"canon"}',
  );
  store.set({ reviewDisplay: "histograms", grid: "thirds", focusMode: "continuous" });
  assert.deepEqual(memory.writes, [PREVIEW, BOX, BOX, PREVIEW, REVIEW]);
});

test("relecture de la mémoire écrite avant le magasin : formats des versions 0.3.13 à 0.4.8", () => {
  const read = (items: Record<string, string>) => readSettings(new MemoryStorage(items));
  // Version 0.4.8 (et de 0.3.80 à 1.0.124) : douze champs ; ici, après le choix du Sony A6000. La marque est ignorée
  // depuis la version 1.0.125 (un seul boîtier), comme « format » avant elle.
  const v048 = read({
    [BOX]: '{"brand":"sony","focusMode":"single","areaMode":"point","detection":"faceEye","release":"single","clRate":3,"timerDelay":10,"exposureMode":"M","compensation":0,"autoIso":true,"maxIso":18,"minShutter":30}',
  });
  assertInitial(v048, "0.4.8");
  // Versions 0.3.36 à 0.3.79 : treize champs, dont « format », ignoré : le boîtier de la marque.
  const v0379 = read({
    [BOX]: '{"brand":"canon","format":"ff","focusMode":"continuous","areaMode":"auto","detection":"face","release":"timer","clRate":5,"timerDelay":2,"exposureMode":"S","compensation":3,"autoIso":false,"maxIso":9,"minShutter":45}',
  });
  assert.deepEqual(
    [v0379.focusMode, v0379.areaMode, v0379.detection, v0379.release, v0379.timerDelay],
    ["continuous", "auto", "face", "timer", 2],
  );
  assert.deepEqual([v0379.exposureMode, v0379.compensation, v0379.autoIso, v0379.maxIso, v0379.minShutter], ["S", 3, false, 9, 45]);
  // « Max. pour Auto » commence à ISO 400 depuis la version 1.0.126 (EOS R50) : ISO 200 ou 320, permis avant, ne l'est plus.
  assert.equal(read({ [BOX]: '{"maxIso":3}' }).maxIso, initialSettings().maxIso);
  // La marque des anciennes mémoires ne choisit pas les noms affichés (version 1.0.127) : ceux de Canon restent, quelle
  // qu'elle soit ; seul le champ « noms » les choisit.
  for (const brand of ["nikon", "sony", "canon"]) assert.equal(read({ [BOX]: `{"brand":"${brand}"}` }).names, "canon", brand);
  assert.equal(read({ [BOX]: '{"brand":"canon","noms":"nikon"}' }).names, "nikon");
  assert.equal(read({ [BOX]: '{"brand":"nikon","noms":"sony"}' }).names, "sony");
  // Version 0.3.13 : la marque et le format seulement ; le reste garde sa valeur de départ.
  const v0313 = read({ [BOX]: '{"brand":"nikon","format":"apsc"}' });
  assertInitial(v0313, "0.3.13");
  // Version 0.3.26 (AF-S ou AF-C, MAP-04) : trois champs ; versions 0.3.27 et 0.3.28 (modes de zone, MAP-05) : quatre.
  const v0326 = read({ [BOX]: '{"brand":"canon","format":"ff","focusMode":"continuous"}' });
  assertInitial({ ...v0326, focusMode: "single" }, "0.3.26");
  assert.equal(v0326.focusMode, "continuous");
  const v0328 = read({ [BOX]: '{"brand":"sony","format":"ff","focusMode":"single","areaMode":"wideS"}' });
  assertInitial({ ...v0328, areaMode: "point" }, "0.3.28");
  assert.equal(v0328.areaMode, "wideS");
  // Versions 0.3.29 à 0.3.32 (détection des yeux et zone automatique, MAP-09) : cinq champs.
  const map09 = read({ [BOX]: '{"brand":"sony","format":"apsc","focusMode":"single","areaMode":"auto","detection":"off"}' });
  assertInitial({ ...map09, areaMode: "point", detection: "faceEye" }, "MAP-09");
  assert.deepEqual([map09.areaMode, map09.detection], ["auto", "off"]);
  // Versions 0.3.33 à 0.3.35 (modes de déclenchement, BOI-12) : huit champs. Le retardateur de 20 s du Z 6 n'est plus
  // permis depuis la version 1.0.126 (EOS R50 : 10 ou 2 s), ni la cadence de Continu L.
  const v0335 = read({ [BOX]: '{"brand":"nikon","format":"apsc","focusMode":"continuous","areaMode":"wideL","detection":"animal","release":"chx","clRate":1,"timerDelay":20}' });
  assertInitial({ ...v0335, focusMode: "single", areaMode: "point", detection: "faceEye", release: "single" }, "0.3.35");
  assert.deepEqual([v0335.release, v0335.timerDelay], ["chx", 10]);
  // Aperçu des versions 0.3.16 à 0.3.21 : trois interrupteurs ; 0.3.22 à 0.3.30 : quatre (profondeur de champ) ; 0.3.31
  // à 0.3.55 : cinq (indicateur d'équilibre) ; depuis la version 0.3.56, avec la grille.
  const v0316 = read({ [PREVIEW]: '{"all":false,"brightness":true,"noise":false}' });
  assertInitial({ ...v0316, previewAll: true, previewNoise: true }, "0.3.16");
  assert.deepEqual([v0316.previewAll, v0316.previewBrightness, v0316.previewNoise], [false, true, false]);
  const v0322 = read({ [PREVIEW]: '{"all":true,"brightness":true,"noise":true,"depthOfField":false}' });
  assertInitial({ ...v0322, previewDepthOfField: true }, "0.3.22");
  assert.equal(v0322.previewDepthOfField, false);
  const v0331 = read({ [PREVIEW]: '{"all":true,"brightness":false,"noise":true,"depthOfField":true,"balance":false}' });
  assertInitial({ ...v0331, previewBrightness: true, previewBalance: true }, "0.3.31");
  assert.deepEqual([v0331.previewBrightness, v0331.previewBalance], [false, false]);
  const v048Preview = read({ [PREVIEW]: '{"all":true,"brightness":true,"noise":true,"depthOfField":false,"balance":false,"grid":"sixteen"}' });
  assert.deepEqual([v048Preview.previewDepthOfField, v048Preview.previewBalance, v048Preview.grid], [false, false, "sixteen"]);
  // Écran de revue (depuis la version 0.3.57).
  assert.equal(read({ [REVIEW]: '{"display":"histograms"}' }).reviewDisplay, "histograms");
});

test("relecture : champ par champ, une valeur refusée ou une clé illisible laisse la valeur de départ", () => {
  const read = (items: Record<string, string>) => readSettings(new MemoryStorage(items));
  // Toutes les valeurs refusées, chacune à sa place : rien n'est pris.
  const refused = read({
    [BOX]: '{"brand":"pentax","focusMode":"manual","areaMode":["auto"],"detection":"eye","release":"burst","clRate":"3","timerDelay":3,"exposureMode":"P","compensation":1.5,"autoIso":"false","maxIso":2,"minShutter":52}',
    [PREVIEW]: '{"all":"false","brightness":0,"noise":null,"depthOfField":"no","balance":1,"grid":"golden"}',
    [REVIEW]: '{"display":"info"}',
  });
  assertInitial(refused, "valeurs refusées");
  // Une valeur refusée ne touche pas ses voisines.
  const mixed = read({ [BOX]: '{"brand":"canon","release":"burst","timerDelay":2}', [PREVIEW]: '{"noise":false,"grid":"golden"}' });
  assert.deepEqual([mixed.release, mixed.timerDelay, mixed.previewNoise, mixed.grid], ["single", 2, false, "none"]);
  // Un objet que JavaScript ne sait pas convertir en texte, pour le mode de zone : la version 0.4.8 levait une exception
  // à sa validation (hasOwnProperty, « Cannot convert object to primitive value »), et les neuf champs suivants gardaient
  // leur valeur de départ ; ils sont lus (relecture de la version 0.4.9, R2).
  const object = read({ [BOX]: '{"brand":"sony","areaMode":{"toString":1},"release":"cl","clRate":5,"exposureMode":"S","compensation":4}' });
  assert.deepEqual(
    [object.areaMode, object.release, object.exposureMode, object.compensation],
    ["point", "cl", "S", 4],
  );
  // JSON illisible dans une clé : ses réglages gardent leur valeur de départ, les autres clés sont lues.
  const broken = read({ [BOX]: '{"brand":', [PREVIEW]: '{"grid":"thirds"}', [REVIEW]: '{"display":"highlights"' });
  assertInitial({ ...broken, grid: "none" }, "clé illisible");
  assert.equal(broken.grid, "thirds");
  // Contenus qui ne sont pas un objet.
  for (const text of ["null", "5", '"canon"', "true", "[]", '["canon"]', ""]) {
    assertInitial(read({ [BOX]: text, [PREVIEW]: text, [REVIEW]: text }), `contenu ${JSON.stringify(text)}`);
  }
});

test("mémoire indisponible : les réglages changent quand même, pour la page en cours", () => {
  const failing: SettingsStorage = {
    getItem: () => null,
    setItem: () => {
      throw new Error("quota dépassé");
    },
  };
  for (const storage of [null, failing]) {
    const store = new SettingsStore(storage);
    const seen: SettingKey[][] = [];
    store.subscribe((changed) => seen.push([...changed]));
    store.set({ focusMode: "continuous", previewAll: false });
    assert.equal(store.get("focusMode"), "continuous");
    assert.equal(store.get("previewAll"), false);
    assert.deepEqual(seen, [["focusMode", "previewAll"]]);
  }
});

test("abonnement : une fois par écriture qui change quelque chose, avec les réglages changés", () => {
  const store = new SettingsStore(null);
  const first = store.all();
  const seen: { changed: SettingKey[]; release: string }[] = [];
  const unsubscribe = store.subscribe((changed) => seen.push({ changed: [...changed].sort(), release: store.get("release") }));
  store.set({ release: "cl", iso: 3 });
  store.set({ release: "cl" });
  store.set({});
  store.set({ focusMode: "continuous" });
  assert.deepEqual(seen, [
    { changed: ["iso", "release"], release: "cl" },
    { changed: ["focusMode"], release: "cl" },
  ]);
  // L'objet lu avant reste celui d'avant : chaque changement crée un nouvel objet, figé.
  assert.equal(first.release, "single");
  assert.ok(Object.isFrozen(first) && Object.isFrozen(store.all()));
  assert.notEqual(store.all(), first);
  unsubscribe();
  store.set({ release: "timer" });
  assert.equal(seen.length, 2);
  // Un abonné qui se désabonne pendant la notification n'empêche pas les suivants d'être prévenus.
  let later = 0;
  const off = store.subscribe(() => off());
  store.subscribe(() => later++);
  store.set({ release: "ch" });
  store.set({ release: "chx" });
  assert.equal(later, 2);
});

test("mode d'acquisition : vues par seconde et délai, d'après le mode choisi (EOS R50, « 1 rideau élec. »)", () => {
  const base = { release: "single", timerDelay: 2 } as const;
  assert.deepEqual(releaseMode(base), { kind: "single", fps: 1, delay: 2 });
  assert.deepEqual(releaseMode({ ...base, release: "cl" }), { kind: "cl", fps: 3, delay: 2 });
  assert.deepEqual(releaseMode({ ...base, release: "ch" }), { kind: "ch", fps: 7.6, delay: 2 });
  assert.deepEqual(releaseMode({ ...base, release: "chx" }), { kind: "chx", fps: 12, delay: 2 });
  assert.deepEqual(releaseMode({ ...base, release: "timer" }), { kind: "timer", fps: 1, delay: 2 });
});
