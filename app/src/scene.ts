// Scène de parc de la V1 minimale (décision du 8 novembre 2026, docs/historique.md).
// Le fond et l'éclairage viennent d'une photo à 360° (autumn_hockey, Poly Haven, CC0) ;
// seul le premier plan est en 3D. L'appareil part du point de prise de vue de la photo : on tourne et on zoome, et,
// depuis la version 0.3.37, la vue de dessus le déplace sur le sol (NET-06 ; docs/camera-physique.md, « Vue de dessus
// et appareil déplaçable »), le fond photo restant celui de ce point. Unités : 1 unité de scène = 1 mètre.
// Auteurs, licences et adresses d'origine : public/scenes/parc/scene.json.
// Ce que la scène dit d'elle-même au reste du simulateur (luminosité, rôles des défis, noms) : PARK, plus bas.

import type { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent";
import { Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { BackgroundMaterial } from "@babylonjs/core/Materials/Background/backgroundMaterial";
import { HDRCubeTexture } from "@babylonjs/core/Materials/Textures/hdrCubeTexture";
import { PhotoDome } from "@babylonjs/core/Helpers/photoDome";
import { ImportMeshAsync } from "@babylonjs/core/Loading/sceneLoader";
import { turnOnly } from "./cameraInputs";
import type { FaceSubject } from "./camera/faces";
import type { ChallengeRoles } from "./camera/bulletin";
import type { MessageKey } from "./texts";
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { AnimationGroup } from "@babylonjs/core/Animations/animationGroup";
import type { SceneTimeControl } from "./camera/photo";
import "@babylonjs/loaders/glTF/2.0";
// Effet de bord requis par Babylon (matériau par défaut des maillages).
import "@babylonjs/core/Materials/standardMaterial";

// Relatif au simulateur (simulateur/index.html, version 0.3.46) : la scène est dans scenes/ à la racine du site.
const SCENE_URL = "../scenes/parc/";

/** Hauteur de l'œil, en mètres. Poly Haven ne publie pas la hauteur de prise de vue : valeur supposée. */
export const EYE_HEIGHT = 1.6;

/** Rayon de la sphère du fond, en mètres : la photo est vue comme si elle était à 500 m. */
export const DOME_RADIUS = 500;

/**
 * Rotation du fond autour de la verticale. Mesurée le 8 novembre 2026 en comparant, dans la même
 * direction, la photo affichée en fond et le fichier HDR d'éclairage : avec un quart de tour,
 * les deux montrent la même haie et les mêmes arbres.
 */
const DOME_ROTATION = Math.PI / 2;
/**
 * Plain backdrop when the background photo is not received (issue #292): 18 % grey in linear light, the average level a
 * standard automatic exposure aims at [wikipedia-film-speed], so that it raises no false alert of the highlights or of
 * the shadows at the correct exposure. Choice of TutoPhoto.
 */
const PLAIN_BACKDROP = new Color3(0.18, 0.18, 0.18);

/**
 * Ce que la scène dit d'elle-même au reste du simulateur (Sujet 53 du plan de corrections, refonte 8 du rapport
 * d'architecture, constat ARC-03 de l'audit, premier temps de sa voie C ; version 0.4.22) : sa luminosité, quel sujet
 * tient quel rôle des défis, et les noms de ses sujets et de ses objets. main.ts la passe au panneau, au déclencheur et
 * à l'indicateur d'équilibre. Le reste de la description de la scène (fichiers, positions, trajets, yeux) et le
 * changement de scène viennent avec la deuxième scène (second temps d'ARC-03) : ce format, dessiné sur la seule scène
 * du parc, se revoit alors.
 */
export interface SceneDescription {
  /**
   * Luminosité de la scène : son indice de lumination pour ISO 100, en IL, le même où que l'on vise (pas de mesure de
   * la lumière : constat PHY-12 de l'audit) ; ce que visent les modes A et S et l'ISO auto (camera/exposureModes.ts), et
   * la référence de l'écart d'exposition dans tous les modes, M compris (camera/exposure.ts, exposureOffset).
   */
  ev100: number;
  /** Quel sujet tient chaque rôle des défis (camera/bulletin.ts, judgeChallenge). */
  roles: ChallengeRoles;
  /**
   * Instant de l'animation du sujet du portrait, en secondes, auquel il tient la pose dans le défi SIT-V2-02 (main.ts,
   * time.holdPose ; version 1.0.130).
   */
  portraitPose: number;
  /** Noms des sujets et des objets, par identifiant (SceneThing.id, Landmark.id, time.movers()). */
  names: Readonly<Record<string, ThingNames>>;
}

/** Noms d'un sujet ou d'un objet de la scène, clés de texts.ts. */
export interface ThingNames {
  /** Dans le bulletin de la photo (ui/challenges.ts) : « Sophia », « le chien ». */
  bulletin: MessageKey;
  /** Dans l'indicateur d'équilibre (ui/balance.ts), pour un sujet en mouvement : « chien ». */
  balance?: MessageKey;
}

/**
 * Instant de la boucle de Sophia (20,4 s) où elle tient la pose dans le défi SIT-V2-02 : vers 15,5 s, elle fait face à
 * l'appareil, ses deux yeux à la même profondeur (relevé de la spécification, docs/specifications/situations-jouables.md,
 * section 5.2). Choix de TutoPhoto, non sourcé : un modèle qui tient la pose bouge encore un peu, ce qui n'est pas simulé.
 */
const SOPHIA_POSE_S = 15.5;

/** La scène du parc, vue du reste du simulateur. */
export const PARK: SceneDescription = {
  // EV at ISO 100 of the park scene: 12.5, halfway between "bright overcast" (13) and "heavy overcast" (12) in
  // Wikipedia's table [wikipedia-exposure-value]. A declared approximation, not a measure (docs/camera-physique.md).
  ev100: 12.5,
  // Portrait (SIT-01) : Sophia ; groupe (SIT-05) : Dennis, Sophia, Fabienne et Percy, face à l'appareil ; sujet qui
  // court (SIT-06) : le chien ; autoportrait (SIT-28) : le photographe, toi (PHOTOGRAPHER_ID).
  roles: { portrait: "sophia", group: ["dennis", "sophia", "fabienne", "percy"], runner: "jim", self: "photographer" },
  portraitPose: SOPHIA_POSE_S,
  names: {
    dennis: { bulletin: "thingDennis" },
    sophia: { bulletin: "thingSophia" },
    fabienne: { bulletin: "thingFabienne" },
    percy: { bulletin: "thingPercy" },
    nathan: { bulletin: "thingWalker", balance: "balanceWalker" },
    jim: { bulletin: "thingDog", balance: "balanceDog" },
    bench: { bulletin: "thingBench" },
    bin: { bulletin: "thingBin" },
    photographer: { bulletin: "thingYou" },
  },
};

/** Identifiant du photographe, toi, dans le défi SIT-28 (rôle « self » de PARK.roles). */
export const PHOTOGRAPHER_ID = "photographer";

/**
 * Place du photographe dans le défi SIT-28, au sol, en mètres : devant le banc, à 0,70 m de son centre
 * (docs/specifications/situations-jouables.md, section 4.1). Choix de TutoPhoto, non sourcé.
 */
export const PHOTOGRAPHER_PLACE = { x: -3.4, z: 7.3 } as const;

/**
 * Le photographe du défi SIT-28 (version 1.0.131) : toi, debout à ta place, tourné vers l'appareil. Il n'apparaît que
 * sur les photos prises au retardateur dans ce défi : jamais dans le viseur, ni pour l'autofocus, ni pour l'indicateur
 * d'équilibre. Son trajet jusqu'à sa place n'est pas simulé. Modèle chargé au premier choix du défi, pas avec la scène.
 */
export interface Photographer {
  /** Charge le modèle, une fois ; rejetée par une SceneFileError si un fichier manque. */
  load(): Promise<void>;
  /**
   * Yeux du photographe tourné vers le point (x, z) du sol, dans la scène ; avant le chargement du modèle, un point à sa
   * place, à la hauteur de l'œil de l'appareil (EYE_HEIGHT).
   */
  eyesToward(x: number, z: number): Vector3[];
  /** Montre le photographe à sa place, tourné vers le point (x, z) du sol ; null le cache. */
  show(toward: { x: number; z: number } | null): void;
}

/** Repère de la vue de dessus (ui/topView.ts) : objet ou personnage immobile, position au sol en mètres. */
export interface Landmark {
  id: string;
  kind: "person" | "object";
  x: number;
  z: number;
  /** Dessiné en rectangle, de cette largeur (x) et de cette profondeur (z), en mètres ; sinon en cercle. */
  footprint?: { width: number; depth: number };
  /**
   * Cercle d'un personnage qui partage sa place avec un autre : dessiné à dx mètres de x (positif vers la droite de la
   * carte), de ce rayon, en mètres. Le chargement et le jugement de la netteté gardent x.
   */
  pair?: { dx: number; radius: number };
}

/**
 * Objets et personnages immobiles de la scène, aux positions où ils sont chargés. Le promeneur et le chien
 * bougent : leur position vient de time.movers(). Le rectangle du banc était écrit dans
 * ui/topView.ts jusqu'à la version 0.4.21. Fabienne porte Percy : un seul modèle, une seule place, mais un cercle
 * chacun, côte à côte dans l'ordre du viseur (issue #283). Leurs vraies places se confondraient sur la carte ; le
 * décalage et le rayon sont choisis pour TutoPhoto.
 */
export const LANDMARKS: readonly Landmark[] = [
  { id: "bench", kind: "object", x: -3.4, z: 8, footprint: { width: 1.6, depth: 0.5 } },
  { id: "bin", kind: "object", x: 3.2, z: 10.5 },
  { id: "dennis", kind: "person", x: -1.0, z: 6.5 },
  { id: "sophia", kind: "person", x: -0.2, z: 6.6 },
  { id: "fabienne", kind: "person", x: 0.75, z: 6.5, pair: { dx: -0.25, radius: 0.25 } },
  { id: "percy", kind: "person", x: 0.75, z: 6.5, pair: { dx: 0.25, radius: 0.25 } },
];
const place = (id: string): Landmark => LANDMARKS.find((l) => l.id === id)!;

/**
 * Hauteur des yeux du chien, en mètres, quand ils ne sont pas lus dans le modèle : mesurée dans le navigateur le
 * 19 novembre 2026, de 0,62 m à 0,72 m pendant le galop ; milieu retenu.
 */
const DOG_EYE_HEIGHT = 0.67;

/**
 * Points que jugent la vue de dessus et l'indicateur d'équilibre pour un personnage ou le chien, comme le bulletin :
 * ses yeux, et tant qu'ils ne sont pas chargés (ou introuvables dans le modèle), un point à sa position au sol, à
 * la hauteur de l'œil de l'appareil pour un personnage (EYE_HEIGHT, les yeux des personnages étant mesurés de
 * 1,51 m à 1,71 m le 19 novembre 2026) et à DOG_EYE_HEIGHT pour le chien. Le bulletin, lui, ne juge que les sujets dont les yeux sont
 * chargés.
 */
export function judgedPoints(subjects: readonly FaceSubject[], id: string, ground: { x: number; z: number }): Vector3[] {
  const eyes = subjects.find((subject) => subject.id === id)?.eyes();
  if (eyes && eyes.length > 0) return eyes;
  return [new Vector3(ground.x, id === "jim" ? DOG_EYE_HEIGHT : EYE_HEIGHT, ground.z)];
}

/** Position de l'appareil au sol (NET-06), en mètres ; l'œil reste à EYE_HEIGHT. */
export interface EyeControl {
  get(): { x: number; z: number };
  set(x: number, z: number): void;
}

export interface ParkScene {
  scene: Scene;
  /** Caméra 3D de l'appareil : son champ de vue est réglé par le boîtier virtuel (camera/viewfinder.ts). */
  camera: UniversalCamera;
  /**
   * Résolue quand les sept modèles, la photo de fond et le fichier d'éclairage sont chargés, puis que Babylon déclare la
   * scène prête ou que READY_TIMEOUT_MS est passé : elle donne alors les noms des objets pas encore prêts, vide si la
   * scène est prête. Rejetée par une SceneFileError, qui nomme le fichier, si l'un d'eux n'arrive pas.
   */
  ready: Promise<string[]>;
  /**
   * Résolue quand le chargement de chacun de ces fichiers est fini, qu'il ait réussi ou non (relecture du Sujet 10,
   * version 0.3.70) : ready est rejetée dès le premier échec, alors que d'autres fichiers arrivent encore.
   */
  filesSettled: Promise<void>;
  /** Horloge, position de l'œil et sujets en mouvement, pour la photo calculée (camera/photo.ts). */
  time: SceneTimeControl;
  /** Visages et yeux des personnages et du chien, pour l'AF zone automatique (camera/faces.ts). */
  subjects: FaceSubject[];
  /** Meshes of the models, without the backdrop nor the ground; the list grows as they load (camera/viewfinderDof.ts). */
  objects: readonly AbstractMesh[];
  /** Déplacement de l'appareil sur le sol (vue de dessus). */
  eye: EyeControl;
  /** Ce que la scène dit d'elle-même : luminosité, rôles des défis, noms (PARK). */
  description: SceneDescription;
  /** Le photographe du défi SIT-28, chargé à la demande. */
  photographer: Photographer;
}

/**
 * A file of the scene that could not be loaded: the message of the loading says what it shows (sceneFiles.ts), and the
 * console its path.
 */
export class SceneFileError extends Error {
  constructor(
    readonly file: string,
    cause: unknown,
  ) {
    super(`${file}\u00a0: ${cause instanceof Error ? cause.message : String(cause ?? "échec du chargement")}`);
    this.name = "SceneFileError";
  }
}

/**
 * Nom du fichier en échec, relatif au dossier de la scène. Quand un fichier d'un modèle manque (son .bin, une texture),
 * le chargeur glTF de Babylon.js rejette le chargement du modèle avec un message qui le cite, relatif au dossier du
 * modèle : « …: /buffers/0/uri: Failed to load 'painted_wooden_bench.bin': 0 » (relevé dans Chromium, 19 novembre
 * 2026). On nomme ce fichier ; sinon, le fichier demandé.
 */
function failedFile(error: unknown, requested: string): string {
  const cited = /Failed to load '([^']+)'/.exec(error instanceof Error ? error.message : String(error));
  if (!cited) return requested;
  const folder = requested.slice(0, requested.lastIndexOf("/") + 1);
  return folder + cited[1];
}

