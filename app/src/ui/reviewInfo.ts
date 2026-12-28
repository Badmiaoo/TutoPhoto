// Affichages de l'écran de revue : photo seule, histogrammes, hautes lumières (MES-06, MES-07 ; version 0.3.57).
// Spécification : docs/specifications/histogramme-revue.md ; calculs : camera/histogram.ts.
//
// Ce que disent les manuels (pages lues le 12 novembre 2026) :
// - Nikon Z 6, « Photo Information » [nikon-z6-photo-information] : à la lecture, la commande DISP fait défiler des
//   pages d'information, dont « None (image only) », « RGB histogram » et « Highlights » ; avec la loupe, « The
//   histogram will be updated to show only the data for the portion of the image visible in the display. »
// - Sony A7 III, « Switching the screen display » [sony-a7iii-switching-display] : à la lecture, DISP fait défiler
//   « Display Info. → Histogram → No Disp. Info. » ; « If the image has an overexposed or underexposed area, the
//   corresponding section will blink on the histogram display (overexposed/underexposed warning). » ; « The settings
//   for playback are also applied in [Auto Review]. »
// - Les illustrations des deux manuels montrent la photo en vignette à côté de quatre histogrammes empilés.
//   https://onlinemanual.nikonimglib.com/z7_z6/en/08_more_about_playback_02.html
//   https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001653116.html
//
// Dans TutoPhoto : un bouton « Infos » fait défiler trois affichages, comme la commande DISP. Le choix est un réglage
// du magasin (camera/settings.ts), mémorisé sous la clé tutophoto.revue, et vaut pour les photos suivantes, pour chaque
// vue d'une série et pour la loupe.
//
// Choix de TutoPhoto, non sourcés :
// - trois affichages seulement, dans l'ordre photo seule, histogrammes, hautes lumières ;
// - blinking of the areas, one second black, one second visible: an approximation, said on screen. No manual of a camera
//   of the simulator describes it: those of the A6000 and the EOS R50 document no warning in playback, and the Z 6's
//   does not say how its "Highlights" page marks the areas. The guide of the A7 III and the manual of the EOS R5
//   [canon-r5-highlight-alert] do, without a rate (https://cam.start.canon/en/C003/manual/html/UG-05_Playback_0300.html).
//   When the system asks for reduced motion, the areas stay black without blinking;
// - échelle verticale des histogrammes (camera/histogram.ts) ; avec les histogrammes, la photo est réduite pour
//   qu'ils tiennent sous elle, sauf avec la loupe, qui garde un pixel de l'image par pixel de l'écran.
//
// Alerte des zones sous-exposées (version 1.0.135 ; docs/specifications/aides-exposition-viseur.md, livraison 1) : le
// guide du Sony A7 III [sony-a7iii-switching-display-fr] fait clignoter, sur l'affichage de l'histogramme, les zones
// surexposées et sous-exposées ; le manuel de l'EOS R50 ne décrit pas cette alerte, que TutoPhoto montre avec l'EOS R50
// (décision de Julien du 5 décembre 2026, docs/historique.md). Le guide ne donne ni seuil, ni rythme, ni couleur
// (relu le 12 décembre 2026). Choix de TutoPhoto : avec les histogrammes, les zones écrêtées (une couche à 255)
// clignotent en noir et les zones au noir complet (une couche à 0) en blanc, au rythme des hautes lumières ; un pixel
// des deux sortes est en noir. L'affichage « hautes lumières » ne change pas.
//   https://helpguide.sony.net/ilc/1720/v1/fr/contents/TP0001662878.html
//
// Non simulé : les autres pages d'information ; le réglage « Playback display options » du Z 6, qui choisit les pages
// affichées.

import { TONE_CHANNELS, TONE_LEVELS, columnHeights, type PhotoTones, type ToneChannel } from "../camera/histogram";
import { REVIEW_DISPLAYS, type ReviewDisplay, type SettingsStore } from "../camera/settings";
import { t, type MessageKey } from "../texts";

