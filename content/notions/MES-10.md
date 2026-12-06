# MES-10 · ISO auto

## Explication

Avec le contrôle de la sensibilité auto, l'appareil règle lui-même la sensibilité s'il est impossible d'obtenir l'exposition optimale avec la valeur choisie ([Nikon, manuel en ligne Z 7/Z 6, « ISO Sensitivity Settings »](https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_03_08.html) ; [en français, « Réglage de la sensibilité »](https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_03_08.html), relus le 22 novembre 2026). Deux réglages l'encadrent (même source) :
- la sensibilité maximale, pour éviter qu'elle ne monte trop ;
- la vitesse d'obturation minimale, en dessous de laquelle l'ISO auto entre en jeu en modes P et A ; la vitesse peut quand même descendre plus bas si la sensibilité maximale ne suffit pas.

En mode M, l'ISO auto règle la sensibilité pour l'exposition optimale à la vitesse et à l'ouverture choisies ([« The Mode Dial »](https://onlinemanual.nikonimglib.com/z7_z6/en/06_shooting_controls_01.html) ; [« Sélecteur de mode »](https://onlinemanual.nikonimglib.com/z7_z6/fr/06_shooting_controls_01.html)), et tient compte de la correction d'exposition ([« The Exposure Compensation Button »](https://onlinemanual.nikonimglib.com/z7_z6/en/06_shooting_controls_03.html) ; [« Commande correction d'exposition »](https://onlinemanual.nikonimglib.com/z7_z6/fr/06_shooting_controls_03.html)). L'ISO auto est activé par défaut sur le Z 6 ([« Defaults »](https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_01.html) ; [« Réglages par défaut »](https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_01.html), relus le 22 novembre 2026).

## Simulateur

Dans la fenêtre « Exposition » : contrôle de la sensibilité auto, sensibilité maximale (ISO 200 à 6400) et vitesse minimale. La molette s'appelle alors « ISO auto » et montre la valeur retenue. Le mode P n'est pas simulé : seuls les modes M, A et S le sont.

Une règle vient du manuel du Nikon D850, celui du Z 6 ne la donnant pas : l'ISO auto du D850 descend jusqu'à ISO 64 ([Nikon, manuel en ligne D850, « Auto ISO Sensitivity Control »](https://onlinemanual.nikonimglib.com/d850/en/10_iso_sensitivity_02.html), relu le 20 novembre 2026) ; TutoPhoto en tire ISO 100, le bas de la plage normale du Z 6, sous laquelle il n'y a que les réglages étendus Lo (voir EXP-06). Le même manuel précise qu'en mode A la sensibilité n'est modifiée que si la vitesse passerait sous la vitesse minimale ; TutoPhoto suit cette règle.

Sur le Z 6, la vitesse minimale est réglée au départ sur « Automatique » (« Defaults », lien plus haut) : l'appareil la choisit d'après la focale de l'objectif, plus rapide au téléobjectif (« Réglage de la sensibilité », lien plus haut). La page ne donne pas la règle, et TutoPhoto ne simule pas cette option : il part de 1/30 s, la valeur que le manuel du D850 fixe quand « Automatique » ne peut pas fonctionner, avec un objectif sans microprocesseur et sans données d'objectif (même page du D850). De même, la sensibilité maximale part de ISO 6400, le haut de l'échelle de TutoPhoto, et non de ISO 51 200 comme sur le Z 6 (« Defaults »).

## Exercice

La fiche du référentiel parle d'un enfant qui court en fin de journée ; dans le parc, c'est le chien. Avec la focale à 50 mm, règle le mode A à f/8, ISO 100, la correction à « ±0,0 IL », l'ISO auto avec une vitesse minimale de 1/1250 s et une sensibilité maximale de 6400. L'appareil prend environ ISO 1250 et 1/1250 s. À 1/1250 s (1/1290 s exactement), le chien (3,5 m/s à 9 m) laisse sur le capteur une traînée de 50 × 3,5 / (9 × 1290) ≈ 0,015 mm, soit 0,015 × 1500 / 22,3 ≈ 1,0 px sur la photo, sous la limite de 1,2 px : il est figé. À 1/1000 s, 0,019 mm, soit 1,3 px : c'est trop. Pour le vérifier avec le défi SIT-06, fais le point sur le chien : AF-C, AF zone automatique et « Détection des animaux » (MAP-09). À f/8, la zone nette ne va pas loin (NET-01) : si la mise au point se fait sur le fond, à 26,7 m par exemple, elle ne commence qu'à 10,6 m, et le chien, à 9 m, est flou quelle que soit la vitesse. Déclenche quand l'indication de mise au point affiche « œil » ou « visage » vers 9 m.
