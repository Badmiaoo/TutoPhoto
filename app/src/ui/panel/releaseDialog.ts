// Bouton et fenêtre « Mode de déclenchement » (BOI-12 ; sortis de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du
// plan de corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Vue par vue, rafales Continu L,
// Continu H et Continu H (étendu), retardateur ; la cadence de Continu L et le délai du retardateur se choisissent dans
// la fenêtre. Ce que fait le déclencheur de chaque mode : ui/shutter.ts.
// Les textes fixes de la fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; ceux qui disent une
// cadence, ici.

import {
  CL_RATES,
  RELEASE_FPS,
  TIMER_DELAYS,
  type ReleaseKind,
  type SettingsStore,
} from "../../camera/settings";
import { t } from "../../texts";
import { openDialog } from "../dialogs";

export interface ReleaseElements {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
}

export class ReleaseDialog {
  constructor(
    private readonly el: ReleaseElements,
    private readonly settings: SettingsStore,
  ) {
    // Les fenêtres s'ouvrent en haut de leur contenu (ui/dialogs.ts ; constat INT-20 de l'audit, version 0.4.10).
    el.button.addEventListener("click", () => openDialog(el.dialog));
    // Chaque choix s'écrit dans le magasin, qui le mémorise ; l'affichage suit par l'abonnement du panneau.
    for (const input of el.dialog.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input[type=radio], select")) {
      input.addEventListener("change", () => {
        if (input.name === "release") settings.set({ release: input.value as ReleaseKind });
        if (input.name === "clRate") settings.set({ clRate: Number(input.value) });
        if (input.name === "timerDelay") settings.set({ timerDelay: Number(input.value) });
      });
    }
  }

  /** Bouton et fenêtre : le mode choisi et sa cadence, les choix cochés, les listes. */
  update(): void {
    const tr = t;
    const { release, clRate, timerDelay } = this.settings.all();
    const fpsText = (fps: number) => `${String(fps).replace(".", ",")} ${tr("releaseFpsShort")}`;
    const labels: Record<ReleaseKind, string> = {
      single: tr("releaseSingle"),
      cl: `${tr("releaseCL")} · ${fpsText(clRate)}`,
      ch: `${tr("releaseCH")} · ${fpsText(RELEASE_FPS.ch)}`,
      chx: `${tr("releaseCHX")} · ${fpsText(RELEASE_FPS.chx)}`,
      timer: `${tr("releaseTimer")} · ${timerDelay} s`,
    };
    this.el.button.textContent = labels[release];
    this.el.button.title = tr("releaseTitle");
    const dialog = this.el.dialog;
    // Deux choix composent leur nom avec la cadence du mode, qu'une clé de l'attribut data-texte ne donne pas.
    dialog.querySelector("#release-ch-label")!.textContent = `${tr("releaseCH")} (${fpsText(RELEASE_FPS.ch)})`;
    dialog.querySelector("#release-chx-label")!.textContent = `${tr("releaseCHX")} (${fpsText(RELEASE_FPS.chx)})`;
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[type=radio]")) input.checked = input.value === release;
    const rate = dialog.querySelector<HTMLSelectElement>("select[name=clRate]")!;
    const delay = dialog.querySelector<HTMLSelectElement>("select[name=timerDelay]")!;
    rate.replaceChildren(...CL_RATES.map((r) => new Option(fpsText(r), String(r), false, r === clRate)));
    delay.replaceChildren(...TIMER_DELAYS.map((d) => new Option(`${d} s`, String(d), false, d === timerDelay)));
  }
}
