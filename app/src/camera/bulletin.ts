// Bulletin de la photo et défis des trois situations de la V1 minimale (SIT-01, SIT-05, SIT-06), proposés le
// 10 novembre 2026 et validés par Julien le 11 novembre (« Suivons tes propositions »).
//
// Critères, tirés de mesures sourcées, celui du sujet figé avec un choix dit plus bas :
// - zone nette : limites de camera/optics.ts (sharpZone), flou acceptable d / 1500 [wikipedia-circle-of-confusion] ;
// - sujet figé : traînée pendant la pose, sur le capteur, au plus égale au même flou acceptable, par la même
//   fonction que l'indicateur d'équilibre (measureThing, appelée aussi par ui/balance.ts) : un point (X, Y, Z) de la
//   caméra de vitesse (vX, vY, vZ) se déplace sur le capteur de f (vX Z − X vZ) / Z² × t (et de même en y)
//   (camera/optics.ts, sensorVelocity et trailMm). Appliquer au mouvement la limite du flou de mise au point a une
//   source, secondaire : la section « Wall 1889 » de la page « Circle of confusion » [wikipedia-circle-of-confusion],
//   où la limite usuelle de 1/100 de pouce « has been applied to blur other than defocus blur », par la règle de Wall
//   (1889) qui donne la pose la plus longue d'un sujet en mouvement ; prendre d / 1500 au lieu de 1/100 de pouce est
//   un choix de TutoPhoto (constat PHY-20 de l'audit). La vitesse jugée est
//   celle du sujet entier (SceneThing.velocity, celle de son porteur : scene.ts, movers), appliquée à ses yeux ; les
//   mouvements de ses membres ne sont pas jugés (constat FMA-06) ;
// - photo sans bougé (SIT-01, SIT-05, SIT-06 ; version 1.4.0 ; docs/specifications/bouge-main.md, « Défis ») : à main
//   levée, le flou de bougé (camera/shake.ts, blursAtPx) aux yeux du sujet jugé, dans le cadre, au plus égal au même flou
//   acceptable, comme la ligne « Flou de bougé » du bulletin ; toujours réussi sur trépied. Prendre d / 1500 pour le
//   bougé est un choix de TutoPhoto ;
// - dans le cadre : le point se projette dans le capteur (x = f X / Z, |x| ≤ largeur / 2, de même en y)
//   (camera/optics.ts, sensorPosition et onSensor).
// Choix de TutoPhoto : « derrière le sujet » veut dire à plus de 1 m derrière lui ; le fond photo à 360° compte
// comme un fond à la distance de la sphère du fond (500 m dans la scène du parc : scene.ts, DOME_RADIUS), toujours
// dans le cadre ; cette distance est donnée par l'appelant (judgeChallenge). La distance est la profondeur le long de
// l'axe (z de la caméra), celle de la mise au point.
//
// Exposition (décision D20 de Julien, 5 décembre 2026 ; version 1.0.129) : réussie à 1/3 d'IL près de l'exposition
// correcte, l'écart que donne la ligne « Exposition » du bulletin (camera/exposure.ts, exposureOffset, exposition de la
// photo comprise la correction). Seuil : la méthode SOS de la norme ISO 12232 veut, en exposition automatique sans
// correction, un niveau moyen de l'image sRGB à 18 % de gris « plus or minus 1/3 stop » (Wikipedia, Film speed
// [wikipedia-film-speed], source secondaire). L'appliquer aux réglages du photographe, dans les trois modes, est une
// approximation de TutoPhoto, dite à l'écran (texts.ts, challengeNote). La scène du parc valant 12,5 IL et les
// réglages allant par tiers, les écarts possibles sont ±1/6, ±1/2 IL, etc. : seul le cran le plus proche de 0, de chaque
// côté, réussit. Les hautes lumières écrêtées et le bruit ne sont pas jugés.
//
// Rôles (Sujet 53 du plan de corrections, refonte 8 du rapport d'architecture, constat ARC-03 de l'audit, premier temps
// de sa voie C ; version 0.4.22) : les critères désignent le sujet du portrait, le groupe et le sujet qui court, et non
// les sujets du parc par leur nom ; la scène dit quel sujet tient chaque rôle (ChallengeRoles, scene.ts, PARK), et
// l'appelant la passe à judgeChallenge, avec la distance du fond.
//
// Ligne « bruit » (Sujet 50 du plan de corrections, refonte 5 du rapport d'architecture, constat ARC-10 de l'audit ;
// décision D21 de Julien, 28 novembre 2026 : « Mesurer sur la photo » ; version 0.4.20) : mesurée sur la photo de la
// vue, pas dans le viseur. La photo (camera/photo.ts, takePhoto) rend avec elle la valeur moyenne, avant le bruit, du
// canal vert sur un carré de AIM_SAMPLE_SIDE × AIM_SAMPLE_SIDE pixels autour du point visé, lue dans la somme de ses
// rendus, et les paramètres du bruit qu'elle a tiré (PhotoMeasures) ; le bulletin en tire le rapport signal sur bruit
// d'un pixel de la photo par la loi du bruit (camera/noiseModel.ts, signalToNoise) et son niveau, aux seuils de la
// norme des sensibilités numériques, 40:1 et 10:1 [wikipedia-film-speed], comme l'indicateur d'équilibre
// (ui/balance.ts) le fait dans le viseur. Canal vert seul : approximation de l'indicateur, la norme pondérant
// luminance et couleur d'une façon que l'article ne détaille pas. Une valeur qui atteint la saturation (1) est
// écrêtée, sans rapport signal sur bruit à donner (choix de TutoPhoto). Approximation : l'écrêtage est décidé sur la
// moyenne du carré, avant le bruit ; un carré de moyenne 1 ou plus peut garder des pixels sous la saturation, et un
// carré de moyenne plus basse peut en avoir d'écrêtés, dont le rapport est alors donné comme s'ils ne l'étaient pas.

