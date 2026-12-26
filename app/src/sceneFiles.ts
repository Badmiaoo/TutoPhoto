// French names of the files of the scene, for the messages of the loading. No Babylon.js here: tested without a browser.
import { t, type MessageKey } from "./texts";

/** By path, or by folder for a model, whose files all belong to the same thing. */
const NAMES: Record<string, MessageKey> = {
  "autumn_hockey/autumn_hockey.jpg": "thingBackdrop",
  "autumn_hockey/autumn_hockey_1k.hdr": "thingLighting",
  painted_wooden_bench: "thingBench",
  metal_trash_can: "thingBin",
  nathan_animated_003: "thingWalker",
  sophia_animated_003: "thingSophia",
  dennis_posed_004: "thingDennis",
  fabienne_percy_posed_001: "thingFabiennePercy",
  alaskan_malamute: "thingDog",
};

/** What a file of the scene shows, in the words of the bulletin where it has one; a path without a name is given as it is. */
export function sceneFileName(path: string): string {
  const key = NAMES[path] ?? NAMES[path.split("/")[0]];
  return key ? t(key) : path;
}

/** Names of the files still awaited, each once, three at most. */
export function waitingNames(paths: string[]): string {
  const names = [...new Set(paths.map(sceneFileName))];
  return names.slice(0, 3).join(", ") + (names.length > 3 ? "…" : "");
}
