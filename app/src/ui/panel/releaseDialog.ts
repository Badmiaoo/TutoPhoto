// Bouton et fenêtre « Mode d'acquisition » (BOI-12 ; sortis de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du
// plan de corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Les modes de l'EOS R50 depuis
// la version 1.0.126 (camera/settings.ts) : vue par vue, trois rafales à cadence fixe, retardateur, dont le délai se
// choisit dans la fenêtre. Ce que fait le déclencheur de chaque mode : ui/shutter.ts.
// Les textes fixes de la fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; ceux qui disent une
// cadence, ici.

import { RELEASE_FPS, TIMER_DELAYS, type ReleaseKind, type SettingsStore } from "../../camera/settings";
import { simulatorSpaces } from "../../frenchSpaces";
import { t, type MessageKey } from "../../texts";
import { openDialog } from "../dialogs";

/** Rafales : nom du manuel, dans la fenêtre, et forme courte de TutoPhoto, sur le bouton. */
const BURSTS: Record<"cl" | "ch" | "chx", { label: MessageKey; short: MessageKey }> = {
  cl: { label: "releaseCL", short: "releaseCLShort" },
  ch: { label: "releaseCH", short: "releaseCHShort" },
  chx: { label: "releaseCHX", short: "releaseCHXShort" },
};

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
        if (input.name === "timerDelay") settings.set({ timerDelay: Number(input.value) });
      });
    }
  }

  /** Bouton et fenêtre : le mode choisi et sa cadence, les choix cochés, la liste des délais. */
  update(): void {
    const tr = t;
    const { release, timerDelay } = this.settings.all();
    const fpsText = (fps: number) => simulatorSpaces(`${String(fps).replace(".", ",")} ${tr("releaseFpsShort")}`);
    this.el.button.textContent =
      release === "single"
        ? tr("releaseSingle")
        : release === "timer"
          ? `${tr("releaseTimer")} · ${timerDelay}\u00a0s`
          : `${tr(BURSTS[release].short)} · ${fpsText(RELEASE_FPS[release])}`;
    this.el.button.title = tr("releaseTitle");
    const dialog = this.el.dialog;
    // Les rafales composent leur nom avec leur cadence, qu'une clé de l'attribut data-texte ne donne pas.
    for (const kind of ["cl", "ch", "chx"] as const) {
      dialog.querySelector(`#release-${kind}-label`)!.textContent = `${tr(BURSTS[kind].label)} (${fpsText(RELEASE_FPS[kind])})`;
    }
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[type=radio]")) input.checked = input.value === release;
    const delay = dialog.querySelector<HTMLSelectElement>("select[name=timerDelay]")!;
    delay.replaceChildren(...TIMER_DELAYS.map((d) => new Option(`${d} s`, String(d), false, d === timerDelay)));
  }
}
