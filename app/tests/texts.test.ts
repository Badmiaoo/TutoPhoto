// Tests rapides des noms par marque de texts.ts : ceux de Canon par défaut, ceux du Nikon Z 6 (version 1.0.127) ou du
// Sony A6000 (version 1.0.128) au choix ; chaque table ne remplace que des clés de la table Canon.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setNameBrand, t } from "../src/texts";

test("noms affichés : Canon par défaut, Nikon au choix, puis retour à Canon", () => {
  assert.equal(t("afSingleShort"), "One-Shot");
  assert.equal(t("modeAShort"), "Av");
  setNameBrand("nikon");
  assert.deepEqual(
    [t("afSingleShort"), t("afContinuousShort"), t("areaPointShort"), t("modeAShort"), t("modeSShort"), t("releaseCHXShort")],
    ["AF-S", "AF-C", "Point", "A", "S", "Continu\u00a0H (étendu)"],
  );
  assert.equal(t("releaseTitle"), "Mode de déclenchement");
  // Ce qui n'est pas un nom de marque ne change pas.
  assert.equal(t("bodyTitle"), "Boîtier simulé");
  assert.equal(t("releaseSingle"), "Vue par vue");
  // Les notes de la table Nikon disent que les cadences restent celles de l'EOS R50.
  assert.match(t("releaseNote"), /cadences de l'EOS R50, pas celles du Z 6/);
  setNameBrand("canon");
  assert.equal(t("afSingleShort"), "One-Shot");
  assert.equal(t("releaseTitle"), "Mode d'acquisition");
});

test("noms de Sony (version 1.0.128) : ceux du manuel de l'A6000, et ce qui reste de l'EOS R50 dit comme tel", () => {
  setNameBrand("sony");
  assert.deepEqual(
    [t("afSingleShort"), t("afContinuousShort"), t("areaPointShort"), t("areaWideLShort"), t("areaAutoShort"), t("modeAShort"), t("modeSShort")],
    ["AF-S", "AF-C", "Spot flexible", "Zone", "Large", "A", "S"],
  );
  assert.deepEqual(
    [t("releaseTitle"), t("releaseSingle"), t("releaseCHX"), t("releaseCLShort"), t("maxIso"), t("detectionLegend")],
    ["Entraînement", "Prise de vue unique", "Prise de vue en continu\u00a0: Hi", "Continu\u00a0Lo", "ISO AUTO Maximum", "Sourire/Dét. visage"],
  );
  // Sans équivalent sur l'A6000 : le nom de l'EOS R50, dit comme tel.
  assert.match(t("areaWideS"), /nom de l'EOS\u00a0R50, sans équivalent sur l'A6000/);
  assert.match(t("detAnimal"), /nom de l'EOS\u00a0R50, sans équivalent sur l'A6000/);
  assert.match(t("releaseNote"), /cadences de l'EOS\u00a0R50, pas celles de l'A6000/);
  // Ce qui n'est pas un nom de marque ne change pas.
  assert.equal(t("bodyTitle"), "Boîtier simulé");
  setNameBrand("canon");
  assert.equal(t("releaseSingle"), "Vue par vue");
});

test("note de l'aperçu : les réglages des trois boîtiers du simulateur, sous leur nom français, quelle que soit la marque", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    const named = t("previewNote").match(/L'EOS.*?(?= proposent)/)?.[0];
    assert.equal(
      named,
      "L'EOS\u00a0R50 («\u00a0Afficher simulation\u00a0»), le Sony A6000 («\u00a0Affichage Live View\u00a0») et le Nikon Z\u00a06 (réglage d8, «\u00a0Appliquer réglages à visée écran\u00a0»)",
      brand,
    );
  }
  setNameBrand("canon");
});

test("grid note: only the cameras of the simulator, and the approximations said, whatever the brand (issues #313 and #323)", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    const note = t("gridNote");
    // Any camera name, those of the simulator or not: EOS 850D, EOS R6, A7 III and D5600 were cited before.
    assert.deepEqual(new Set(note.match(/EOS.\w+|\bA\d+(?:.III)?|\bZ.\d+|\bD\d+/g)), new Set(["EOS\u00a0R50", "A6000", "Z\u00a06"]), brand);
    assert.match(note, /«\u00a06x4\u00a0» et «\u00a03x3\+diag\u00a0» de l'EOS\u00a0R50, [^.]*, est une approximation\./, brand);
    assert.match(note, /Seize cases\u00a0: les pages lues de ces trois manuels ne décrivent pas cette grille\u202f; c'est une approximation de TutoPhoto\./, brand);
  }
  setNameBrand("canon");
});

