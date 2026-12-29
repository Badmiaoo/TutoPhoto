// scripts/coverage.py counts a section only when a line of it gives text once converted. The rules of the converter
// (scripts/build-pages.mjs) are written a second time in scripts/referentiel.py: this test reads the same fiches with
// both, and fails when they part (issue 300). It needs python3 and the packages of requirements.txt.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

/** Body of a section; `built`: the build accepts it; `counted`: coverage.py counts the section. */
interface Case {
  body: string;
  built: boolean;
  counted: boolean;
}
const same = (accepted: boolean) => (body: string): Case => ({ body, built: accepted, counted: accepted });
const NOTIONS: Case[] = [
  ...[
    "### Titre", "****", "- ", "-", "+", "---", "===", "___", "- - -", "> citation", "| a | b |", "1. étape", "2) étape", "* puce",
    "+ puce", "#", " en retrait", "\u00a0en retrait", "```", "`code`", "<br>", "*italique*", "- *italique*", "[texte]",
    "[texte](http://exemple)", "<!-- modèle -->", "<!-- à relire --> Texte.", "### Titre\n\n****\n\n- ",
  ].map(same(false)),
  ...[
    "Texte.", "- Une puce.", "**Gras**", "- **Gras** : texte.", "[texte](https://…)", "+1 IL", "- -1 IL", "-1 IL", "1.5 m",
    "Une ligne.\n- Une puce.",
  ].map(same(true)),
  // A mistake beside real text stops the build, and does not take back the brick that was written.
  { body: "Texte.\n\n### Titre", built: false, counted: true },
  // The coverage skips the HTML comments, which the build refuses.
  { body: "Texte. <!-- à relire -->", built: false, counted: true },
];
const RECIPES: Case[] = ["### Titre"].map(same(false)).concat(["- Une puce."].map(same(true)));

let copy = "";
let refused = new Set<string>();
let explained = new Set<string>();
let written = new Set<string>();
const ids: Record<"notions" | "situations", string[]> = { notions: [], situations: [] };

before(() => {
  copy = mkdtempSync(join(tmpdir(), "tutophoto-coverage-"));
  for (const path of ["data", "content", "CHANGELOG.md", "app/scripts", "app/src/ficheId.mjs", "app/src/frenchSpaces.ts", "app/src/design.css", "app/public/scenes/parc/scene.json"]) {
    mkdirSync(dirname(join(copy, path)), { recursive: true });
    cpSync(join(ROOT, path), join(copy, path), { recursive: true });
  }
  // An empty page of the simulator: the build reports it, and so never writes a page here.
  mkdirSync(join(copy, "app/dist/simulateur"), { recursive: true });
  writeFileSync(join(copy, "app/dist/simulateur/index.html"), "");
  for (const [kind, title, cases] of [["notions", "Explication", NOTIONS], ["situations", "Recette", RECIPES]] as const) {
    const names = readdirSync(join(copy, "content", kind)).filter((name) => name.endsWith(".md")).sort();
    assert.ok(names.length >= cases.length, `content/${kind} has a fiche for each case`);
    ids[kind] = names.map((name) => name.slice(0, -3));
    cases.forEach(({ body }, i) =>
      writeFileSync(join(copy, "content", kind, names[i]!), `# ${ids[kind][i]} · Essai\n\n## ${title}\n\n${body}\n`));
  }

  const build = spawnSync(process.execPath, [join(copy, "app/scripts/build-pages.mjs")], { encoding: "utf8" });
  assert.match(build.stderr, /problème\(s\) : pages non produites\./, "the build ran to its end");
  refused = new Set([...build.stderr.matchAll(/^ERREUR : content\/\w+\/([\w-]+)\.md/gm)].map((m) => m[1]!));

  const script = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import coverage, referentiel",
    "bricks, written = coverage.content_coverage(referentiel.load(sys.argv[2]))",
    "print(json.dumps([[n for n, got in bricks.items() if 'explanation' in got], sorted(written)]))",
  ].join("\n");
  const python = spawnSync("python3", ["-B", "-c", script, join(ROOT, "scripts"), copy], { encoding: "utf8" });
  assert.equal(python.status, 0, `python3, with the packages of requirements.txt: ${python.error?.message ?? python.stderr}`);
  const [notions, situations] = JSON.parse(python.stdout) as [string[], string[]];
  explained = new Set(notions);
  written = new Set(situations);
});

after(() => rmSync(copy, { recursive: true, force: true }));

const read = (kind: "notions" | "situations", cases: Case[], counted: Set<string>): Case[] =>
  cases.map(({ body }, i) => ({ body, built: !refused.has(ids[kind][i]!), counted: counted.has(ids[kind][i]!) }));

test("coverage: a section counts when the build gets text from one of its lines", () => {
  assert.deepEqual(read("notions", NOTIONS, explained), NOTIONS);
});

test("coverage: a situation is written when its recipe gives text", () => {
  assert.deepEqual(read("situations", RECIPES, written), RECIPES);
});
