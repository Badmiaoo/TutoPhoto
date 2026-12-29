// Bougé de la main (MVT-02 ; version 1.1.0 ; docs/specifications/bouge-main.md). Sans rendu : les tests rapides
// l'essaient (app/tests/shake.test.ts).
//
// - Amplitude : angles moyens du critère I (forme d'onde WB-H, masse totale de 600 g ou plus) de la norme CIPA
//   DC-X011-2024 (brouillon public), figures 4-5-1c (lacet et tangage composés) et 4-5-1d (roulis), lus sur le tracé
//   [cipa-dc-x011-2024], aux vitesses réelles de la norme (2^k s, de 1/2048 à 32 s). Le critère I pour l'EOS R50, qui pèse
//   375 g sans objectif, est un choix de TutoPhoto.
// - Chemin : sur chaque axe, une somme de 23 sinusoïdes, θ(τ) = Σ a_k cos(2π f_k τ + φ_k), f_k = 2^(k/2) Hz pour k de −12
//   à 10, phases tirées pour chaque prise (mulberry32) ; amplitudes ajustées pour que la moyenne de l'étendue retrouve la
//   table du critère I (calcul de la spécification de la version 0.4.27, section 3.4 : git show
//   1a7a001:docs/specifications/bouge-main.md). Forme, fréquences et phases sont des choix de TutoPhoto ; seuls les
//   angles moyens viennent de la norme.
// - Une vue : la pose [τ, τ + T] ; l'angle de chaque rendu est pris par rapport à celui du début de la pose (chaque vue
//   part du cadrage du viseur). Une rafale suit un seul chemin, τ étant l'écart au début de sa première vue.
// - Rotation dans le repère de l'appareil (lacet autour de son axe vertical, tangage autour de son axe horizontal, roulis
//   autour de l'axe optique), autour de la pupille de l'objectif ; pas de translation.

import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";

/** Vitesses de la table, en secondes : 2^k pour k de −11 à 5 (affichées de 1/2000 à 30 s). */
export const TABLE_SECONDS: readonly number[] = Array.from({ length: 17 }, (_, i) => 2 ** (i - 11));
/** Angle moyen de lacet et tangage composés, critère I, en degrés, aux vitesses de TABLE_SECONDS. */
export const YAW_PITCH_DEG: readonly number[] = [
  0.0006, 0.0014, 0.0031, 0.0048, 0.0099, 0.0183, 0.0352, 0.0622, 0.0994, 0.157, 0.246, 0.371, 0.528, 0.708, 0.854, 0.959, 1.056,
];
/** Angle moyen de roulis, critère I, en degrés, aux vitesses de TABLE_SECONDS. */
export const ROLL_DEG: readonly number[] = [
  0.0003, 0.001, 0.001, 0.0026, 0.0043, 0.0094, 0.0196, 0.0348, 0.055, 0.092, 0.143, 0.204, 0.295, 0.418, 0.559, 0.738, 0.911,
];

/** Fréquences du chemin, en hertz : 2^(k/2) pour k de −12 à 10. */
export const FREQUENCIES: readonly number[] = Array.from({ length: 23 }, (_, i) => 2 ** ((i - 12) / 2));
/** Amplitudes du chemin, en degrés, pour le lacet et pour le tangage (les mêmes), puis pour le roulis. */
export const YAW_PITCH_AMPLITUDES: readonly number[] = [
  0.01023, 0.01443, 0.02034, 0.02856, 0.0397, 0.05377, 0.06887, 0.07984, 0.08082, 0.07222, 0.05941, 0.04709, 0.03713, 0.02938,
  0.02362, 0.01913, 0.01523, 0.01164, 0.00859, 0.00633, 0.00482, 0.00398, 0.00368,
];
export const ROLL_AMPLITUDES: readonly number[] = [
  0.11111, 0.10763, 0.10388, 0.0998, 0.09431, 0.08633, 0.07643, 0.06573, 0.05615, 0.04835, 0.04169, 0.0361, 0.03025, 0.02521,
  0.02004, 0.01559, 0.01299, 0.01056, 0.00826, 0.0063, 0.00434, 0.00256, 0.00131,
];

/**
 * Angle moyen de la table à une pose de T secondes, en degrés : interpolation linéaire en log₂ T entre deux vitesses de
 * la table ; sous 1/2048 s, proportionnel à la durée ; au-delà de 32 s, celui de 32 s.
 */
export function meanAngleDeg(table: readonly number[], seconds: number): number {
  if (!(seconds > 0)) return 0;
  const x = Math.log2(seconds) + 11;
  if (x <= 0) return table[0] * seconds * 2 ** 11;
  if (x >= table.length - 1) return table[table.length - 1];
  const i = Math.floor(x);
  return table[i] + (table[i + 1] - table[i]) * (x - i);
}

