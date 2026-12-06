# OPT-01 · Focale et angle de champ

## Explication

- **La focale règle le champ.** Pour un objectif qui donne une image rectiligne, mis au point à l'infini, l'angle de champ le long d'un côté du capteur vaut 2 × arctan(côté ÷ (2 × focale)) ([Wikipedia, « Angle of view (photography) », révision 1382676604](https://en.wikipedia.org/w/index.php?title=Angle_of_view_%28photography%29&oldid=1382676604), source secondaire, relue le 5 décembre 2026) : plus la focale est longue, plus l'angle est étroit. Sur le grand côté d'un capteur de 35,9 mm (Nikon Z 6), cela donne 73,6° à 24 mm, 39,5° à 50 mm et 10,3° à 200 mm. La même page dit que l'angle varie un peu quand la mise au point n'est pas à l'infini.
- **Grand-angle et téléobjectif.** Un grand-angle saisit un champ large ; un téléobjectif n'en saisit qu'une petite partie, qu'il montre plus grande. Pour Nikon School, les grands-angles vont en général de 10 à 35 mm, les téléobjectifs de 100 à 400 mm et au-delà ([Nikon School of Photography, « Working Notes Section One - Better Photos »](https://static.nikonusa.com/pdf/nikonschool/sat.pdf), document de cours, source secondaire, relu le 5 décembre 2026). Le capteur compte aussi : à la même focale, un capteur APS-C cadre plus serré qu'un plein format (BOI-28).
- **Depuis le même point, la perspective ne change pas.** Ce qui change la perspective, c'est la distance, pas l'objectif : deux photos de la même scène prises du même endroit ont exactement la même géométrie, quel que soit l'objectif ; recadrées pour montrer la même portion de la scène, elles se superposent. Le grand-angle paraît « étirer » les distances et le téléobjectif les « écraser » parce qu'on se sert en général du premier de près et du second de loin ([Wikipedia, « Perspective distortion », révision 1381419682](https://en.wikipedia.org/w/index.php?title=Perspective_distortion&oldid=1381419682), source secondaire, lue le 5 décembre 2026).
- **Depuis le même point, la profondeur de champ change.** À la même distance et à la même ouverture, un grand-angle a plus de profondeur de champ qu'un téléobjectif : un 24 mm à f/5.6 en a plus qu'un 100 mm à f/5.6 (Nikon School). Le détail et les chiffres : NET-01.

## Simulateur

- **Le zoom** : les boutons « − » et « + » de la focale, de 18 à 200 mm (18, 24, 28, 35, 50, 70, 85, 105, 135 et 200 mm). Le champ est calculé par la formule ci-dessus, sur le capteur APS-C de l'EOS R50, celui du boîtier simulé (22,3 × 14,9 mm).
- **Une simplification** : le champ y garde sa valeur à l'infini à toute distance de mise au point ; la petite variation dont parle Wikipedia n'est pas simulée.

## Exercice

Zoomer depuis un point fixe : le cadre change, pas la perspective.

- **Prépare.** Réglages de départ (mode M, f/8, 1/100 s). Sur la vue de dessus, touche « Retour au départ » : l'appareil est à environ 6,5 m du groupe.
- **Au 18 mm**, sans bouger, déclenche. Le groupe est petit au milieu ; le banc entre à gauche, des poubelles à droite (CMP-01).
- **Au 50 mm**, toujours sans bouger, déclenche. Le groupe remplit le cadre.
- **Compare** les deux photos à l'écran de revue. Le 50 mm montre le milieu du 18 mm, agrandi environ 2,8 fois : Dennis, Sophia, Fabienne, la clôture et les arbres derrière gardent les mêmes places les uns par rapport aux autres. Seul ce qui bouge, comme le promeneur, a changé entre les deux déclenchements. Le recadrage du 18 mm est seulement moins détaillé : il a moins de pixels.
- **Sur ton boîtier.** Choisis un bâtiment, une statue ou un arbre. Sans bouger, trouve en zoomant la focale la plus longue qui le garde entier dans le cadre ; prends-le aussi à la focale la plus courte de ton zoom. Recadre la seconde photo sur ton ordinateur ou sur l'écran de l'appareil : elle se superpose à la première. Puis avance de quelques pas et reprends-le en entier à la focale courte : cette fois, les proportions entre le sujet et ce qui est derrière changent.

Les calculs, avec la formule de la section « Explication » (capteur de 22,3 mm de large, groupe à 6,5 m) : à 18 mm, le cadre fait 6,5 × 22,3 ÷ 18 = 8,1 m de large à la distance du groupe ; à 50 mm, 6,5 × 22,3 ÷ 50 = 2,9 m ; 8,1 ÷ 2,9 = 50 ÷ 18, environ 2,8. Mesuré dans le site construit (Chromium), avec l'ancien boîtier plein format, au 24 et au 70 mm : le milieu du viseur au 24 mm, agrandi 70 ÷ 24 fois, se superpose au viseur au 70 mm, personnages, clôture et arbres compris ; seul le promeneur s'était déplacé. Le rapport ne dépend que des focales, pas du capteur.
