# OPT-05 · Luminosité d'un objectif

## Explication

- **Ce que c'est.** La luminosité d'un objectif est son ouverture maximale, c'est-à-dire son plus petit nombre f. Un objectif « lumineux » (« fast » en anglais) ouvre plus grand que la moyenne : il obtient la même exposition avec une vitesse plus rapide ; un objectif peu lumineux demande une vitesse plus lente ([Wikipedia, « Lens speed », révision 1379962566](https://en.wikipedia.org/w/index.php?title=Lens_speed&oldid=1379962566), source secondaire, lue le 5 décembre 2026). Pour Nikon School, ce sont en général les objectifs qui ouvrent à f/2.8, f/2, f/1.8 ou f/1.4 ; ils donnent plus de contrôle sur une faible profondeur de champ et permettent des vitesses plus rapides, mais coûtent presque toujours plus cher ([Nikon School of Photography, « Working Notes Section One - Better Photos »](https://static.nikonusa.com/pdf/nikonschool/sat.pdf), document de cours, source secondaire, relu le 5 décembre 2026). Les focales fixes sont en général plus lumineuses que les zooms (Wikipedia, « Lens speed »).
- **Lire l'objectif.** Sur un zoom 18-55 mm courant, l'inscription « 1:3.5-5.6 » veut dire : ouverture maximale f/3.5 à 18 mm, qui monte peu à peu jusqu'à f/5.6 quand on zoome vers 55 mm. Une focale fixe n'affiche qu'une ouverture, comme « 1:2.8 » (Nikon School). Un tel zoom est donc plus lumineux à 18 mm qu'à 55 mm (Wikipedia, « Lens speed »).
- **Ouverture constante ou variable.** Les zooms qui gardent une grande ouverture constante, en général f/2.8 ou f/2, se limitent le plus souvent à un rapport d'environ 3 entre leurs focales extrêmes ([Wikipedia, « Zoom lens », révision 1364409919](https://en.wikipedia.org/w/index.php?title=Zoom_lens&oldid=1364409919), source secondaire, lue le 5 décembre 2026).
- **Ce que ça coûte en exposition.** De f/3.5 à f/5.6, il y a quatre crans d'un tiers d'IL (f/4, f/4.5, f/5, f/5.6), soit 1 1/3 IL de lumière en moins (EXP-04). C'est pourquoi, en mode M, à vitesse et ISO fixes, la photo peut s'assombrir quand tu zoomes à pleine ouverture avec un zoom à ouverture variable.

## Simulateur

L'objectif du simulateur est un zoom de 18 à 200 mm qui ouvre à f/1.4 à toutes les focales : il n'existe pas, c'est un choix de TutoPhoto, dit dans la fenêtre « Boîtier simulé ». Son ouverture ne change donc pas quand tu zoomes. Pour voir ce que ferait un zoom à ouverture variable, l'exercice change l'ouverture à la main.

## Exercice

Comprendre pourquoi l'exposition bouge quand on zoome en M.

- **Dans le simulateur, à 18 mm « à pleine ouverture ».** Mode M, ISO auto coupé, ISO 100, f/3.5, 1/400 s : l'indicateur dit « M · +0,2 IL ». Imagine un zoom « 1:3.5-5.6 » au grand-angle, ouvert au maximum.
- **Tu zoomes.** Sur un vrai zoom de ce type, l'ouverture maximale passerait à f/5.6. Mets f/5.6 sans toucher au reste : l'indicateur dit « M · −1,2 IL », 1 1/3 IL de moins.
- **Rattrape l'exposition** par la vitesse : quatre crans plus lents, 1/160 s. L'indicateur revient à « M · +0,2 IL ». Le zoom peu lumineux t'oblige à poser plus longtemps, avec plus de risque de bougé (MVT-02), ou à monter les ISO.
- **Sur ton boîtier.** Lis l'inscription de ton objectif. En mode M, ISO fixe, mets l'ouverture maximale à la focale la plus courte, puis zoome en regardant le nombre f et l'indicateur d'exposition. Recommence à f/8 : note si le nombre f et l'indicateur bougent encore.

Les calculs, avec les formules du simulateur (EXP-03). En indices de tiers d'IL, f/3.5 vaut 8, f/5.6 vaut 12, 1/400 s vaut 41, 1/160 s vaut 37, ISO 100 vaut 0 ; la scène du parc vaut 12,5 IL. À f/3.5 et 1/400 s : (8 + 41 − 0 − 12) ÷ 3 = 12,33 IL, soit 12,5 − 12,33 = +0,17, affiché +0,2 IL. À f/5.6 : (12 + 41 − 12) ÷ 3 = 13,67 IL, soit −1,17, affiché −1,2 IL. À f/5.6 et 1/160 s : (12 + 37 − 12) ÷ 3 = 12,33 IL, +0,2 IL. Mesuré dans le site construit (Chromium), avec l'ancien boîtier plein format : « M · +0,2 IL », « M · −1,2 IL », « M · +0,2 IL » ; l'exposition ne dépend pas du capteur.
