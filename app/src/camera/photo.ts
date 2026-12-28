// Photo calculée au déclenchement, par accumulation de rendus (Haeberli et Akeley, 1990 ;
// docs/camera-physique.md, décisions du 8 novembre 2026).
//
// - Profondeur de champ : chaque rendu place l'œil en un point du disque d'ouverture et décentre le
//   cadrage pour garder fixe le plan de netteté. Ce modèle d'œil déplacé donne un flou plus petit que
//   la formule des lentilles minces d'un facteur (S − f) / S ; on élargit donc le disque de S / (S − f)
//   pour retrouver c = A × f × |D − S| / (D × (S − f)), avec A = f / N.
// - Flou de mouvement : chaque rendu correspond à un instant du temps de pose (horloge de la scène).
// - Moyenne en lumière linéaire, en virgule flottante ; puis exposition 2^écart, bruit du capteur
//   (camera/noiseModel.ts), écrêtage au blanc et courbe de Babylon (puissance 1/2,2), comme dans le viseur.
// - Nombre de rendus : de quoi espacer les copies d'un grand flou de 4 px au plus (espacement estimé
//   à 0,9 × flou / √M sur un disque, flou / M le long d'un mouvement), de 16 à 256, et 5 s au plus.
// - Ordre des rendus (constat PHY-21 de l'audit, version 0.4.8) : les paires place-instant sont parcourues dans un
//   ordre où les rendus faits restent répartis sur tout le disque et toute la pose (camera/optics.ts, sampleOrder) ;
//   une photo arrêtée par le plafond de temps garde ainsi le flou de son ouverture, au lieu de celui d'une ouverture
//   plus petite. Une photo complète garde les mêmes rendus.
// - Lissage : flou résiduel de rayon 0,45 × flou / √M, selon la profondeur de la vue centrale. Le
//   rayon ne dépendant que de cette profondeur, lisser la moyenne revient à lisser chaque rendu.
// - Loupe de l'écran de revue : la même photo (même instant, même orientation, même mise au point) est
//   recalculée sur une fenêtre de l'image, à la définition du capteur. La fenêtre est obtenue en
//   resserrant la projection : x' = (x − centre) / demi-largeur, en coordonnées normalisées.
// - Histogrammes et zones écrêtées (MES-06, MES-07 ; version 0.3.57) : mesurés sur les pixels 8 bits de la photo
//   finale (camera/histogram.ts), que l'écran de revue montre sans perte, en PNG (issue #302).
//   La loupe passant par ce même calcul, ses mesures portent sur la fenêtre agrandie.
// - Mesure au point visé (Sujet 50 du plan de corrections, constat ARC-10 de l'audit, version 0.4.20) : la photo
//   entière rend avec elle la valeur moyenne du canal vert, avant le bruit, sur AIM_SAMPLE_SIDE × AIM_SAMPLE_SIDE
//   pixels autour du point visé, et les paramètres du bruit qu'elle a tiré (PhotoResult.measures) ; le bulletin en tire
//   sa ligne « bruit » (camera/bulletin.ts). La valeur est lue dans la somme des rendus, divisée par leur nombre et
//   multipliée par l'exposition, comme la finition la reçoit avant le bruit, mais sans son lissage, qui ne fait que
//   mêler des pixels voisins. La loupe, fenêtre de la photo, n'a pas cette mesure.
// - Bougé de la main (MVT-02 ; version 1.1.0 ; docs/specifications/bouge-main.md) : à main levée, chaque rendu tourne
//   l'appareil de l'angle du chemin du bougé à son instant (camera/shake.ts), autour de la pupille. La rotation est mise
//   dans la projection gelée (vue × rotation × projection), ce qui revient à tourner l'appareil sans toucher à son
//   orientation : le viseur la retrouve telle quelle après la photo. La place de l'œil sur le disque d'ouverture suit
//   l'appareil tourné. Le bougé entre dans le nombre de rendus par son plus grand écart local, et, au-delà de 4 px entre
//   deux copies, dans le lissage (shakeSmoothingPx). Sur trépied (request.shake absent), rien ne change.
// Les formules de ce calcul (cercle de confusion, traînée estimée, nombre de rendus, disque d'ouverture, instants,
// projections décentrée et resserrée, distance du sol, format de la photo) sont dans camera/optics.ts, et la loi du
// bruit dans camera/noiseModel.ts, sans rendu, où les tests rapides les vérifient (constat ARC-07 de l'audit, version
// 0.3.87) ; ce fichier garde le rendu et le shader de finition, qui écrit en GLSL le flou et la distance du sol.

