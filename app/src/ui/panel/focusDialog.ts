// Bouton et fenêtre « Mise au point », consigne sous le viseur, pastille et repère dans le viseur (sortis de
// ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de corrections, refonte 7 du rapport d'architecture,
// constat ARC-02 de l'audit). Décisions du 9 novembre 2026 (camera/autofocus.ts) : mode AF-S ou AF-C (MAP-04) et mode
// de zone AF (MAP-05, MAP-09), point sélectif, zone large (S) ou (L), ou zone automatique avec la détection des visages
// et des yeux (réglage a4 du Z 6), choisis dans la fenêtre « Mise au point ». Le viseur indique le mode, la zone et la
// distance ; le repère passe au vert quand la distance est verrouillée, comme le point AF du Nikon Z 6
// [nikon-z6-focus]. Où sont le point et la zone : ui/panel/view.ts.
// Les textes fixes de la fenêtre sont posés par l'attribut data-texte de la page (ui/pageTexts.ts) ; la note de la
// loupe, qui reprend son aide, et ceux qui changent avec les réglages et l'autofocus, ici.

import type { Autofocus } from "../../camera/autofocus";
import type { Detection } from "../../camera/faces";
import type { AreaMode, FocusMode, SettingsStore } from "../../camera/settings";
import { t, type MessageKey } from "../../texts";
import { openDialog } from "../dialogs";

const AREA_KEYS: Record<AreaMode, { label: MessageKey; short: MessageKey }> = {
  point: { label: "areaPoint", short: "areaPointShort" },
  wideS: { label: "areaWideS", short: "areaWideSShort" },
  wideL: { label: "areaWideL", short: "areaWideLShort" },
  auto: { label: "areaAuto", short: "areaAutoShort" },
};
const TARGET_KEYS: Record<"eye" | "face" | "nearest" | "point", MessageKey> = {
  eye: "targetEye",
  face: "targetFace",
  nearest: "targetNearest",
  point: "targetPoint",
};

export interface FocusElements {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
  /** Pastille du viseur : mode, zone, ce que vise la zone automatique, distance et verrou. */
  badge: HTMLElement;
  /** Repère du point de mise au point dans le viseur. */
  marker: HTMLElement;
  /** Consigne sous le viseur : une phrase par mode de mise au point. */
  hint: HTMLElement;
}

export class FocusDialog {
  constructor(
    private readonly el: FocusElements,
    private readonly settings: SettingsStore,
  ) {
    // Les fenêtres s'ouvrent en haut de leur contenu (ui/dialogs.ts ; constat INT-20 de l'audit, version 0.4.10).
    el.button.addEventListener("click", () => openDialog(el.dialog));
    // Chaque choix s'écrit dans le magasin, qui le mémorise ; l'affichage suit par l'abonnement du panneau.
    for (const input of el.dialog.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      input.addEventListener("change", () => {
        if (input.name === "focusMode") settings.set({ focusMode: input.value as FocusMode });
        if (input.name === "areaMode") settings.set({ areaMode: input.value as AreaMode });
        if (input.name === "detection") settings.set({ detection: input.value as Detection });
      });
    }
  }

  /**
   * Bouton et fenêtre « Mise au point », consigne sous le viseur, pastille dans le viseur (mode, zone, distance, verrou)
   * et repère, d'après les réglages et l'autofocus ; la pastille reste masquée tant que l'autofocus n'est pas créé.
   */
  update(autofocus: Autofocus | null): void {
    const tr = t;
    const { focusMode, areaMode, detection } = this.settings.all();
    const single = focusMode === "single";
    const short = tr(single ? "afSingleShort" : "afContinuousShort");
    const areaShort = tr(AREA_KEYS[areaMode].short);
    const afText = `${short} · ${areaShort}`;
    this.el.button.textContent = afText;
    this.el.button.title = tr("afTitle");
    // Nom accessible : le texte affiché d'abord (constat INT-15 de l'audit, version 0.4.7 ; avant, « Mise au point :
    // AF-S : AF ponctuel, AF point sélectif » pour le texte « AF-S · Point », noms du Z 6 jusqu'à la version 1.0.125).
    const afName = tr("afButtonName")
      .replace("{mode}", tr(single ? "afSingleName" : "afContinuousName"))
      .replace("{area}", tr(AREA_KEYS[areaMode].label));
    this.el.button.setAttribute("aria-label", `${afText}\u00a0: ${afName}`);
    const dialog = this.el.dialog;
    // La loupe grossit autour du point de mise au point : son aide est écrite dans cette fenêtre, et plus seulement dans
    // l'infobulle de son bouton (constat INT-09 de l'audit, version 0.4.7). Elle compose deux clés, ce que l'attribut
    // data-texte de la page ne fait pas.
    const loupeHelp = tr("loupeHelp");
    dialog.querySelector("#af-loupe-note")!.textContent = `${tr("loupeNoteLead")} ${loupeHelp.charAt(0).toLowerCase()}${loupeHelp.slice(1)}`;
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[type=radio]")) {
      const current = input.name === "focusMode" ? focusMode : input.name === "areaMode" ? areaMode : detection;
      input.checked = input.value === current;
      if (input.name === "detection") input.disabled = areaMode !== "auto";
    }
    // Les deux phrases de la consigne, posées l'une sur l'autre : celle du mode qui n'est pas choisi est invisible et
    // retirée des technologies d'assistance, et la consigne garde la hauteur de la plus longue (constat INT-04 de
    // l'audit, version 0.4.10).
    const hints = [
      ["#focus-hint-single", "focusHintSingle", single],
      ["#focus-hint-continuous", "focusHint", !single],
    ] as const;
    for (const [selector, key, shown] of hints) {
      const span = this.el.hint.querySelector<HTMLElement>(selector)!;
      span.textContent = tr(key);
      if (shown) span.removeAttribute("aria-hidden");
      else span.setAttribute("aria-hidden", "true");
    }
    const af = autofocus;
    this.el.badge.hidden = !af;
    if (!af) return;
    const locked = af.locked();
    const meters = af.distance().toFixed(1);
    // Espace insécable avant l'unité : « 6,2 » et « m » se coupaient en fin de ligne (écran de 320 px, version 1.0.126).
    const distance = `${meters.replace(".", ",")}\u00a0m`;
    // Zone automatique : ce sur quoi l'appareil a fait le point (œil, visage, sujet le plus proche, point touché).
    const target = areaMode === "auto" ? af.target() : null;
    const what = target ? `${tr(TARGET_KEYS[target.kind])} · ` : "";
    const text = `${short} · ${areaShort} · ${what}${locked ? `${tr("lockedAt")} ` : ""}${distance}`;
    if (this.el.badge.textContent !== text) this.el.badge.textContent = text;
    this.el.marker.classList.toggle("locked", locked);
    // Visage ou œil détecté : repère ambre, comme sur le Z 6 ; vert une fois la distance verrouillée en One-Shot.
    this.el.marker.classList.toggle("detected", !locked && (target?.kind === "eye" || target?.kind === "face"));
  }
}