/** Générateur à graine (mulberry32), le même que celui de scripts/compare_builds.cjs : nombres de [0, 1). */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = state;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Chemin d'une prise : les 69 phases, en radians, lacet, tangage, roulis, 23 chacun dans l'ordre des fréquences. */
export interface ShakePath {
  readonly phases: Float64Array;
}

export function shakePath(seed: number): ShakePath {
  const random = mulberry32(seed);
  const phases = new Float64Array(69);
  for (let i = 0; i < 69; i++) phases[i] = random() * 2 * Math.PI;
  return { phases };
}

/** Angles du chemin, en degrés : lacet, tangage, roulis. */
export interface ShakeAngles {
  yaw: number;
  pitch: number;
  roll: number;
}

/** Angles du chemin à l'instant τ, en secondes. */
export function anglesAt(path: ShakePath, tau: number): ShakeAngles {
  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  for (let k = 0; k < 23; k++) {
    const w = 2 * Math.PI * FREQUENCIES[k] * tau;
    yaw += YAW_PITCH_AMPLITUDES[k] * Math.cos(w + path.phases[k]);
    pitch += YAW_PITCH_AMPLITUDES[k] * Math.cos(w + path.phases[23 + k]);
    roll += ROLL_AMPLITUDES[k] * Math.cos(w + path.phases[46 + k]);
  }
  return { yaw, pitch, roll };
}

/** Une vue : son chemin, le début de sa pose sur ce chemin (τ, en secondes) et sa durée. */
export interface ShakeWindow {
  path: ShakePath;
  tau: number;
  seconds: number;
}

/** Angles d'un instant de la pose (s de 0 à 1), par rapport à ceux du début de la pose. */
export function windowAngles(w: ShakeWindow, s: number): ShakeAngles {
  const start = anglesAt(w.path, w.tau);
  const now = anglesAt(w.path, w.tau + s * w.seconds);
  return { yaw: now.yaw - start.yaw, pitch: now.pitch - start.pitch, roll: now.roll - start.roll };
}

/**
 * Nombre d'instants où lire le chemin pendant une pose : 12 par période de 32 Hz, de 65 à 8193 (la grille de l'ajustement
 * des amplitudes).
 */
export function windowSteps(seconds: number): number {
  return Math.min(8192, Math.max(64, Math.ceil(seconds * 32 * 12))) + 1;
}

/** Étendue de chaque axe pendant la pose (plus grand moins plus petit angle), en degrés. */
export function windowExtent(w: ShakeWindow): ShakeAngles {
  const n = windowSteps(w.seconds);
  const min = { yaw: Infinity, pitch: Infinity, roll: Infinity };
  const max = { yaw: -Infinity, pitch: -Infinity, roll: -Infinity };
  for (let i = 0; i < n; i++) {
    const a = anglesAt(w.path, w.tau + (i / (n - 1)) * w.seconds);
    for (const axis of ["yaw", "pitch", "roll"] as const) {
      min[axis] = Math.min(min[axis], a[axis]);
      max[axis] = Math.max(max[axis], a[axis]);
    }
  }
  return { yaw: max.yaw - min.yaw, pitch: max.pitch - min.pitch, roll: max.roll - min.roll };
}

const RADIANS = Math.PI / 180;

/**
 * Rotation de l'appareil, dans son repère, pour des angles en degrés : matrice de Babylon.js (vecteurs lignes), qui
 * transforme un point du repère de l'appareil visé en point du repère de l'appareil tourné. Le sens de chaque angle est
 * sans effet sur le bougé, tiré au hasard.
 */
export function shakeMatrix(a: ShakeAngles): Matrix {
  return Matrix.RotationY(a.yaw * RADIANS)
    .multiply(Matrix.RotationX(a.pitch * RADIANS))
    .multiply(Matrix.RotationZ(a.roll * RADIANS));
}

/** Géométrie de la photo : focale, capteur (grand côté d'abord), cadre vertical, grand côté de l'image en pixels. */
export interface ShakeGeometry {
  focalMm: number;
  sensorWidthMm: number;
  sensorHeightMm: number;
  portrait: boolean;
  longSide: number;
}

/** Position sur l'image, en pixels depuis le centre, d'un point du cadre (de 0 à 1, origine en haut à gauche) quand l'appareil a tourné de rotation (null : visé). */
function imagePoint(point: { x: number; y: number }, g: ShakeGeometry, rotation: Matrix | null): { x: number; y: number } {
  const w = g.portrait ? g.sensorHeightMm : g.sensorWidthMm;
  const h = g.portrait ? g.sensorWidthMm : g.sensorHeightMm;
  const scale = g.longSide / Math.max(g.sensorWidthMm, g.sensorHeightMm);
  const d = new Vector3((point.x - 0.5) * w, (0.5 - point.y) * h, g.focalMm);
  const r = rotation ? Vector3.TransformNormal(d, rotation) : d;
  return { x: ((g.focalMm * r.x) / r.z) * scale, y: ((g.focalMm * r.y) / r.z) * scale };
}

