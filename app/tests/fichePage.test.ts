// The head of a fiche built by scripts/build-pages.mjs (issue #441): the title first, then its code, with « pas encore
// relue » as long as data/relecture.yaml does not list it.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

let copy = "";

before(() => {
  copy = mkdtempSync(join(tmpdir(), "tutophoto-fiche-"));
  for (const path of ["data", "content", "CHANGELOG.md", "app/scripts", "app/src/ficheId.mjs", "app/src/frenchSpaces.ts", "app/src/design.css", "app/public/scenes/parc/scene.json"]) {
    mkdirSync(dirname(join(copy, path)), { recursive: true });
    cpSync(join(ROOT, path), join(copy, path), { recursive: true });
  }
  // The build reads the simulator's page for the list of what it loads.
  mkdirSync(join(copy, "app/dist/simulateur"), { recursive: true });
  mkdirSync(join(copy, "app/dist/assets"), { recursive: true });
  writeFileSync(join(copy, "app/dist/assets/app.js"), "");
  writeFileSync(join(copy, "app/dist/simulateur/index.html"), `<script src="../assets/app.js"></script>`);
  writeFileSync(join(copy, "data/relecture.yaml"), "relues:\n  - {fiche: NET-01, date: 2026-12-01}\n");

  const build = spawnSync(process.execPath, [join(copy, "app/scripts/build-pages.mjs")], { encoding: "utf8" });
  assert.equal(build.status, 0, build.stderr);
});

after(() => rmSync(copy, { recursive: true, force: true }));

/** The lines of a fiche from its title to its first section. */
function head(id: string): string {
  const page = readFileSync(join(copy, "app/dist/fiches", `${id}.html`), "utf8");
  return page.slice(page.indexOf("<h1>"), page.indexOf("<section>")).trim();
}

test("a fiche not proofread yet: the title, then its code and « pas encore relue »", () => {
  assert.equal(head("SIT-01"), `<h1>Portrait à l'ombre ou par ciel couvert</h1>\n<p class="ref banner" role="note">SIT-01 · pas encore relue</p>`);
});

test("a proofread fiche: the title, then its code alone", () => {
  assert.equal(head("NET-01"), `<h1>Profondeur de champ</h1>\n<p class="ref">NET-01</p>`);
});
