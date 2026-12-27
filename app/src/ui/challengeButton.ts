// Text of the header's challenge button, apart from challenges.ts so that a quick test can load it without a page.

import type { ChallengeId } from "../camera/bulletin";
import { t, type MessageKey } from "../texts";

/** A short name for each challenge: the full titles do not fit beside the header's links on a phone (issue #295). */
const BUTTON_KEYS: Record<ChallengeId, MessageKey> = {
  "SIT-01": "challenge01Button",
  "SIT-05": "challenge05Button",
  "SIT-06": "challenge06Button",
  "SIT-V2-02": "challengeV202Button",
  "SIT-28": "challenge28Button",
};

export function challengeButtonText(active: ChallengeId | null): string {
  return t(active ? BUTTON_KEYS[active] : "challengesTitle");
}
