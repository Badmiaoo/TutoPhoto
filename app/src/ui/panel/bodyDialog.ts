// Bouton et fenêtre « Boîtier simulé » (sortis de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de
// corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Un seul boîtier, avec le capteur
// APS-C du Canon EOS R50 (camera/bodies.ts ; règle de Julien du 5 décembre 2026, version 1.0.125) ; jusqu'à la
// version 1.0.124, la fenêtre « Boîtier de référence » en proposait trois, un par marque. Les textes fixes de la
// fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; le nom du boîtier et la note de son
// capteur, tirés de BODY, ici. Depuis la version 1.0.127, la fenêtre choisit aussi les noms affichés, ceux de Canon, de
// Nikon ou, depuis la version 1.0.128, de Sony (camera/settings.ts, réglage names) ; main.ts refait alors tous les textes.

import { BODY } from "../../camera/bodies";
import { NAME_BRANDS, type NameBrand, type SettingsStore } from "../../camera/settings";
import { simulatorSpaces } from "../../frenchSpaces";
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
    // Le choix s'écrit dans le magasin, qui le mémorise.
    for (const input of el.dialog.querySelectorAll<HTMLInputElement>("input[name=names]")) {
      input.addEventListener("change", () => {
        if ((NAME_BRANDS as readonly string[]).includes(input.value)) settings.set({ names: input.value as NameBrand });
      });
    }
  }

  /** Bouton et fenêtre : le nom du boîtier et son capteur, les noms choisis. */
  update(): void {
    const names = this.settings.get("names");
    for (const input of this.el.dialog.querySelectorAll<HTMLInputElement>("input[name=names]")) input.checked = input.value === names;
    const tr = t;
    const mm = (value: number) => String(value).replace(".", ",");
    this.el.button.textContent = simulatorSpaces(BODY.model);
    this.el.button.title = simulatorSpaces(`${tr("bodyTitle")}\u00a0: ${BODY.model}`);
    // Espaces insécables dans le nom et entre les nombres et leur unité, pour qu'ils ne se coupent pas en fin de ligne.
    const megapixels = String(Math.round(BODY.effectivePixels / 100000) / 10).replace(".", ",");
    this.el.dialog.querySelector("#sensor-note")!.textContent =
      `${tr("sensor")}\u00a0: ${BODY.model.replace(/ /g, "\u00a0")}, ${tr("apsc")} de ${mm(BODY.sensorWidthMm)}\u00a0×\u00a0${mm(BODY.sensorHeightMm)}\u00a0mm, ${megapixels}\u00a0millions de pixels.`;
  }
}
