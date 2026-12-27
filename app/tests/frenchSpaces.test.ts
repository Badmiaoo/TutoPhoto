// Tests rapides des espaces de la ponctuation française (src/frenchSpaces.ts), que la construction pose aussi sur le HTML
// fini de l'accueil et des fiches (scripts/build-pages.mjs, issue #296). Que toutes les pages les ont se vérifie sur le
// site construit : étape « pages » de la routine.
import { test } from "node:test";
import assert from "node:assert/strict";
import { frenchSpaces } from "../src/frenchSpaces";

test("chaque signe prend son espace : insécable pour « : » et les guillemets, fine insécable pour « ; », « ? », « ! »", () => {
  assert.equal(frenchSpaces("a : b"), "a\u00a0: b");
  assert.equal(frenchSpaces("a ; b ? c ! d"), "a\u202f; b\u202f? c\u202f! d");
  assert.equal(frenchSpaces("« a »"), "«\u00a0a\u00a0»");
});

test("HTML fini : le texte voisin d'une balise est converti, les balises et les adresses restent identiques", () => {
  assert.equal(
    frenchSpaces('<p><strong>Mode</strong> : « <a href="EXP-04.html?a=1;b">EXP-04</a> » ; fin</p>'),
    '<p><strong>Mode</strong>\u00a0: «\u00a0<a href="EXP-04.html?a=1;b">EXP-04</a>\u00a0»\u202f; fin</p>',
  );
});

test("un second passage ne change rien", () => {
  const once = frenchSpaces("Quoi ? « Rien » : fin ; non !");
  assert.equal(frenchSpaces(once), once);
});