import type { Engine } from "@babylonjs/core/Engines/engine";
import type { Scene } from "@babylonjs/core/scene";
import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { Constants } from "@babylonjs/core/Engines/constants";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Axis } from "@babylonjs/core/Maths/math.axis";
import { RenderTargetTexture } from "@babylonjs/core/Materials/Textures/renderTargetTexture";
import { EffectRenderer, EffectWrapper } from "@babylonjs/core/Materials/effectRenderer";
import "@babylonjs/core/Shaders/postprocess.vertex";
import "@babylonjs/core/Rendering/depthRendererSceneComponent";
import type { Body } from "./bodies";
import { bindNoise } from "./noise";
import { NOISE_GLSL, NOISE_UNIFORMS, noiseParameters } from "./noiseModel";
import { measureTones, type PhotoTones } from "./histogram";
import { AIM_SAMPLE_SIDE, type PhotoMeasures } from "./bulletin";
import { localSpreadPx, shakeMatrix, shakePath, shakeSmoothingPx, windowAngles, type ShakeWindow } from "./shake";
import {
  PHOTO_LONG_SIDE,
  backdropDepth,
  cocAt,
  cocAtInfinityMm,
  depthOrGround,
  eyeDiskRadiusM,
  eyeOffset,
  fieldOfView,
  frontalTrailMm,
  groundDepth,
  instantStride,
  minFocusDistanceM,
  photoSize,
  pixelWindow,
  plannedSamples,
  sampleInstant,
  sampleOrder,
  sampleSquare,
  sensorMmToPixels,
  shiftedProjection,
  smoothingFactor,
  windowProjection,
  type GroundInfo,
} from "./optics";

/**
 * Temps accordé aux rendus d'une photo, en millisecondes depuis le début du calcul, vérifié après chaque rendu :
 * au-delà, la boucle s'arrête et la photo garde les rendus déjà faits. Il ne borne pas la durée du calcul entier
 * (docs/camera-physique.md, « Photo interrompue par ce plafond »).
 */
const TIME_BUDGET_MS = 5000;

export interface SceneTimeControl {
  /** Fige l'horloge de la scène et la place à l'instant donné, en secondes. */
  setFrozenTime(time: number): void;
  /** Rend la main à l'horloge, qui repart de l'instant donné. */
  release(time: number): void;
  /** Instant présent de l'horloge, en secondes. */
  now(): number;
  /** Décalage de l'œil dans le repère monde, en mètres (null : œil au centre de l'objectif). */
  setEyeOffset(offset: Vector3 | null): void;
  /**
   * Fige l'animation d'un sujet à l'instant donné de sa boucle, en secondes, quelle que soit l'horloge (null : il suit
   * l'horloge de nouveau). Pour le défi SIT-V2-02, où Sophia tient la pose (version 1.0.130).
   */
  holdPose(id: string, time: number | null): void;
  /**
   * Sujets en mouvement : position et vitesse, pour estimer le flou de mouvement ; leur nature, personnage ou animal,
   * pour la vue de dessus (ui/topView.ts ; version 0.4.22).
   */
  movers(): { id: string; kind: "person" | "animal"; position: Vector3; speed: number; velocity: Vector3 }[];
}