/** Chemins de l'image de points du cadre pendant la pose, en pixels : un tableau par point, windowSteps instants chacun. */
function imageTracks(w: ShakeWindow, points: readonly { x: number; y: number }[], g: ShakeGeometry): { x: number; y: number }[][] {
  const n = windowSteps(w.seconds);
  const start = anglesAt(w.path, w.tau);
  const tracks = points.map(() => [] as { x: number; y: number }[]);
  for (let i = 0; i < n; i++) {
    const a = anglesAt(w.path, w.tau + (i / (n - 1)) * w.seconds);
    const m = shakeMatrix({ yaw: a.yaw - start.yaw, pitch: a.pitch - start.pitch, roll: a.roll - start.roll });
    points.forEach((point, j) => tracks[j].push(imagePoint(point, g, m)));
  }
  return tracks;
}

/**
 * Flou de bougé de points du cadre, en pixels de l'image, dans leur ordre : étendue horizontale et verticale de l'image de
 * chacun pendant la pose, composées en racine de la somme des carrés (au centre, l'étendue de lacet et tangage de la
 * spécification, ramenée au capteur par f × tan θ). Le chemin n'est lu qu'une fois pour tous les points.
 */
export function blursAtPx(w: ShakeWindow, points: readonly { x: number; y: number }[], g: ShakeGeometry): number[] {
  return imageTracks(w, points, g).map((track) => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of track) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    return Math.hypot(maxX - minX, maxY - minY);
  });
}

/** Flou de bougé d'un seul point du cadre, en pixels de l'image (blursAtPx). */
export function blurAtPx(w: ShakeWindow, point: { x: number; y: number }, g: ShakeGeometry): number {
  return blursAtPx(w, [point], g)[0];
}

/**
 * Plus grand écart local du bougé, en pixels de l'image : la plus grande vitesse de l'image pendant la pose × T, au
 * centre et aux quatre coins du cadre. Pour le nombre de rendus de la photo (camera/optics.ts, plannedSamples) et son
 * lissage : rendus également espacés dans le temps, leurs copies sont au plus à cet écart / rendus l'une de l'autre.
 */
export function localSpreadPx(w: ShakeWindow, g: ShakeGeometry): number {
  let largest = 0;
  const corners = [
    { x: 0.5, y: 0.5 },
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ];
  for (const track of imageTracks(w, corners, g)) {
    for (let i = 1; i < track.length; i++) {
      largest = Math.max(largest, Math.hypot(track[i].x - track[i - 1].x, track[i].y - track[i - 1].y) * (track.length - 1));
    }
  }
  return largest;
}

/** Flou de bougé moyen au centre attendu à ces réglages, en pixels de l'image : f × tan θ, θ l'angle moyen de lacet et tangage. */
export function meanCenterBlurPx(seconds: number, g: ShakeGeometry): number {
  return g.focalMm * Math.tan(meanAngleDeg(YAW_PITCH_DEG, seconds) * RADIANS) * (g.longSide / Math.max(g.sensorWidthMm, g.sensorHeightMm));
}

/**
 * Seuil de flou de la norme CIPA DC-X011-2024, « this level is defined as 20 μm » sur un 24 × 36 [cipa-dc-x011-2024], en
 * pixels d'une image de longSide pixels de grand côté : 0,83 px pour la photo.
 */
export function normBlurPx(longSide: number): number {
  return (0.02 / 36) * longSide;
}

/**
 * Lissage de la photo dû au bougé (choix de TutoPhoto) : au-delà de 4 px entre deux copies du rendu (écart local / rendus
 * faits), un rayon d'au moins la moitié de cet écart, au plus 12 px ; 0 en deçà.
 */
export function shakeSmoothingPx(spreadPx: number, samples: number): number {
  const spacing = spreadPx / Math.max(1, samples);
  return spacing > 4 ? Math.min(12, spacing / 2) : 0;
}

/** Graine posée par la routine de test (routineAccess.ts) ; null : tirée. */
let forcedSeed: number | null = null;

/** Pose la graine de chaque prise suivante (null : les graines sont de nouveau tirées). Pour la routine de test. */
export function forceSeed(seed: number | null): void {
  forcedSeed = seed === null ? null : seed >>> 0;
}

/** Graine d'une prise : celle que la routine a posée, sinon un entier de 32 bits tiré par Math.random. */
export function drawSeed(): number {
  return forcedSeed ?? Math.floor(Math.random() * 4294967296) >>> 0;
}
