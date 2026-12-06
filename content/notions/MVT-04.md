# MVT-04 · Ce que la stabilisation ne fait pas

## Explication

La stabilisation (IS chez Canon, VR chez Nikon) déplace un élément de l'objectif, ou le capteur, pour contrer les petits tremblements de la main pendant la pose ([Wikipedia, « Image stabilization », révision 1389401737](https://en.wikipedia.org/w/index.php?title=Image_stabilization&oldid=1389401737), source secondaire, relue le 5 décembre 2026). Elle permet souvent de poser 2 à 4 IL plus lentement qu'à la vitesse de sécurité (MVT-02), d'après [Nikon School of Photography, « Working Notes Section One - Better Photos »](https://static.nikonusa.com/pdf/nikonschool/sat.pdf) (document de cours, source secondaire, relu le 5 décembre 2026) ; Wikipedia dit 2 à 5,5 IL.

- **Elle ne fige pas le sujet.** Elle ne corrige que le flou venu de l'appareil, pas celui d'un sujet qui bouge : Nikon School le dit, Canon aussi ([Canon Asie, « Lens FAQ #3: How are Image Stabilisation Stops Determined? »](https://snapshot.asia.canon/article/lens-faq-3-how-are-image-stabilization-stops-determined), guide, source secondaire, relu le 5 décembre 2026). D'après Wikipedia, le seul remède est une pose plus courte, donc plus de lumière ou une sensibilité plus haute, avec plus de bruit (EXP-06).
- **Elle ne rattrape pas les grands mouvements.** Elle est faite pour les tremblements légers et normaux de la prise de vue à main levée, pas pour les mouvements amples de l'appareil (Wikipedia).
- **Le piège.** Dans la pénombre, la stabilisation te laisse poser plus lentement : au 50 mm sur un capteur 24 × 36, 2 IL sous la vitesse de sécurité de 1/50 s, c'est 1/13 s. Une personne qui marche demande peut-être 1/250 s pour être figée (Nikon School ; le calcul : MVT-01). Le décor sort net, la personne floue.
- **Sur trépied, coupe-la.** Le manuel du Nikon Z 6 : « Pour éviter d'obtenir des résultats inattendus, sélectionnez Désactivé lorsque l'appareil photo est monté sur un trépied », et garde-la activée si la tête du trépied n'est pas serrée ou sur un monopode ; les réglages des objectifs VR peuvent varier : vois le manuel de ton objectif ([Nikon, manuel en ligne Z 7/Z 6, « Menu i du mode photo », section « Réduction de vibration »](https://onlinemanual.nikonimglib.com/z7_z6/fr/07_the_i_button_02.html), relu le 5 décembre 2026). D'après Wikipedia, certains objectifs récents détectent le trépied et se coupent seuls.

## Simulateur

L'appareil du simulateur ne bouge jamais pendant la pose : il se comporte comme un appareil parfaitement stabilisé, ou posé sur un trépied. Le décor y reste net à toute vitesse, et les sujets qui bougent traînent (MVT-01) : c'est exactement ce que la stabilisation laisse. C'est une simplification : une vraie stabilisation laisse peu ou pas de bougé visible (« little to no », Canon Asie), pas toujours aucun.

## Exercice

La fiche du référentiel demande de photographier une personne qui marche dans un intérieur sombre. Le parc a un chien qui court ; le principe est le même.

- **Dans le simulateur.** Focale 50 mm, mode M, ISO auto coupé, ISO 160, f/22, 1/20 s : l'indicateur dit « M · −0,2 IL ». C'est la vitesse qu'une stabilisation de 2 IL permet au 50 mm sur le capteur APS-C de TutoPhoto : la vitesse de sécurité est 1/80 s (50 × 1,6, MVT-02), et 2 IL font une pose 4 fois plus longue, 1/20 s. Choisis « AF-C : AF continu », « AF zone automatique » et « Détection des animaux » : quand le chien est détecté, l'indicateur d'équilibre dit « 1/20 s · chien : traînée de 54,2 fois la limite (65 px sur la photo) ». Déclenche quand il traverse : le décor est net, le chien est une traînée.
- **Puis figer le chien.** f/8, 1/1250 s, ISO auto activé : l'ISO auto prend ISO 1250, l'indicateur reste à « M · −0,2 IL », et la ligne du chien dit « net, traînée sous la limite (1,0 px sur la photo) ». Il a fallu 6 IL de vitesse de plus, payés en ISO (8 fois plus, de 160 à 1250) et en ouverture (3 IL). Mesuré le 6 décembre 2026 dans le site construit.

Les calculs, avec les formules du simulateur (EXP-03, MVT-01). Exposition : en indices de tiers d'IL, f/22 vaut 24, 1/20 s vaut 28, ISO 160 vaut 2, d'où (24 + 28 − 2 − 12) / 3 = 12,67 IL, pour une scène à 12,5 IL : la photo reçoit 1/6 d'IL de moins que l'exposition correcte, d'où −0,2 IL. Traînée : le chien court à 3,5 m/s, de profil, à 9 m ; au 50 mm, il se déplace sur le capteur de 50 × 3,5 / 9 = 19,4 mm/s ; le cran 1/20 s dure 0,0496 s (2 puissance −13/3), soit 0,96 mm, ou 0,96 × 1500 / 22,3, environ 65 px sur la photo (1500 px pour les 22,3 mm du capteur), pour une limite de 1,2 px. À 1/1250 s (1/1290 s exactement), 0,015 mm, soit 1,0 px.

Sur ton boîtier : dans une pièce peu éclairée, stabilisation activée, photographie quelqu'un qui marche à la vitesse la plus lente où le décor sort net, puis monte la vitesse jusqu'à ce que la personne le soit aussi, et note ce que ça coûte en ISO. Vérifie à l'écran, agrandi (BOI-29).
