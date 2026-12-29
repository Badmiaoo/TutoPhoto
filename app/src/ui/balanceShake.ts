// Expected hand shake of the balance indicator's shutter line (docs/specifications/bouge-main.md, "Interface"). Without
// rendering, so that the quick tests reach it (app/tests/balanceShake.test.ts).
//
// - Value: the mean blur at the centre of the picture for these settings (camera/shake.ts, meanCenterBlurPx), the one the
//   photo's bulletin gives. It is an expected mean: a single photo has more or less.
// - Thresholds: the blur level of the CIPA standard, 20 µm on a 24 × 36 mm frame [cipa-dc-x011-2024], then the acceptable
//   blur, d / 1500. Using them for the orange and the red is TutoPhoto's choice.

import { meanCenterBlurPx, normBlurPx, type ShakeGeometry } from "../camera/shake";
import { t } from "../texts";

export type Status = "ok" | "warn" | "bad" | "neutral";

/** How the camera is held: by hand, on a tripod, or laid down during the self-timer of challenge SIT-28 (ui/shutter.ts). */
export type Hold = "hand" | "tripod" | "rested";

/** How the next photo holds the camera, for the shutter (its shake) and the indicator alike; timer: self-timer release. */
export function holdFor(tripod: boolean, challenge: string | null, timer: boolean): Hold {
  if (tripod) return "tripod";
  return challenge === "SIT-28" && timer ? "rested" : "hand";
}

/** Words and colour of the expected shake; limitPx: acceptable blur, in pixels of the photo. */
export function expectedShake(hold: Hold, seconds: number, g: ShakeGeometry, limitPx: number): { status: Status; text: string } {
  if (hold !== "hand") return { status: "neutral", text: t(hold === "tripod" ? "balanceTripod" : "balanceRested") };
  const px = meanCenterBlurPx(seconds, g);
  const status = px > limitPx ? "bad" : px > normBlurPx(g.longSide) ? "warn" : "ok";
  const verdict = t(status === "bad" ? "balanceShakeBad" : status === "warn" ? "balanceShakeWarn" : "balanceShakeOk");
  const value = px.toFixed(1).replace(".", ",");
  return { status, text: `${t("balanceShake")} ${value} ${t("balanceShakeMean")}, ${verdict}` };
}

const SEVERITY: readonly Status[] = ["neutral", "ok", "warn", "bad"];

/** The worse of two states; a state without judgement gives way to the other. */
export function worse(a: Status, b: Status): Status {
  return SEVERITY.indexOf(a) >= SEVERITY.indexOf(b) ? a : b;
}