import { Vector3, type Matrix } from "@babylonjs/core/Maths/math.vector";
import { GREEN, noiseLevel, signalToNoise, type NoiseLevel, type NoiseParameters } from "./noiseModel";
import { PHOTO_LONG_SIDE, blurLimitMm, onSensor, sensorMmToPixels, sensorPosition, sensorVelocity, sharpZone, trailMm, type FramePoint } from "./optics";
import { blursAtPx, meanCenterBlurPx, type ShakeWindow } from "./shake";

export type ChallengeId = "SIT-01" | "SIT-05" | "SIT-06" | "SIT-V2-02" | "SIT-28";
export const CHALLENGES: readonly ChallengeId[] = ["SIT-01", "SIT-05", "SIT-06", "SIT-V2-02", "SIT-28"];

/** Sujet de la scène à l'instant de la vue : position (yeux ou centre) et vitesse, dans la scène. */
export interface SceneThing {
  id: string;
  /** Points à juger : les yeux pour un visage, sinon un point du corps. */
  points: Vector3[];
  velocity: Vector3;
}

/** Ce qu'il faut savoir de la vue pour la juger. */
export interface ShotGeometry {
  /** Matrice de vue de l'appareil à l'instant de la vue. */
  view: Matrix;
  focalMm: number;
  aperture: number;
  shutterSeconds: number;
  focusDistance: number;
  sensorWidthMm: number;
  sensorHeightMm: number;
  portrait: boolean;
  things: SceneThing[];
}

/** Mesure d'un sujet sur la photo. */
export interface ThingMeasure {
  id: string;
  inFrame: boolean;
  /** Profondeur du point le plus proche, en mètres (z de la caméra). */
  depth: number;
  sharp: boolean;
  /** Traînée sur le capteur, en mm, et en pixels de la photo (PHOTO_LONG_SIDE, 1500 px de grand côté). */
  trailMm: number;
  trailPx: number;
  frozen: boolean;
}

