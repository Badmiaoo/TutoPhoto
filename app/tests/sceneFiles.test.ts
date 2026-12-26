// The messages of the loading name what is missing in French, never a path (issue 289).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sceneFileName, waitingNames } from "../src/sceneFiles";
import { t } from "../src/texts";

interface Asset {
  id: string;
  on_demand?: boolean;
  files: { path: string }[];
}
const MANIFEST = JSON.parse(readFileSync(new URL("../public/scenes/parc/scene.json", import.meta.url), "utf8")) as { assets: Asset[] };
/** The files the scene loads at its start, as main.ts counts them. */
const LOADED = MANIFEST.assets
  .filter((asset) => !asset.on_demand)
  .map((asset) => ({ id: asset.id, paths: asset.files.map((f) => f.path).filter((path) => !path.endsWith(".txt")) }));

test("file not received: every file the scene loads has its French name", () => {
  const names = Object.fromEntries(LOADED.map(({ id, paths }) => [id, [...new Set(paths.map(sceneFileName))]]));
  assert.deepEqual(names, {
    autumn_hockey: ["le fond photo", "l'éclairage"],
    painted_wooden_bench: ["le banc"],
    metal_trash_can: ["la poubelle"],
    nathan_animated_003: ["le promeneur"],
    sophia_animated_003: ["Sophia"],
    dennis_posed_004: ["Dennis"],
    fabienne_percy_posed_001: ["Fabienne et Percy"],
    alaskan_malamute: ["le chien"],
  });
});

test("file not received: a path without a name is given as it is", () => {
  assert.equal(sceneFileName("new_model/scene.bin"), "new_model/scene.bin");
});

test("file not received: the message says which element is concerned", () => {
  assert.equal(
    t("loadErrorFile").replace("{file}", sceneFileName("dennis_posed_004/scene.bin")),
    "Un fichier de la scène n'a pas été reçu (élément concerné\u00a0: Dennis). Le viseur peut être incomplet, et les photos échouer. Vérifie ta connexion.",
  );
});

test("files still awaited: each name once, three at most", () => {
  assert.equal(waitingNames(["painted_wooden_bench/painted_wooden_bench.bin", "painted_wooden_bench/painted_wooden_bench_1k.gltf"]), "le banc");
  const bins = LOADED.flatMap(({ paths }) => paths).filter((path) => path.endsWith("/scene.bin"));
  assert.equal(bins.length, 5);
  assert.equal(waitingNames(bins), "le promeneur, Sophia, Dennis…");
  assert.equal(waitingNames(bins.slice(0, 3)), "le promeneur, Sophia, Dennis");
});
