// Profondeur de champ approchée dans le viseur. Décision de Julien du 9 novembre 2026 (option B) : flou en
// disque de taille physique, écrit pour TutoPhoto, à la place de l'effet de Babylon.js ; la photo, elle,
// est calculée par accumulation de rendus (camera/photo.ts). Ce que ce flou a d'approché au bord d'un premier plan :
// docs/camera-physique.md, « Profondeur de champ du viseur », Limites.
//
// - Diamètre du cercle de confusion, en pixels du canevas, avec la formule de la photo :
//   c = (f / N) × f / (S − f) × |D − S| / D, multiplié par les pixels du canevas par mm de capteur (loupe
//   comprise) (camera/optics.ts, cocAtInfinityMm et cocAt ; écrite aussi en GLSL, blurRadius). Le rayon est plafonné
//   à MAX_BLUR_RADIUS_PX (camera/viewfinderBlur.ts).
// - Flou par « scatter-as-gather » en une passe, d'après Dennis Gustafsson, « Bokeh depth of field in a
//   single pass » (4 mai 2018), lu dans sa reproduction par l'exemple 45-bokeh de bgfx
//   [gustafsson-bokeh-single-pass, bgfx-bokeh-example] : échantillons en spirale (angle d'or), chacun compté
//   s'il couvre le pixel central ; un échantillon plus loin que le pixel central voit son flou limité au
//   double de celui du centre, pour que le fond ne déborde pas sur un sujet net.
// - Calcul à mi-résolution, puis recomposition en pleine résolution selon la taille moyenne du flou des
//   échantillons, comme dans l'exemple de bgfx.
// - Licence : les instructions du cœur de la boucle et la recomposition sont reprises, aux noms près, de l'exemple
//   45-bokeh de bgfx (docs/camera-physique.md, « Algorithme »), dont les fichiers portent « Copyright 2021 elven
//   cache. All rights reserved. » et renvoient à la licence de bgfx, BSD à 2 clauses (« Copyright 2010-2026 Branimir
//   Karadzic »). Son texte est dans LICENSES/bgfx-LICENSE.txt, recopié dans le site construit
//   (licences/bgfx-LICENSE.txt) [bgfx-license] (version 0.4.14, constat PHY-19 de l'audit, décision D13).
// - The spiral stops at the largest blur in the image: that of a point at infinity (the backdrop), of the ground at the
//   bottom of the frame, or of the nearest object shown, by its bounding box (camera/viewfinderBlur.ts, issue #424).
//   Where no blur would be seen, it takes no sample.
// - Carte de profondeur et distance de mise au point fournies par l'autofocus du viseur (camera/autofocus.ts),
//   en AF ponctuel ou continu.
// - Les post-traitements ne sont attachés à la caméra qu'une fois compilés (voir camera/noise.ts).

import type { Scene } from "@babylonjs/core/scene";
import type { Camera } from "@babylonjs/core/Cameras/camera";
import { Constants } from "@babylonjs/core/Engines/constants";
import { ShaderStore } from "@babylonjs/core/Engines/shaderStore";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { PostProcess } from "@babylonjs/core/PostProcesses/postProcess";
import { PassPostProcess } from "@babylonjs/core/PostProcesses/passPostProcess";
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { cocAtInfinityMm, groundDepth, minFocusDistanceM, type GroundInfo } from "./optics";
import { largestBlurPx, nearestCornerDepth, RESAMPLING_VARIANCE, spiral } from "./viewfinderBlur";
import type { Autofocus } from "./autofocus";

const COMPILE_TIMEOUT_MS = 20000;

const BLUR_SHADER = "viseurPdcFlou";
const COMPOSITE_SHADER = "viseurPdcComposition";

/** Rayon du flou, signé (négatif devant le plan de netteté), en pixels de la passe. */
const BLUR_RADIUS_GLSL = `
uniform sampler2D depthSampler;
uniform float focusDistance;
uniform float cocScale;
uniform float maxRadius;
// Le passage par la mi-résolution ajoute lui-même un flou : lecture de l'image par blocs de 2 × 2 pixels
// (variance (2² − 1) / 12 = 0,25 pixel² du canevas par axe) et agrandissement bilinéaire final (2² / 6 ≈ 0,67).
// Un disque de diamètre D ayant une variance D² / 16 par axe, on réduit le disque calculé pour que la somme
// donne le diamètre voulu : r² − 0,92 en rayon de la passe à mi-résolution (r = D / 4).
const float RESAMPLING_VARIANCE = ${RESAMPLING_VARIANCE};
float blurRadius(vec2 uv) {
  float z = max(texture2D(depthSampler, uv).r, 0.001);
  float r = clamp(0.5 * cocScale * (z - focusDistance) / z, -maxRadius, maxRadius);
  return sign(r) * sqrt(max(r * r - RESAMPLING_VARIANCE, 0.0));
}`;

