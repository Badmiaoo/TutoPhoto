# OPT-17 · Point sans parallaxe

## Explication

**La parallaxe.** Pour un panorama, on prend plusieurs photos en tournant l'appareil, puis on les assemble. Si l'appareil tourne autour d'un point pris au hasard, les objets proches se décalent par rapport au fond d'une photo à l'autre : c'est la parallaxe, et les photos s'assemblent mal ([PanoTools.org Wiki, « No-parallax point », révision du 25 juin 2016](https://wiki.panotools.org/index.php?title=No-parallax_point&oldid=15841), lu le 6 décembre 2026).

**Le point sans parallaxe.** Avec la plupart des objectifs, il existe un point autour duquel l'appareil tourne sans parallaxe : le centre de la pupille d'entrée, l'image du diaphragme vue par l'avant de l'objectif (PanoTools). C'est le sommet de l'angle de champ, qu'on appelle aussi centre de perspective, et il faut tourner autour de lui pour assembler un panorama sans erreur de parallaxe ([Wikipedia, « Entrance pupil », révision 1389944364](https://en.wikipedia.org/w/index.php?title=Entrance_pupil&oldid=1389944364), source secondaire, lu le 6 décembre 2026). Les photographes de panoramas l'appellent souvent « point nodal » : c'est une erreur, les points nodaux d'un objectif sont d'autres points (PanoTools ; Wikipedia).

**Où il se trouve.**
- **Sur l'axe de l'objectif**, derrière, dans ou devant l'objectif selon sa formule optique (Wikipedia).
- **Il bouge avec le zoom** : allonger la focale le recule en général le long de l'axe (Wikipedia). Sur un zoom, il faut le chercher pour la focale utilisée.
- **Pas de point unique sur un fish-eye** : le point varie avec l'angle par rapport à l'axe ; on en choisit un pour l'angle où l'on assemble (PanoTools).
- **Et la vis du trépied ?** Sur un trépied ordinaire, l'appareil tourne autour de sa vis, sous le boîtier. Rien ne garantit que le point sans parallaxe soit au-dessus : déduction de TutoPhoto, à vérifier par l'essai ci-dessous.

**Le trouver.** Par essais : aligne un objet proche et un objet lointain, tourne l'appareil, et déplace le point de rotation jusqu'à ce qu'ils restent alignés (PanoTools : « Just adjust the rotation point so that foreground and background points stay lined up »). TutoPhoto en déduit que, sur un trépied, il faut pour cela un accessoire qui avance ou recule l'appareil, comme une rotule panoramique.

**Quand ça compte.** Quand le panorama a un premier plan proche. Calcul de TutoPhoto : si la pupille d'entrée se déplace de 4 cm entre deux photos, un objet à 1 m se décale de 0,04 ÷ 1 ≈ 2,3° par rapport au fond très lointain, environ 190 pixels à 18 mm sur l'EOS R50 (18 mm valent environ 4 840 pixels de son capteur, 22,3 mm pour 6 000 pixels) ; à 100 m, cent fois moins, environ 2 pixels.

**Le panorama de l'EOS R50.** Le mode Photo panoramique assemble dans le boîtier une rafale prise en tournant l'appareil à vitesse constante, déclencheur enfoncé. Canon prévient que certains sujets peuvent mal s'assembler, dont les sujets en mouvement et les « Sujets à courte portée » ([Canon, manuel de l'EOS R50, « Mode Photo panoramique »](https://cam.start.canon/fr/C011/manual/html/UG-02_BasicShooting_0110.html), lu le 6 décembre 2026).

## Simulateur

- **Toujours sans parallaxe.** L'appareil du simulateur tourne autour de son point sans parallaxe : un glisser dans le viseur change son orientation, jamais sa position (le code recopie sa position à chaque image). C'est un choix du simulateur : sur un vrai boîtier, tout dépend du point autour duquel il tourne (section « Explication »).
- **La parallaxe par le déplacement.** La vue de dessus déplace l'appareil sans le tourner (fiche OPT-06) : les personnages, le banc et la poubelle, en 3D, glissent alors devant le fond. Le fond, une photo placée à 500 m, ne bouge presque pas, comme un fond très lointain (approximation dite dans la fiche OPT-06).

## Exercice

Voir la parallaxe dans le simulateur, puis chercher le point sans parallaxe avec ton boîtier.

- **Dans le simulateur.** Focale de 18 mm. Repère Dennis, l'homme en costume gris, et le tronc d'arbre du fond le plus proche de lui. Glisse dans le viseur pour l'amener près du bord du cadre, puis revient : regarde s'il se décale par rapport au tronc. Puis touche la vue de dessus à droite de l'appareil, à environ 1,5 m (la carte est en mètres) : de combien Dennis se décale-t-il ?
- **Avec ton boîtier, sur trépied.** Un objet fin et proche (un poteau à 1 m environ) devant un objet lointain (l'angle d'un bâtiment) : aligne-les au centre du cadre. Tourne l'appareil sur la rotule pour les amener au bord du cadre. S'ils se séparent, l'appareil ne tourne pas autour de son point sans parallaxe.
- **Le panorama.** En mode Photo panoramique, fais un panorama avec un sujet proche, puis le même sans sujet proche, et compare les raccords.

Réponses :
- **La rotation** ne décale pas Dennis par rapport au tronc : le simulateur tourne autour du point sans parallaxe.
- **Le déplacement.** Calcul de TutoPhoto : Dennis est à x = −1 m, à 6,5 m devant l'appareil. Après le déplacement, il est à 2,5 m sur la gauche : sa direction passe de 1 ÷ 6,5 à 2,5 ÷ 6,5 de pente, de 8,7° à 21° à gauche de l'axe, soit environ 12° de décalage. À 18 mm, le demi-cadre fait 11,15 ÷ 18 ≈ 0,62 de pente : Dennis glisse de (0,38 − 0,15) ÷ 1,24, près d'un cinquième de la largeur du cadre, alors que le tronc du fond ne bouge presque pas.
- **Sur trépied**, si le poteau se sépare de l'angle du bâtiment, avance ou recule l'appareil sur une rotule panoramique, si tu en as une, jusqu'à ce qu'ils restent alignés (PanoTools). Pour le panorama du boîtier, Canon ne promet un bon assemblage ni avec un sujet proche ni avec un sujet qui bouge.
