// Textes fixes de la page du simulateur, posés par un attribut (Sujet 52 du plan de corrections, refonte 7 du rapport
// d'architecture, constat ARC-02 de l'audit, version 0.4.21) : un élément de simulateur/index.html qui porte
// data-texte="clé" reçoit le texte de cette clé de texts.ts, par cette seule fonction, que main.ts appelle avec ses autres
// textes (applyTexts). Avant, chaque texte était posé par une ligne de code qui cherchait l'élément par son identifiant :
// 57 lignes de ui/cameraPanel.ts, 4 de ui/challenges.ts et 7 de main.ts.
// Ce qui reste dans le code : les textes qui changent avec les réglages (boutons du panneau, molettes, indicateur,
// pastilles du viseur) ; ceux qui composent une clé avec une valeur calculée (cadences des rafales, capteurs et noms
// des boîtiers, note de la loupe, défis), qu'une clé seule ne donne pas ; et les textes fixes que les autres modules
// posent sur les éléments que main.ts leur passe (déclencheur et écran de revue, indicateur d'équilibre, vue de dessus,
// fenêtre de fiche, bouton « Aperçu », consigne de mise au point).
// Le compilateur ne voit pas une clé écrite dans la page, comme il voyait celle d'un appel à t() : le test rapide de la
// page (tests/pageTexts.test.ts) refuse une clé absente de texts.ts, et la contre-vérification d'ARC-02 ne voulait pas de
// l'attribut sans lui. Une clé inconnue qui passerait quand même laisse l'élément tel qu'il est et l'écrit dans la console,
// où la routine de test la verrait (« aucune erreur de la page ni de la console »), sans arrêter le démarrage.

import { isMessageKey, t } from "../texts";

/** Attribut qui porte la clé du texte d'un élément de la page. */
export const TEXT_ATTRIBUTE = "data-texte";

/** Pose le texte de chaque élément de root qui porte l'attribut ; rend les clés inconnues de texts.ts, laissées sans texte. */
export function applyPageTexts(root: ParentNode): string[] {
  const unknown: string[] = [];
  for (const element of root.querySelectorAll<HTMLElement>(`[${TEXT_ATTRIBUTE}]`)) {
    const key = element.getAttribute(TEXT_ATTRIBUTE) ?? "";
    if (isMessageKey(key)) element.textContent = t(key);
    else unknown.push(key);
  }
  for (const key of unknown) console.error(`Clé de texte absente de texts.ts : ${TEXT_ATTRIBUTE}="${key}"`);
  return unknown;
}