/**
 * Rôles que jugent les défis : la scène dit quel sujet tient chacun (scene.ts, PARK.roles), par son identifiant
 * (SceneThing.id). Les mots du rapport d'architecture : « sujet du portrait », « groupe », « sujet qui court ».
 */
export interface ChallengeRoles {
  /** Sujet du portrait (SIT-01) : son œil dans le cadre et dans la zone nette, ce qui est derrière lui hors d'elle. */
  portrait: string;
  /** Groupe (SIT-05) : chacun dans le cadre et dans la zone nette. */
  group: readonly string[];
  /** Sujet qui court (SIT-06) : dans le cadre, dans la zone nette et figé. */
  runner: string;
  /** Le photographe, toi (SIT-28) : sur la photo au retardateur, ses yeux dans le cadre et dans la zone nette. */
  self: string;
}

/** Ce que les défis demandent à la scène : ses rôles, et la distance où se voit son fond photo à 360°. */
export interface ChallengeScene {
  roles: ChallengeRoles;
  /** Rayon de la sphère du fond, en mètres (scene.ts, DOME_RADIUS, 500 m dans la scène du parc). */
  backdropDistanceM: number;
}

/** Identifiant du fond photo à 360° dans les critères (« encore net : … le fond photo »), qui n'est pas un sujet. */
export const BACKDROP_ID = "backdrop";

export interface Criterion {
  /** Clé du texte (texts.ts), complétée par les valeurs. */
  key:
    | "eyeSharp"
    | "backgroundBlurred"
    | "groupSharp"
    | "runnerInFrame"
    | "runnerSharp"
    | "runnerFrozen"
    | "noShake"
    | "exposure"
    | "focalPair"
    | "sameSize"
    | "eyeSharpBoth"
    | "timer"
    | "youInFrame"
    | "youSharp";
  ok: boolean;
  /** Valeurs à afficher. */
  values: Record<string, number | string>;
  /** Notions à revoir si le critère échoue ; vide quand le sujet de SIT-01 ou de SIT-06, hors du cadre, n'est pas jugé. */
  notions: string[];
}

/**
 * Côté du carré de pixels de la photo lu autour du point visé, en pixels : 5, comme le carré que l'indicateur
 * d'équilibre lit dans le viseur (ui/balance.ts, SAMPLE_SIDE). Choix de TutoPhoto.
 */
export const AIM_SAMPLE_SIDE = 5;

/** Valeur avant le bruit, rapportée à la saturation, à partir de laquelle le point visé est écrêté. */
export const CLIPPED_VALUE = 1;

/** Ce que la photo mesure d'elle-même au point visé (camera/photo.ts, PhotoResult.measures). */
export interface PhotoMeasures {
  /** Point visé, dans le cadre (de 0 à 1, origine en haut à gauche). */
  aim: FramePoint;
  /**
   * Valeur linéaire moyenne du canal vert sur AIM_SAMPLE_SIDE × AIM_SAMPLE_SIDE pixels autour du point visé,
   * rapportée à la saturation, exposition comprise, avant le bruit ; null si la lecture a échoué.
   */
  aimGreen: number | null;
  /** Paramètres du bruit tiré sur la photo (camera/noiseModel.ts, noiseParameters). */
  noise: NoiseParameters;
}

/**
 * Bruit au point visé, sur la photo : rapport signal sur bruit d'un pixel et son niveau ; point écrêté ; ou non mesuré
 * (lecture de la photo en échec, ou photo sans mesure). value : la valeur lue (PhotoMeasures.aimGreen).
 */
export type NoiseReading =
  | { kind: "measured"; value: number; snr: number; level: NoiseLevel }
  | { kind: "clipped"; value: number }
  | { kind: "unknown" };

/**
 * Bougé de la main de la vue (camera/shake.ts ; version 1.1.0) : sur trépied ; appareil posé pendant le retardateur du
 * défi SIT-28 ; ou à main levée, flou de bougé au point visé sur la photo et flou moyen attendu au centre à ces réglages,
 * en pixels de la photo ; thingsPx : pour chaque sujet dans le cadre, par son identifiant, le plus grand flou de bougé de
 * ses points dans le cadre.
 */
