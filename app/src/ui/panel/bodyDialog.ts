// Bouton et fenêtre « Boîtier de référence » (sortis de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de
// corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Trois boîtiers, un par marque : Nikon
// Z 6, Sony A6000 et Canon EOS R50 (camera/bodies.ts ; décision D4 de Julien, 15 novembre 2026, version 0.3.80).
// Les textes fixes de la fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; les noms des
// boîtiers et la note de leurs capteurs, tirés de BODIES, ici.

import { BODIES, findBody, type Brand } from "../../camera/bodies";
import type { SettingsStore } from "../../camera/settings";
import { t } from "../../texts";
import { openDialog } from "../dialogs";

export interface BodyElements {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
}

export class BodyDialog {
  constructor(
    private readonly el: BodyElements,
    private readonly settings: SettingsStore,
  ) {
    // Les fenêtres s'ouvrent en haut de leur contenu (ui/dialogs.ts ; constat INT-20 de l'audit, version 0.4.10).
    el.button.addEventListener("click", () => openDialog(el.dialog));
    // Le choix s'écrit dans le magasin, qui le mémorise ; l'affichage suit par l'abonnement du panneau.
    for (const input of el.dialog.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      input.addEventListener("change", () => {
        if (input.name === "brand") settings.set({ brand: input.value as Brand });
      });
    }
  }

  /** Bouton et fenêtre : le boîtier choisi, les noms des trois boîtiers, leurs capteurs, le choix coché. */
  update(): void {
    const tr = t;
    const s = this.settings.all();
    const body = findBody(s.brand);
    const mm = (value: number) => String(value).replace(".", ",");
    this.el.button.textContent = body.model;
    this.el.button.title = `${tr("bodyTitle")}\u00a0: ${body.model}`;
    // Les choix nomment le boîtier de chaque marque, d'après BODIES, sans coupure dans le nom.
    for (const b of BODIES) {
      this.el.dialog.querySelector(`#brand-${b.brand}-label`)!.textContent = b.model.replace(/ /g, "\u00a0");
    }
    // Les trois capteurs, pour les comparer. Espaces insécables dans les noms et entre les nombres et leur unité,
    // pour qu'ils ne se coupent pas en fin de ligne.
    const sensors = BODIES.map(
      (b) =>
        `${b.model.replace(/ /g, "\u00a0")}, ${tr(b.format === "ff" ? "fullFrame" : "apsc")} de ${mm(b.sensorWidthMm)}\u00a0×\u00a0${mm(b.sensorHeightMm)}\u00a0mm`,
    ).join("\u202f; ");
    this.el.dialog.querySelector("#sensor-note")!.textContent = `${tr("sensor")}\u00a0: ${sensors}.`;
    for (const input of this.el.dialog.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      input.checked = input.value === s.brand;
    }
  }
}
