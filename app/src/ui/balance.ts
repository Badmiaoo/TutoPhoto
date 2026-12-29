// Indicateur d'équilibre entre ouverture, vitesse et ISO, au point visé (forme B choisie par Julien le
// 9 novembre 2026 : un triangle dans lequel un point bouge). Principe du 10 novembre 2026 : seuls des
// critères sourcés (docs/cadrage.md).
//
// - Ouverture : zone nette, sans jugement. Limites tirées de la formule du cercle de confusion,
//   c = A × |S₂ − S₁| / S₂ × f / (S₁ − f) avec A = f / N, en posant c égal au flou acceptable d / 1500
//   (d : diagonale du capteur ; 0,029 mm en plein format) [wikipedia-circle-of-confusion]
//   https://en.wikipedia.org/w/index.php?title=Circle_of_confusion&oldid=1335590423 . Avec
//   q = c × N × (S₁ − f) / f² : limite proche S₁ / (1 + q), limite lointaine S₁ / (1 − q), ou l'infini si q ≥ 1.
// - Vitesse : traînée du sujet visé pendant la pose, sur le capteur, comparée au même flou acceptable. Appliquer au
//   mouvement la limite du flou de mise au point a une source, secondaire, la section « Wall 1889 » de la même
//   révision [wikipedia-circle-of-confusion] : la limite usuelle de 1/100 de pouce « has been applied to blur other
//   than defocus blur » ; la règle de Wall (1889, p. 92), pose la plus longue = (1/100 de pouce) × distance /
//   (focale × vitesse du sujet), donne une traînée f × v × t / distance égale à cette limite. Prendre d / 1500 au
//   lieu de 1/100 de pouce est un choix de TutoPhoto (constat PHY-20 de l'audit). Seul le déplacement d'ensemble du
//   sujet est jugé, pas celui de ses membres (camera/bulletin.ts ; constat FMA-06).
//   Projection d'un point (X, Y, Z) de la caméra : x = f X / Z ; un sujet de vitesse (vX, vY, vZ) se déplace
//   de f (vX Z − X vZ) / Z² × t (et de même en y). Sujets en mouvement de la scène : le promeneur et le chien.
//   Calcul fait par la fonction du bulletin (camera/bulletin.ts, measureThing), aux yeux du sujet (constat
//   PHY-17, version 0.3.69). Sujet visé : celui que suit la détection tant qu'il est dans le cadre (issue #282),
//   sinon le sujet en mouvement dont la position au sol (centre du modèle) est à moins de 1 m, à l'horizontale, du
//   point vu sous le repère, reconstruit à la profondeur lue dans la carte du viseur.
//   Traînée aussi donnée en pixels de la photo (MVT-01, « traînée mesurée en pixels ») : traînée sur le capteur
//   × 1500 / grand côté du capteur, la photo faisant 1500 px sur le grand côté du capteur (camera/optics.ts,
//   PHOTO_LONG_SIDE et sensorMmToPixels).
// - ISO : rapport signal sur bruit d'un pixel de la photo (1500 px de grand côté) au point visé, avec le
//   modèle de bruit du viseur et de la photo (camera/noiseModel.ts, signalToNoise et noiseLevel). Seuils de la norme
//   des sensibilités numériques : 40:1, « excellent image quality », et 10:1, « acceptable image quality », définis
//   pour 70 pixels par cm vus à 25 cm [wikipedia-film-speed]
//   https://en.wikipedia.org/w/index.php?title=Film_speed&oldid=1383727213 ;
//   une photo de 1500 px y fait environ 21 cm de large (1500 / 70 ≈ 21,4 cm). Approximation :
//   canal vert seul, la norme pondérant luminance et couleur d'une façon que l'article ne détaille pas.
// - Le point : au centre quand rien ne dépasse ; il s'écarte vers l'ISO si le bruit dépasse 40:1 (un peu)
//   ou 10:1 (beaucoup), vers la vitesse si la traînée dépasse le flou acceptable. Géométrie choisie pour
//   l'affichage ; les seuils, eux, sont sourcés, celui de la vitesse avec le choix dit plus haut.
// - Hand shake: the shutter line also gives the mean shake expected at the centre (ui/balanceShake.ts), and its vertex
//   takes the worse of the two colours, shake and trail. The viewfinder itself does not shake.

