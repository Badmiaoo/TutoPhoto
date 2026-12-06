// Bouton et fenêtre « Boîtier simulé » (sortis de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de
// corrections, refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Un seul boîtier, avec le capteur
// APS-C du Canon EOS R50 (camera/bodies.ts ; règle de Julien du 5 décembre 2026, version 1.0.125) ; jusqu'à la
// version 1.0.124, la fenêtre « Boîtier de référence » en proposait trois, un par marque. Les textes fixes de la
// fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; le nom du boîtier et la note de son
// capteur, tirés de BODY, ici.

import { BODY } from "../../camera/bodies";
import { t } from "../../texts";
import { openDialog } from "../dialogs";

export interface BodyElements {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
}

export class BodyDialog {
  constructor(private readonly el: BodyElements) {
    // Les fenêtres s'ouvrent en haut de leur contenu (ui/dialogs.ts ; constat INT-20 de l'audit, version 0.4.10).
    el.button.addEventListener("click", () => openDialog(el.dialog));
  }

  /** Bouton et fenêtre : le nom du boîtier et son capteur. */
  update(): void {
    const tr = t;
    const mm = (value: number) => String(value).replace(".", ",");
    this.el.button.textContent = BODY.model;
    this.el.button.title = `${tr("bodyTitle")}\u00a0: ${BODY.model}`;
    // Espaces insécables dans le nom et entre les nombres et leur unité, pour qu'ils ne se coupent pas en fin de ligne.
    const megapixels = String(Math.round(BODY.effectivePixels / 100000) / 10).replace(".", ",");
    this.el.dialog.querySelector("#sensor-note")!.textContent =
      `${tr("sensor")}\u00a0: ${BODY.model.replace(/ /g, "\u00a0")}, ${tr("apsc")} de ${mm(BODY.sensorWidthMm)}\u00a0×\u00a0${mm(BODY.sensorHeightMm)}\u00a0mm, ${megapixels}\u00a0millions de pixels.`;
  }
}
