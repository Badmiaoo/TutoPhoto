// État du panneau du boîtier (sorti de ui/cameraPanel.ts à la version 0.4.21 : Sujet 52 du plan de corrections,
// refonte 7 du rapport d'architecture, constat ARC-02 de l'audit). Des fonctions des réglages du magasin
// (camera/settings.ts), sans page ni rendu : ce que l'appareil retient selon le mode, la correction et l'ISO auto
// (camera/exposureModes.ts), les libellés des molettes, le résumé de la photo, la phrase du clignotement, ce que montre
// l'aperçu dans le viseur, et les réglages courants que lit la photo.
// Exposition (BOI-07, BOI-08, MES-04, MES-10, version 0.3.36) : modes M, A et S, correction d'exposition et ISO auto ;
// l'appareil choisit ce que le mode lui laisse, et tout le reste (viseur, bruit, profondeur de champ, photo) suit ses
// réglages.

import { BODY, type Body } from "../../camera/bodies";
import {
  FOCAL_LENGTHS,
  SCALES,
  apertureLabel,
  apertureValue,
  isoLabel,
  isoValue,
  shutterLabel,
  shutterSeconds,
  type ExposureSettings,
} from "../../camera/exposure";
import { resolveExposure, type ResolvedExposure } from "../../camera/exposureModes";
import type { Settings } from "../../camera/settings";
import type { Frame } from "../../camera/viewfinder";
import { t } from "../../texts";

/** Les quatre molettes du panneau. */
export type Dial = "aperture" | "shutter" | "iso" | "focal";

/** Réglages courants, pour la photo calculée. */
export interface CurrentSettings {
  body: Body;
  focalMm: number;
  aperture: number;
  shutterSeconds: number;
  iso: number;
  exposure: number;
  frame: Frame;
  /** Réglages tels qu'affichés : « M · f/8 · 1/100 s · ISO 100 · 50 mm ». */
  summary: string;
  /** Libellés des réglages retenus, un par un : « f/8 », « 1/100 s », « ISO 100 », « 50 mm ». */
  labels: { aperture: string; shutter: string; iso: string; focal: string };
}

/** Ouverture, vitesse et ISO choisis avec les molettes ; l'appareil peut en changer certains (resolvedExposure). */
export function chosenExposure(s: Settings): ExposureSettings {
  return { aperture: s.aperture, shutter: s.shutter, iso: s.iso };
}

/**
 * Réglages retenus par l'appareil, selon le mode, la correction et l'ISO auto, pour une scène de luminosité sceneEv100
 * (scene.ts, PARK.ev100 ; version 0.4.22).
 */
export function resolvedExposure(s: Settings, sceneEv100: number): ResolvedExposure {
  return resolveExposure(
    {
      mode: s.exposureMode,
      chosen: chosenExposure(s),
      compensation: s.compensation,
      autoIso: s.autoIso,
      maxIso: s.maxIso,
      minShutter: s.minShutter,
    },
    sceneEv100,
  );
}

/** Correction en IL, avec un chiffre après la virgule, comme l'affiche le Z 6 (« ±0.0 »). */
export function compensationText(thirds: number): string {
  const value = (Math.abs(thirds) / 3).toFixed(1);
  const sign = thirds > 0 ? "+" : thirds < 0 ? "−" : "±";
  return `${sign}${value.replace(".", ",")}`;
}

/**
 * Libellé d'un réglage retenu par l'appareil (ou choisi, pour les listes de la fenêtre « Exposition ») ; la focale est
 * celle du cran focalIndex de l'objectif.
 */
export function dialLabel(dial: Dial, settings: ExposureSettings, focalIndex: number): string {
  const decimal = (text: string) => text.replace(".", ",");
  switch (dial) {
    case "aperture":
      // Ouverture écrite avec le point, comme dans les fiches (« f/5.6 », décision D5 de Julien, 15 novembre 2026).
      return `f/${apertureLabel(settings.aperture)}`;
    case "shutter": {
      const label = shutterLabel(settings.shutter);
      return label.includes("/") ? `${label} s` : `${decimal(label)} s`;
    }
    case "iso":
      return isoLabel(settings.iso);
    case "focal":
      return `${FOCAL_LENGTHS[focalIndex]} mm`;
  }
}