import type { Engine } from "@babylonjs/core/Engines/engine";
import type { Scene } from "@babylonjs/core/scene";
import type { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Autofocus } from "../camera/autofocus";
import { PHOTO_LONG_SIDE, blurLimitMm, photoSize, rayThrough, sensorMmToPixels, sharpZone } from "../camera/optics";
import { WHOLE, aimedPoint } from "../camera/viewfinder";
import { GREEN, noiseLevel, noiseParameters, signalToNoise } from "../camera/noiseModel";
import type { SceneTimeControl } from "../camera/photo";
import { measureThing } from "../camera/bulletin";
import type { FaceSubject } from "../camera/faces";
import { judgedPoints, type ThingNames } from "../scene";
import type { CameraPanel } from "./cameraPanel";
import { expectedShake, worse, type Hold, type Status } from "./balanceShake";
import { smallScreen, type Foldable } from "./smallScreen";
import { simulatorSpaces } from "../frenchSpaces";
import { t } from "../texts";

const REFRESH_MS = 300;
/** Côté du carré de pixels lus autour du point visé, pour moyenner le bruit du viseur. */
const SAMPLE_SIDE = 5;
/** Distance horizontale au-delà de laquelle le point visé n'est pas sur un sujet en mouvement (choisie). */
const MOVER_RADIUS_M = 1;

interface BalanceElements {
  root: HTMLElement;
  toggle: HTMLButtonElement;
  title: HTMLElement;
  aperture: SVGElement;
  shutter: SVGElement;
  iso: SVGElement;
  point: SVGElement;
  dof: HTMLElement;
  motion: HTMLElement;
  noise: HTMLElement;
  note: HTMLElement;
}

export class BalanceIndicator implements Foldable {
  private enabled = true;
  private expanded: boolean;
  onUnfold = () => {};
  private busy = false;
  /** Dernier état de la vitesse, pour le triangle entre les deux temps du rafraîchissement. */
  private lastMotion: Status = "neutral";
  /**
   * Contexte WebGL perdu (relecture du Sujet 10, version 0.3.70) : l'image lue est alors noire, et l'indicateur
   * écrivait « bruit insuffisant (signal/bruit 0:1) ». Pendant la perte, le bruit n'est pas mesuré. Le contexte est
   * aussi interrogé : l'événement de la perte arrive après elle, et une lecture faite entre les deux rend des zéros.
   */
  private contextLost = false;

  private lost(): boolean {
    return this.contextLost || this.engine._gl.isContextLost();
  }

  constructor(
    private readonly engine: Engine,
    private readonly scene: Scene,
    private readonly camera: Camera,
    private readonly time: SceneTimeControl,
    private readonly autofocus: Autofocus,
    private readonly panel: CameraPanel,
    private readonly subjects: readonly FaceSubject[],
    /** Noms des sujets, que dit la scène (scene.ts, PARK.names ; version 0.4.22) : celui d'un sujet en mouvement visé. */
    private readonly names: Readonly<Record<string, ThingNames>>,
    /** How the camera is held, as the next photo will have it (ui/shutter.ts). */
    private readonly hold: () => Hold,
    private readonly el: BalanceElements,
  ) {
    setInterval(() => void this.refresh(), REFRESH_MS);
    engine.onContextLostObservable.add(() => (this.contextLost = true));
    engine.onContextRestoredObservable.add(() => (this.contextLost = false));
    // Petit écran : le triangle seul au départ ; un toucher affiche ou masque les lignes. Comme pour la vue de dessus,
    // une fenêtre de 500 px de haut ou moins (téléphone tenu à l'horizontale) est un petit écran : déplié, l'indicateur
    // couvrait la gauche du viseur et en débordait (constat INT-03 de l'audit, version 0.4.10).
    this.expanded = !smallScreen().matches;
    el.toggle.addEventListener("click", () => {
      this.expanded = !this.expanded;
      this.applyFold();
      if (this.expanded) this.onUnfold();
    });
    this.applyFold();
    this.applyTexts();
  }