export type ShakeReading =
  | { kind: "tripod" }
  | { kind: "rested" }
  | { kind: "hand"; aimPx: number; meanPx: number; thingsPx: ReadonlyMap<string, number> };

export interface Bulletin {
  near: number;
  far: number;
  /** Flou acceptable (d / 1500), sur le capteur en mm, et en pixels de la photo. */
  blurMm: number;
  blurPx: number;
  measures: ThingMeasure[];
  /** Bruit au point visé, mesuré sur la photo de la vue. */
  noise: NoiseReading;
  /** Point visé où la photo a mesuré ce bruit, dans le cadre ; null sans mesures de la photo. */
  aim: FramePoint | null;
  /** Bougé de la main. */
  shake: ShakeReading;
  criteria: Criterion[];
  /** Défi SIT-V2-02 : étape ou comparaison avec la photo gardée à l'autre focale (judgeDistancePair). */
  pair?: DistancePair;
}

/** Profondeur au-delà de laquelle un élément est « derrière » le sujet (choix de TutoPhoto). */
const BEHIND_M = 1;

/**
 * Mesure d'un sujet vu par l'appareil : profondeur et traînée de son point le plus proche, dans le cadre si l'un
 * de ses points l'est. Seule formule qui juge la traînée et la netteté d'un sujet, pour le bulletin, l'indicateur
 * d'équilibre (ui/balance.ts) et la vue de dessus (ui/topView.ts). La photo (camera/photo.ts) estime aussi une
 * traînée, à la position au sol des sujets, mais seulement pour choisir le nombre de rendus de la pose.
 */
export function measureThing(thing: SceneThing, g: Omit<ShotGeometry, "things">): ThingMeasure {
  const blurMm = blurLimitMm(g.sensorWidthMm, g.sensorHeightMm);
  const zone = sharpZone(g.focalMm, g.aperture, g.focusDistance, blurMm);
  const longSide = Math.max(g.sensorWidthMm, g.sensorHeightMm);
  let best: { depth: number; trailMm: number } | null = null;
  let inFrame = false;
  for (const world of thing.points) {
    const p = Vector3.TransformCoordinates(world, g.view);
    if (!(p.z > 0)) continue;
    // Vitesse dans le repère de la caméra : différence des transformés du point et du point déplacé d'1 s.
    const q = Vector3.TransformCoordinates(world.add(thing.velocity), g.view).subtract(p);
    if (onSensor(sensorPosition(p, g.focalMm), g.sensorWidthMm, g.sensorHeightMm, g.portrait)) inFrame = true;
    if (!best || p.z < best.depth) best = { depth: p.z, trailMm: trailMm(sensorVelocity(p, q, g.focalMm), g.shutterSeconds) };
  }
  if (!best) return { id: thing.id, inFrame: false, depth: Infinity, sharp: false, trailMm: 0, trailPx: 0, frozen: true };
  return {
    id: thing.id,
    inFrame,
    depth: best.depth,
    sharp: best.depth >= zone.near && best.depth <= zone.far,
    trailMm: best.trailMm,
    trailPx: sensorMmToPixels(best.trailMm, longSide),
    frozen: best.trailMm <= blurMm,
  };
}

/**
 * Bougé d'une vue à main levée : au point visé, en moyenne au centre à ces réglages, et aux points de chaque sujet dans le
 * cadre, en pixels de la photo. w : le chemin de la photo pendant sa pose, aux mêmes réglages que g.
 */