const DISPLAY_KEYS: Record<ReviewDisplay, MessageKey> = {
  photo: "reviewDisplayPhoto",
  histograms: "reviewDisplayHistograms",
  highlights: "reviewDisplayHighlights",
};
const CHANNEL_KEYS: Record<ToneChannel, MessageKey> = {
  luminance: "histogramLuminance",
  red: "histogramRed",
  green: "histogramGreen",
  blue: "histogramBlue",
};
const SVG = "http://www.w3.org/2000/svg";
/** Hauteur du tracé d'un histogramme, en unités du dessin (largeur : une unité par colonne). */
const PLOT_HEIGHT = 100;

export interface ReviewInfoElements {
  review: HTMLElement;
  image: HTMLImageElement;
  /** Zones écrêtées (et, avec les histogrammes, zones au noir complet), placées sur la photo. */
  highlights: HTMLCanvasElement;
  row: HTMLElement;
  button: HTMLButtonElement;
  histograms: HTMLElement;
  clipping: HTMLElement;
  /** Part des pixels au noir complet, avec les histogrammes (alerte des zones sous-exposées). */
  crushed: HTMLElement;
  details: HTMLElement;
  limits: HTMLElement;
  note: HTMLElement;
}

export class ReviewInfo {
  /** Mesures de l'image affichée (photo ou fenêtre de la loupe) ; null : rien à montrer. */
  private tones: PhotoTones | null = null;
  /** L'image affichée est une partie de la photo (loupe). */
  private part = false;
  /** Mesures dont les zones sont dessinées, et avec quelles zones, pour ne pas les redessiner. */
  private drawn: PhotoTones | null = null;
  private drawnShadows = false;
  private readonly plots: { channel: ToneChannel; svg: SVGSVGElement; path: SVGPathElement; caption: HTMLElement }[] = [];

