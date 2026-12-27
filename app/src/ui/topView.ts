// Vue de dessus (NET-01, « Zone nette visualisée en vue de dessus » ; NET-06, « Sujet et appareil déplaçables »),
// proposée dans le bilan du 10 novembre 2026 et lancée par Julien le même soir.
// - Zone nette : entre deux plans perpendiculaires à l'axe de visée, aux limites proche et lointaine de
//   camera/optics.ts (sharpZone), profondeurs le long de cet axe. Appareil incliné vers le haut ou le bas de l'angle i :
//   limites et plan de mise au point sont dessinés à la distance horizontale où un point à la hauteur de l'œil
//   de l'appareil a cette profondeur, profondeur / cos(i) (version 0.3.69, relecture du Sujet 9), pour que la bande
//   et le jugement des sujets (ci-dessous) concordent. Pour un point plus haut ou plus bas de h, l'écart reste
//   h × tan(i) : environ 0,3 m à 17° d'inclinaison pour le banc et la poubelle (jugés à 0,5 m du sol) et pour le
//   chien (yeux vers 0,67 m) ; quelques centimètres pour les yeux des personnages (1,51 m à 1,71 m).
// - Champ : angle horizontal du cadre, 2 × atan(côté / (2 × focale)), avec le côté horizontal du capteur
//   (camera/optics.ts, halfFieldTangent), le champ d'une mise au point à l'infini (fieldOfView). Appareil incliné, sa
//   largeur est celle du cadre à la hauteur de l'œil, comme celle de la bande (camera/optics.ts, eyeLevelField).
// - Personnages et objets dessinés à leur position au sol ; le promeneur et le chien à l'instant présent. Sont
//   marqués nets ceux que le bulletin de la photo jugerait nets (camera/bulletin.ts, measureThing ; constat FMA-12,
//   version 0.3.69) : profondeur le long de l'axe de visée de l'appareil (z de la caméra, inclinaison comprise) du
//   point jugé le plus proche, dans la zone nette. Points jugés : les yeux des personnages et du chien, un point à
//   0,5 m du sol pour le banc et la poubelle. Fabienne, qui porte Percy, et lui ont chacun leur cercle, côte à côte
//   (scene.ts, Landmark.pair).
//   Les yeux sont jusqu'à 20 cm plus près de l'appareil que la position au sol : un cercle peut rester blanc
//   alors que son centre est dans la bande de la zone nette.
// - Déplacement (NET-06) : toucher la carte place l'appareil, dans une zone choisie pour TutoPhoto, de 12 m sur
//   11 m : devant les personnages (jusqu'à 5 m de l'appareil de départ vers eux, 1,5 m avant le groupe) et sur le
//   sol où les ombres sont calculées. L'orientation de l'appareil ne change pas. « Retour au départ » remet la place et
//   l'orientation de départ (start.ts, issue #274).
// Non simulé : déplacer les personnages ; le fond photo à 360° est pris d'un seul point, et ce qu'il montre
// (arbres, bâtiments) ne change pas de perspective quand l'appareil se déplace.

import type { UniversalCamera } from "@babylonjs/core/Cameras/universalCamera";
import type { Autofocus } from "../camera/autofocus";
import type { SceneTimeControl } from "../camera/photo";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { measureThing } from "../camera/bulletin";
import type { FaceSubject } from "../camera/faces";
import { blurLimitMm, eyeLevelField, halfFieldTangent, sharpZone } from "../camera/optics";
import { judgedPoints, LANDMARKS, PHOTOGRAPHER_PLACE, type EyeControl, type Photographer } from "../scene";
import { simulatorSpaces } from "../frenchSpaces";
import { t } from "../texts";
import type { CameraPanel } from "./cameraPanel";
import { smallScreen, type Foldable } from "./smallScreen";

/** Zone où l'appareil peut aller, en mètres (x vers la droite, z vers le groupe). */
export const MOVE_AREA = { minX: -6, maxX: 6, minZ: -6, maxZ: 5 } as const;
/** Étendue de la carte, en mètres. */
const MAP = { minX: -8, maxX: 8, minZ: -7, maxZ: 15 } as const;
/** Longueur des côtés du champ dessinés, en mètres (au-delà de la carte). */
const RAY = 30;
const REFRESH_MS = 250;
/** Pas de « Avancer » et « Reculer », en mètres. */
const STEP_M = 0.1;
const NS = "http://www.w3.org/2000/svg";

