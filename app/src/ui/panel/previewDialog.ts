// Bouton et fenêtre « Aperçu », pastille du viseur (sortis de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de
// corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Aperçu dans le viseur (décision du
// 9 novembre 2026) : un interrupteur général et un par effet (luminosité, bruit, profondeur de champ, indicateur
// d'équilibre), en marche par défaut ; ce que chacun montre : ui/panel/state.ts, previewShows. La grille de cadrage se
// choisit aussi dans cette fenêtre (ui/panel/view.ts).
// Les textes fixes de la fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; le bouton et la
// pastille, ici.

import { isGridKind } from "../../camera/viewfinder";
import type { SettingKey, Settings, SettingsStore } from "../../camera/settings";
import { t } from "../../texts";
import { openDialog } from "../dialogs";
import { previewShows } from "./state";

/** Interrupteurs de l'aperçu dans le viseur : valeur de la case de la fenêtre « Aperçu », et le réglage qu'elle coche. */
const PREVIEW_SWITCHES = {
  all: "previewAll",
  brightness: "previewBrightness",
  noise: "previewNoise",
  depthOfField: "previewDepthOfField",
  balance: "previewBalance",
} as const satisfies Record<string, SettingKey>;
type PreviewSwitch = keyof typeof PREVIEW_SWITCHES;

export interface PreviewElements {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
  /** Rappel dans le viseur de ce que l'aperçu ne montre pas. */
  badge: HTMLElement;
}

export class PreviewDialog {
  constructor(
    private readonly el: PreviewElements,
    private readonly settings: SettingsStore,
  ) {
    // Les fenêtres s'ouvrent en haut de leur contenu (ui/dialogs.ts ; constat INT-20 de l'audit, version 0.4.10).
    el.button.addEventListener("click", () => openDialog(el.dialog));
    // Chaque choix s'écrit dans le magasin, qui le mémorise ; l'affichage suit par l'abonnement du panneau.
    for (const input of el.dialog.querySelectorAll<HTMLInputElement>("input[type=checkbox]")) {
      input.addEventListener("change", () => {
        settings.set({ [PREVIEW_SWITCHES[input.value as PreviewSwitch]]: input.checked } as Partial<Settings>);
      });
    }
    for (const input of el.dialog.querySelectorAll<HTMLInputElement>("input[name=grid]")) {
      input.addEventListener("change", () => {
        if (isGridKind(input.value)) settings.set({ grid: input.value });
      });
    }
  }

  /** Bouton, cases cochées, grille choisie, et rappel dans le viseur de ce qui n'est pas montré. */
  update(): void {
    const tr = t;
    const dialog = this.el.dialog;
    this.el.button.textContent = tr("previewButton");
    this.el.button.title = tr("previewTitle");
    const s = this.settings.all();
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[type=checkbox]")) {
      input.checked = s[PREVIEW_SWITCHES[input.value as PreviewSwitch]];
      if (input.value !== "all") input.disabled = !s.previewAll;
    }
    // La grille ne dépend pas de l'interrupteur général : il ne la grise pas, et elle ne compte pas dans le rappel.
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[name=grid]")) input.checked = input.value === s.grid;
    const shows = previewShows(s);
    const hidden: string[] = [];
    if (!shows.brightness) hidden.push(tr("previewBrightnessShort"));
    if (!shows.noise) hidden.push(tr("previewNoiseShort"));
    if (!shows.depthOfField) hidden.push(tr("previewDepthOfFieldShort"));
    if (!shows.balance) hidden.push(tr("previewBalanceShort"));
    this.el.badge.hidden = hidden.length === 0;
    // Tout l'aperçu coupé : le rappel seul, sans la liste, qui faisait quatre lignes sur un téléphone ; le détail reste
    // dans la fenêtre « Aperçu » (constat INT-11 de l'audit, version 0.4.10).
    if (hidden.length === 4) {
      this.el.badge.textContent = tr("previewOff");
      return;
    }
    const list = hidden.length > 1 ? `${hidden.slice(0, -1).join(", ")}${tr("and")}${hidden[hidden.length - 1]}` : hidden.join("");
    this.el.badge.textContent = `${tr("previewOff")}\u00a0: ${list}`;
  }
}
