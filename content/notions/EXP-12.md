# EXP-12 · Exposer à droite

## Explication

**L'idée.** Exposer à droite (en anglais « exposing to the right », ETTR), c'est régler l'exposition « as high as possible at base ISO (without causing unwanted saturation) », pour que le capteur recueille le plus de lumière possible ; le nom vient de l'histogramme, qui doit alors finir près de son bord droit ([Wikipedia, « Exposing to the right », révision 1359410976](https://en.wikipedia.org/w/index.php?title=Exposing_to_the_right&oldid=1359410976), source secondaire, dont la page porte des bandeaux d'avertissement sur ses sources, sa notoriété et sa neutralité ; lue le 6 décembre 2026). Le gain : un meilleur rapport signal/bruit, surtout dans les ombres d'une scène contrastée qu'il faudra éclaircir (même source). La raison est celle du bruit photonique (EXP-08) : plus le capteur reçoit de lumière, plus le bruit est faible en proportion.

**Le prix : le RAW et le développement.** La photo peut sortir de l'appareil trop claire : elle doit être ramenée à la luminosité voulue au développement (même source). Il faut donc photographier en RAW (BOI-16) : un fichier RAW « contains much more information than what you see your Live View/EVF preview » ([Chikako Yagi, « Understanding Dynamic Range: How to Avoid Unnecessary Blown Highlights », Digital Camera Magazine, sur SNAPSHOT, Canon Asie, 14 avril 2020](https://snapshot.asia.canon/en/article/understanding-dynamic-range-how-to-avoid-unnecessary-blown-highlights), source secondaire, lue le 6 décembre 2026).

**De la lumière, pas de l'ISO.** Monter l'ISO éclaircit l'image sans ajouter de lumière au capteur : « increasing ISO does not actually increase sensor exposure ». La méthode se fait donc à l'ISO de base ; si la profondeur de champ ou le flou de bougé imposent une ouverture fermée ou une vitesse rapide, on donne au capteur autant de lumière que ces contraintes le permettent, et l'ISO vient seulement après (Wikipedia, section « Limitations »). Monter l'ISO coûte aussi le cran le plus clair des hautes lumières (EXP-06).

**Où s'arrêter : le bord droit.** La limite, c'est l'écrêtage (EXP-09) : « Try not to let the histogram be clipped off at the right » (Chikako Yagi). Seules des hautes lumières sans importance peuvent déborder : le soleil, une source très vive, un reflet net sur du chrome au soleil ; pas le ciel autour du soleil (Wikipedia, section « With high-dynamic-range scenes »). Pour le vérifier, l'histogramme à la lecture (MES-06) et l'affichage des hautes lumières (MES-07) :
- **Canon EOS R50** : histogramme « Luminosité » ou « RVB » à la lecture, par la touche INFO ([Canon, manuel de l'EOS R50, « Personnalisation de l'affichage des informations de lecture »](https://cam.start.canon/fr/C011/manual/html/UG-07_Playback_0270.html), relu le 6 décembre 2026) ; le menu Lecture ne nomme aucune alerte de surexposition ([Canon, manuel de l'EOS R50, « Menus de l'onglet : Lecture »](https://cam.start.canon/fr/C011/manual/html/UG-07_Playback_0020.html), lu le 29 novembre 2026).
- **Nikon Z 6** : pages « Histogramme RVB » et « Hautes lumières (zones susceptibles d'être surexposées) », si elles sont choisies dans « Options de visualisation » ([Nikon, manuel en ligne Z 7/Z 6, « Informations sur les photos »](https://onlinemanual.nikonimglib.com/z7_z6/fr/08_more_about_playback_02.html), lu le 29 novembre 2026).
- **Sony A6000** : histogramme par la touche DISP à la lecture ([Sony, Manuel d'aide ILCE-6000, « Changement d'affichage d'écran (pendant la lecture) »](https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000226946.html), lu le 29 novembre 2026).

**Les limites de la méthode.**
- **L'histogramme de l'appareil est celui du JPEG.** Il est presque toujours calculé sur l'image traitée, pas sur les données RAW : il peut montrer des hautes lumières brûlées qui se récupèrent encore dans le RAW ; et un histogramme approché, surtout en direct, peut ne pas montrer une petite zone très claire (Wikipedia, sections « Limitations » et « With high-dynamic-range scenes »). Nikon le dit aussi : « Les histogrammes de l'appareil photo ne doivent servir que de référence. »
- **Le sens de la correction dépend de la scène.** Sur une scène très contrastée, la mesure de l'appareil peut déjà brûler les hautes lumières : exposer à droite demande alors une correction négative (Wikipedia, même section). Canon le fait pour un chat devant un fond très lumineux : « Shoot in RAW, expose to the right, edit to recover details », en sous-exposant légèrement pour garder les hautes lumières ; « The photo will look too dark in the camera », et « Need to edit image before sharing » ([Snapshot, « Ideas for Photographing Cats in Outdoor Settings », SNAPSHOT, Canon Asie, 6 mars 2026](https://snapshot.asia.canon/en/article/ideas-for-photographing-cats-in-outdoor-settings), source secondaire, lue le 6 décembre 2026). Le but n'est pas « plus clair », c'est « jusqu'au bord droit ».
- **Une scène trop contrastée ne tient pas en une photo.** Si les ombres restent trop bruitées une fois éclaircies, il faut plusieurs expositions, fusionnées en HDR (MES-08 pour la série) (Wikipedia, même section).

## Simulateur

Le simulateur n'a ni RAW ni développement : sa photo est l'image finale, et une photo trop claire y reste trop claire. Il montre les deux autres moitiés de la méthode : le bruit qui baisse quand la lumière augmente, et le bord droit de l'histogramme.

Fenêtre « Exposition » : mode Av, « AUTO » décoché sous « Sensibilité ISO », f/8, ISO 100, focale 18 mm. Clique au milieu du bas du viseur, sur le sol (le bulletin donne une mise au point à 4,3 m). Fais une photo par correction ; sur l'écran de revue, le bouton « Infos » mène à l'affichage « hautes lumières », qui donne la part de pixels à la valeur maximale ; le bulletin donne le bruit au point visé. Mesuré le 29 décembre 2026 dans le site construit, avec le boîtier simulé, l'EOS R50, au 18 mm, à trois instants de la scène :
- **0** : 1/100 s, moins de 0,1 % de pixels à la valeur maximale ; rapport signal/bruit 94:1 ;
- **+0,3 IL** : 1/80 s, 0,4 % ; 106:1 ;
- **+0,7 IL** : 1/60 s, de 1,5 à 1,6 % ; 119:1 ;
- **+1 IL** : 1/50 s, de 2,4 à 2,5 % ; 134:1.

Puis le même éclaircissement par l'ISO : mode M, f/8, 1/100 s, ISO 200. L'indicateur dit +0,8 IL, comme à +1 IL en mode Av, et de 2,4 à 2,5 % des pixels sont à la valeur maximale ; mais le rapport signal/bruit reste à 95:1. L'ISO a éclairci l'image sans donner de lumière au capteur. Calcul de TutoPhoto : de 0 à +1 IL, le rapport passe de 94 à 134, soit × 1,43, près de la racine carrée de 2 (1,41) attendue quand le bruit photonique domine (EXP-08).

Ce que ça coûte ici : à 1/50 s, le promeneur traîne de 2,4 px, au-delà de la limite du flou acceptable (1,2 px) ; à 1/100 s, il était à 1,2 px. C'est la limite que donne Wikipedia : le flou de mouvement peut interdire la vitesse lente. La tienne peut donner des chiffres un peu différents, le promeneur et le chien bougent. Le simulateur ne juge pas si les zones qui débordent comptent : regarde celles qui clignotent, et décide.

## Exercice

Une scène peu contrastée et immobile : un sous-bois ou une façade sous un ciel couvert, sans ciel dans le cadre. Appareil sur un trépied ou posé, en RAW, mode M, ISO 100 ; fonctions comme Priorité hautes lumières, D-Lighting actif ou DRO désactivées (EXP-09).
- Une photo à la mesure : ouverture et vitesse qui mettent l'indicateur à 0. À la lecture, affiche l'histogramme : note l'écart entre la fin de la courbe et le bord droit.
- Ralentis la vitesse d'un tiers d'IL à la fois, une photo à chaque cran, jusqu'à ce que la courbe touche le bord droit sans déborder (sur le Z 6, sans zone marquée dans la page « Hautes lumières »). Garde la dernière qui ne déborde pas.
- Sur l'ordinateur, ouvre les deux RAW dans le logiciel de ta marque ; baisse l'exposition de la seconde du nombre d'IL ajoutés, pour qu'elles aient la même luminosité. Compare une zone sombre des deux, agrandie à 100 %.

Ce que tu dois voir, d'après les sources :
- **À l'écran de l'appareil** : la seconde photo paraît trop claire, son histogramme collé au bord droit.
- **Au développement** : à luminosité égale, les ombres de la seconde sont plus propres, moins bruitées.
- **Si tu as dépassé le bord** : au-delà de la saturation du capteur, une zone reste blanche, sans détail, même dans le RAW (Wikipedia) ; d'où l'arrêt juste avant le bord.
