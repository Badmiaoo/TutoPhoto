// Défis des situations jouables (les trois de la V1 minimale, puis SIT-V2-02 depuis la version 1.0.130) et bulletin de la
// photo dans l'écran de revue (camera/bulletin.ts).
// Le défi se choisit dans la fenêtre « Défis » de l'en-tête ; le bulletin s'affiche sous chaque photo, défi ou non.

import { BACKDROP_ID, CHALLENGES, sameDistance, type Bulletin, type ChallengeId, type Criterion } from "../camera/bulletin";
import { sensorMmToPixels } from "../camera/optics";
import { challengeButtonText } from "./challengeButton";
import { openDialog } from "./dialogs";
import { simulatorSpaces } from "../frenchSpaces";
import { t, type MessageKey } from "../texts";
import type { ThingNames } from "../scene";

const STORAGE_KEY = "tutophoto.defi";

/**
 * Titres des notions à revoir, repris du référentiel (data/referentiel). scripts/validate.py les compare à data/ et lit
 * la table ligne à ligne : une entrée par ligne, « "EXP-04": "Titre", », et « }; » seul pour finir (version 0.3.83).
 */
const NOTION_TITLES: Record<string, string> = {
  "BOI-08": "Priorité à la vitesse",
  "BOI-12": "Modes d'entraînement",
  "MAP-04": "AF ponctuel ou continu",
  "MAP-05": "Modes de zone AF",
  "MAP-06": "Collimateurs",
  "MAP-08": "Mémorisation AF, mise au point puis recadrage",
  "MAP-09": "Détection des yeux et des sujets",
  "MES-04": "Correction d'exposition",
  "MES-09": "Posemètre en manuel",
  "MES-10": "ISO auto",
  "MVT-01": "Figer le mouvement",
  "MVT-02": "Flou de bougé",
  "NET-01": "Profondeur de champ",
  "NET-06": "Distance sujet-fond",
  "OPT-06": "Perspective",
};

// Titre et but de chaque défi, clés de texts.ts. scripts/validate.py lit cette table ligne à ligne, comme NOTION_TITLES,
// et contrôle que le titre de chaque défi est celui de sa situation dans data/situations.yaml (version 0.3.83).
const CHALLENGE_KEYS: Record<ChallengeId, { title: MessageKey; goal: MessageKey }> = {
  "SIT-01": { title: "challenge01Title", goal: "challenge01Goal" },
  "SIT-05": { title: "challenge05Title", goal: "challenge05Goal" },
  "SIT-06": { title: "challenge06Title", goal: "challenge06Goal" },
  "SIT-V2-02": { title: "challengeV202Title", goal: "challengeV202Goal" },
  "SIT-28": { title: "challenge28Title", goal: "challenge28Goal" },
};

const CRITERION_KEYS: Record<Criterion["key"], MessageKey> = {
  eyeSharp: "critEyeSharp",
  backgroundBlurred: "critBackgroundBlurred",
  groupSharp: "critGroupSharp",
  runnerInFrame: "critDogInFrame",
  runnerSharp: "critDogSharp",
  runnerFrozen: "critDogFrozen",
  exposure: "critExposure",
  focalPair: "critFocalPair",
  sameSize: "critSameSize",
  eyeSharpBoth: "critEyeSharpBoth",
  timer: "critTimer",
  youInFrame: "critYouInFrame",
  youSharp: "critYouSharp",
};

interface ChallengeElements {
  button: HTMLButtonElement;
  dialog: HTMLDialogElement;
}

/** Fenêtre « Défis » : aucun défi (entraînement libre) ou un défi par situation. */
export class ChallengePicker {
  private active: ChallengeId | null = null;