test("review note: every choice without a camera source is said to be an approximation (issue #322)", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    assert.equal(
      t("reviewInfoNote").match(/Approximations de TutoPhoto.*?clignotement\./)?.[0],
      "Approximations de TutoPhoto, car aucun manuel lu ne décrit le calcul d'un boîtier\u00a0: 256 colonnes, une par valeur\u202f; luminance = 0,2126 R + 0,7152 V + 0,0722 B, sur les valeurs de la photo (coefficients de la norme vidéo UIT-R BT.709)\u202f; hauteur rapportée à la plus haute colonne, sans compter les colonnes 0 et 255\u202f; zone signalée quand au moins une couche vaut 255 (surexposée) ou 0 (sous-exposée)\u202f; couleurs et rythme du clignotement.",
      brand,
    );
  }
  setNameBrand("canon");
});

test("review note: the blinking is credited to no camera of the simulator", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    assert.equal(
      t("reviewInfoNote").match(/Aucun manuel .*?seuil\./)?.[0],
      "Aucun manuel des boîtiers du simulateur ne décrit ce clignotement\u00a0: ceux du Sony A6000 et de l'EOS\u00a0R50 ne documentent pas d'alerte à la lecture, et celui du Nikon Z\u00a06 ne dit pas comment sa page «\u00a0Hautes lumières\u00a0» marque les zones, ni à quel seuil.",
      brand,
    );
  }
  setNameBrand("canon");
});

test("noise: the screen says what is approximate wherever it shows it, whatever the brand (issue #318)", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    assert.match(t("balanceNote"), /Approximations\u00a0: le rapport signal\/bruit ne compte que le vert.* réduction du bruit, sans qu'on sache de combien\./, brand);
    assert.match(t("balanceNote"), /Bougé attendu\u00a0: celui d'une main moyenne d'après la norme CIPA \(approximation\), au centre de l'image\./, brand);
    assert.match(t("previewNote"), /Le bruit montré est une approximation.*dont certaines comptent déjà une réduction du bruit/, brand);
    assert.equal(t("bulletinNoiseApprox"), "approximation", brand);
  }
  setNameBrand("canon");
});

test("the screen says how the viewfinder approximates a blurred foreground, and that there is no flash, whatever the brand (issue #324)", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    assert.match(t("previewNote"), /La profondeur de champ du viseur est approchée\u00a0: devant un sujet net, un premier plan flou y reste presque opaque jusqu'à son bord, .* les très grands flous y sont plus petits que sur la photo\./, brand);
    assert.match(t("exposureNote"), /Non simulés\u00a0: le flash, le mode\u00a0P, /, brand);
  }
  setNameBrand("canon");
});

test("park backdrop: the screen says what the 360° photo approximates, whatever the brand (issue #317)", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    const backdrop = t("backdropNote");
    for (const said of [/500\u00a0m/, /1,6\u00a0m/, /suppose/, /ciel/]) assert.match(backdrop, said, brand);
    assert.match(t("reviewInfoNote"), /ciel du parc.*2,8\u00a0IL/, brand);
  }
  setNameBrand("canon");
});

test("exposure note: the light level of the park is said to be an approximation, whatever the brand (issue #316)", () => {
  for (const brand of ["canon", "nikon", "sony"] as const) {
    setNameBrand(brand);
    assert.match(t("exposureNote"), /12,5\u00a0IL, une approximation /, brand);
  }
  setNameBrand("canon");
});

test("no WebGL: the message says what to do (issue #290)", () => {
  assert.equal(
    t("noWebgl"),
    "Ce navigateur ne permet pas d'afficher la scène 3D (WebGL indisponible). Mets-le à jour, puis redémarre-le. Si rien ne change, essaie un autre navigateur. Sur un ordinateur, vérifie aussi que l'accélération matérielle est activée dans les paramètres du navigateur, et mets à jour le pilote de la carte graphique.",
  );
});