/**
 * Réglage que change un appui sur un bouton de molette : delta vaut −1 pour « − », +1 pour « + ». Rien ({}) sur la
 * molette que règle l'appareil : l'ouverture en S, la vitesse en A.
 */
export function dialStep(s: Settings, dial: Dial, delta: number): Partial<Settings> {
  const clamp = (value: number, size: number) => Math.min(size - 1, Math.max(0, value));
  switch (dial) {
    case "aperture":
      return s.exposureMode === "S" ? {} : { aperture: clamp(s.aperture + delta, SCALES.aperture) };
    case "shutter":
      // L'échelle des vitesses va de 30 s à 1/4000 s : « + » va vers la vitesse plus rapide (issue #275).
      return s.exposureMode === "A" ? {} : { shutter: clamp(s.shutter + delta, SCALES.shutter) };
    case "iso":
      return { iso: clamp(s.iso + delta, SCALES.iso) };
    case "focal":
      return { focalIndex: clamp(s.focalIndex + delta, FOCAL_LENGTHS.length) };
  }
}

/** Lettre du mode d'exposition affichée, celle de l'EOS R50 : M, Av ou Tv (texts.ts). */
export function modeShort(mode: Settings["exposureMode"]): string {
  return t(mode === "A" ? "modeAShort" : mode === "S" ? "modeSShort" : "modeMShort");
}

/** « Av · f/4 · 1/200 s · ISO 100 (auto) · corr. +1,0 IL · 50 mm ». */
export function exposureSummary(s: Settings, resolved: ResolvedExposure): string {
  const tr = t;
  const label = (dial: Dial) => dialLabel(dial, resolved.settings, s.focalIndex);
  const iso = `ISO ${label("iso")}${s.autoIso ? ` (${tr("setByCamera")})` : ""}`;
  const parts = [modeShort(s.exposureMode), label("aperture"), label("shutter"), iso];
  if (s.compensation !== 0) parts.push(`${tr("compensationShort")} ${compensationText(s.compensation)} ${tr("meterUnit")}`);
  parts.push(label("focal"));
  return parts.join(" · ");
}

/** Pourquoi la vitesse (A) ou l'ouverture (S) clignote : trop ou pas assez de lumière. */
export function limitText(s: Settings, resolved: ResolvedExposure): string {
  return t(resolved.offset - s.compensation / 3 > 0 ? "tooBright" : "tooDark");
}

/** « La vitesse d'obturation clignote : la photo sera surexposée. » */
export function limitSentence(s: Settings, resolved: ResolvedExposure): string {
  if (!resolved.flashing) return "";
  return `${t(resolved.flashing === "shutter" ? "limitShutter" : "limitAperture")}\u00a0: ${limitText(s, resolved)}.`;
}

/**
 * Ce que montre l'aperçu dans le viseur (décision du 9 novembre 2026) : un effet est montré quand l'interrupteur général
 * et le sien sont en marche. Coupé, le viseur reste correctement exposé et sans bruit ; la photo garde toujours tous les
 * effets.
 */
export function previewShows(s: Settings): { brightness: boolean; noise: boolean; depthOfField: boolean; balance: boolean } {
  return {
    brightness: s.previewAll && s.previewBrightness,
    noise: s.previewAll && s.previewNoise,
    depthOfField: s.previewAll && s.previewDepthOfField,
    balance: s.previewAll && s.previewBalance,
  };
}

/**
 * Réglages courants pour la photo : ceux que retient l'appareil dans une scène de luminosité sceneEv100, avec le
 * boîtier, la focale et le cadre du viseur.
 */
export function currentSettings(s: Settings, frame: Frame, sceneEv100: number): CurrentSettings {
  const resolved = resolvedExposure(s, sceneEv100);
  const label = (dial: Dial) => dialLabel(dial, resolved.settings, s.focalIndex);
  return {
    body: BODY,
    focalMm: FOCAL_LENGTHS[s.focalIndex],
    aperture: apertureValue(resolved.settings.aperture),
    shutterSeconds: shutterSeconds(resolved.settings.shutter),
    iso: isoValue(resolved.settings.iso),
    exposure: 2 ** resolved.offset,
    frame,
    summary: exposureSummary(s, resolved),
    labels: {
      aperture: label("aperture"),
      shutter: label("shutter"),
      iso: `ISO ${label("iso")}`,
      focal: label("focal"),
    },
  };
}