export interface PhotoRequest {
  body: Body;
  focalMm: number;
  aperture: number;
  shutterSeconds: number;
  /** Sensibilité ISO exacte (camera/exposure.ts). */
  iso: number;
  /** Multiplicateur d'exposition : 2^écart (camera/exposure.ts). */
  exposure: number;
  /** Point de mise au point dans le cadre, de 0 à 1 (0, 0 en haut à gauche). */
  focusPoint: { x: number; y: number };
  /**
   * Distance de mise au point verrouillée (AF ponctuel, camera/autofocus.ts), en mètres. Absente : la
   * distance est mesurée au point choisi, au déclenchement.
   */
  focusDistance?: number;
  portrait: boolean;
  /**
   * Image à calculer : grand côté de l'image complète, en pixels, et fenêtre de cette image (par défaut, toute
   * l'image de PHOTO_LONG_SIDE pixels).
   */
  view?: { longSide: number; crop?: PhotoWindow };
  /** Recalcul d'une photo déjà prise (loupe) : même instant, même orientation, même mise au point. */
  replay?: PhotoReplay;
  /**
   * Vue d'une rafale (ui/shutter.ts) : début du temps de pose sur l'horloge de la scène, et orientation de
   * l'appareil relevée à cet instant. Absent : l'instant présent et l'orientation courante.
   */
  moment?: { t0: number; rotation: Vector3 };
  /**
   * Point visé, dans le cadre (de 0 à 1, origine en haut à gauche), où la photo entière mesure sa valeur avant le bruit
   * (PhotoResult.measures) : œil, visage ou sujet de la zone automatique, sinon point de mise au point (ui/shutter.ts).
   * Absent, ou pour une fenêtre (loupe) : pas de mesure.
   */
  aim?: { x: number; y: number };
  /**
   * Bougé de la main (camera/shake.ts) : graine du chemin de la prise et début de la pose de cette vue sur ce chemin, en
   * secondes (0 pour une vue par vue, l'écart au début de la première vue pour une rafale). Absent : appareil immobile
   * (sur trépied). La loupe reprend celui de sa vue.
   */
  shake?: { seed: number; tau: number };
}

/** Fenêtre de l'image complète, en pixels, origine en haut à gauche. */
export interface PhotoWindow {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PhotoReplay {
  /** Début du temps de pose, sur l'horloge de la scène. */
  t0: number;
  /** Orientation de l'appareil au déclenchement. */
  rotation: Vector3;
  focusDistance: number;
}

export interface PhotoResult {
  url: string;
  width: number;
  height: number;
  samples: number;
  plannedSamples: number;
  milliseconds: number;
  focusDistance: number;
  /** De quoi recalculer une fenêtre de cette photo (loupe). */
  replay: PhotoReplay;
  /** Dimensions de l'image complète, en pixels. */
  fullWidth: number;
  fullHeight: number;
  /** Histogrammes et zones écrêtées de l'image calculée : la photo, ou la fenêtre de la loupe (camera/histogram.ts). */
  tones: PhotoTones;
  /** Mesures de la photo entière au point visé, dont le bulletin tire sa ligne « bruit » ; null pour la loupe ou sans point visé. */
  measures: PhotoMeasures | null;
}

const ACCUMULATE = `
precision highp float;
varying vec2 vUV;
uniform sampler2D accumulated;
uniform sampler2D sampleTexture;
uniform float first;
void main(void) {
  vec3 previous = first > 0.5 ? vec3(0.0) : texture2D(accumulated, vUV).rgb;
  gl_FragColor = vec4(previous + texture2D(sampleTexture, vUV).rgb, 1.0);
}`;

const FINISH = `
precision highp float;
varying vec2 vUV;
uniform sampler2D accumulated;
uniform sampler2D depthSampler;
uniform float invSamples;
uniform float exposure;
uniform float cocScale;
uniform float focusDistance;
uniform float smoothingFactor;
uniform float minRadius;
uniform vec2 texelSize;
uniform vec2 projectionScale;
uniform vec2 projectionOffset;
uniform vec3 upInCamera;
uniform float eyeHeight;
uniform float domeDistance;
${NOISE_GLSL}
const float GOLDEN_ANGLE = 2.39996323;
void main(void) {
  float z = max(texture2D(depthSampler, vUV).r, 0.001);
  // Le sol de la photo n'est pas dans la carte de profondeur : distance du plan du sol le long du rayon.
  if (z > domeDistance) {
    vec3 ray = vec3((vUV.x * 2.0 - 1.0 - projectionOffset.x) / projectionScale.x, (vUV.y * 2.0 - 1.0 - projectionOffset.y) / projectionScale.y, 1.0);
    float slope = dot(upInCamera, ray);
    if (slope < 0.0) z = min(z, -eyeHeight / slope);
  }
  float coc = cocScale * abs(z - focusDistance) / z;
  // Lissage du bougé (camera/shake.ts, shakeSmoothingPx) : un rayon minimal, 0 sur trépied.
  float radius = max(smoothingFactor * coc, minRadius);
  vec3 sum = vec3(0.0);
  if (radius < 0.5) {
    sum = texture2D(accumulated, vUV).rgb;
  } else {
    radius = min(radius, 12.0);
    for (int i = 0; i < 16; i++) {
      float r = radius * sqrt((float(i) + 0.5) / 16.0);
      float a = float(i) * GOLDEN_ANGLE;
      sum += texture2D(accumulated, vUV + vec2(cos(a), sin(a)) * r * texelSize).rgb;
    }
    sum /= 16.0;
  }
  // Bruit du capteur, ajouté après le flou optique et avant l'écrêtage, comme sur un capteur.
  vec3 color = clamp(addSensorNoise(sum * invSamples * exposure, gl_FragCoord.xy), 0.0, 1.0);
  gl_FragColor = vec4(pow(color, vec3(1.0 / 2.2)), 1.0);
}`;

/** Attente la plus longue de la scène prête pendant le calcul d'une photo, en millisecondes : celle de whenCompiled. */
const SCENE_READY_TIMEOUT_MS = 20000;

/** Scène pas prête après SCENE_READY_TIMEOUT_MS : l'écran de revue le dit en clair (relecture du Sujet 10). */
export class SceneNotReadyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SceneNotReadyError";
  }
}

