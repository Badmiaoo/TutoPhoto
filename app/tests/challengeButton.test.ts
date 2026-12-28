// Quick tests of the header's challenge button (ui/challengeButton.ts, issue #295): the short names Julien chose on
// 27 December 2026, each saying what to photograph rather than the challenge's identifier.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHALLENGES } from "../src/camera/bulletin";
import { challengeButtonText } from "../src/ui/challengeButton";

test("without a challenge, the button names the window it opens", () => {
  assert.equal(challengeButtonText(null), "Défis");
});

test("each challenge has its short name on the button", () => {
  assert.deepEqual(
    Object.fromEntries(CHALLENGES.map((id) => [id, challengeButtonText(id)])),
    {
      "SIT-01": "Défi portrait",
      "SIT-05": "Défi groupe",
      "SIT-06": "Défi chien",
      "SIT-V2-02": "Défi distance",
      "SIT-28": "Défi selfie",
    },
  );
});
