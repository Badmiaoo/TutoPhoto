// Tests rapides des noms par marque de texts.ts (version 1.0.127) : ceux de Canon par défaut, ceux du Nikon Z 6 au
// choix ; la table Nikon ne remplace que des clés de la table Canon, et chacune par un texte différent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { setNameBrand, t } from "../src/texts";

test("noms affichés : Canon par défaut, Nikon au choix, puis retour à Canon", () => {
  assert.equal(t("afSingleShort"), "One-Shot");
  assert.equal(t("modeAShort"), "Av");
  setNameBrand("nikon");
  assert.deepEqual(
    [t("afSingleShort"), t("afContinuousShort"), t("areaPointShort"), t("modeAShort"), t("modeSShort"), t("releaseCHXShort")],
    ["AF-S", "AF-C", "Point", "A", "S", "Continu H (étendu)"],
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