export function handShake(w: ShakeWindow, aim: FramePoint, g: ShotGeometry): ShakeReading {
  const frame = {
    focalMm: g.focalMm,
    sensorWidthMm: g.sensorWidthMm,
    sensorHeightMm: g.sensorHeightMm,
    portrait: g.portrait,
    longSide: PHOTO_LONG_SIDE,
  };
  const width = g.portrait ? g.sensorHeightMm : g.sensorWidthMm;
  const height = g.portrait ? g.sensorWidthMm : g.sensorHeightMm;
  const ids: string[] = [];
  const points: FramePoint[] = [aim];
  for (const thing of g.things) {
    for (const world of thing.points) {
      const p = Vector3.TransformCoordinates(world, g.view);
      if (!(p.z > 0)) continue;
      const s = sensorPosition(p, g.focalMm);
      if (!onSensor(s, g.sensorWidthMm, g.sensorHeightMm, g.portrait)) continue;
      ids.push(thing.id);
      points.push({ x: 0.5 + s.x / width, y: 0.5 - s.y / height });
    }
  }
  const [aimPx, ...blurs] = blursAtPx(w, points, frame);
  const thingsPx = new Map<string, number>();
  ids.forEach((id, i) => thingsPx.set(id, Math.max(thingsPx.get(id) ?? 0, blurs[i])));
  return { kind: "hand", aimPx, meanPx: meanCenterBlurPx(g.shutterSeconds, frame), thingsPx };
}

/** Bruit au point visé, à partir des mesures de la photo : rapport signal sur bruit, canal vert, et son niveau. */
export function noiseAtAim(photo: PhotoMeasures | null): NoiseReading {
  const v = photo?.aimGreen ?? null;
  if (!photo || v === null || !Number.isFinite(v)) return { kind: "unknown" };
  if (v >= CLIPPED_VALUE) return { kind: "clipped", value: v };
  const snr = signalToNoise(v, photo.noise, GREEN);
  return { kind: "measured", value: v, snr, level: noiseLevel(snr) };
}

/**
 * Bulletin d'une vue, à partir de sa géométrie et des mesures de sa photo (null : photo sans mesure, ligne « bruit »
 * non mesurée) ; les critères du défi s'y ajoutent ensuite (judgeChallenge).
 */
export function measureShot(g: ShotGeometry, photo: PhotoMeasures | null, shake: ShakeReading = { kind: "tripod" }): Bulletin {
  const blurMm = blurLimitMm(g.sensorWidthMm, g.sensorHeightMm);
  const zone = sharpZone(g.focalMm, g.aperture, g.focusDistance, blurMm);
  const measures = g.things.map((thing) => measureThing(thing, g));
  const blurPx = sensorMmToPixels(blurMm, Math.max(g.sensorWidthMm, g.sensorHeightMm));
  return { near: zone.near, far: zone.far, blurMm, blurPx, measures, noise: noiseAtAim(photo), aim: photo ? { ...photo.aim } : null, shake, criteria: [] };
}

/**
 * Critère « photo sans bougé » : le flou de bougé des sujets jugés, au plus le flou acceptable. px : le plus grand ;
 * missed : ceux qui dépassent, nommés quand le défi en juge plusieurs. Sur trépied, toujours réussi, sans valeur. À main
 * levée, un sujet hors du cadre n'est pas jugé ; si aucun n'y est, pas de critère : « manqué » dirait à tort que la main a
 * bougé, et le défi est déjà manqué par le critère qui veut le sujet dans le cadre.
 */
function judgeShake(b: Bulletin, ids: readonly string[]): Criterion[] {
  const { shake } = b;
  if (shake.kind !== "hand") return [{ key: "noShake", ok: true, values: {}, notions: ["MVT-02"] }];
  const seen = ids.filter((id) => shake.thingsPx.has(id));
  if (seen.length === 0) return [];
  const missed = seen.filter((id) => shake.thingsPx.get(id)! > b.blurPx);
  const px = Math.max(...seen.map((id) => shake.thingsPx.get(id)!));
  return [{ key: "noShake", ok: missed.length === 0, values: { px, ...(ids.length > 1 ? { missed: missed.join(", ") } : {}) }, notions: ["MVT-02"] }];
}

/**
 * Critères du défi, sur une vue déjà mesurée, pour la scène donnée : quel sujet tient chaque rôle, et à quelle distance
 * se voit le fond photo à 360° (le rayon de la sphère du fond). Un sujet qui tient un rôle sans être mesuré (ses yeux
 * pas encore chargés) manque son critère.
 */
