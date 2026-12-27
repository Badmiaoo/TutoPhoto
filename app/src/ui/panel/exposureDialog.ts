// Indicateur d'exposition et fenêtre « Exposition » qu'il ouvre (BOI-07, BOI-08, MES-04, MES-10, version 0.3.36 ; sortis
// de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de corrections, refonte 7 du rapport d'architecture,
// constat ARC-02 de l'audit). Modes M, A et S, correction d'exposition et ISO auto, avec son plafond et sa vitesse
// minimale ; ce que l'appareil en retient : ui/panel/state.ts et camera/exposureModes.ts.
// Les textes fixes de la fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; ceux qui changent
// avec les réglages, ici.

import { SCALES, isoLabel } from "../../camera/exposure";
import { COMPENSATION_RANGE, type ExposureMode, type ResolvedExposure } from "../../camera/exposureModes";
import { MAX_ISO_FIRST, type SettingsStore } from "../../camera/settings";
import { simulatorSpaces } from "../../frenchSpaces";
import { t } from "../../texts";
import { openDialog } from "../dialogs";
import { chosenExposure, compensationText, dialLabel, limitSentence, modeShort } from "./state";

/** Écart maximal affiché par la cellule, en IL. */
const METER_RANGE = 3;

export interface ExposureElements {
  meterNeedle: HTMLElement;
  /** Valeur de l'indicateur, bouton qui ouvre la fenêtre. */
  meterValue: HTMLElement;
  dialog: HTMLDialogElement;
}

export class ExposureDialog {
  constructor(
    private readonly el: ExposureElements,
    private readonly settings: SettingsStore,
  ) {
    // Les fenêtres s'ouvrent en haut de leur contenu (ui/dialogs.ts ; constat INT-20 de l'audit, version 0.4.10).
    el.meterValue.addEventListener("click", () => openDialog(el.dialog));
    // Chaque choix s'écrit dans le magasin, qui le mémorise ; l'affichage suit par l'abonnement du panneau.
    for (const input of el.dialog.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")) {
      input.addEventListener("change", () => {
        if (input.name === "exposureMode") settings.set({ exposureMode: input.value as ExposureMode });
        if (input.name === "compensation") settings.set({ compensation: Number(input.value) });
        if (input.name === "autoIso") settings.set({ autoIso: (input as HTMLInputElement).checked });
        if (input.name === "maxIso") settings.set({ maxIso: Number(input.value) });
        if (input.name === "minShutter") settings.set({ minShutter: Number(input.value) });
      });
    }
  }

  /** L'indicateur, puis la fenêtre, d'après les réglages retenus par l'appareil. */
  update(resolved: ResolvedExposure): void {
    const tr = t;
    const s = this.settings.all();
    // Indicateur d'exposition : en M, écart à l'exposition visée ; en A et S, il montre la correction.
    const indicator = resolved.indicator;
    const shown = Math.max(-METER_RANGE, Math.min(METER_RANGE, indicator));
    this.el.meterNeedle.style.left = `${((shown + METER_RANGE) / (2 * METER_RANGE)) * 100}%`;
    this.el.meterNeedle.classList.toggle("flashing", resolved.flashing !== null);
    const sign = indicator > 0.05 ? "+" : indicator < -0.05 ? "−" : "";
    const amount = Math.abs(indicator).toFixed(1);
    const correction = s.compensation !== 0 ? ` · ${tr("compensationShort")} ${compensationText(s.compensation)}` : "";
    const meterText = simulatorSpaces(`${modeShort(s.exposureMode)} · ${sign}${amount.replace(".", ",")} ${tr("meterUnit")}${correction}`);
    this.el.meterValue.textContent = meterText;
    this.el.meterValue.classList.toggle("flashing", resolved.flashing !== null);
    // Nom accessible : le texte affiché, puis ce que le bouton ouvre (constat INT-15 de l'audit, version 0.4.7) ; avant,
    // son nom était sa seule valeur. L'infobulle garde l'aide, écrite aussi dans la fenêtre « Exposition » (INT-09).
    this.el.meterValue.setAttribute("aria-label", `${meterText}\u00a0: ${tr("exposureButtonName")}`);
    this.el.meterValue.title = `${tr("exposureButtonTitle")}. ${tr("meterHelp")}${resolved.flashing ? ` ${limitSentence(s, resolved)}` : ""}`;
    this.updateDialog(resolved);
  }

  /** Fenêtre « Exposition » : mode, correction, ISO auto. */
  private updateDialog(resolved: ResolvedExposure): void {
    const tr = t;
    const dialog = this.el.dialog;
    const s = this.settings.all();
    // Ce que dit l'indicateur, et la phrase du clignotement tant qu'il dure, sont écrits dans la fenêtre que le bouton de
    // l'indicateur ouvre, au doigt et au clavier, et plus seulement dans son infobulle (constat INT-09 de l'audit,
    // version 0.4.7) : l'aide par l'attribut data-texte de la page, la phrase ici. La phrase n'est réécrite que quand
    // elle change : elle est dans une zone vivante.
    const limit = dialog.querySelector<HTMLElement>("#exposure-limit")!;
    const sentence = limitSentence(s, resolved);
    if (limit.textContent !== sentence) limit.textContent = sentence;
    limit.hidden = sentence === "";
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[name=exposureMode]")) input.checked = input.value === s.exposureMode;
    dialog.querySelector<HTMLInputElement>("input[name=autoIso]")!.checked = s.autoIso;
    const unit = tr("meterUnit");
    const compensation = dialog.querySelector<HTMLSelectElement>("select[name=compensation]")!;
    const steps = Array.from({ length: 2 * COMPENSATION_RANGE + 1 }, (_, k) => COMPENSATION_RANGE - k);
    compensation.replaceChildren(...steps.map((c) => new Option(`${compensationText(c)} ${unit}`, String(c), false, c === s.compensation)));
    const maxIso = dialog.querySelector<HTMLSelectElement>("select[name=maxIso]")!;
    const isoSteps = Array.from({ length: SCALES.iso - MAX_ISO_FIRST }, (_, k) => MAX_ISO_FIRST + k);
    maxIso.replaceChildren(...isoSteps.map((i) => new Option(`ISO ${isoLabel(i)}`, String(i), false, i === s.maxIso)));
    maxIso.disabled = !s.autoIso;
    const minShutter = dialog.querySelector<HTMLSelectElement>("select[name=minShutter]")!;
    // Du plus rapide au plus lent, comme la liste du Z 6 (« from 1/4000 s to 30 s »).
    const shutterSteps = Array.from({ length: SCALES.shutter }, (_, k) => SCALES.shutter - 1 - k);
    const chosen = chosenExposure(s);
    minShutter.replaceChildren(
      ...shutterSteps.map((k) => new Option(dialLabel("shutter", { ...chosen, shutter: k }, s.focalIndex), String(k), false, k === s.minShutter)),
    );
    minShutter.disabled = !s.autoIso;
  }
}