  constructor(
    private readonly el: ChallengeElements,
    /** Appelée au départ et à chaque choix, avec le défi choisi (main.ts : Sophia tient la pose dans SIT-V2-02). */
    private readonly onChange: (id: ChallengeId | null) => void = () => undefined,
  ) {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (CHALLENGES.includes(saved as ChallengeId)) this.active = saved as ChallengeId;
    } catch {
      // Stockage indisponible : pas de défi.
    }
    // Défi choisi depuis la fiche d'une situation (« Jouer le défi » : simulateur/?defi=SIT-05) : il est retenu
    // comme un défi choisi dans la fenêtre, puis le paramètre est retiré de l'adresse (constat COD-03 de l'audit,
    // version 0.3.72). Il vaut pour l'arrivée ; ensuite, c'est le choix mémorisé qui vaut, et un rechargement
    // de la page ne remet plus le défi de l'adresse par-dessus un choix fait dans la fenêtre.
    const url = new URL(window.location.href);
    const fromUrl = url.searchParams.get("defi");
    let remembered = !CHALLENGES.includes(fromUrl as ChallengeId);
    if (!remembered) {
      this.active = fromUrl as ChallengeId;
      try {
        window.localStorage.setItem(STORAGE_KEY, this.active);
        remembered = true;
      } catch {
        // Sans stockage, le choix vaut pour la page en cours, et le paramètre reste dans l'adresse : un
        // rechargement redonne le défi de l'arrivée.
      }
    }
    if (remembered && url.searchParams.has("defi")) {
      // Un défi inconnu est retiré aussi : il n'a rien choisi. Les autres paramètres et l'ancre restent.
      url.searchParams.delete("defi");
      try {
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      } catch {
        // Adresse non modifiable : le défi de l'adresse revient au rechargement, comme avant.
      }
    }
    el.button.addEventListener("click", () => openDialog(el.dialog));
    for (const input of el.dialog.querySelectorAll<HTMLInputElement>("input[name=challenge]")) {
      input.addEventListener("change", () => this.choose(input.value === "none" ? null : (input.value as ChallengeId)));
    }
    this.update();
    this.onChange(this.active);
  }

  /** Défi choisi, ou null pour l'entraînement libre : mémorisé, affiché, puis annoncé (onChange). */
  choose(id: ChallengeId | null): void {
    this.active = id;
    try {
      window.localStorage.setItem(STORAGE_KEY, id ?? "none");
    } catch {
      // Sans stockage, le choix vaut pour la page en cours.
    }
    this.update();
    this.onChange(this.active);
  }

  current(): ChallengeId | null {
    return this.active;
  }

  applyTexts(): void {
    this.update();
  }

  private update(): void {
    const tr = t;
    this.el.button.textContent = challengeButtonText(this.active);
    // The tooltip links the short name to the window, the report and the fiche, which give the identifier and the title.
    this.el.button.title = this.active ? `${this.active} · ${tr(CHALLENGE_KEYS[this.active].title)}` : "";
    const dialog = this.el.dialog;
    for (const id of CHALLENGES) {
      const label = dialog.querySelector(`#challenge-${id}-label`)!;
      // Le titre se sépare du but par un tiret : celui de SIT-V2-02 contient déjà un deux-points (version 1.0.130).
      label.textContent = `${id} · ${tr(CHALLENGE_KEYS[id].title)} — ${tr(CHALLENGE_KEYS[id].goal)}`;
    }
    // Trois boutons « Fiche » : chacun son nom, le texte affiché puis la situation (constat INT-19 de l'audit, point 7,
    // version 0.4.7).
    for (const button of dialog.querySelectorAll<HTMLButtonElement>(".fiche-open")) {
      button.textContent = tr("ficheOpen");
      button.setAttribute("aria-label", tr("ficheOpenNamed").replace("{id}", button.dataset.fiche ?? ""));
    }
    for (const input of dialog.querySelectorAll<HTMLInputElement>("input[name=challenge]")) {
      input.checked = input.value === (this.active ?? "none");
    }
  }
}

/** Bouton qui ouvre une fiche par-dessus le simulateur (ui/ficheDialog.ts). */
function ficheButton(id: string, label: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "fiche-link";
  button.dataset.fiche = id;
  button.textContent = label;
  return button;
}

/**
 * Bulletin d'une vue : exposition, zone nette, bruit au point visé mesuré sur la photo (camera/bulletin.ts, noiseAtAim ;
 * version 0.4.20), sujets en mouvement, puis le défi et les notions à revoir. La ligne du bruit porte aussi, pour la
 * routine de test (scripts/test_app.cjs), qui les relit sur les pixels de la photo, la valeur mesurée (attribut
 * data-valeur) et le point visé (data-point, « x,y » dans le cadre). Les sujets et les objets sont nommés comme le dit
 * la scène (names : scene.ts, PARK.names, version 0.4.22 ; jusque-là, une table de ce fichier), le fond photo à 360°
 * comme le fond photo ; un identifiant sans nom s'écrit tel quel.
 */