export function judgeChallenge(id: ChallengeId, b: Bulletin, scene: ChallengeScene): Criterion[] {
  const { roles, backdropDistanceM } = scene;
  const get = (thing: string) => b.measures.find((m) => m.id === thing);
  if (id === "SIT-01") {
    const portrait = get(roles.portrait);
    const eye: Criterion = {
      key: "eyeSharp",
      ok: Boolean(portrait?.inFrame && portrait.sharp),
      values: { depth: portrait?.depth ?? NaN },
      notions: ["MAP-04", "MAP-06", "MAP-09", "NET-01"],
    };
    // Sans l'œil dans le cadre, le fond n'est pas jugé : manqué d'office, sans valeur, et sans fiche à revoir, qui ferait
    // changer une ouverture peut-être bonne.
    const steady = judgeShake(b, [roles.portrait]);
    if (!portrait?.inFrame) return [eye, { key: "backgroundBlurred", ok: false, values: {}, notions: [] }, ...steady];
    const behind = b.measures.filter((m) => m.id !== roles.portrait && m.inFrame && m.depth > portrait.depth + BEHIND_M);
    const sharpBehind = behind.filter((m) => m.sharp).map((m) => m.id);
    // Le fond photo, vu à backdropDistanceM, est flou si la limite lointaine est en deçà.
    if (b.far >= backdropDistanceM) sharpBehind.push(BACKDROP_ID);
    return [
      eye,
      { key: "backgroundBlurred", ok: sharpBehind.length === 0, values: { sharp: sharpBehind.join(", ") }, notions: ["NET-01", "NET-06"] },
      ...steady,
    ];
  }
  if (id === "SIT-05") {
    const group = roles.group.map((g) => get(g));
    const missed = group.filter((m) => !m || !m.inFrame || !m.sharp).map((m) => m?.id ?? "?");
    return [
      { key: "groupSharp", ok: missed.length === 0, values: { missed: missed.join(", ") }, notions: ["NET-01", "MAP-05", "MAP-09"] },
      ...judgeShake(b, roles.group),
    ];
  }
  // SIT-V2-02 se juge avec la photo gardée à l'autre focale (judgeDistancePair), SIT-28 avec le mode de déclenchement
  // (judgeSelfPortrait) : ui/shutter.ts les appelle.
  if (id === "SIT-V2-02" || id === "SIT-28") return [];
  const runner = get(roles.runner);
  // Hors du cadre, ni la netteté ni le figé ne sont jugés : manqués d'office, sans valeur, et sans fiche à revoir, qui
  // ferait changer une vitesse peut-être bonne.
  const seen = runner?.inFrame ? runner : undefined;
  return [
    { key: "runnerInFrame", ok: Boolean(seen), values: {}, notions: ["MAP-04", "BOI-12"] },
    { key: "runnerSharp", ok: Boolean(seen?.sharp), values: seen ? { depth: seen.depth } : {}, notions: seen ? ["MAP-04", "MAP-05", "NET-01"] : [] },
    { key: "runnerFrozen", ok: Boolean(seen?.frozen), values: seen ? { px: seen.trailPx } : {}, notions: seen ? ["MVT-01", "BOI-08", "MES-10"] : [] },
    ...judgeShake(b, [roles.runner]),
  ];
}

// Défi SIT-28, « Autoportrait au retardateur » (version 1.0.131 ; docs/specifications/situations-jouables.md, section 4,
// simplifiée) : toi devant le banc, sur une photo prise au retardateur, tes yeux dans le cadre et dans la zone nette.
// Tu n'es sur la photo qu'au retardateur : hors du retardateur, tu restes derrière l'appareil, et les deux critères qui
// te jugent sont manqués d'office ; hors du cadre, tu n'es pas jugé sur la netteté. Sources des critères : « Utilisez le
// retardateur si vous souhaitez apparaître sur la photo » (manuel de l'EOS R50, « Utilisation du retardateur »
// [canon-eos-r50-self-timer-fr]) ; cadre et netteté jugés comme le sujet des autres défis (en tête). La part « bien
// cadré » de l'intention n'est jugée que par « dans le cadre » : aucune source lue ne donne une règle de cadrage.