  constructor(
    private readonly el: ReviewInfoElements,
    /** Magasin de réglages (camera/settings.ts) : l'affichage choisi (reviewDisplay). */
    private readonly settings: SettingsStore,
  ) {
    settings.subscribe((changed) => {
      if (changed.has("reviewDisplay")) this.render();
    });
    for (const channel of TONE_CHANNELS) {
      const figure = document.createElement("figure");
      figure.className = `histogram ${channel}`;
      const svg = document.createElementNS(SVG, "svg");
      svg.setAttribute("viewBox", `0 0 ${TONE_LEVELS} ${PLOT_HEIGHT}`);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("role", "img");
      svg.dataset.channel = channel;
      const path = document.createElementNS(SVG, "path");
      svg.append(path);
      const caption = document.createElement("figcaption");
      figure.append(svg, caption);
      el.histograms.append(figure);
      this.plots.push({ channel, svg, path, caption });
    }
    el.button.addEventListener("click", () => this.next());
    // Les zones écrêtées suivent la photo : sa place change avec la fenêtre, le bulletin, la loupe.
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => this.place());
      observer.observe(el.review);
      for (const child of Array.from(el.review.children)) if (child !== el.highlights) observer.observe(child);
    }
    window.addEventListener("resize", () => this.place());
    el.image.addEventListener("load", () => this.place());
    this.render();
  }

  applyTexts(): void {
    this.render();
  }

  /** Image affichée par l'écran de revue : ses mesures, et si c'est une partie de la photo (loupe). Null : rien. */
  show(tones: PhotoTones | null, part = false): void {
    this.tones = tones;
    this.part = part;
    this.render();
  }

  /** Bouton « Infos » : affichage suivant, écrit dans le magasin, qui le mémorise ; l'abonnement redessine. */
  private next(): void {
    const display = REVIEW_DISPLAYS[(REVIEW_DISPLAYS.indexOf(this.settings.get("reviewDisplay")) + 1) % REVIEW_DISPLAYS.length];
    this.settings.set({ reviewDisplay: display });
    // Ce qui vient de s'afficher sous la photo est amené dans l'écran de revue, qui défile.
    if (display !== "photo" && this.tones) {
      const review = this.el.review;
      const last = display === "histograms" ? this.el.crushed : this.el.clipping;
      const bottom = last.getBoundingClientRect().bottom - review.getBoundingClientRect().top + review.scrollTop + 8;
      // La barre collée au bas de l'écran de revue (« Revenir au viseur », « Enregistrer la photo ») couvre le bas de la
      // zone visible : ce qui vient de s'afficher doit tenir au-dessus d'elle (relecture de la version 0.4.10, R2).
      const bar = review.querySelector<HTMLElement>(":scope > .review-actions:last-child");
      const visible = review.clientHeight - (bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0);
      if (bottom > review.scrollTop + visible) review.scrollTop = bottom - visible;
    }
  }

  private render(): void {
    const tr = t;
    const { el, tones } = this;
    el.button.textContent = `${tr("reviewInfo")}\u00a0: ${tr(DISPLAY_KEYS[this.settings.get("reviewDisplay")])}`;
    el.button.title = tr("reviewInfoTitle");
    el.limits.textContent = tr("reviewInfoLimits");
    el.note.textContent = tr("reviewInfoNote");
    for (const plot of this.plots) {
      plot.caption.textContent = tr(CHANNEL_KEYS[plot.channel]);
      plot.svg.setAttribute("aria-label", `${tr("histogramOf")} ${tr(CHANNEL_KEYS[plot.channel])}`);
    }
    // Sans mesures (photo qui n'a pas pu être calculée), ni bouton ni affichage.
    const display = tones ? this.settings.get("reviewDisplay") : "photo";
    el.row.hidden = !tones;
    el.histograms.hidden = display !== "histograms";
    el.clipping.hidden = display === "photo";
    el.crushed.hidden = display !== "histograms";
    el.details.hidden = display === "photo";
    // Avec les histogrammes, la photo est réduite pour qu'ils tiennent sous elle ; pas avec la loupe.
    el.review.classList.toggle("with-histograms", display === "histograms" && !this.part);
    // Avec les histogrammes, les zones écrêtées et les zones au noir complet ; avec les hautes lumières, les premières.
    const shadows = display === "histograms";
    const blinking =
      tones !== null && ((display === "highlights" && tones.mask !== null) || (shadows && (tones.mask !== null || tones.crushedMask !== null)));
    el.highlights.hidden = !blinking;
    if (!tones) return;
    if (display === "histograms") {
      for (const plot of this.plots) this.plot(plot.svg, plot.path, tones.histograms[plot.channel]);
      el.crushed.textContent = this.crushedText(tones);
    }
    if (display !== "photo") el.clipping.textContent = this.clippingText(tones, display === "highlights");
    if (blinking) {
      if (this.drawn !== tones || this.drawnShadows !== shadows) this.draw(tones, shadows);
      this.place();
    }
  }

  /**
   * Tracé d'un histogramme : une marche par colonne, le noir à gauche. Les nombres de pixels sont aussi écrits dans
   * l'attribut data-columns, que lit la routine de test (scripts/test_app.cjs).
   */
  private plot(svg: SVGSVGElement, path: SVGPathElement, columns: Uint32Array): void {
    let d = `M0 ${PLOT_HEIGHT}`;
    columnHeights(columns).forEach((h, i) => (d += `V${(PLOT_HEIGHT * (1 - h)).toFixed(1)}H${i + 1}`));
    path.setAttribute("d", `${d}V${PLOT_HEIGHT}Z`);
    svg.dataset.columns = Array.from(columns).join(",");
  }

  /** « 3,2 % de l'image » : part d'un nombre de pixels dans l'image affichée. */
  private shareText(pixels: number, tones: PhotoTones): string {
    const tr = t;
    const decimal = (value: number) => value.toFixed(1).replace(".", ",");
    const share = (100 * pixels) / (tones.width * tones.height);
    // Une part non nulle ne s'écrit pas « 0,0 % ».
    const value = share < 0.1 ? `${tr("lessThan")} ${decimal(0.1)}` : decimal(share);
    // « percent » commence par une espace insécable (texts.ts, version 0.3.78) : le nombre et son unité ne se séparent
    // pas en fin de ligne.
    return `${value}${tr("percent")} ${tr(this.part ? "clippedOfPart" : "clippedOfImage")}`;
  }

  /** Les zones clignotent, ou restent marquées si le système demande de réduire les animations. */
  private still(): boolean {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /**
   * « Pixels à la valeur maximale sur au moins une couche : 3,2 % de l'image. Ces zones clignotent en noir sur la
   * photo. », ou « Aucun pixel… ». Avec les histogrammes comme avec les hautes lumières, les zones écrêtées clignotent.
   */
  private clippingText(tones: PhotoTones, highlights: boolean): string {
    const tr = t;
    if (tones.clipped === 0) return highlights ? `${tr("clippedNone")}\u00a0: ${tr("clippedNothingBlinks")}` : tr("clippedNone");
    const text = `${tr("clippedShare")}\u00a0: ${this.shareText(tones.clipped, tones)}`;
    return `${text}. ${tr(this.still() ? "clippedStill" : "clippedBlink")}`;
  }

  /** Part des pixels au noir complet, puis la source de l'alerte et son approximation (version 1.0.135). */
  private crushedText(tones: PhotoTones): string {
    const tr = t;
    const text =
      tones.crushed === 0
        ? `${tr("crushedNone")}.`
        : `${tr("crushedShare")}\u00a0: ${this.shareText(tones.crushed, tones)}. ${tr(this.still() ? "crushedStill" : "crushedBlink")}`;
    return `${text} ${tr("crushedSource")}`;
  }

  /**
   * Zones écrêtées en noir opaque, et, avec shadows, zones au noir complet en blanc opaque ; le reste transparent, à la
   * définition de l'image mesurée. Un pixel des deux sortes est en noir.
   */
  private draw(tones: PhotoTones, shadows: boolean): void {
    const canvas = this.el.highlights;
    canvas.width = tones.width;
    canvas.height = tones.height;
    const context = canvas.getContext("2d");
    const mask = tones.mask;
    const crushed = shadows ? tones.crushedMask : null;
    if (!context || (!mask && !crushed)) return;
    const image = context.createImageData(tones.width, tones.height);
    const data = image.data;
    const count = tones.width * tones.height;
    for (let p = 0; p < count; p++) {
      const bit = 1 << (p & 7);
      if (mask && mask[p >> 3] & bit) {
        // Rouge, vert et bleu restent à 0 : seule l'opacité est posée.
        data[p * 4 + 3] = 255;
      } else if (crushed && crushed[p >> 3] & bit) {
        data.fill(255, p * 4, p * 4 + 4);
      }
    }
    context.putImageData(image, 0, 0);
    this.drawn = tones;
    this.drawnShadows = shadows;
  }

  /**
   * Pose les zones écrêtées exactement sur la photo. L'image reste le premier élément de l'écran de revue, sans
   * conteneur (la feuille de style et la loupe en dépendent) : le calque est placé par ses coordonnées dans l'écran
   * de revue, avec lequel il défile.
   */
  private place(): void {
    const { review, image, highlights } = this.el;
    if (highlights.hidden) return;
    const outer = review.getBoundingClientRect();
    const inner = image.getBoundingClientRect();
    const style = highlights.style;
    style.left = `${inner.left - outer.left - review.clientLeft + review.scrollLeft}px`;
    style.top = `${inner.top - outer.top - review.clientTop + review.scrollTop}px`;
    style.width = `${inner.width}px`;
    style.height = `${inner.height}px`;
  }
}