interface TopViewElements {
  root: HTMLElement;
  toggle: HTMLButtonElement;
  reset: HTMLButtonElement;
  /** « Avancer » et « Reculer » : 10 cm le long de la visée (version 1.0.130). */
  forward: HTMLButtonElement;
  back: HTMLButtonElement;
  map: SVGSVGElement;
  note: HTMLElement;
  /** Case « Sur trépied », son libellé (le parent de la case) et sa phrase (version 1.1.0, bougé de la main). */
  tripod: HTMLInputElement;
  tripodLabel: HTMLElement;
  tripodNote: HTMLElement;
}

export class TopView implements Foldable {
  private expanded: boolean;
  onUnfold = () => {};
  private readonly layers: Record<"area" | "zone" | "field" | "focus" | "things" | "camera", SVGGElement>;

  constructor(
    private readonly camera: UniversalCamera,
    private readonly time: SceneTimeControl,
    private readonly eye: EyeControl,
    private readonly autofocus: Autofocus,
    private readonly panel: CameraPanel,
    private readonly subjects: readonly FaceSubject[],
    /** Le photographe du défi SIT-28, pendant ce défi ; sinon null (version 1.0.131). */
    private readonly photographer: () => Photographer | null,
    private readonly el: TopViewElements,
    /** Tenue de l'appareil, réglage « tripod » du magasin de réglages (camera/settings.ts). */
    private readonly tripod: { get(): boolean; set(on: boolean): void },
    /** Remet l'appareil à sa place et à son orientation de départ (start.ts, startPose). */
    private readonly backToStart: () => void,
  ) {
    // Replié sur petit écran, comme l'indicateur d'équilibre : fenêtre de 700 px de large ou moins, ou de 500 px de haut
    // ou moins, comme un téléphone tenu à l'horizontale. Déplié dans un tel viseur, il en couvrait la droite, son bouton
    // hors de la page (constat INT-03 de l'audit : iPhone 14 émulé, 750 × 340 px ; version 0.4.10).
    this.expanded = !smallScreen().matches;
    el.map.setAttribute("viewBox", `${MAP.minX} ${-MAP.maxZ} ${MAP.maxX - MAP.minX} ${MAP.maxZ - MAP.minZ}`);
    const group = (name: string) => {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", `top-${name}`);
      el.map.append(g);
      return g;
    };
    this.layers = { area: group("area"), zone: group("zone"), field: group("field"), focus: group("focus"), things: group("things"), camera: group("camera") };
    const area = document.createElementNS(NS, "rect");
    area.setAttribute("x", String(MOVE_AREA.minX));
    area.setAttribute("y", String(-MOVE_AREA.maxZ));
    area.setAttribute("width", String(MOVE_AREA.maxX - MOVE_AREA.minX));
    area.setAttribute("height", String(MOVE_AREA.maxZ - MOVE_AREA.minZ));
    this.layers.area.append(area);
    el.toggle.addEventListener("click", () => {
      this.expanded = !this.expanded;
      this.draw();
      if (this.expanded) this.onUnfold();
    });
    el.map.addEventListener("click", (e) => this.moveTo(e.clientX, e.clientY));
    el.reset.addEventListener("click", () => {
      if (!this.panel.isEnabled()) return;
      this.backToStart();
      this.drawAfterMove();
    });
    el.forward.addEventListener("click", () => this.step(STEP_M));
    el.back.addEventListener("click", () => this.step(-STEP_M));
    // Pas pendant le calcul d'une photo : la case revient à la tenue de la photo en cours.
    el.tripod.addEventListener("change", () => {
      if (this.panel.isEnabled()) this.tripod.set(el.tripod.checked);
      el.tripod.checked = this.tripod.get();
    });
    setInterval(() => this.draw(), REFRESH_MS);
    this.applyTexts();
  }

  applyTexts(): void {
    this.draw();
  }

  isExpanded(): boolean {
    return this.expanded;
  }

  fold(): void {
    this.expanded = false;
    this.draw();
  }

  /** Case « Sur trépied » recopiée du réglage (version 1.1.0). */
  syncTripod(): void {
    this.el.tripod.checked = this.tripod.get();
  }

  /** Toucher la carte : l'appareil va au point touché, ramené dans la zone permise. */
  private moveTo(clientX: number, clientY: number): void {
    // Pas pendant le calcul d'une photo.
    if (!this.panel.isEnabled()) return;
    const matrix = this.el.map.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    this.eye.set(clamp(point.x, MOVE_AREA.minX, MOVE_AREA.maxX), clamp(-point.y, MOVE_AREA.minZ, MOVE_AREA.maxZ));
    this.drawAfterMove();
  }