ShaderStore.ShadersStore[`${BLUR_SHADER}FragmentShader`] = `
precision highp float;
varying vec2 vUV;
uniform sampler2D textureSampler;
uniform float radiusStep;
uniform vec2 texelSize;
${BLUR_RADIUS_GLSL}
const float GOLDEN_ANGLE = 2.39996323;
void main(void) {
  float centerSize = blurRadius(vUV);
  float absCenter = abs(centerSize);
  // Poids du pixel central. Sur la spirale, chaque échantillon représente une couronne de surface
  // 2π × pas (un échantillon tous les pas / r de rayon) ; le centre ne représente que le disque de rayon pas,
  // de surface π × pas². Son poids, rapporté à celui d'un échantillon, vaut donc pas / 2. Avec un poids 1,
  // comme dans l'algorithme d'origine, les petits flous, qui ont peu d'échantillons, étaient trop nets.
  float total = 0.5 * radiusStep;
  vec3 color = texture2D(textureSampler, vUV).rgb * total;
  float sizes = 0.0;
  float counted = 0.0;
  float radius = radiusStep;
  // The same spiral for every pixel: with the samples that spiral() keeps (camera/viewfinderBlur.ts), a rotation of its
  // own for each pixel is not needed, and it left a grain at the scale of the pixel.
  float theta = 0.0;
  for (int i = 0; i < 400; i++) {
    if (radius >= maxRadius) break;
    vec2 uv = vUV + vec2(cos(theta), sin(theta)) * texelSize * radius;
    vec3 sampleColor = texture2D(textureSampler, uv).rgb;
    float sampleSize = blurRadius(uv);
    float absSample = abs(sampleSize);
    // Échantillon plus loin que le centre : son flou ne déborde pas sur un centre plus net.
    if (sampleSize > centerSize) absSample = min(absSample, absCenter * 2.0);
    float m = smoothstep(radius - 0.5, radius + 0.5, absSample);
    color += mix(color / total, sampleColor, m);
    sizes += absSample;
    counted += 1.0;
    total += 1.0;
    radius += radiusStep / radius;
    theta += GOLDEN_ANGLE;
  }
  // Alpha : taille moyenne du flou des échantillons, rapportée au maximum, pour la recomposition.
  gl_FragColor = vec4(color / total, sizes / max(1.0, counted) / maxRadius);
}`;

ShaderStore.ShadersStore[`${COMPOSITE_SHADER}FragmentShader`] = `
precision highp float;
varying vec2 vUV;
uniform sampler2D textureSampler;
uniform sampler2D sceneSampler;
uniform float maxRadius;
void main(void) {
  vec4 blurred = texture2D(textureSampler, vUV);
  vec3 sharp = texture2D(sceneSampler, vUV).rgb;
  // Taille moyenne du flou autour du pixel, en pixels du canevas : nette en dessous d'un pixel.
  float size = blurred.a * maxRadius;
  gl_FragColor = vec4(mix(sharp, blurred.rgb, clamp(size - 1.0, 0.0, 1.0)), 1.0);
}`;

export interface DofSettings {
  focalMm: number;
  aperture: number;
  /** Pixels du canevas par millimètre de capteur, loupe comprise. */
  pixelsPerMm: number;
}

export class ViewfinderDepthOfField {
  private readonly copy: PassPostProcess;
  private readonly blur: PostProcess;
  private readonly composite: PostProcess;
  private compiled = false;
  private failed = false;
  private enabled = true;
  private suspended = false;
  private attached = false;
  private settings: DofSettings | null = null;
  /** Rayon maximal du flou pour l'image en cours, en pixels du canevas (au moins 1). */
  private radiusLimit = 1;

