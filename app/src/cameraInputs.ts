// The gestures that turn the simulated camera (issue #310). A module of its own, without the scene, so that the fast
// tests can drive it (tests/cameraInputs.test.ts).

import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import type { FreeCameraMouseInput } from "@babylonjs/core/Cameras/Inputs/freeCameraMouseInput";

/** One pointer, finger or mouse alike, turns the camera by the distance it travels; nothing moves the camera. */
export function turnOnly(camera: UniversalCamera): void {
  // Babylon.js's touch input goes too: it turns the camera at every frame, by the finger's distance to where it landed.
  for (const type of ["FreeCameraKeyboardMoveInput", "FreeCameraMouseWheelInput", "FreeCameraGamepadInput", "FreeCameraTouchInput"]) {
    camera.inputs.removeByType(type);
  }
  // The mouse input ignores touches as long as a camera is built with a touch input (touchCamera.pure.js).
  (camera.inputs.attached["mouse"] as FreeCameraMouseInput).touchEnabled = true;
  camera.angularSensibility = 4000;
}