export function renderBulletin(
  list: HTMLElement,
  bulletin: Bulletin,
  extra: {
    exposureOffset: number;
    focusDistance: number;
    challenge: ChallengeId | null;
    longSideMm: number;
    names: Readonly<Record<string, ThingNames>>;
  },
): void {
  const tr = t;
  const decimal = (value: number, digits = 1) => {
    const text = value.toFixed(digits);
    return text.replace(".", ",");
  };
  const metres = (value: number) => (Number.isFinite(value) ? `${decimal(value)} m` : "∞");
  const name = (id: string) => {
    const key = id === BACKDROP_ID ? "thingBackdrop" : extra.names[id]?.bulletin;
    return key ? tr(key) : id;
  };
  const lines: { text: string; className?: string; fiches?: string[]; data?: Record<string, string> }[] = [];
  const fill = (key: MessageKey, values: Record<string, string>) => tr(key).replace(/\{(\w+)\}/g, (all, k: string) => values[k] ?? all);
  // Écart d'exposition au dixième d'IL, signé (« +0,5 IL », « −0,2 IL », « 0,0 IL »), pour la ligne « Exposition » et
  // le critère d'exposition des défis.
  const ev = (offset: number) => {
    const sign = offset > 0.05 ? "+" : offset < -0.05 ? "−" : "";
    return `${sign}${decimal(Math.abs(offset))} ${tr("meterUnit")}`;
  };
  lines.push({ text: `${tr("bulletinExposure")} ${ev(extra.exposureOffset)}` });
  lines.push({ text: `${tr("bulletinZone")} ${metres(bulletin.near)} – ${metres(bulletin.far)} (${tr("bulletinFocus")} ${metres(extra.focusDistance)})` });
  const noise = bulletin.noise;
  const data: Record<string, string> = {};
  if (noise.kind !== "unknown") data.valeur = String(noise.value);
  if (bulletin.aim) data.point = `${bulletin.aim.x},${bulletin.aim.y}`;
  if (noise.kind === "measured") {
    const level = tr(noise.level === "ok" ? "balanceExcellent" : noise.level === "warn" ? "balanceAcceptable" : "balanceInsufficient");
    lines.push({ text: `${tr("bulletinNoise")} ${level} (${tr("balanceSnr")} ${Math.round(noise.snr)}:1, ${tr("bulletinNoiseApprox")})`, data });
  } else {
    lines.push({ text: `${tr("bulletinNoise")} ${tr(noise.kind === "clipped" ? "bulletinNoiseClipped" : "bulletinNoiseUnknown")}`, data });
  }
  // Flou acceptable en pixels de la photo : (diagonale / 1500) × 1500 / grand côté (camera/optics.ts, PHOTO_LONG_SIDE).
  const limitPx = sensorMmToPixels(bulletin.blurMm, extra.longSideMm);
  // Bougé de la main (version 1.1.0) : au point visé, sur la photo, et en moyenne au centre à ces réglages ; au-delà du
  // flou acceptable, la ligne ouvre la fiche MVT-02. Le flou mesuré est aussi en attribut (data-px), pour la routine.
  const shake = bulletin.shake;
  if (shake.kind === "hand") {
    const beyond = shake.aimPx > limitPx;
    const mean = fill("bulletinShakeMean", { m: decimal(shake.meanPx) });
    lines.push({
      text: `${tr("bulletinShake")} ${decimal(shake.aimPx)} px, ${tr(beyond ? "bulletinTrail" : "bulletinFrozen")} (${tr("bulletinLimit")} ${decimal(limitPx)} px)\u202f; ${mean}`,
      fiches: beyond ? ["MVT-02"] : undefined,
      data: { px: String(shake.aimPx) },
    });
  } else {
    lines.push({ text: tr(shake.kind === "rested" ? "bulletinShakeRested" : "bulletinShakeTripod"), data: { px: "0" } });
  }
  for (const m of bulletin.measures) {
    if (!m.inFrame || m.trailMm === 0) continue;
    const verdict = tr(m.frozen ? "bulletinFrozen" : "bulletinTrail");
    lines.push({ text: `${name(m.id)}\u00a0: ${tr("bulletinTrailIs")} ${decimal(m.trailPx)} px, ${verdict} (${tr("bulletinLimit")} ${decimal(limitPx)} px)` });
  }
  // Défi SIT-V2-02 (version 1.0.130) : distances au centième sous 10 m, pour que le rapport, au dixième, se lise par elles.
  const near = (value: number) => (value < 10 ? decimal(value, 2) : decimal(value));
  const pair = bulletin.pair;
  if (extra.challenge && pair?.kind === "step") {
    lines.push({ text: `${tr("challengeShort")} ${extra.challenge} · ${tr(CHALLENGE_KEYS[extra.challenge].title)} — ${tr("challengeStep")}` });
    const farther = pair.otherFocalMm > pair.focalMm;
    const values = {
      f1: String(pair.focalMm),
      d1: near(pair.depth),
      f2: String(pair.otherFocalMm),
      d2: near(pair.target),
      r: decimal(farther ? pair.otherFocalMm / pair.focalMm : pair.focalMm / pair.otherFocalMm),
    };
    const key = pair.out === "near" ? "bulletinStepOutFarther" : pair.out === "far" ? "bulletinStepOutCloser" : farther ? "bulletinStepFarther" : "bulletinStepCloser";
    lines.push({ text: fill(key, values) });
  } else if (extra.challenge && pair?.kind === "unmeasured") {
    lines.push({ text: `${tr("challengeShort")} ${extra.challenge} · ${tr(CHALLENGE_KEYS[extra.challenge].title)} — ${tr("challengeStep")}` });
    lines.push({ text: tr("bulletinStepUnmeasured") });
  } else if (extra.challenge) {
    const keys = CHALLENGE_KEYS[extra.challenge];
    const passed = bulletin.criteria.every((c) => c.ok);
    lines.push({
      text: `${tr("challengeShort")} ${extra.challenge} · ${tr(keys.title)} — ${tr(passed ? "challengePassed" : "challengeRetry")}`,
      className: passed ? "passed" : "failed",
    });
    if (pair?.kind === "compare") {
      const ratio = pair.depth / pair.keptDepth;
      const values = { f1: String(pair.keptFocalMm), d1: near(pair.keptDepth), f2: String(pair.focalMm), d2: near(pair.depth), d: near(pair.depth), r: decimal(ratio >= 1 ? ratio : 1 / ratio) };
      const key = sameDistance(pair.keptDepth, pair.depth) ? "bulletinCompareSame" : ratio > 1 ? "bulletinCompareFarther" : "bulletinCompareCloser";
      lines.push({ text: fill(key, values) });
    }
    for (const c of bulletin.criteria) {
      let detail = "";
      if (typeof c.values.depth === "number" && Number.isFinite(c.values.depth)) detail = ` (${metres(c.values.depth)})`;
      if (typeof c.values.px === "number" && Number.isFinite(c.values.px)) detail = ` (${decimal(c.values.px)} px)`;
      if (typeof c.values.ev === "number" && Number.isFinite(c.values.ev)) detail = ` (${ev(c.values.ev)})`;
      if (typeof c.values.focal === "number") detail = ` (${fill("critFocalThis", { f: String(c.values.focal) })})`;
      if (c.values.outOfFrame) detail = ` (${tr("critSizeOut")})`;
      // Défi SIT-28 (version 1.0.131) : absent de la photo, hors du cadre, et les deux distances, la tienne et celle de la
      // mise au point, pour qu'une réussite due à la seule profondeur de champ se voie.
      if (c.key === "youInFrame" && !c.ok) detail = ` (${tr(c.values.absent ? "critYouAbsent" : "critYouOut")})`;
      if (typeof c.values.you === "number" && typeof c.values.focus === "number") {
        detail = ` (${fill("critYouSharpDetail", { d: metres(c.values.you), s: metres(c.values.focus) })})`;
      }
      if (typeof c.values.size === "number") {
        const p = Math.abs(c.values.size);
        const key = c.ok ? "critSizeSame" : c.values.size < 0 ? "critSizeSmaller" : "critSizeLarger";
        detail = ` (${fill(key, { p: String(p) })})`;
      }
      const names = String(c.values.sharp ?? c.values.missed ?? "")
        .split(", ")
        .filter(Boolean)
        .map(name)
        .join(", ");
      if (!c.ok && names) detail += `\u00a0: ${tr(c.key === "backgroundBlurred" ? "critStillSharp" : "critMissed")} ${names}`;
      lines.push({ text: `${tr(c.ok ? "critOk" : "critFailed")} ${tr(CRITERION_KEYS[c.key])}${detail}`, className: c.ok ? "passed" : "failed" });
    }
    if (bulletin.criteria.some((c) => c.key === "timer" && c.ok)) lines.push({ text: tr("bulletinTrip") });
    const review = [...new Set(bulletin.criteria.filter((c) => !c.ok).flatMap((c) => c.notions))];
    if (review.length > 0) {
      lines.push({ text: tr("bulletinReview"), fiches: review });
    }
  }
  list.replaceChildren(
    ...lines.map((line) => {
      const li = document.createElement("li");
      li.textContent = simulatorSpaces(line.text);
      if (line.className) li.className = line.className;
      for (const [key, value] of Object.entries(line.data ?? {})) li.dataset[key] = value;
      // Notions à revoir : chacune ouvre sa fiche (« À revoir : NET-01 Profondeur de champ ; NET-06 … »).
      line.fiches?.forEach((id, i) => {
        li.append(i === 0 ? " " : "\u202f; ", ficheButton(id, `${id} ${NOTION_TITLES[id] ?? ""}`.trim()));
      });
      return li;
    }),
  );
  list.hidden = false;
}
