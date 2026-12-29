// Tests rapides des espaces de la ponctuation française (src/frenchSpaces.ts), que la construction pose aussi sur le HTML
// fini de l'accueil et des fiches (scripts/build-pages.mjs, issue #296). Que toutes les pages les ont se vérifie sur le
// site construit : étape « pages » de la routine.
import { test } from "node:test";
import assert from "node:assert/strict";
import { frenchSpaces, pageSpaces } from "../src/frenchSpaces";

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

test("finished HTML: a number stays with its unit, next to a bold too", () => {
  assert.equal(pageSpaces("<p>À 6,55 m, 85 mm : 1/3 d'IL, 12 %</p>"), "<p>À 6,55\u00a0m, 85\u00a0mm\u00a0: 1/3\u00a0d'IL, 12\u00a0%</p>");
  assert.equal(pageSpaces("20 \u00b5m, 20 \u03bcm"), "20\u00a0\u00b5m, 20\u00a0\u03bcm"); // micro sign, Greek letter
  assert.equal(pageSpaces("<strong>85</strong> mm, 2 <strong>m</strong>"), "<strong>85</strong>\u00a0mm, 2\u00a0<strong>m</strong>");
  assert.equal(pageSpaces("<li>1/100 s</li>\n<li>les 3 mises au point</li>"), "<li>1/100\u00a0s</li>\n<li>les 3 mises au point</li>");
});

test("finished HTML: links, code, tags and quoted words keep what they show", () => {
  const link = '<a href="NET-01.html">Canon RF 50 mm\nf/1.8, 35 mm</a>';
  assert.equal(pageSpaces(`<p title="50 mm">${link} à 50 mm <code>50 mm</code></p>`), `<p title="50 mm">${link} à 50\u00a0mm <code>50 mm</code></p>`);
  // In a quotation, only the kind of space changes, never a character that shows.
  const quoted = "«\u00a0Environ 2,9 % au centre de l'écran\u00a0»";
  assert.equal(pageSpaces(quoted).replace(/\u00a0/g, " "), quoted.replace(/\u00a0/g, " "));
});

test("finished HTML: a second pass changes nothing", () => {
  const once = pageSpaces("<p>« 2 m » à 85 mm ; <strong>1</strong> s</p>");
  assert.equal(pageSpaces(once), once);
});