/**
 * Attend que Babylon.js déclare la scène prête, au plus SCENE_READY_TIMEOUT_MS (version 0.3.70, constat COD-06 de
 * l'audit). scene.whenReadyAsync() n'a pas de délai : quand un fichier de la scène manquait, la photo attendait sans
 * fin, boucle de rendu arrêtée et réglages grisés, et la page restait figée. Au-delà du délai, l'erreur remonte et
 * l'écran de revue dit que la photo n'a pas pu être calculée.
 *
 * Au-delà du délai, Babylon.js continue de vérifier toutes les 100 ms si la scène est prête, et chaque photo refusée
 * ajoute une attente à scene.onReadyObservable ; il arrête et oublie toutes les attentes au bout de
 * scene.onReadyTimeoutDuration, compté depuis la première vérification, 2 minutes par défaut (Babylon.js 9.35,
 * Scene._checkIsReady). Ce délai n'est pas raccourci : une photo qui rejoindrait une vérification commencée depuis
 * longtemps verrait son attente oubliée avant ses 20 s, même si la scène devenait prête (relecture du Sujet 10).
 */
export function whenSceneReady(scene: Scene): Promise<void> {
  let timer = 0;
  const late = new Promise<never>((_, reject) => {
    timer = window.setTimeout(
      () => reject(new SceneNotReadyError(`scène pas prête après ${SCENE_READY_TIMEOUT_MS / 1000} s`)),
      SCENE_READY_TIMEOUT_MS,
    );
  });
  return Promise.race([scene.whenReadyAsync(), late]).finally(() => window.clearTimeout(timer));
}

/**
 * Attend la compilation d'un shader. Sans cela, EffectRenderer saute les rendus tant que le shader n'est
 * pas prêt ; s'il ne compile pas, l'erreur de compilation remonte au lieu d'une photo noire.
 */
function whenCompiled(wrapper: EffectWrapper, timeoutMs = 20000): Promise<void> {
  const started = performance.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const effect = wrapper.effect;
      if (effect.isReady()) return resolve();
      const error = effect.getCompilationError();
      if (error) return reject(new Error(`${wrapper.name}\u00a0: ${error.trim().split("\n").slice(0, 3).join(" ")}`));
      if (performance.now() - started > timeoutMs) return reject(new Error(`${wrapper.name}\u00a0: > ${timeoutMs / 1000} s`));
      setTimeout(check, 50);
    };
    check();
  });
}