/**
 * Critères du défi SIT-28, sur une vue déjà mesurée : timer, la vue a été prise au retardateur ; focusDistance, la
 * distance de mise au point de la photo, que le détail du dernier critère donne avec la tienne.
 */
export function judgeSelfPortrait(b: Bulletin, roles: ChallengeRoles, timer: boolean, focusDistance: number): Criterion[] {
  const me = timer ? b.measures.find((m) => m.id === roles.self) : undefined;
  const inFrame = Boolean(me?.inFrame);
  return [
    { key: "timer", ok: timer, values: {}, notions: ["BOI-12"] },
    { key: "youInFrame", ok: inFrame, values: me ? {} : { absent: 1 }, notions: ["MAP-08"] },
    {
      key: "youSharp",
      ok: Boolean(inFrame && me?.sharp),
      values: inFrame && me ? { you: me.depth, focus: focusDistance } : {},
      notions: ["MAP-08", "MAP-04", "NET-01"],
    },
  ];
}

/** Écart d'exposition toléré par les défis, en IL, de part et d'autre de l'exposition correcte (voir en tête). */
export const EXPOSURE_TOLERANCE_EV = 1 / 3;

/**
 * Critère d'exposition, commun aux trois défis : l'écart à l'exposition correcte (en IL, positif si la photo est
 * surexposée) au plus égal à EXPOSURE_TOLERANCE_EV. La marge de 1e-9 absorbe les arrondis du calcul en virgule flottante.
 */
export function judgeExposure(offsetEv: number): Criterion {
  return {
    key: "exposure",
    ok: Number.isFinite(offsetEv) && Math.abs(offsetEv) <= EXPOSURE_TOLERANCE_EV + 1e-9,
    values: { ev: offsetEv },
    notions: ["MES-09", "MES-04"],
  };
}

// Défi SIT-V2-02, « Portrait : choisir sa distance » (version 1.0.130 ; docs/specifications/situations-jouables.md,
// section 5, simplifiée) : Sophia au 24 et au 85 mm, son visage à la même taille sur les deux photos, son œil net sur
// les deux. Chaque vue au 24 ou au 85 mm se juge avec la dernière vue du défi gardée à l'autre focale ; sans elle, pas
// de verdict, une ligne d'étape. Taille du visage : focale / profondeur de l'œil le plus proche (x = f X / Z, en tête),
// un seul capteur dans TutoPhoto. Choix de TutoPhoto, non sourcés : la tolérance de 10 % sur la taille, et les 5 %
// sous lesquels deux distances sont dites égales.

/** Les deux focales du défi SIT-V2-02, en mm : celles de l'exercice d'OPT-06 dans data/referentiel/opt.yaml. */
export const PAIR_FOCALS = [24, 85] as const;
/** Écart toléré entre les tailles du visage sur les deux photos (choix de TutoPhoto). */
export const SIZE_TOLERANCE = 0.1;
/** Écart sous lequel deux distances sont dites égales dans la ligne de comparaison (choix de TutoPhoto). */
const SAME_DISTANCE = 0.05;

/** Ce que le défi SIT-V2-02 garde d'une vue : sa focale et la mesure du sujet du portrait. */
export interface PortraitView {
  focalMm: number;
  /** Profondeur de l'œil le plus proche, en mètres ; Infinity si Sophia est derrière l'appareil. */
  depth: number;
  inFrame: boolean;
  sharp: boolean;
}

/** Distances de l'œil du sujet que l'appareil peut atteindre dans la zone de déplacement, en mètres. */
export interface Reach {
  min: number;
  max: number;
}

