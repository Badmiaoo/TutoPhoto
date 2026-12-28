# EXP-06 · ISO

## Explication

Le manuel du Nikon Z 6 le résume : plus la sensibilité ISO est élevée, moins il faut de lumière pour exposer, ce qui permet des vitesses plus rapides ou des ouvertures plus petites, mais plus l'image risque d'être affectée par le bruit ([Nikon, manuel en ligne Z 7/Z 6, « The ISO (ISO Sensitivity) Button »](https://onlinemanual.nikonimglib.com/z7_z6/en/06_shooting_controls_02.html) ; [en français](https://onlinemanual.nikonimglib.com/z7_z6/fr/06_shooting_controls_02.html), relus le 22 novembre 2026). Les réglages étendus ont un prix : le bruit est « notamment plus susceptible d'apparaître » de Hi 0,3 à Hi 2, et en Lo les hautes lumières peuvent perdre des détails (même source).

Pourquoi le bruit vient surtout du manque de lumière : dans les modes automatiques (P, S, A), monter l'ISO fait viser une exposition plus faible ; l'appareil capte moins de lumière, et « this reduction in light leaves the image looking noisier » ([Richard Butler, « What is ISO invariance, and should I care? », DPReview, publié le 27 juillet 2026, mis à jour le 16 septembre 2026](https://www.dpreview.com/articles/iso-invar/), source secondaire, texte relevé par Julien le 11 novembre 2026). La plupart des appareils amplifient davantage le signal quand on monte l'ISO ; amplifier d'un cran fait sortir le cran le plus clair des hautes lumières de la plage du convertisseur : il est écrêté et ne se récupère pas (même source). Un capteur est dit « ISO invariant » quand monter l'ISO d'un cran retire un cran de plage dynamique sans rien gagner dans les ombres : on abandonne seulement un cran de hautes lumières (même source).

Le bruit a deux familles de sources ([Spencer Cox, « ISO Invariance Explained », Photography Life, mis à jour le 22 août 2022](https://photographylife.com/iso-invariance-explained), source secondaire, texte relevé par Julien le 11 novembre 2026) :
- le bruit photonique vient de la scène elle-même, pas de l'appareil : les photons n'arrivent pas tous également, et cette part aléatoire vaut la racine carrée du nombre de photons ; les zones sombres, qui en reçoivent moins, sont donc proportionnellement plus bruitées ;
- le bruit de lecture vient de l'appareil.

Les ISO étendus « simulés » par l'appareil n'apportent rien en qualité d'image et écrêtent plus facilement les hautes lumières (même source).

Pour juger le bruit, la norme des sensibilités numériques retient un rapport signal sur bruit de 40:1 pour une « excellent image quality » et de 10:1 pour une « acceptable image quality » ([Wikipedia, « Film speed », révision 1383727213](https://en.wikipedia.org/w/index.php?title=Film_speed&oldid=1383727213), source secondaire, relue le 22 novembre 2026).

## Simulateur

Si tu n'as rien changé, l'ISO auto est activé, comme sur le Z 6 : l'appareil rattrape tes réglages en changeant la sensibilité. Le simulateur garde la plupart de tes choix d'une visite à l'autre ; seules les molettes reviennent à f/8, 1/100 s, ISO 100 et 50 mm.

L'indicateur d'exposition, c'est la réglette graduée de −3 à +3 et le bouton à sa droite, qui écrit le mode et l'écart (par exemple « M · −0,2 IL »). Touche ce bouton : la fenêtre « Exposition » s'ouvre. Pour voir l'effet de chaque réglage seul, décoche « AUTO » sous « Sensibilité ISO » (voir MES-10).

La molette « ISO » (« ISO auto » tant qu'il est activé) va de 100 à 6400 par tiers de cran (le Z 6 va de ISO 100 à 51 200, et plus bas ou plus haut en réglages étendus, Lo et Hi, d'après la page du manuel citée plus haut ; TutoPhoto s'arrête à 6400, limite choisie pour son boîtier et pas encore étendue). Le bruit photonique et le bruit de lecture sont calculés à partir de mesures d'un capteur réel (approximation : voir EXP-08) et se voient dans le viseur et sur la photo, à la loupe à 100 %. L'indicateur d'équilibre et le bulletin donnent le rapport signal sur bruit au point visé, avec les seuils 40:1 et 10:1. Avec l'ISO auto (MES-10), l'appareil choisit la sensibilité.

## Exercice

En mode M, sans ISO auto et avec la correction d'exposition à « ±0,0 IL », impose f/4 et 1/1000 s. Trouve l'ISO le plus bas qui expose correctement. À ISO 100, l'indicateur affiche −1,5 IL : il manque 1,5 IL, soit ISO 100 × 2^1,5 ≈ 283, entre deux crans. ISO 250 donne −0,2 IL, ISO 320 donne +0,2 IL. Réponse : ISO 250.

Compare ensuite le bruit. Au bouton de mise au point, choisis « Autofocus One-Shot » et « 1 collimateur AF ». Touche un point immobile et sombre du sol, en bas du cadre : le rapport signal sur bruit dépend de la luminosité du point visé, et un personnage qui bouge le fait varier d'une lecture à l'autre. Lis-le sur la ligne de l'ISO de l'indicateur d'équilibre, en haut à gauche du viseur ; sur un téléphone, il est replié au départ : touche le petit triangle pour l'ouvrir. Règle ISO 320, puis :
- passe à ISO 6400 sans rien changer d'autre : la photo est surexposée de 4,5 IL, mais le rapport signal sur bruit change peu, bien moins qu'à l'étape suivante, car la lumière captée est la même ;
- garde ISO 6400 et reviens à une exposition correcte, à f/9 et 1/4000 s : le capteur reçoit environ vingt fois moins de lumière qu'à ISO 320, et le rapport signal sur bruit est divisé par environ 4,5 (√20). Comme le dit l'explication, le bruit vient surtout du manque de lumière.

## Situation réelle

En fin de journée ou à l'intérieur, la lumière manque : à l'ouverture la plus grande, la vitesse devient trop lente pour figer un sujet qui bouge. Monte l'ISO : plus la sensibilité est élevée, moins il faut de lumière, ce qui permet des vitesses plus rapides ou des ouvertures plus petites, au prix d'un bruit plus probable ([Nikon, manuel en ligne Z 7/Z 6 en français, page de la commande ISO](https://onlinemanual.nikonimglib.com/z7_z6/fr/06_shooting_controls_02.html), relu le 5 décembre 2026). En plein jour, quand la lumière suffit, un ISO bas limite ce risque (même source). L'ISO auto fait ce choix pour toi : il ne monte que si la lumière manque (MES-10).