/** Délai au-delà duquel la scène s'affiche même si Babylon ne la déclare pas prête, en millisecondes. */
const READY_TIMEOUT_MS = 30000;

/**
 * Attend que Babylon déclare la scène prête. Au-delà de READY_TIMEOUT_MS, on affiche quand même, et l'on
 * renvoie les noms des objets qui ne sont pas prêts, pour le diagnostic.
 */
async function readyOrLate(scene: Scene): Promise<string[]> {
  const ready = scene.whenReadyAsync().then(() => true);
  const late = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), READY_TIMEOUT_MS));
  if (await Promise.race([ready, late])) return [];
  const waiting = scene.meshes.filter((mesh) => mesh.isEnabled() && !mesh.isReady(true)).map((mesh) => mesh.name);
  return waiting.length > 0 ? waiting : ["?"];
}

export function createScene(engine: Engine, canvas: HTMLCanvasElement): ParkScene {
  const scene = new Scene(engine);

  const eye = new Vector3(0, EYE_HEIGHT, 0);
  const camera = new UniversalCamera("appareil", eye.clone(), scene);
  camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;
  camera.minZ = 0.05;
  camera.maxZ = 2000;
  camera.setTarget(new Vector3(0, EYE_HEIGHT - 0.6, 10));
  turnOnly(camera);
  camera.attachControl(canvas, true);
  // Horloge de la scène : positions et animations sont calculées à partir de l'instant présent, si bien
  // que la photo peut placer la scène à n'importe quel instant du temps de pose.
  let clock = 0;
  let frozen = false;
  let eyeOffset: Vector3 | null = null;
  const animations: { owner: string; group: AnimationGroup; from: number; to: number; fps: number }[] = [];
  // Sujets dont l'animation est figée à un instant de sa boucle (holdPose) : identifiant → instant, en secondes.
  const held = new Map<string, number>();
  const walkers: { id: string; kind: "person" | "animal"; holder: TransformNode; speed: number; minX: number; maxX: number; phase: number }[] = [];

  /** Aller-retour à vitesse constante entre minX et maxX : position et sens à l'instant donné. */
  const applyTime = (time: number): void => {
    for (const w of walkers) {
      const span = w.maxX - w.minX;
      const travelled = (((w.speed * time + w.phase) % (2 * span)) + 2 * span) % (2 * span);
      const forward = travelled < span;
      w.holder.position.x = forward ? w.minX + travelled : w.maxX - (travelled - span);
      w.holder.rotation.y = forward ? Math.PI / 2 : -Math.PI / 2;
    }
    for (const a of animations) {
      const length = a.to - a.from;
      const at = held.get(a.owner) ?? time;
      a.group.goToFrame(a.from + ((((at * a.fps) % length) + length) % length));
    }
  };

  scene.onBeforeRenderObservable.add(() => {
    if (!frozen) clock += Math.min(engine.getDeltaTime(), 100) / 1000;
    applyTime(clock);
    camera.position.copyFrom(eye);
    if (eyeOffset) camera.position.addInPlace(eyeOffset);
    camera.rotation.x = Math.min(0.7, Math.max(-0.7, camera.rotation.x));
  });

  /** Lance une animation en boucle, pilotée par l'horloge ; owner : le sujet animé (holdPose). */
  const animate = (group: AnimationGroup, owner: string): void => {
    group.start(true);
    group.pause();
    animations.push({ owner, group, from: group.from, to: group.to, fps: group.targetedAnimations[0]?.animation.framePerSecond ?? 30 });
  };

  const time: SceneTimeControl = {
    setFrozenTime(t) {
      frozen = true;
      clock = t;
    },
    release(t) {
      clock = t;
      frozen = false;
    },
    now: () => clock,
    setEyeOffset(offset) {
      eyeOffset = offset;
    },
    holdPose(id, t) {
      if (t === null) held.delete(id);
      else held.set(id, t);
    },
    // Sens de marche : le porteur est tourné de +π/2 vers les x croissants, de −π/2 vers les x décroissants.
    movers: () =>
      walkers.map((w) => ({
        id: w.id,
        kind: w.kind,
        position: w.holder.position.clone(),
        speed: w.speed,
        velocity: new Vector3(Math.sign(w.holder.rotation.y) * w.speed, 0, 0),
      })),
  };

  // Fond : la photo à 360° en 8192 × 4096 px. Babylon la réduit si l'appareil n'accepte pas cette taille.
  // Projection du sol demandée, mais sans effet (relecture de la version 0.3.76) : Babylon.js 9.35.0 ne la compile
  // qu'avec une texture de réflexion cubique (PROJECTED_GROUND seulement si REFLECTIONMAP_3D, backgroundMaterial ;
  // REFLECTIONMAP_3D vaut isCube de la texture de réflexion, PrepareDefinesForIBL), et PhotoDome pose la photo en
  // texture diffuse (useDirectMapping, vrai par défaut, textureDome). Avec useDirectMapping faux, elle deviendrait
  // une texture de réflexion plane (équirectangulaire, isCube faux) : pas de projection non plus. Le bas de la photo
  // reste sur la sphère, à 500 m : la photo calculée le floute comme un fond lointain jusqu'aux pieds des personnages,
  // alors que le viseur le laisse net (issues « defaut » du dépôt ;
  // docs/camera-physique.md, « Sol de la photo »). Les trois lignes restent en attendant une correction du rendu.
  const dome = new PhotoDome(
    "fond",
    `${SCENE_URL}autumn_hockey/autumn_hockey.jpg`,
    { resolution: 64, size: 2 * DOME_RADIUS },
    scene,
  );
  dome.mesh.rotation.y = DOME_ROTATION;
  dome.material.enableGroundProjection = true;
  dome.material.projectedGroundRadius = DOME_RADIUS;
  dome.material.projectedGroundHeight = EYE_HEIGHT;

  // Éclairage et reflets : la même prise de vue en HDR (1024 × 512 px), qui garde les hautes lumières.
  const ENVIRONMENT_FILE = "autumn_hockey/autumn_hockey_1k.hdr";
  // The HDR file that lights the 3D objects is about twice as bright as the backdrop photo: 1.93 is the middle of the
  // last measures on mid-tones, 1.91 to 1.95 (docs/camera-physique.md, "Exposition"). An approximation. Set on the
  // scene, not on the texture, which a restored context creates again.
  const OBJECT_LIGHT = 1 / 1.93;
  scene.environmentIntensity = OBJECT_LIGHT;
  const createEnvironment = (onLoad: (() => void) | null = null, onError: (() => void) | null = null) =>
    new HDRCubeTexture(`${SCENE_URL}${ENVIRONMENT_FILE}`, scene, 256, false, true, false, true, onLoad, onError);
  // Attendu par ready depuis la version 0.3.70 (constat COD-06 de l'audit) : avant, un fichier d'éclairage perdu
  // laissait la scène sans ses objets, sans message, et la photo attendait sans fin que la scène soit prête.
  let environmentArrived = false;
  const environmentLoaded = new Promise<void>((resolve, reject) => {
    scene.environmentTexture = createEnvironment(
      () => {
        environmentArrived = true;
        resolve();
      },
      () => reject(new SceneFileError(ENVIRONMENT_FILE, null)),
    );
  });
  // Après une perte du contexte WebGL, Babylon.js reconstruit la texture d'éclairage, mais les objets éclairés
  // restaient de 5 à 10 % plus sombres (constat COD-12 de l'audit, Chromium en rendu logiciel ; cause inconnue).
  // Recréer la texture à la restauration rétablit l'éclairage dans ce navigateur (contre-vérification de COD-12 ;
  // version 0.3.70). Le fichier est redemandé au serveur ; il vient du cache du navigateur s'il y est encore.
  // L'ancienne texture est libérée avant : sinon Babylon.js reprend, pour la même adresse, la texture interne qu'il
  // vient de reconstruire, et l'éclairage reste faux (essayé dans Chromium le 20 novembre 2026). Elle n'est recréée
  // que si elle était arrivée (relecture du Sujet 10) : libérée pendant son chargement, la première texture ne
  // retirait jamais la donnée en attente qu'elle avait inscrite dans la scène (filtrage préalable de Babylon.js 9.35,
  // EnvCubeTexture), et la scène n'était jamais prête. Rien n'est dit si le second chargement échoue.
  engine.onContextRestoredObservable.add(() => {
    if (!environmentArrived) return;
    scene.environmentTexture?.dispose();
    scene.environmentTexture = createEnvironment();
  });

  // Ombres de contact : un sol invisible qui ne reçoit que les ombres, sous une lumière presque zénithale
  // qui n'éclaire rien (intensité nulle) et ne sert qu'à projeter les ombres. Ciel couvert : ombres
  // floues. La lumière penche un peu vers l'appareil pour que l'ombre déborde devant les objets.
  // Réglage choisi à l'œil le 8 novembre 2026, à revoir avec la caméra physique.
  const sun = new DirectionalLight("ciel", new Vector3(0.1, -1, -0.3), scene);
  sun.intensity = 0;
  sun.position = new Vector3(0, 20, 0);
  const shadows = new ShadowGenerator(1024, sun);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 16;
  // Opacité de l'ombre : 1 - darkness, soit 45 %.
  shadows.darkness = 0.55;
  const ground = CreateGround("sol", { width: 40, height: 40 }, scene);
  const groundMaterial = new BackgroundMaterial("sol", scene);
  // En mode shadowOnly, Babylon peint l'ombre avec primaryColor, opaque là où l'ombre est complète.
  groundMaterial.shadowOnly = true;
  groundMaterial.primaryColor = new Color3(0, 0, 0);
  ground.material = groundMaterial;
  ground.receiveShadows = true;

  /** Meshes of the models loaded so far (ParkScene.objects). */
  const objects: AbstractMesh[] = [];

  /**
   * Charge un modèle glTF sous un nœud porteur qu'on place, tourne et met à l'échelle ; le nœud racine
   * créé par Babylon garde sa conversion de repère. Angle 0 : le modèle regarde vers +Z, à l'opposé de
   * l'appareil ; π : il regarde l'appareil.
   */
  const load = async (path: string, x: number, z: number, rotationY: number, scale = 1) => {
    const result = await ImportMeshAsync(`${SCENE_URL}${path}`, scene).catch((error: unknown) => {
      throw new SceneFileError(failedFile(error, path), error);
    });
    const holder = new TransformNode(path, scene);
    result.meshes[0].parent = holder;
    holder.position.set(x, 0, z);
    holder.rotation.y = rotationY;
    holder.scaling.setAll(scale);
    for (const mesh of result.meshes) {
      shadows.addShadowCaster(mesh, false);
      if (mesh.getTotalVertices() > 0) objects.push(mesh);
    }
    return { holder, result };
  };

  // Personnages Renderpeople : modèles en centimètres, d'où l'échelle 0,01.
  const CM = 0.01;

  // Yeux, pour l'AF zone automatique. Sophia et Nathan ont un squelette avec des os pour les yeux. Les
  // modèles figés (Dennis, Fabienne et Percy) et le chien n'en ont pas : leurs yeux ont été placés à la main
  // le 9 novembre 2026, en visant la pupille sur une vue rapprochée de face et en lisant la profondeur à ce
  // pixel ; points vérifiés en les reprojetant sur une autre vue (et, pour le chien, à deux autres instants
  // du galop). Coordonnées dans le repère du porteur du modèle (centimètres), ou de l'os de la tête du chien.
  // L'œil gauche de Fabienne, collé à la joue de Percy dans cette pose, n'est pas placé.
  const subjects: FaceSubject[] = [];
  const localEyes = (node: TransformNode, points: [number, number, number][]) => () => {
    node.computeWorldMatrix(true);
    return points.map((p) => Vector3.TransformCoordinates(new Vector3(...p), node.getWorldMatrix()));
  };
  const spacing = (eyes: Vector3[]) => (eyes.length === 2 ? Vector3.Distance(eyes[0], eyes[1]) : 0);
  /** Écart des yeux mesuré sur Dennis (6,5 cm), pour Fabienne dont un seul œil est placé. */
  const ADULT_SPACING = 0.065;
  const boneEyes = (id: string, nodes: TransformNode[]) => {
    const eyes = nodes.filter((n) => /_eye_[lr]_\d+$/.test(n.name));
    if (eyes.length !== 2) return;
    const get = () =>
      eyes.map((n) => {
        n.computeWorldMatrix(true);
        return n.getAbsolutePosition().clone();
      });
    subjects.push({ id, kind: "human", eyes: get, eyeSpacing: spacing(get()) });
  };

  const files: Promise<unknown>[] = [
    load("painted_wooden_bench/painted_wooden_bench_1k.gltf", place("bench").x, place("bench").z, 0.35 - Math.PI),
    load("metal_trash_can/metal_trash_can_1k.gltf", place("bin").x, place("bin").z, -0.3),
    // Groupe (SIT-05) et portrait (SIT-01), face à l'appareil.
    load("dennis_posed_004/scene.gltf", place("dennis").x, place("dennis").z, Math.PI, CM).then(({ holder }) => {
      const eyes = localEyes(holder, [
        [5.602, 169.306, 18.183],
        [-0.48, 168.615, 20.398],
      ]);
      subjects.push({ id: "dennis", kind: "human", eyes, eyeSpacing: spacing(eyes()) });
    }),
    load("sophia_animated_003/scene.gltf", place("sophia").x, place("sophia").z, Math.PI, CM).then(({ result }) => {
      for (const group of result.animationGroups) animate(group, "sophia");
      boneEyes("sophia", result.transformNodes);
    }),
    load("fabienne_percy_posed_001/scene.gltf", place("fabienne").x, place("fabienne").z, Math.PI, CM).then(({ holder }) => {
      subjects.push({ id: "fabienne", kind: "human", eyes: localEyes(holder, [[10.071, 151.36, 9.096]]), eyeSpacing: ADULT_SPACING });
      const percy = localEyes(holder, [
        [4.106, 152.09, 15.159],
        [0.415, 151.445, 19.793],
      ]);
      subjects.push({ id: "percy", kind: "human", eyes: percy, eyeSpacing: spacing(percy()) });
    }),
    // Homme qui marche en arrière-plan. Vitesse mesurée dans l'animation (8 novembre 2026) : pendant
    // l'appui, le pied posé recule de 1,23 à 1,27 m/s selon le pied et le point mesuré.
    load("nathan_animated_003/scene.gltf", -4, 12.5, Math.PI / 2, CM).then(({ holder, result }) => {
      for (const group of result.animationGroups) animate(group, "nathan");
      walkers.push({ id: "nathan", kind: "person", holder, speed: 1.25, minX: -5, maxX: 5, phase: 1 });
      boneEyes("nathan", result.transformNodes);
    }),
    // Chien qui court (SIT-06). Le fichier contient deux chiens : on ne garde que « Jim », qui galope.
    // Échelle : 0,6 m au garrot, valeur choisie ; l'épaule de Jim est à 2,05 unités du sol, soit
    // 0,6 / 2,05 ≈ 0,29 m par unité. Décalage : ramène Jim au centre et ses pattes au sol (mesuré).
    // Speed: 3.5 m/s, an approximation that the fiche MVT-01 declares. The animation holds no single speed: on the
    // ground, its paws move back at 1.8 to 7.1 m/s depending on the paw (medians, measured on 28 December 2026), so
    // they slide. Real dogs of this height gallop from about 4 m/s [maes-2008-dog-locomotion].
    load("alaskan_malamute/scene.gltf", -5, 9, Math.PI / 2, 0.6 / 2.05).then(({ holder, result }) => {
      result.meshes[0].position.set(0.87, 2.45, 0.11);
      for (const node of result.transformNodes) {
        if (node.name === "Armature Ethan" || node.name === "Ethan") node.dispose();
      }
      for (const group of result.animationGroups) {
        if (group.name === "Jim canter") animate(group, "jim");
        else group.dispose();
      }
      walkers.push({ id: "jim", kind: "animal", holder, speed: 3.5, minX: -5, maxX: 5, phase: 0 });
      // Os de la tête de Jim (nommé « Ethan_Head_013 » dans le fichier, sous la cible de tête de Jim).
      const head = result.transformNodes.find((node) => node.name === "Ethan_Head_013");
      if (head) {
        const eyes = localEyes(head, [
          [-0.1376, 0.4689, 0.0387],
          [0.1779, 0.4472, 0.0316],
        ]);
        subjects.push({ id: "jim", kind: "animal", eyes, eyeSpacing: spacing(eyes()) });
      }
    }),
    new Promise<void>((resolve, reject) => {
      dome.onLoadObservable.addOnce(() => resolve());
      dome.onLoadErrorObservable.addOnce((message) => {
        // Babylon.js then loads a red and black checkerboard into the same texture (_createTextureBase, abstractEngine):
        // drop it. The sphere stays: without it, the depth map would put the background in front of everything.
        dome.material.diffuseTexture = null;
        dome.material.useRGBColor = false;
        dome.material.primaryColor = PLAIN_BACKDROP;
        reject(new SceneFileError("autumn_hockey/autumn_hockey.jpg", message));
      });
    }),
    environmentLoaded,
  ];
  const ready = Promise.all(files).then(() => readyOrLate(scene));
  const filesSettled = Promise.allSettled(files).then(() => undefined);

  // Photographe du défi SIT-28 (version 1.0.131) : Eric Rigged 001, de Renderpeople (scene.json). Ses yeux sont ses os des
  // yeux, comme ceux de Sophia et de Nathan. Le modèle est livré bras écartés (pose en A) : à son chargement, chaque bras
  // est tourné à son épaule pour pendre le long du corps, écarté de ARM_SPREAD de la verticale (choix de TutoPhoto, à l'œil).
  const ARM_SPREAD = (8 * Math.PI) / 180;
  let photographerHolder: TransformNode | null = null;
  // Décalage des yeux par rapport au porteur, modèle tourné de 0 (vers +Z), dans la scène.
  let photographerEyes: Vector3[] = [];
  let photographerLoading: Promise<void> | null = null;
  /** Rotation du porteur qui tourne le modèle (vers +Z à l'angle 0) vers le point (x, z). */
  const facing = (x: number, z: number) => Math.atan2(x - PHOTOGRAPHER_PLACE.x, z - PHOTOGRAPHER_PLACE.z);
  const lowerArm = (nodes: TransformNode[], upper: string, lower: string) => {
    const arm = nodes.find((n) => n.name === upper);
    const elbow = nodes.find((n) => n.name === lower);
    const parent = arm?.parent as TransformNode | null | undefined;
    if (!arm || !elbow || !parent || !arm.rotationQuaternion) return;
    parent.computeWorldMatrix(true);
    const toParent = parent.getWorldMatrix().clone().invert();
    const point = (n: TransformNode) => {
      n.computeWorldMatrix(true);
      return Vector3.TransformCoordinates(n.getAbsolutePosition(), toParent);
    };
    const shoulder = point(arm);
    const from = point(elbow).subtract(shoulder).normalize();
    const out = Math.sign(elbow.getAbsolutePosition().x - arm.getAbsolutePosition().x) || 1;
    const down = new Vector3(out * Math.sin(ARM_SPREAD), -Math.cos(ARM_SPREAD), 0);
    const to = Vector3.TransformNormal(down, toParent).normalize();
    const axis = Vector3.Cross(from, to);
    if (axis.length() < 1e-6) return;
    const turn = Quaternion.RotationAxis(axis.normalize(), Math.acos(Math.min(1, Math.max(-1, Vector3.Dot(from, to)))));
    // Rotation dans le repère du parent, appliquée après celle de l'os : l'ordre du produit est vérifié sur le coude.
    const before = arm.rotationQuaternion.clone();
    for (const rotation of [turn.multiply(before), before.multiply(turn)]) {
      arm.rotationQuaternion = rotation;
      const shoulder = point(arm);
      if (Vector3.Dot(point(elbow).subtract(shoulder).normalize(), to) > 0.999) return;
    }
    arm.rotationQuaternion = before;
  };
  const photographer: Photographer = {
    load() {
      photographerLoading ??= load("eric_rigged_001/scene.gltf", PHOTOGRAPHER_PLACE.x, PHOTOGRAPHER_PLACE.z, 0, CM).then(({ holder, result }) => {
        lowerArm(result.transformNodes, "upperarm_l_024", "lowerarm_l_025");
        lowerArm(result.transformNodes, "upperarm_r_049", "lowerarm_r_050");
        holder.computeWorldMatrix(true);
        photographerEyes = result.transformNodes
          .filter((n) => /^eye_[lr]_\d+$/.test(n.name))
          .map((n) => {
            n.computeWorldMatrix(true);
            return n.getAbsolutePosition().subtract(holder.position);
          });
        holder.setEnabled(false);
        photographerHolder = holder;
      });
      return photographerLoading;
    },
    eyesToward(x, z) {
      const base = new Vector3(PHOTOGRAPHER_PLACE.x, 0, PHOTOGRAPHER_PLACE.z);
      if (photographerEyes.length === 0) return [new Vector3(base.x, EYE_HEIGHT, base.z)];
      // Rotation d'angle a autour de la verticale (repère main gauche de Babylon) : +Z va vers (sin a, 0, cos a).
      const a = facing(x, z);
      const c = Math.cos(a);
      const s = Math.sin(a);
      return photographerEyes.map((o) => new Vector3(base.x + o.x * c + o.z * s, o.y, base.z - o.x * s + o.z * c));
    },
    show(toward) {
      if (!photographerHolder) return;
      if (toward) photographerHolder.rotation.y = facing(toward.x, toward.z);
      photographerHolder.setEnabled(toward !== null);
    },
  };

  const eyeControl: EyeControl = {
    get: () => ({ x: eye.x, z: eye.z }),
    set(x, z) {
      eye.x = x;
      eye.z = z;
    },
  };
  return { scene, camera, ready, filesSettled, time, subjects, objects, eye: eyeControl, description: PARK, photographer };
}