/**
 * Valeur linéaire moyenne du canal vert, avant le bruit, sur AIM_SAMPLE_SIDE × AIM_SAMPLE_SIDE pixels autour du point
 * visé : lue dans la somme des rendus (texture en flottants, lignes lues à partir du bas), divisée par leur nombre et
 * multipliée par l'exposition. Null si la lecture échoue : la photo n'en dépend pas.
 */
async function meanGreenBeforeNoise(
  sum: RenderTargetTexture,
  aim: { x: number; y: number },
  width: number,
  height: number,
  samples: number,
  exposure: number,
): Promise<number | null> {
  const side = AIM_SAMPLE_SIDE;
  if (width < side || height < side || samples < 1) return null;
  const { x, y } = sampleSquare(aim, width, height, side);
  try {
    const data = (await sum.readPixels(0, 0, null, true, false, x, y, side, side)) as Float32Array | null;
    if (!data || data.length < side * side * 4) return null;
    let total = 0;
    for (let i = 1; i < side * side * 4; i += 4) total += data[i];
    const value = (total / (side * side) / samples) * exposure;
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export async function takePhoto(
  engine: Engine,
  scene: Scene,
  camera: UniversalCamera,
  time: SceneTimeControl,
  ground: GroundInfo,
  request: PhotoRequest,
  onProgress: (fraction: number) => void,
): Promise<PhotoResult> {
  const started = performance.now();
  const longSide = request.view?.longSide ?? PHOTO_LONG_SIDE;
  const { width: fullWidth, height: fullHeight } = photoSize(request.body.sensorWidthMm, request.body.sensorHeightMm, longSide, request.portrait);
  const crop = request.view?.crop ?? { left: 0, top: 0, width: fullWidth, height: fullHeight };
  const width = crop.width;
  const height = crop.height;
  // L'horloge repart de l'instant présent ; une photo recalculée reprend l'instant et l'orientation du déclenchement.
  const resumeAt = time.now();
  const t0 = request.replay ? request.replay.t0 : (request.moment?.t0 ?? resumeAt);
  const savedRotation = camera.rotation.clone();
  const rotation = request.replay?.rotation ?? request.moment?.rotation;
  if (rotation) {
    camera.rotation.copyFrom(rotation);
    camera.getViewMatrix(true);
  }
  // Projection de la photo : le cadre couvre exactement le capteur (champ le long de son côté vertical) ; puis
  // resserrée sur la fenêtre calculée.
  const fovVertical = fieldOfView(request.portrait ? request.body.sensorWidthMm : request.body.sensorHeightMm, request.focalMm);
  const full = Matrix.PerspectiveFovLH(fovVertical, fullWidth / fullHeight, camera.minZ, camera.maxZ, engine.isNDCHalfZRange, 0, engine.useReverseDepthBuffer);
  const area = pixelWindow(crop, fullWidth, fullHeight);
  const windowed = (values: ArrayLike<number>): Matrix => Matrix.FromArray(windowProjection(values, area.center, area.zoom));
  const base = windowed(full.asArray());
  const imageProcessing = scene.imageProcessingConfiguration;
  const processingWasByPostProcess = imageProcessing.applyByPostProcess;

  // Textures lues par les shaders : filtrage bilinéaire sans mipmaps et bords bloqués. En WebGL 1, une
  // texture dont les côtés ne sont pas des puissances de 2 et qui se répète, ou qui attend des mipmaps,
  // est incomplète et se lit en noir (photo noire constatée le 9 novembre 2026). Bloquer les bords
  // évite aussi que le lissage, près d'un bord, prenne des pixels du bord opposé.
  const sampled = (texture: RenderTargetTexture): RenderTargetTexture => {
    texture.wrapU = Constants.TEXTURE_CLAMP_ADDRESSMODE;
    texture.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
    return texture;
  };
  const color = sampled(
    new RenderTargetTexture("photo-rendu", { width, height }, scene, {
      type: Constants.TEXTURETYPE_HALF_FLOAT,
      generateMipMaps: false,
      generateDepthBuffer: true,
      samplingMode: Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
    }),
  );
  const accumulation = [0, 1].map((i) =>
    sampled(
      new RenderTargetTexture(`photo-somme-${i}`, { width, height }, scene, {
        type: Constants.TEXTURETYPE_FLOAT,
        generateMipMaps: false,
        generateDepthBuffer: false,
        samplingMode: Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
      }),
    ),
  );
  const output = new RenderTargetTexture("photo-sortie", { width, height }, scene, {
    type: Constants.TEXTURETYPE_UNSIGNED_BYTE,
    generateMipMaps: false,
    generateDepthBuffer: false,
  });
  const effectRenderer = new EffectRenderer(engine);
  const accumulate = new EffectWrapper({ engine, name: "photo-accumulation", fragmentShader: ACCUMULATE, samplers: ["accumulated", "sampleTexture"], uniforms: ["first"] });
  const finish = new EffectWrapper({
    engine,
    name: "photo-finition",
    fragmentShader: FINISH,
    samplers: ["accumulated", "depthSampler", "noiseSampler"],
    uniforms: ["invSamples", "exposure", "cocScale", "focusDistance", "smoothingFactor", "minRadius", "texelSize", "projectionScale", "projectionOffset", "upInCamera", "eyeHeight", "domeDistance", ...NOISE_UNIFORMS],
  });

  try {
    await Promise.all([whenCompiled(accumulate), whenCompiled(finish)]);
    camera.freezeProjectionMatrix(base);
    time.setFrozenTime(t0 + request.shutterSeconds / 2);

    // Profondeur de la vue centrale (z dans le repère de la caméra, en mètres), pour la mise au point, le
    // nombre de rendus et le lissage. On attend que ses shaders soient compilés : sinon Babylon saute
    // les objets au premier rendu et la carte reste vide.
    const depthRenderer = scene.enableDepthRenderer(camera, false, true, undefined, true);
    await whenSceneReady(scene);
    // Rendu sans mise à jour de la caméra (false) : les gestes reçus pendant le calcul ne la font pas tourner
    // d'un rendu à l'autre ; l'orientation reste celle posée plus haut.
    scene.render(false);
    const depthMap = depthRenderer.getDepthMap();
    depthMap.wrapU = Constants.TEXTURE_CLAMP_ADDRESSMODE;
    depthMap.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
    const depths = (await depthMap.readPixels(0, 0, null, true)) as Float32Array;
    // La carte reste celle de la vue centrale : plus de mise à jour pendant les rendus.
    depthMap.refreshRate = RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
    const mapSize = depthMap.getSize();

    // Distance de mise au point au point choisi, au déclenchement. Les pixels lus commencent par la ligne
    // du bas. Sur le sol de la photo, absent de la carte, on prend la distance du plan du sol.
    const upInCamera = Vector3.TransformNormal(Vector3.Up(), camera.getViewMatrix());
    const px = Math.min(mapSize.width - 1, Math.max(0, Math.round(request.focusPoint.x * (mapSize.width - 1))));
    const py = Math.min(mapSize.height - 1, Math.max(0, Math.round((1 - request.focusPoint.y) * (mapSize.height - 1))));
    const measured = depthOrGround(depths[(py * mapSize.width + px) * 4], camera.minZ, base, upInCamera, ground, request.focusPoint);
    const focusDistance = request.replay ? request.replay.focusDistance : Math.max(request.focusDistance ?? measured, minFocusDistanceM(request.focalMm));
    let nearest = Infinity;
    for (let i = 0; i < depths.length; i += 4) if (depths[i] > camera.minZ) nearest = Math.min(nearest, depths[i]);
    // Le sol de la photo est le plus proche en bas du cadre.
    for (const x of [0, 0.5, 1]) nearest = Math.min(nearest, groundDepth(base, upInCamera, ground, { x, y: 1 }));

    // Flou de mise au point en pixels : c = A × f × |D − S| / (D × (S − f)), ramené à la largeur de l'image ;
    // cocScale est le flou d'un point à l'infini, × |D − S| / D pour un point à la profondeur D.
    const sensorLongMm = request.body.sensorWidthMm;
    const cocScale = sensorMmToPixels(cocAtInfinityMm(request.focalMm, request.aperture, focusDistance), sensorLongMm, longSide);
    const cocMax = Math.max(cocScale, Number.isFinite(nearest) ? cocAt(cocScale, focusDistance, nearest) : 0);
    // Traînée la plus longue d'un sujet en mouvement, vu de face : v × t × f / D.
    const view = camera.getViewMatrix();
    let trail = 0;
    for (const m of time.movers()) {
      const depth = Vector3.TransformCoordinates(m.position, view).z;
      if (depth > 0.1) trail = Math.max(trail, sensorMmToPixels(frontalTrailMm(m.speed, request.shutterSeconds, request.focalMm, depth), sensorLongMm, longSide));
    }
    // Bougé : chemin de la vue et son plus grand écart local, en pixels de l'image calculée (au centre et aux coins du
    // cadre entier, même pour une fenêtre de la loupe), ajouté à la traînée des sujets.
    const shake: ShakeWindow | null = request.shake
      ? { path: shakePath(request.shake.seed), tau: request.shake.tau, seconds: request.shutterSeconds }
      : null;
    const spread = shake
      ? localSpreadPx(shake, {
          focalMm: request.focalMm,
          sensorWidthMm: request.body.sensorWidthMm,
          sensorHeightMm: request.body.sensorHeightMm,
          portrait: request.portrait,
          longSide,
        })
      : 0;
    const planned = plannedSamples(cocMax, trail + spread);

    // Disque d'ouverture élargi de S / (S − f) (voir l'en-tête), et repère de l'objectif.
    const lensRadius = eyeDiskRadiusM(request.focalMm, request.aperture, focusDistance);
    const right = camera.getDirection(Axis.X);
    const up = camera.getDirection(Axis.Y);
    const forward = camera.getDirection(Axis.Z);
    // Permutation des instants, décorrélée du rayon des places sur le disque (pas de leur angle : camera/optics.ts,
    // instantStride) : pas premier avec planned. Ordre de parcours des paires place-instant : camera/optics.ts,
    // sampleOrder.
    const stride = instantStride(planned);
    const order = sampleOrder(planned, stride);

    // Rendus en lumière linéaire. Le traitement d'image des matériaux passe en gamma et écrête à 1, même
    // désactivé (applyImageProcessing, pbrBlockImageProcessing) ; avec applyByPostProcess, ils rendent la
    // lumière linéaire, plafonnée à 30. Les matériaux recompilent leurs shaders : on attend qu'ils soient prêts.
    imageProcessing.applyByPostProcess = true;
    await whenSceneReady(scene);
    camera.outputRenderTarget = color;
    let done = 0;
    for (let i = 0; i < planned; i++) {
      const pair = order[i];
      const { x: dx, y: dy } = eyeOffset(pair, planned, lensRadius);
      const instant = sampleInstant(pair, planned, stride);
      // Projection décentrée : x_ndc = x × m0 / z + m8 ; m8 = dx × m0 / S garde fixe le plan z = S.
      const shifted = windowed(shiftedProjection(full.asArray(), dx, dy, focusDistance));
      if (shake) {
        // Appareil tourné de l'angle du bougé à cet instant : rotation avant la projection ; l'œil se place sur le disque
        // de l'appareil tourné, (dx, dy, 0) dans son repère, soit (dx, dy, 0) × rotationᵀ dans celui de l'appareil visé.
        const tilt = shakeMatrix(windowAngles(shake, instant));
        camera.freezeProjectionMatrix(tilt.multiply(shifted));
        const o = Vector3.TransformNormal(new Vector3(dx, dy, 0), tilt.transpose());
        time.setEyeOffset(right.scale(o.x).add(up.scale(o.y)).add(forward.scale(o.z)));
      } else {
        camera.freezeProjectionMatrix(shifted);
        time.setEyeOffset(right.scale(dx).add(up.scale(dy)));
      }
      time.setFrozenTime(t0 + request.shutterSeconds * instant);
      // Sans mise à jour de la caméra, comme pour la carte de profondeur.
      scene.render(false);

      const source = accumulation[i % 2];
      const target = accumulation[(i + 1) % 2];
      accumulate.onApplyObservable.addOnce(() => {
        accumulate.effect.setTexture("accumulated", source);
        accumulate.effect.setTexture("sampleTexture", color);
        accumulate.effect.setFloat("first", i === 0 ? 1 : 0);
      });
      effectRenderer.render(accumulate, target);
      done = i + 1;
      if (performance.now() - started > TIME_BUDGET_MS) break;
      if (i % 4 === 3) {
        onProgress(done / planned);
        await new Promise(requestAnimationFrame);
      }
    }

    const sum = accumulation[done % 2];
    const noise = noiseParameters(request.body, request.iso, fullWidth * fullHeight);
    const measures: PhotoMeasures | null =
      request.aim && !request.view?.crop
        ? { aim: { ...request.aim }, aimGreen: await meanGreenBeforeNoise(sum, request.aim, width, height, done, request.exposure), noise }
        : null;
    finish.onApplyObservable.addOnce(() => {
      const e = finish.effect;
      e.setTexture("accumulated", sum);
      e.setTexture("depthSampler", depthMap);
      e.setFloat("invSamples", 1 / done);
      e.setFloat("exposure", request.exposure);
      e.setFloat("cocScale", cocScale);
      e.setFloat("focusDistance", focusDistance);
      e.setFloat("smoothingFactor", smoothingFactor(done));
      e.setFloat("minRadius", shake ? shakeSmoothingPx(spread, done) : 0);
      e.setFloat2("texelSize", 1 / width, 1 / height);
      const bm = base.asArray();
      e.setFloat2("projectionScale", bm[0], bm[5]);
      e.setFloat2("projectionOffset", bm[8], bm[9]);
      e.setFloat3("upInCamera", upInCamera.x, upInCamera.y, upInCamera.z);
      e.setFloat("eyeHeight", ground.eyeHeight);
      e.setFloat("domeDistance", backdropDepth(ground));
      bindNoise(e, scene, noise);
    });
    effectRenderer.render(finish, output);
    const pixels = (await output.readPixels()) as Uint8Array;

    // Les lignes lues commencent par le bas : on les retourne.
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    const image = context.createImageData(width, height);
    const rowBytes = width * 4;
    for (let y = 0; y < height; y++) {
      image.data.set(pixels.subarray((height - 1 - y) * rowBytes, (height - y) * rowBytes), y * rowBytes);
    }
    context.putImageData(image, 0, 0);
    // Histogrammes et zones écrêtées, sur les pixels de la photo. Le PNG les garde tels quels : un JPEG
    // adoucirait le bruit, que la décision du 9 novembre 2026 veut brut (issue #302).
    const tones = measureTones(image.data, width, height);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Photo vide"))), "image/png"),
    );
    onProgress(1);
    return {
      url: URL.createObjectURL(blob),
      width,
      height,
      samples: done,
      plannedSamples: planned,
      milliseconds: performance.now() - started,
      focusDistance,
      replay: { t0, rotation: camera.rotation.clone(), focusDistance },
      fullWidth,
      fullHeight,
      tones,
      measures,
    };
  } finally {
    scene.disableDepthRenderer(camera);
    camera.outputRenderTarget = null;
    camera.unfreezeProjectionMatrix();
    imageProcessing.applyByPostProcess = processingWasByPostProcess;
    time.setEyeOffset(null);
    camera.rotation.copyFrom(savedRotation);
    time.release(resumeAt);
    color.dispose();
    for (const texture of accumulation) texture.dispose();
    output.dispose();
    accumulate.dispose();
    finish.dispose();
    effectRenderer.dispose();
  }
}