/**
 * Ligne du défi SIT-V2-02 dans le bulletin : première photo gardée et distance à prendre pour la seconde (step ; out :
 * aucune place de la zone ne donne la même taille à 10 % près, refaire de plus loin, « near », ou de plus près, « far ») ;
 * Sophia derrière l'appareil (unmeasured) ; ou comparaison des deux distances (compare).
 */
export type DistancePair =
  | { kind: "step"; focalMm: number; depth: number; otherFocalMm: number; target: number; out: "near" | "far" | null }
  | { kind: "unmeasured" }
  | { kind: "compare"; keptFocalMm: number; keptDepth: number; focalMm: number; depth: number };

/** Vue du défi SIT-V2-02 : focale de la vue et mesure du sujet du portrait (absent : non mesuré). */
export function portraitView(b: Bulletin, roles: ChallengeRoles, focalMm: number): PortraitView {
  const m = b.measures.find((x) => x.id === roles.portrait);
  return { focalMm, depth: m?.depth ?? Infinity, inFrame: Boolean(m?.inFrame), sharp: Boolean(m?.sharp) };
}

/** L'autre focale du défi, ou null pour une focale hors du défi. */
export function otherPairFocal(focalMm: number): number | null {
  if (focalMm === PAIR_FOCALS[0]) return PAIR_FOCALS[1];
  if (focalMm === PAIR_FOCALS[1]) return PAIR_FOCALS[0];
  return null;
}

/**
 * Juge une vue du défi SIT-V2-02 avec la vue gardée à l'autre focale (kept, null s'il n'y en a pas). Rend les critères
 * (aucun pour une étape, sans verdict) et la ligne du bulletin.
 */
export function judgeDistancePair(view: PortraitView, kept: PortraitView | null, reach: Reach): { criteria: Criterion[]; pair?: DistancePair } {
  const other = otherPairFocal(view.focalMm);
  if (other !== null && !kept) {
    if (!Number.isFinite(view.depth)) return { criteria: [], pair: { kind: "unmeasured" } };
    // Même taille si focale / profondeur est la même : profondeur à viser, et fenêtre de la tolérance.
    const target = (view.depth * other) / view.focalMm;
    const out = target / (1 - SIZE_TOLERANCE) < reach.min ? "near" : target / (1 + SIZE_TOLERANCE) > reach.max ? "far" : null;
    return { criteria: [], pair: { kind: "step", focalMm: view.focalMm, depth: view.depth, otherFocalMm: other, target, out } };
  }
  const paired = other !== null && kept !== null;
  const both = paired && view.inFrame && kept.inFrame && Number.isFinite(view.depth) && Number.isFinite(kept.depth);
  // Rapport des tailles du visage, cette vue sur la vue gardée.
  const ratio = both ? view.focalMm / view.depth / (kept.focalMm / kept.depth) : NaN;
  const sizeValues: Record<string, number | string> = !paired ? {} : both ? { size: Math.round((ratio - 1) * 100) } : { outOfFrame: 1 };
  const criteria: Criterion[] = [
    { key: "focalPair", ok: paired, values: paired ? {} : { focal: view.focalMm }, notions: ["OPT-06"] },
    { key: "sameSize", ok: both && Math.abs(ratio - 1) <= SIZE_TOLERANCE + 1e-9, values: sizeValues, notions: ["OPT-06"] },
    { key: "eyeSharpBoth", ok: paired && view.inFrame && view.sharp && kept.inFrame && kept.sharp, values: {}, notions: ["MAP-06", "MAP-09", "NET-01"] },
  ];
  if (!paired || !Number.isFinite(view.depth) || !Number.isFinite(kept.depth)) return { criteria };
  return { criteria, pair: { kind: "compare", keptFocalMm: kept.focalMm, keptDepth: kept.depth, focalMm: view.focalMm, depth: view.depth } };
}

/** Deux distances dites égales dans la ligne de comparaison : à moins de SAME_DISTANCE d'écart. */
export function sameDistance(a: number, b: number): boolean {
  return Math.abs(b / a - 1) < SAME_DISTANCE;
}
