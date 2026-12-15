// Boîtier simulé : un seul, avec le capteur APS-C du Canon EOS R50 (règle de Julien du 5 décembre 2026, .claude/rules/project.md :
// « Un seul boîtier simulé, avec un capteur APS-C » ; version 1.0.125). Jusqu'à la version 1.0.124, trois boîtiers de
// référence, un par marque (Nikon Z 6, Sony A6000, Canon EOS R50 ; décision D4 de Julien, 15 novembre 2026,
// docs/historique.md). Dimensions et définition du capteur (champ de vue, bruit), capacité des photosites et bruit de
// lecture (bruit), couverture de l'autofocus. Sources dans data/sources.yaml (identifiants entre crochets). Le reste
// (commandes, termes, réglages par défaut) vient encore du manuel du Nikon Z 6 (décision D3 ; fenêtre « Boîtier simulé ») :
// git show e3ed4f6:docs/propositions.md, version 1.0.125.
//
// Capacité : l'EOS R50 n'est pas dans « DxOMark Derived Sensor Characteristics » de William J. Claff
// [photonstophotos-sensor-characteristics] (page révisée le 15 décembre 2025, relue le 21 novembre 2026) : sa capacité
// est la saturation à ISO 100 de la page du bruit de lecture, colonne « Saturation (e-) » du tableau que la page ouvre
// d'un clic sur le nom du boîtier dans la légende du graphique, égale au paramètre fwc de sa série
// [photonstophotos-read-noise] ; la page ne dit pas comment elle obtient cette saturation (constat PHY-13 de l'audit).
// Bruit de lecture rapporté à l'entrée, en électrons, par réglage ISO : graphique « Input-referred Read Noise
// versus ISO Setting » du même auteur [photonstophotos-read-noise], converti de log₂ ; ISO lus sur le graphique,
// 3,125 × 2^x arrondi, x étant donné au centième (251 pour le tiers 100 × 2^(4/3) ≈ 252, par exemple). Les mesures
// retenues, d'ISO 100 à 6400, sont toutes dans la plage analogique de la page : aucune n'a le symbole ouvert de « Open
// symbols indicate values outside the normal analog range » (relu le 22 novembre 2026). Ce n'est pas dire qu'elles
// viennent toutes d'un gain analogique : « Flat spots in groups of three in the analog region usually indicate where
// digital intermediate ISO gain is present », et l'EOS R50 a de tels groupes de trois mesures presque égales ; elles
// sont prises telles quelles.

/** Format du capteur : APS-C (Canon EOS R50, « Capteur CMOS APS-C » [canon-eos-r50-specifications-fr]). */
export type Format = "apsc";

export interface Body {
  format: Format;
  model: string;
  /** Dimensions du capteur, en millimètres (grand côté, petit côté). */
  sensorWidthMm: number;
  sensorHeightMm: number;
  /** Nombre de pixels effectifs. */
  effectivePixels: number;
  /** Capacité d'un photosite à ISO 100, en électrons. */
  fullWellElectrons: number;
  /** Bruit de lecture mesuré : [ISO, électrons], par ISO croissant. */
  readNoise: readonly (readonly [number, number])[];
  /**
   * Couverture de l'autofocus (MAP-06), en fraction du grand côté (horizontal) et du petit côté (vertical) du
   * capteur, au centre, pour le point ou la zone que l'on place.
   */
  afCoverage: { horizontal: number; vertical: number };
  /**
   * Couverture en zone automatique, quand la fiche du boîtier en donne une autre ; sinon afCoverage.
   */
  afCoverageAuto?: { horizontal: number; vertical: number };
}

export const BODY: Body =
  // [canon-eos-r50-specifications-fr] : manuel de l'EOS R50 en français, « Caractéristiques techniques » :
  // « Capteur CMOS APS-C », « Environ 22,3 × 14,9 mm », « Pixels effectifs […] Environ 24,2 mégapixels max. »
  // (arrondi aux 100 000 les plus proches).
  // Couverture AF, même page : « Positions sélectionnables pour le collimateur AF », « Horizontal : environ 90 %,
  // vertical : environ 100 % » (« En cas de réglage sur [1 collimateur AF] et de sélection avec les touches
  // directionnelles ») ; « Nombre de zones autofocus disponibles pour la sélection automatique », « Horizontal :
  // environ 100 %, vertical : environ 100 % », avec, sous ce tableau, « Peut varier selon les réglages. ». La page ne
  // chiffre pas les zones (« Élargir zone AF », « AF zone flexible ») : TutoPhoto leur applique la couverture du
  // collimateur, ce qui n'est pas sourcé. Non simulé : la couverture selon l'objectif (« Compatibilité des objectifs
  // d'après la zone de mise au point : reportez-vous au site Web de Canon » ; [canon-eos-r50-af-area-fr] : « avec
  // certains objectifs, il peut ne pas se déplacer au bord de l'écran »). TutoPhoto place le collimateur au toucher,
  // ce que l'EOS R50 permet aussi ([canon-eos-r50-af-area-fr]), mais la page ne chiffre la couverture que pour les
  // touches directionnelles.
  // Capacité : 34 577 électrons (saturation à ISO 100, voir plus haut). Bruit de lecture : les mesures d'ISO 100 à
  // 636 et celle d'ISO 6400 sont marquées d'un triangle pointe en bas, « triangle down indicates noise reduction »
  // (sous-titre du graphique) : Claff signale une réduction du bruit à ces réglages. Ces mesures en portent déjà la
  // baisse, de combien la page ne le dit pas (2,11 électrons à ISO 5091, 1,43 à ISO 6400). TutoPhoto les prend
  // telles quelles ; ce que la réduction fait au grain n'est pas simulé.
  { format: "apsc", model: "Canon EOS R50", sensorWidthMm: 22.3, sensorHeightMm: 14.9,
    afCoverage: { horizontal: 0.9, vertical: 1 }, afCoverageAuto: { horizontal: 1, vertical: 1 },
    effectivePixels: 24200000, fullWellElectrons: 34577,
    readNoise: [[100, 4.32], [126, 4.5], [159, 4.86], [200, 3.07], [251, 3.16], [318, 3.36], [400, 2.57], [503, 2.68], [636, 2.79], [800, 2.5], [1006, 2.6], [1273, 2.6], [1600, 2.35], [2011, 2.36], [2546, 2.36], [3200, 2.11], [4022, 2.13], [5091, 2.11], [6400, 1.43]] };

/**
 * Définition du capteur en pixels, le long de ses deux côtés : √(pixels effectifs × grand côté / petit côté)
 * et son complément, calculée par Claude ; elle fixe le « 100 % » des loupes du viseur et de l'écran de revue (un pixel
 * de l'image par photosite). Approximation : l'EOS R50 enregistre des images de 6000 × 4000
 * [canon-eos-r50-specifications-fr] ; le calcul (6018 px) les dépasse de 0,3 % sur le grand côté, et TutoPhoto le
 * garde (constat PHY-14 de l'audit ; git show e3ed4f6:docs/propositions.md, section 5, « Sources du modèle »).
 * Le bruit compte les pixels effectifs, pas ceux de l'image : rien de lu ne dit lequel des deux nombres couvre le
 * capteur.
 */
export function sensorPixels(body: Body): { long: number; short: number } {
  const long = Math.sqrt((body.effectivePixels * body.sensorWidthMm) / body.sensorHeightMm);
  return { long, short: body.effectivePixels / long };
}
