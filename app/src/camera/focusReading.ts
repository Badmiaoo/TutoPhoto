// What the autofocus reads on its own, without a touch or a photo (issue #277), kept apart from camera/autofocus.ts so
// that the fast tests can load it without a browser.
import type { FocusMode } from "./settings";

/**
 * "focus": the camera focuses, and in the automatic area it chooses a subject. "rest": the lens is only given a
 * distance to start from, and the automatic area is read at the focus point, without choosing a subject.
 */
export type OwnReading = "focus" | "rest";

/**
 * In AF-C the camera focuses all the time. In AF-S it focuses on a touch or a photo only: the first reading, made when
 * the simulator opens, places the lens, and nothing is read on its own after it.
 */
export function ownReading(mode: FocusMode, measuredOnce: boolean): OwnReading | null {
  if (mode === "continuous") return "focus";
  return measuredOnce ? null : "rest";
}
