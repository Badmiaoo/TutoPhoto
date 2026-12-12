# Questions ouvertes

Ce qui reste ouvert ou non sourcé dans la simulation et les contenus. Réécrite courte le 12 décembre 2026 (version 1.0.134) ; détail d'avant : `git show 1a7a001:docs/questions-ouvertes.md`. Un point fermé sort de la page. Les défauts relevés du simulateur : `docs/defauts-connus.md` ; les fonctions à venir et leurs inconnues : `docs/specifications/`.

## Simulation

- **Éclairage de la scène** : la scène vaut 12,5 IL où que l'on vise, sans mesure de sa lumière ; à l'exposition jugée correcte, 0,8 % de l'image est déjà à la valeur maximale, sur les vêtements clairs. L'étalonnage reste à revoir avec une vraie mesure de la lumière (D15, D16, tranchées par Claude : `docs/propositions.md`). Pas de mode de mesure ni de piège de la mesure (MES-03, EXP-11 : ni neige ni plage dans le parc).
- **Fond photo à 360°** : version JPG de Poly Haven, 8 bits, hautes lumières écrêtées ; seul l'éclairage vient du fichier HDR. Fond placé à 500 m (un portrait à 2 m devant des arbres à 30 m serait flou d'environ 7 % de moins en vrai). Hauteur de prise de vue supposée à 1,6 m, non publiée. Sol de la photo non projeté sur un plan (sans effet dans Babylon.js 9.35.0) : flouté comme un fond à 500 m. À 100 %, le fond paraît flou (8192 pixels pour 360°).
- **Bruit** : l'addition des variances du bruit photonique et du bruit de lecture est une hypothèse de TutoPhoto ; tirages gaussiens. La réduction du bruit que William J. Claff signale pour l'EOS R50 (ISO 100 à 636, et à partir d'ISO 6400) : de combien elle abaisse ses mesures, je ne sais pas. L'indicateur d'équilibre calcule le bruit sur le seul canal vert.
- **Mise au point** : ni échec, ni hésitation, ni temps de l'autofocus. Zone large : TutoPhoto retient le point le plus proche, même le sol ; ce que fait un vrai boîtier quand le sol entre dans la zone, je ne sais pas. Seuils de la détection des yeux et taille des zones larges : choix de TutoPhoto. Couverture des zones de l'EOS R50 non chiffrée par Canon : celle du collimateur leur est appliquée.
- **Personnages et chien** : vitesse du chien (3,5 m/s) estimée dans son animation ; chien stylisé, personnages réalistes ; charge des modèles (jusqu'à 199 850 triangles) à mesurer sur téléphone.
- **Viseur** : sans flou de mouvement (D32 (1)) ; coût d'une image sur un vrai téléphone non mesuré (essai T21) ; aperçu du bruit en WebGL 1 sans `OES_texture_float` non essayé ; quels téléphones n'ont pas le rendu en flottants, je ne sais pas.
- **Histogrammes de l'écran de revue** : formule de la luminance, nombre de colonnes et échelle choisis par TutoPhoto ; aucun manuel lu ne décrit le calcul d'un histogramme de boîtier, ni le seuil et le rythme du clignotement.
- **Grilles** : le tracé des grilles de l'EOS R50 ne se lit que sur une capture du menu ; la grille « Seize cases » n'est documentée par aucun boîtier gardé.
- **Horizon virtuel et niveau électronique** (CMP-04, BOI-04) : non simulés, la caméra n'a pas de roulis ; ce que mesure le niveau de l'EOS R50 (le tangage ?), je ne sais pas.
- **Rendu** : le flou d'un premier plan qui déborde sur le sujet (traité par l'accumulation de la photo, à vérifier) ; le flash n'est pas simulé.

## Contenus

- **Droit à l'image des personnes scannées par Renderpeople** : la licence CC BY 4.0 du modèle exclut les droits de la personnalité ; l'accord des personnes reste une question ouverte (D35) ; les quatre modèles restent, remplaçables.
- **Droit et respect** (PLA-07) : sans source officielle lue : la Belgique, le droit d'auteur au Canada, les lieux où photographier est réglementé, l'exception de panorama lue seulement chez un cabinet ([CMS, Prudence Cadio, 29 juin 2017](https://cms.law/fr/fra/a-la-une/la-nouvelle-exception-de-panorama-et-la-reproduction-de-l-image-de-l-immeuble)).
- **Sources à compléter** (champs `todo` du référentiel) : MES-04 (la neige, absente du parc) ; BOI-04 ; BOI-28 (source ancienne) ; OPT-12 (angle des reflets, source secondaire seule) ; LUM-04 ; COU-05 (source indirecte) ; RET-05, COU-09, PLA-09 (hors du périmètre).
- **Grilles et composition** (CMP-02) : les deux études citées pour « quand centrer » ne montrent qu'un objet seul ; un poster du même laboratoire ([Palmer, Hara et Griscom, Vision Sciences Society, 2014](https://palmerlab.berkeley.edu/pdf/vss-2014/palmer.rule.of.thirds.vss.2014.pdf)) essaie les neuf points de la grille 3 × 3, mais ses deux expériences, et la [page du laboratoire](https://palmerlab.berkeley.edu/spatial.html), ne placent pas l'objet tourné de côté au même endroit (détail : `git show 1a7a001:docs/questions-ouvertes.md`).
- **Relecture** : aucune fiche n'est encore relue par Julien (`data/relecture.yaml`).
