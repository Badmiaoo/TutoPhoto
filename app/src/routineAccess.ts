// Accès de la routine de test (scripts/test_app.cjs) au simulateur, dans le site construit (Sujet 49 du plan de
// corrections, version 0.4.19 ; refonte 3 du rapport d'architecture, constat ARC-05 de l'audit). Seulement avec
// « ?routine » dans l'adresse : main.ts pose alors window.__tutophotoRoutine. Au début de chaque étape, la routine y
// remet les réglages de départ par un seul appel au magasin de réglages (camera/settings.ts), avec les écarts que
// l'étape demande, l'appareil à sa place et à son orientation de départ, sans élan, puis la mise au point comme au
// départ (point au centre, loupe coupée, sans verrou) ; elle y lit aussi l'orientation
// de l'appareil, dont la page ne montre que le lacet (vue de dessus), et place l'horloge de la scène à un instant choisi
// (issue #356). Sans le paramètre, rien n'est posé ; avec lui, le simulateur se comporte de même tant que la routine
// n'appelle rien. Le module ne touche ni à la page ni au rendu, et les tests rapides l'essaient sans navigateur
// (app/tests/routineAccess.test.ts).

import { initialSettings, type Settings } from "./camera/settings";
import { forceSeed } from "./camera/shake";
import { startPose, type PoseTargets } from "./start";

/** Paramètre de l'adresse qui pose l'accès : « simulateur/?routine ». */
export const ROUTINE_PARAMETER = "routine";

/** Vrai si l'adresse demande l'accès de la routine, avec ou sans valeur (« ?routine », « ?lang=en&routine »). */
export function routineRequested(search: string): boolean {
  return new URLSearchParams(search).has(ROUTINE_PARAMETER);
}

/**
 * Ce que l'accès touche : le magasin de réglages, la place et l'orientation de l'appareil (start.ts, celles que remet
 * aussi « Retour au départ » de la vue de dessus), la rotation de l'image en cours, que donne le système de mouvement de
 * la caméra (rotationDeltaCurrentFrame), l'horloge de la scène (scene.ts, SceneTimeControl), et la mise au point : le
 * point au centre, la loupe et le verrou, que les réglages ne portent pas (start.ts, resetToStart).
 */
export interface RoutineTargets extends PoseTargets {
  settings: { set(changes: Partial<Settings>): void };
  camera: PoseTargets["camera"] & { movement: { rotationDeltaCurrentFrame: { x: number; y: number } } };
  time: { release(time: number): void };
  restartFocus(): void;
}

/**
 * Orientation de l'appareil : lacet et tangage, en radians, et rotation de la dernière image (0 quand l'appareil ne
 * tourne plus, l'élan éteint).
 */
export interface RoutinePose {
  yaw: number;
  pitch: number;
  turning: number;
}

export interface RoutineAccess {
  /** Réglages de départ, ceux d'un premier chargement sans mémoire (camera/settings.ts, initialSettings). */
  initial(): Settings;
  /**
   * Réglages de départ, changés par `changes`, posés par un seul appel au magasin (qui écrit la mémoire du navigateur
   * comme pour un choix fait dans les fenêtres, et lève une exception pour un réglage inconnu ou une valeur refusée) ;
   * puis l'appareil remis à sa place et à son orientation de départ, sans élan, puis la mise au point relancée.
   */
  reset(changes?: Partial<Settings>): void;
  pose(): RoutinePose;
  /** Graine du bougé de la main de chaque prise suivante (camera/shake.ts, forceSeed ; version 1.1.0) ; null : tirée. */
  shakeSeed(seed: number | null): void;
  /**
   * Place l'horloge de la scène à l'instant donné, en secondes ; elle continue de là (issue #356). Les personnages et
   * le chien n'ont que cette horloge : au même instant, ils ont la même pose et la même place.
   */
  sceneTime(seconds: number): void;
}

/**
 * L'accès, pour la caméra telle qu'elle est à l'appel : main.ts l'appelle au démarrage, avant tout geste, et cette
 * orientation est celle de départ (scene.ts, setTarget).
 */
export function routineAccess(targets: RoutineTargets): RoutineAccess {
  const { settings, camera, time, restartFocus } = targets;
  const backToStart = startPose(targets);
  return {
    initial: () => initialSettings(),
    reset(changes = {}) {
      settings.set({ ...initialSettings(), ...changes });
      backToStart();
      // En dernier : la mesure lit la vue, la place et les réglages remis.
      restartFocus();
    },
    pose: () => ({
      yaw: camera.rotation.y,
      pitch: camera.rotation.x,
      turning: Math.hypot(camera.movement.rotationDeltaCurrentFrame.x, camera.movement.rotationDeltaCurrentFrame.y),
    }),
    shakeSeed: (seed) => forceSeed(seed),
    sceneTime: (seconds) => time.release(seconds),
  };
}
