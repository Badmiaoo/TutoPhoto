// Remise au départ du simulateur (issue #274) : l'appareil à sa place et dans sa direction de départ (« Retour au
// départ » de la vue de dessus), et tout l'état du simulateur (« Tout remettre au départ » de la fenêtre « Boîtier
// simulé »). La mémoire du navigateur garde les réglages d'une visite à l'autre, comme un boîtier éteint puis rallumé :
// il fallait un moyen de repartir d'un état connu avant un exercice. Le module ne touche ni à la page ni au rendu, et
// les tests rapides l'essaient sans navigateur (app/tests/start.test.ts).

import { initialSettings, type SettingKey, type Settings } from "./camera/settings";

/**
 * Position de l'œil sur le sol (scene.ts, EyeControl) et caméra de Babylon.js : son orientation (rotation, en radians :
 * x le tangage, positif vers le bas ; y le lacet) et son élan. Dans Babylon.js 9.35.0 (lu dans targetCamera.pure.js,
 * cameraMovement.js et Inputs/freeCameraMouseInput.js), l'entrée de la souris, qui traite aussi le doigt
 * (cameraInputs.ts), ajoute à cameraRotation ce que le pointeur a parcouru depuis son événement d'avant. À chaque
 * image, la caméra le verse dans son système de mouvement (movement), qui garde l'élan (une vitesse que l'inertie fait
 * décroître), puis remet cameraRotation à zéro. L'élan se coupe par movement.resetRotationVelocity().
 */
export interface PoseTargets {
  eye: { set(x: number, z: number): void };
  camera: {
    rotation: { x: number; y: number; z: number };
    cameraRotation: { x: number; y: number };
    movement: { resetRotationVelocity(): void };
  };
}

/**
 * Remise de l'appareil à sa place et à son orientation de départ, sans élan. L'orientation de départ est celle de la
 * caméra à cet appel : main.ts le fait au démarrage, avant tout geste (scene.ts, setTarget).
 */
export function startPose({ eye, camera }: PoseTargets): () => void {
  const start = { x: camera.rotation.x, y: camera.rotation.y, z: camera.rotation.z };
  return () => {
    eye.set(0, 0);
    camera.rotation.x = start.x;
    camera.rotation.y = start.y;
    camera.rotation.z = start.z;
    camera.cameraRotation.x = 0;
    camera.cameraRotation.y = 0;
    camera.movement.resetRotationVelocity();
  };
}

/** Ce que « Tout remettre au départ » touche. */
export interface ResetTargets {
  settings: { get<K extends SettingKey>(key: K): Settings[K]; set(changes: Partial<Settings>): void };
  /** Rend l'appareil à sa place et à sa direction (startPose). */
  backToStart(): void;
  panel: { isEnabled(): boolean; resetView(): void };
  /** Une prise commence avant que le panneau soit grisé : elle attend d'abord la mise au point (ui/shutter.ts). */
  shutter: { isShooting(): boolean; stopCountdown(): void };
  autofocus: { restart(): void };
  challenges: { choose(id: null): void };
}

/**
 * Tout l'état du simulateur au départ, sauf les noms affichés, une préférence du lecteur. Rien pendant une prise ou
 * le calcul d'une photo : la fin rendrait à l'appareil l'orientation de la photo et verrouillerait la mise au point. Faux
 * dans ce cas. Le compte du retardateur, lui, s'arrête, sans photo (issue #446).
 */
export function resetToStart({ settings, backToStart, panel, shutter, autofocus, challenges }: ResetTargets): boolean {
  if (shutter.isShooting()) return false;
  // Avant de lire le panneau : le compte du défi SIT-28 le grise, et son arrêt le rend.
  shutter.stopCountdown();
  if (!panel.isEnabled()) return false;
  challenges.choose(null);
  settings.set({ ...initialSettings(), names: settings.get("names") });
  backToStart();
  panel.resetView();
  // En dernier : la mesure lit la vue, la place et les réglages remis.
  autofocus.restart();
  return true;
}