  /**
   * objects: the meshes of the models of the scene, a list that grows as they load.
   * afterAttach : appelé quand l'effet vient d'être attaché, pour remettre le bruit après lui.
   */
  constructor(
    private readonly scene: Scene,
    private readonly camera: Camera,
    private readonly ground: GroundInfo,
    private readonly objects: readonly AbstractMesh[],
    private readonly autofocus: Autofocus,
    private readonly afterAttach: () => void,
    onFailure: (message: string) => void,
  ) {
    const engine = scene.getEngine();
    const map = autofocus.depthMap();

    this.copy = new PassPostProcess("viseur-pdc-copie", 1, null, Constants.TEXTURE_BILINEAR_SAMPLINGMODE, engine);
    this.blur = new PostProcess(
      "viseur-pdc-flou",
      BLUR_SHADER,
      ["focusDistance", "cocScale", "maxRadius", "radiusStep", "texelSize"],
      ["depthSampler"],
      0.5,
      null,
      Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
      engine,
    );
    this.composite = new PostProcess(
      "viseur-pdc-composition",
      COMPOSITE_SHADER,
      ["maxRadius"],
      ["sceneSampler"],
      1,
      null,
      Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
      engine,
    );
    // Passe à mi-résolution : distances en pixels de cette passe, soit la moitié des pixels du canevas.
    this.blur.onApply = (effect) => {
      const s = this.settings;
      const { radius, step } = spiral(s ? this.largestBlur(s) : 0);
      this.radiusLimit = radius;
      effect.setTexture("depthSampler", map);
      effect.setFloat("focusDistance", this.focusMeters());
      effect.setFloat("cocScale", s ? this.cocAtInfinity(s) / 2 : 0);
      effect.setFloat("maxRadius", radius / 2);
      effect.setFloat("radiusStep", step);
      effect.setFloat2("texelSize", 1 / Math.max(1, this.blur.width), 1 / Math.max(1, this.blur.height));
    };
    this.composite.onApply = (effect) => {
      effect.setTextureFromPostProcessOutput("sceneSampler", this.copy);
      effect.setFloat("maxRadius", this.radiusLimit);
    };

    const passes = [this.copy, this.blur, this.composite];
    const started = performance.now();
    const check = () => {
      if (passes.every((pp) => pp.isReady())) {
        this.compiled = true;
        this.sync();
        return;
      }
      const error = passes.map((pp) => pp.getEffect()?.getCompilationError()).find(Boolean);
      if (error || performance.now() - started > COMPILE_TIMEOUT_MS) {
        this.failed = true;
        onFailure(error ? error.trim().split("\n").slice(0, 3).join(" ") : `> ${COMPILE_TIMEOUT_MS / 1000} s`);
        return;
      }
      setTimeout(check, 100);
    };
    check();
  }

  /** Réglages de l'objectif et échelle du viseur. */
  update(settings: DofSettings): void {
    this.settings = settings;
  }

  /** Interrupteur de l'aperçu de la profondeur de champ. */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.sync();
  }

  /** Retire l'effet pendant le calcul d'une photo, qui calcule son propre flou. */
  suspend(): void {
    this.suspended = true;
    this.sync();
  }

  resume(): void {
    this.suspended = false;
    this.sync();
  }

  /** Distance de mise au point, au moins un peu plus que la focale (formule des lentilles minces). */
  private focusMeters(): number {
    return Math.max(this.autofocus.distance(), minFocusDistanceM(this.settings?.focalMm ?? 50));
  }

  /** Diamètre du cercle de confusion d'un point à l'infini, en pixels du canevas : (f / N) × f / (S − f). */
  private cocAtInfinity(s: DofSettings): number {
    return cocAtInfinityMm(s.focalMm, s.aperture, this.focusMeters()) * s.pixelsPerMm;
  }

  /**
   * Largest diameter of blur in the image, in pixels of the canvas: that of a point at infinity, of the ground at the
   * bottom of the canvas (centre and corners), or of the nearest object in view. An object counts from the nearest corner
   * of its box, that of the rest pose for an animated character: the blur is then at least the object's, but for a limb
   * that leaves the box.
   */
  private largestBlur(s: DofSettings): number {
    const view = this.camera.getViewMatrix();
    const upInCamera = Vector3.TransformNormal(Vector3.Up(), view);
    const projection = this.camera.getProjectionMatrix();
    const ground = [0, 0.5, 1].map((x) => groundDepth(projection, upInCamera, this.ground, { x, y: 1 }));
    // Babylon.js draws a mesh as soon as its sphere is in view (CULLINGSTRATEGY_BOUNDINGSPHERE_ONLY, its default): the
    // box, tighter, leaves out a character who stands beside the frame.
    const objects = this.objects
      .filter((mesh) => this.scene.isActiveMesh(mesh))
      .map((mesh) => mesh.getBoundingInfo().boundingBox)
      .filter((box) => box.isInFrustum(this.scene.frustumPlanes))
      .map((box) => nearestCornerDepth(box.vectorsWorld, view.asArray(), this.camera.minZ));
    return largestBlurPx(this.cocAtInfinity(s), this.focusMeters(), ground, objects);
  }

  private sync(): void {
    const wanted = this.compiled && !this.failed && this.enabled && !this.suspended;
    if (wanted === this.attached) return;
    if (wanted) {
      this.autofocus.setDepthEveryFrame(true);
      this.camera.attachPostProcess(this.copy);
      this.camera.attachPostProcess(this.blur);
      this.camera.attachPostProcess(this.composite);
      this.attached = true;
      this.afterAttach();
    } else {
      this.camera.detachPostProcess(this.composite);
      this.camera.detachPostProcess(this.blur);
      this.camera.detachPostProcess(this.copy);
      this.autofocus.setDepthEveryFrame(false);
      this.attached = false;
    }
  }
}