  isExpanded(): boolean {
    return this.expanded;
  }

  fold(): void {
    this.expanded = false;
    this.applyFold();
  }

  private applyFold(): void {
    this.el.root.classList.toggle("collapsed", !this.expanded);
    this.el.toggle.setAttribute("aria-expanded", String(this.expanded));
  }

  applyTexts(): void {
    this.el.title.textContent = t("balanceTitle");
    this.el.note.textContent = t("balanceNote");
    const limits = this.el.root.querySelector("#balance-limits");
    if (limits) limits.textContent = t("balanceLimits");
    this.el.toggle.setAttribute("aria-label", t("balanceToggle"));
    this.el.toggle.title = t("balanceToggle");
  }

  /** Interrupteur de l'indicateur, dans la fenêtre « Aperçu ». */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.el.root.hidden = !enabled;
  }

  private async refresh(): Promise<void> {
    // Pas de rafraîchissement pendant le calcul d'une photo : les images rendues sont alors celles de la photo.
    if (!this.enabled || this.busy || !this.panel.isEnabled()) return;
    this.busy = true;
    try {
      const tr = t;
      const s = this.panel.current();
      const f = s.focalMm;
      const N = s.aperture;
      const tSec = s.shutterSeconds;
      const S1 = this.autofocus.distance();
      const body = s.body;
      const blurLimit = blurLimitMm(body.sensorWidthMm, body.sensorHeightMm);

      // Ouverture : zone nette (camera/optics.ts, sharpZone).
      const { near, far } = sharpZone(f, N, S1, blurLimit);
      const farText = Number.isFinite(far) ? `${this.decimal(far, 1)} m` : "∞";
      const dofText = `${s.labels.aperture} · ${tr("balanceDof")} ${this.decimal(near, 1)} m – ${farText}`;

      // Point visé : là où la zone automatique a fait le point, si cet endroit est dans la partie visible du cadre, sinon
      // point de mise au point.
      const target = this.autofocus.target();
      const point = aimedPoint(target?.point ?? null, this.panel.coverageOnCanvas() ?? WHOLE, this.panel.focusOnCanvas());

      // En deux temps (relecture du Sujet 9, version 0.3.69) : la zone nette et l'ISO, qui ne dépendent que de
      // l'image du viseur, sont écrits dès sa lecture ; la ligne de la vitesse, qui peut attendre une image de la
      // carte de profondeur, ensuite. Chaque écriture se fait après sa lecture : une photo commencée pendant
      // l'attente laisse l'affichage tel qu'il était (version 0.3.63), jusqu'au premier rafraîchissement après
      // le calcul. Entre les deux temps, le triangle garde le dernier état connu de la vitesse.
      const isoText = simulatorSpaces(s.labels.iso);
      const green = await this.greenAt(point);
      if (green === "computing" || !this.panel.isEnabled()) return;
      this.el.dof.textContent = simulatorSpaces(dofText);
      let noise: Status = "neutral";
      if (green === null) {
        this.el.noise.textContent = `${isoText} · ${tr("balanceNoiseUnknown")}`;
      } else {
        const v = Math.min(1, green * this.panel.displayGain());
        if (v >= 0.99) {
          this.el.noise.textContent = `${isoText} · ${tr("balanceClipped")}`;
        } else {
          const photo = photoSize(body.sensorWidthMm, body.sensorHeightMm, PHOTO_LONG_SIDE, false);
          const p = noiseParameters(body, s.iso, photo.width * photo.height);
          const snr = signalToNoise(v, p, GREEN);
          const level = noiseLevel(snr);
          noise = level;
          const levelText = tr(level === "ok" ? "balanceExcellent" : level === "warn" ? "balanceAcceptable" : "balanceInsufficient");
          this.el.noise.textContent = `${isoText} · ${tr("balanceNoise")} ${levelText} (${tr("balanceSnr")} ${Math.round(snr)}:1)`;
        }
      }
      this.draw(this.lastMotion, noise);

      // Vitesse : traînée du sujet visé, à sa position (ses yeux, comme le bulletin), par la fonction du bulletin.
      // Sujet visé : celui que suit la détection s'il bouge et s'il est dans le cadre, comme le bulletin (issue #282) ;
      // sinon le sujet en mouvement proche du point vu sous le repère, reconstruit à la profondeur lue dans la carte du
      // viseur (constat PHY-17), à la distance de mise au point si la lecture échoue. La carte n'est lue que dans ce
      // second cas.
      const movers = this.time.movers();
      const measureOf = (mv: (typeof movers)[number]) =>
        measureThing(
          { id: mv.id, points: judgedPoints(this.subjects, mv.id, mv.position), velocity: mv.velocity },
          {
            view: this.camera.getViewMatrix(),
            focalMm: f,
            aperture: N,
            shutterSeconds: tSec,
            focusDistance: S1,
            sensorWidthMm: body.sensorWidthMm,
            sensorHeightMm: body.sensorHeightMm,
            portrait: s.frame.portrait,
          },
        );
      const followed = target?.id ? movers.find((mv) => mv.id === target.id) : undefined;
      let mover = followed && measureOf(followed).inFrame ? followed : undefined;
      if (!mover) {
        const seen = (await this.autofocus.depthUnder(point)) ?? S1;
        if (!this.panel.isEnabled()) return;
        const ray = rayThrough(this.camera.getProjectionMatrix().asArray(), point);
        const aimed = new Vector3(ray.x * seen, ray.y * seen, seen);
        const aimedWorld = Vector3.TransformCoordinates(aimed, this.camera.getViewMatrix().clone().invert());
        let best = MOVER_RADIUS_M;
        for (const mv of this.time.movers()) {
          const d = Math.hypot(mv.position.x - aimedWorld.x, mv.position.z - aimedWorld.z);
          if (d < best) {
            best = d;
            mover = mv;
          }
        }
      }
      const shake = expectedShake(
        this.hold(),
        tSec,
        {
          focalMm: f,
          sensorWidthMm: body.sensorWidthMm,
          sensorHeightMm: body.sensorHeightMm,
          portrait: s.frame.portrait,
          longSide: PHOTO_LONG_SIDE,
        },
        sensorMmToPixels(blurLimit, Math.max(body.sensorWidthMm, body.sensorHeightMm)),
      );
      let motion = shake.status;
      let motionText: string;
      const shutterText = `${s.labels.shutter} · ${shake.text}`;
      if (mover) {
        const measure = measureOf(mover);
        const ratio = measure.trailMm / blurLimit;
        // Nom court que la scène donne au sujet visé (« chien », « promeneur »), ou son identifiant s'il n'en a pas.
        const short = this.names[mover.id]?.balance;
        const who = short ? tr(short) : mover.id;
        const pixels = measure.trailPx;
        const pixelText = `${this.decimal(pixels, pixels < 10 ? 1 : 0)} ${tr("balancePixels")}`;
        motion = worse(motion, measure.frozen ? "ok" : "bad");
        motionText = measure.frozen
          ? `${shutterText} · ${who}\u00a0: ${tr("balanceSharp")} (${pixelText})`
          : `${shutterText} · ${who}\u00a0: ${tr("balanceTrail")} ${this.decimal(ratio, 1)} ${tr("balanceTimesLimit")} (${pixelText})`;
      } else {
        motionText = `${shutterText} · ${tr("balanceStill")}`;
      }
      this.el.motion.textContent = simulatorSpaces(motionText);
      this.lastMotion = motion;
      this.draw(motion, noise);
    } finally {
      this.busy = false;
    }
  }

  /** Couleurs des sommets et position du point : au centre, tiré vers l'ISO ou la vitesse en cas de dépassement. */
  private draw(motion: Status, noise: Status): void {
    this.el.aperture.setAttribute("class", "balance-vertex neutral");
    this.el.shutter.setAttribute("class", `balance-vertex ${motion}`);
    this.el.iso.setAttribute("class", `balance-vertex ${noise}`);
    const vertices = { aperture: [60, 10], shutter: [10, 96], iso: [110, 96] };
    const weights = { aperture: 1, shutter: 1 + (motion === "bad" ? 3 : motion === "warn" ? 1 : 0), iso: 1 + (noise === "bad" ? 3 : noise === "warn" ? 1 : 0) };
    const total = weights.aperture + weights.shutter + weights.iso;
    const x = (weights.aperture * vertices.aperture[0] + weights.shutter * vertices.shutter[0] + weights.iso * vertices.iso[0]) / total;
    const y = (weights.aperture * vertices.aperture[1] + weights.shutter * vertices.shutter[1] + weights.iso * vertices.iso[1]) / total;
    this.el.point.setAttribute("cx", x.toFixed(1));
    this.el.point.setAttribute("cy", y.toFixed(1));
    const worst = [motion, noise].includes("bad") ? "bad" : [motion, noise].includes("warn") ? "warn" : "ok";
    this.el.point.setAttribute("class", `balance-point ${worst}`);
  }

  /**
   * Valeur linéaire moyenne du canal vert affiché autour du point visé (de 0 à 1), lue juste après une image
   * du viseur (encodée en puissance 1/2,2, voir camera/noise.ts). « computing » si l'image attendue est rendue
   * pendant le calcul d'une photo : elle n'est pas lue, ce n'est pas une image du viseur (carte de profondeur
   * rendue sur le canevas, ou rendu de la pose dans une texture de la photo). Null si aucune image n'est rendue
   * en une seconde, si la lecture échoue ou si le contexte WebGL est perdu.
   */
  private greenAt(point: { x: number; y: number }): Promise<number | null | "computing"> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.scene.onAfterRenderObservable.remove(observer);
        resolve(null);
      }, 1000);
      const observer = this.scene.onAfterRenderObservable.addOnce(() => {
        clearTimeout(timer);
        if (!this.panel.isEnabled()) {
          resolve("computing");
          return;
        }
        if (this.lost()) {
          resolve(null);
          return;
        }
        const width = this.engine.getRenderWidth();
        const height = this.engine.getRenderHeight();
        const half = Math.floor(SAMPLE_SIDE / 2);
        const x = Math.min(width - SAMPLE_SIDE, Math.max(0, Math.round(point.x * width) - half));
        const y = Math.min(height - SAMPLE_SIDE, Math.max(0, Math.round((1 - point.y) * height) - half));
        this.engine
          .readPixels(x, y, SAMPLE_SIDE, SAMPLE_SIDE, true, false)
          .then((data) => {
            // Perte survenue pendant la lecture : l'image lue n'est pas celle du viseur.
            if (this.lost()) {
              resolve(null);
              return;
            }
            const bytes = data as Uint8Array;
            let sum = 0;
            for (let i = 1; i < bytes.length; i += 4) sum += (bytes[i] / 255) ** 2.2;
            resolve(sum / (bytes.length / 4));
          })
          .catch(() => resolve(null));
      });
    });
  }

  private decimal(value: number, digits: number): string {
    const text = value.toFixed(digits);
    return text.replace(".", ",");
  }
}