  /**
   * « Avancer » (d > 0) ou « Reculer » (d < 0) : l'appareil se déplace de d mètres à l'horizontale, le long de sa visée,
   * ramené dans la zone permise, comme un toucher de la carte. Pas de 10 cm : choix de TutoPhoto, non sourcé ; la carte,
   * de quelques pixels par mètre sur un téléphone, ne permet pas de viser une distance à 10 % près (défi SIT-V2-02).
   */
  private step(d: number): void {
    if (!this.panel.isEnabled()) return;
    const yaw = this.camera.rotation.y;
    const { x, z } = this.eye.get();
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    this.eye.set(clamp(x + Math.sin(yaw) * d, MOVE_AREA.minX, MOVE_AREA.maxX), clamp(z + Math.cos(yaw) * d, MOVE_AREA.minZ, MOVE_AREA.maxZ));
    this.drawAfterMove();
  }

  /**
   * Dessin après un déplacement : la caméra ne prend la nouvelle position qu'avant l'image suivante (scene.ts) ;
   * dessiner tout de suite jugerait les sujets avec l'ancienne vue (relecture du Sujet 9).
   */
  private drawAfterMove(): void {
    this.camera.getScene().onAfterRenderObservable.addOnce(() => this.draw());
  }

  private draw(): void {
    const tr = t;
    const el = this.el;
    el.root.classList.toggle("collapsed", !this.expanded);
    el.toggle.setAttribute("aria-expanded", String(this.expanded));
    el.toggle.textContent = tr("topViewTitle");
    el.map.setAttribute("aria-label", tr("topViewLabel"));
    el.reset.textContent = tr("topViewReset");
    el.reset.hidden = !this.expanded;
    el.forward.textContent = tr("moveForward");
    el.forward.setAttribute("aria-label", tr("moveForwardLabel"));
    el.back.textContent = tr("moveBack");
    el.back.setAttribute("aria-label", tr("moveBackLabel"));
    (el.forward.parentElement as HTMLElement).hidden = !this.expanded;
    // Case « Sur trépied » (version 1.1.0) : toujours visible, même repliée ; sa phrase, avec la carte.
    el.tripodLabel.lastChild!.textContent = ` ${tr("tripodLabel")}`;
    el.tripodNote.textContent = tr("tripodNote");
    el.tripod.checked = this.tripod.get();
    el.tripod.disabled = !this.panel.isEnabled();
    if (!this.expanded) return;

    const s = this.panel.current();
    const { x: cx, z: cz } = this.eye.get();
    const yaw = this.camera.rotation.y;
    const forward = { x: Math.sin(yaw), z: Math.cos(yaw) };
    const side = { x: forward.z, z: -forward.x };
    const sensorSide = s.frame.portrait ? s.body.sensorHeightMm : s.body.sensorWidthMm;
    const halfTan = halfFieldTangent(sensorSide, s.focalMm);
    const distance = this.autofocus.distance();
    const zone = sharpZone(s.focalMm, s.aperture, distance, blurLimitMm(s.body.sensorWidthMm, s.body.sensorHeightMm));
    // Point à la distance horizontale d le long de l'axe, décalé de w sur le côté ; en coordonnées de la carte (y = −z).
    const at = (d: number, w: number) => `${cx + forward.x * d + side.x * w},${-(cz + forward.z * d + side.z * w)}`;
    // Bords gauche et droit du champ à la profondeur p le long de l'axe incliné, à la hauteur de l'œil de l'appareil.
    const tilt = this.camera.rotation.x;
    const edges = (p: number) => {
      const { distance: d, halfWidth: w } = eyeLevelField(p, tilt, halfTan);
      return { left: at(d, -w), right: at(d, w) };
    };
    const polygon = (layer: SVGGElement, points: string[], className = "") => {
      const p = document.createElementNS(NS, "polygon");
      p.setAttribute("points", points.join(" "));
      if (className) p.setAttribute("class", className);
      layer.replaceChildren(p);
    };
    // Profondeur d'un point à la distance horizontale RAY.
    const end = RAY * Math.cos(tilt);
    const near = edges(zone.near);
    const far = edges(Math.min(zone.far, end));
    const ray = edges(end);
    polygon(this.layers.zone, [near.left, near.right, far.right, far.left]);
    polygon(this.layers.field, [ray.left, at(0, 0), ray.right]);
    const focus = document.createElementNS(NS, "line");
    const plane = edges(distance);
    const [x1, y1] = plane.left.split(",");
    const [x2, y2] = plane.right.split(",");
    focus.setAttribute("x1", x1);
    focus.setAttribute("y1", y1);
    focus.setAttribute("x2", x2);
    focus.setAttribute("y2", y2);
    this.layers.focus.replaceChildren(focus);
    polygon(this.layers.camera, [at(0.6, 0), at(-0.3, -0.35), at(-0.3, 0.35)]);

    // Personnages, objets, promeneur et chien : dessinés à leur position au sol, jugés sur les points que juge le
    // bulletin (camera/bulletin.ts, measureThing) : les yeux des personnages et du chien, un point à 0,5 m du sol
    // pour le banc et la poubelle.
    const geometry = {
      view: this.camera.getViewMatrix(),
      focalMm: s.focalMm,
      aperture: s.aperture,
      shutterSeconds: s.shutterSeconds,
      focusDistance: distance,
      sensorWidthMm: s.body.sensorWidthMm,
      sensorHeightMm: s.body.sensorHeightMm,
      portrait: s.frame.portrait,
    };
    const sharpAt = (id: string, points: Vector3[]) => measureThing({ id, points, velocity: Vector3.Zero() }, geometry).sharp;
    const judged = (id: string, kind: string, ground: { x: number; z: number }) =>
      kind === "object" ? sharpAt(id, [new Vector3(ground.x, 0.5, ground.z)]) : sharpAt(id, judgedPoints(this.subjects, id, ground));
    // Nature et dessin de chaque repère, que donne la scène (scene.ts : Landmark.kind et footprint, et la nature des
    // sujets en mouvement, time.movers() ; version 0.4.22) : jusque-là, ce fichier reconnaissait le chien et le banc à
    // leur identifiant. Un repère décalé (Landmark.pair) est jugé à sa vraie place.
    const things: { id: string; kind: string; x: number; z: number; sharp: boolean; radius?: number; footprint?: { width: number; depth: number } }[] = [
      ...LANDMARKS.map((l) => ({ id: l.id, kind: l.kind, x: l.x + (l.pair?.dx ?? 0), z: l.z, radius: l.pair?.radius, footprint: l.footprint, sharp: judged(l.id, l.kind, l) })),
      ...this.time.movers().map((m) => ({ id: m.id, kind: m.kind, x: m.position.x, z: m.position.z, sharp: judged(m.id, m.kind, { x: m.position.x, z: m.position.z }) })),
    ];
    // Défi SIT-28 : ta place, en cercle pointillé, verte quand tes yeux, tourné vers l'appareil, y seraient nets.
    const photographer = this.photographer();
    if (photographer) {
      const sharp = sharpAt("photographer", photographer.eyesToward(cx, cz));
      things.push({ id: "photographer", kind: "person place", x: PHOTOGRAPHER_PLACE.x, z: PHOTOGRAPHER_PLACE.z, sharp });
    }
    const shapes = things.map((thing) => {
      const sharp = thing.sharp;
      const footprint = thing.footprint;
      const shape = document.createElementNS(NS, footprint ? "rect" : "circle");
      if (footprint) {
        shape.setAttribute("x", String(thing.x - footprint.width / 2));
        shape.setAttribute("y", String(-thing.z - footprint.depth / 2));
        shape.setAttribute("width", String(footprint.width));
        shape.setAttribute("height", String(footprint.depth));
      } else {
        shape.setAttribute("cx", String(thing.x));
        shape.setAttribute("cy", String(-thing.z));
        shape.setAttribute("r", String(thing.radius ?? (thing.kind === "object" ? 0.3 : 0.35)));
      }
      shape.setAttribute("class", `${thing.kind}${sharp ? " sharp" : ""}`);
      // Lu par la routine (scripts/test_app.cjs), pour savoir de qui est chaque cercle.
      shape.dataset.id = thing.id;
      return shape;
    });
    this.layers.things.replaceChildren(...shapes);

    const decimal = (value: number) => value.toFixed(1).replace(".", ",");
    const farText = Number.isFinite(zone.far) ? `${decimal(zone.far)} m` : "∞";
    el.note.textContent = simulatorSpaces(`${tr("topViewZone")} ${decimal(zone.near)} m – ${farText}. ${tr("topViewMove")}`);
  }
}
