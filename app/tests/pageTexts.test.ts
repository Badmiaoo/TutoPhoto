// Tests rapides des textes que la page du simulateur pose par l'attribut data-texte (Sujet 52 du plan de corrections,
// refonte 7 du rapport d'architecture, constat ARC-02 de l'audit, version 0.4.21 ; ui/pageTexts.ts). Une clé écrite dans
// la page n'est pas vue par le compilateur, comme l'était celle d'un appel à t(), typé par MessageKey : ces tests la
// contrôlent à sa place, la contre-vérification d'ARC-02 ne voulant pas de l'attribut sans eux (« À ne faire qu'avec le
// test rapide qui lit la page et contrôle chaque clé »).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isMessageKey, t } from "../src/texts";
import { TEXT_ATTRIBUTE, applyPageTexts } from "../src/ui/pageTexts";

const PAGE = readFileSync(new URL("../simulateur/index.html", import.meta.url), "utf8");
/**
 * Chaque balise ouvrante qui porte l'attribut : la balise entière, son nom, la clé. Un nom d'attribut s'écrit sans
 * égard à la casse en HTML, et le navigateur trouve « DATA-TEXTE » comme « data-texte » : l'expression aussi (drapeau i).
 */
const TAGS = [...PAGE.matchAll(/<(\w+)\b[^>]*\sdata-texte="([^"]*)"[^>]*>/gi)];

test("page du simulateur : chaque attribut data-texte est lu, entre guillemets doubles", () => {
  // Une forme que l'expression ne lit pas (guillemets simples ou absents, espaces autour du signe égal, deux attributs
  // dans une balise) ferait passer une clé sans contrôle : chaque occurrence du nom de l'attribut, quelle que soit sa
  // casse, doit être lue.
  assert.ok(TAGS.length > 0);
  assert.equal(PAGE.toLowerCase().split(TEXT_ATTRIBUTE).length - 1, TAGS.length);
});

test("page du simulateur : chaque clé de data-texte existe dans texts.ts", () => {
  const unknown = TAGS.map((tag) => tag[2]).filter((key) => !isMessageKey(key));
  assert.deepEqual(unknown, []);
});

test("page du simulateur : un texte posé par l'attribut n'a pas de paramètre à remplacer", () => {
  // applyPageTexts pose le texte tel quel : « {id} » ou « {version} » resteraient à l'écran.
  for (const tag of TAGS) {
    const key = tag[2];
    if (isMessageKey(key)) assert.doesNotMatch(t(key), /\{\w+\}/, key);
  }
});

test("page du simulateur : un élément qui porte l'attribut est vide dans la page", () => {
  // Son texte vient de texts.ts seul : un texte écrit aussi dans la page serait remplacé au démarrage sans être relu.
  for (const tag of TAGS) {
    const end = (tag.index ?? 0) + tag[0].length;
    assert.ok(PAGE.startsWith(`</${tag[1]}>`, end), `${tag[0]} : l'élément n'est pas vide`);
  }
});

test("applyPageTexts : pose le texte d'une clé connue, laisse et rend une clé inconnue", () => {
  const element = (key: string) => ({ textContent: "avant", getAttribute: (name: string) => (name === TEXT_ATTRIBUTE ? key : null) });
  const known = element("close");
  const unknown = element("pasUneCle");
  const root = {
    querySelectorAll: (selector: string) => {
      assert.equal(selector, `[${TEXT_ATTRIBUTE}]`);
      return [known, unknown];
    },
  };
  const errors: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => errors.push(args.join(" "));
  try {
    assert.deepEqual(applyPageTexts(root as unknown as ParentNode), ["pasUneCle"]);
  } finally {
    console.error = original;
  }
  assert.equal(known.textContent, t("close"));
  assert.equal(unknown.textContent, "avant");
  assert.deepEqual(errors, [`Clé de texte absente de texts.ts : ${TEXT_ATTRIBUTE}="pasUneCle"`]);
});
