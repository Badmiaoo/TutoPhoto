# CMP-07 · Point de vue

## Explication

- **Deux choix : la hauteur, puis l'angle.** La hauteur, c'est où tu tiens l'appareil par rapport au sol : à hauteur d'œil, debout ; plus haut, bras levés ou sur une marche ; plus bas, accroupi. L'angle, c'est vers où il pointe : à l'horizontale, vers le bas ou vers le haut. Choisis la hauteur d'abord, puis l'angle ([Canon Asie, « Camera Basics #14: Position and Angle », Tomoko Suzuki, 2017, mis à jour en 2026](https://snapshot.asia.canon/en/article/camera-basics-14-position-and-angle), source secondaire, lu le 5 décembre 2026).
- **Plongée, contre-plongée.** L'objectif dirigé du haut vers le bas, c'est une plongée ([Académie française, 9e édition, « plongée »](https://www.cnrtl.fr/definition/academie9/plong%C3%A9e)) ; dirigé du bas vers le haut, une contre-plongée ([Académie française, 9e édition, « contre-plongée »](https://www.cnrtl.fr/definition/academie9/contre-plong%C3%A9e), lus le 5 décembre 2026).
- **Ce que chacun donne.** À hauteur d'œil et à l'horizontale, la photo ressemble à ce que tu vois : naturelle, stable, mais à la longue toutes pareilles. Plus bas, la vue sort de l'ordinaire et frappe davantage, plus encore l'appareil pointé vers le haut : un sujet haut paraît alors imposant, et le fond est souvent le ciel. Pointé vers le bas, tu montres le sujet en entier avec ce qui l'entoure, mais le fond est souvent le sol : choisis-le (Canon Asie, « Camera Basics #14 »).
- **Pointé vers le haut, les verticales se rejoignent.** Quand on photographie un grand immeuble depuis le sol en penchant l'appareil vers le haut, il paraît tomber en arrière ([Wikipedia, « Perspective control », révision 1376293807](https://en.wikipedia.org/w/index.php?title=Perspective_control&oldid=1376293807), source secondaire, relue le 10 décembre 2026) : ses verticales se rapprochent vers le haut, d'autant plus que la focale est courte ([Wikipedia en français, « Contre-plongée », révision 240470758](https://fr.wikipedia.org/w/index.php?title=Contre-plong%C3%A9e&oldid=240470758), source secondaire, lue le 10 décembre 2026). Pointé vers le bas, elles se rapprochent vers le bas : la même géométrie, retournée (déduction de TutoPhoto). L'appareil tenu à l'horizontale, elles restent parallèles : la perspective se voit moins quand l'objectif est parallèle au sujet ([Canon Asie, SNAPSHOT, « Lens Basics #5: Perspective », 20 novembre 2024](https://snapshot.asia.canon/en/article/lens-basics-5-perspective), source secondaire, relu le 10 décembre 2026).
- **Un enfant, un animal : à leur hauteur.** Debout, on photographie un enfant de haut : sa tête paraît plus grosse, ses pieds plus petits, et on voit le dessus de sa tête plus que son visage. Baisse-toi à sa hauteur ([Nikon USA, « Taking Better Photos of Your Kids at Play », 2012](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/taking-better-photos-of-your-kids-at-play), source secondaire, lu le 5 décembre 2026), ou tiens l'appareil bas et vise sur l'écran orientable ; pour un petit sujet, vise à hauteur de ses yeux ([Nikon USA, « Top 10 Photo Tips For Better Images », Corey Rich et Dave Black, 2017](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/top-10-photo-tips-for-better-images), source secondaire, relu le 5 décembre 2026).
- **Changer de place, pas seulement de hauteur.** Un pas vers le sujet, ou le zoom, remplit le cadre, écarte un fond chargé et met le sujet en valeur ; un objet du fond qui sort de sa tête se règle en se déplaçant (Nikon USA, « Top 10 Photo Tips » ; voir CMP-05).

## Simulateur

Dans TutoPhoto, l'appareil reste à 1,6 m du sol : le fond du parc est une photo à 360° prise d'un seul point, et une autre hauteur décollerait les personnages de son sol (choix de TutoPhoto). Cette hauteur est supposée : Poly Haven ne publie pas celle de la photo ([Poly Haven, réponse de son API pour « autumn_hockey »](https://api.polyhaven.com/info/autumn_hockey), lue le 29 décembre 2026). Tu ne peux donc ni te baisser ni monter, mais tu peux :

- **choisir l'angle** : glisse dans le viseur vers le bas pour pencher l'appareil vers le sol, vers le haut pour le pencher vers le ciel ; il s'arrête à 40° de chaque côté. Au départ, il penche déjà de 3° vers le bas. L'écran n'affiche pas l'angle : regarde où tombe l'horizon dans le cadre ;
- **changer de place** : touche la vue de dessus pour déplacer l'appareil ; il garde son orientation et son angle ; « Retour au départ » le remet à sa place et dans sa direction de départ.

Le chien, les yeux à 0,67 m du sol, est donc toujours vu d'au-dessus : selon ta place, de 13° sous l'horizontale au plus près de sa course (4 m) à 3° au plus loin (18,6 m). Calcul de TutoPhoto : l'angle vaut atan((1,6 − 0,67) ÷ distance).

## Exercice

**Dans TutoPhoto.** Au 18 mm (focale la plus courte, boutons « Focale »).

- **Plongée de près.** Sur la vue de dessus, touche le banc (le rectangle) : l'appareil va au bord de la zone permise, juste en face de lui, à environ 2,75 m. Glisse vers le bas jusqu'à avoir le banc au milieu du cadre : il faut pencher franchement, d'environ 20° (de 17 à 21°, mesuré dans TutoPhoto le 10 décembre 2026). Touche le banc dans le viseur pour y faire le point. Tu vois l'assise par-dessus, et le fond est le sol. Déclenche.
- **À hauteur, de loin.** Touche la carte au bas de la zone, sous le banc : l'appareil en est à environ 14 m. Glisse vers le haut jusqu'à avoir l'horizon au milieu du cadre : l'appareil est horizontal, et le banc, un peu sous le milieu. Passe au 50 mm pour le grossir, et touche-le pour y faire le point. Tu le vois presque de face, et derrière lui le parc. Déclenche.
- **Contre-plongée sur les arbres.** « Retour au départ », 18 mm. Glisse vers le haut jusqu'au bout (40°) : les troncs penchent les uns vers les autres vers le haut. Calcul de TutoPhoto, d'après le point de fuite des verticales, à la distance f ÷ tan(angle) du centre de l'image : à 40°, une verticale au bord du cadre penche de 27,6° au 18 mm, et de 10,6° au 50 mm. Passe au 50 mm sans toucher à l'angle : il ne reste presque que des branches et du feuillage, et les troncs penchent moins. Les arbres penchent aussi d'eux-mêmes : regarde le tronc le plus droit, et compare avec l'appareil remis à l'horizontale, l'horizon au milieu du cadre.
- **Compare** les photos à l'écran de revue : d'où vois-tu l'assise du banc ? Quel fond chaque angle te donne-t-il : le sol, le parc, les branches ?

**Dehors, avec ton boîtier**, ce que TutoPhoto ne permet pas, la hauteur : sur un sujet bas qui ne bouge pas trop, un enfant assis, un chien couché, ou une peluche posée par terre.

- **Debout.** À deux ou trois pas, debout, l'appareil à l'œil et pointé vers le bas sur le sujet. Fais le point sur ses yeux (MAP-09), déclenche.
- **À sa hauteur.** Accroupis-toi, ou mets-toi à genoux, jusqu'à avoir l'appareil à la hauteur de ses yeux, à l'horizontale ; avec un écran orientable, tu peux tenir l'appareil bas et viser sur l'écran. Déclenche.
- **Plus bas.** Plus bas encore, l'appareil pointé un peu vers le haut. Déclenche.
- **Plus près.** De nouveau à sa hauteur, avance d'un pas, ou zoome, jusqu'à ce qu'il remplisse le cadre. Déclenche.
- **Compare** les photos à l'écran de revue : sur laquelle vois-tu son visage plutôt que le dessus de sa tête ? Sur laquelle sa tête paraît-elle trop grosse pour son corps ? Quel fond chaque hauteur te donne-t-elle : le sol, ce qui est derrière lui, le ciel ?

## Situation réelle

Avant de photographier un enfant, un animal ou un sujet bas, baisse-toi à sa hauteur (Nikon USA). Devant un sujet haut, un arbre ou un monument, essaie aussi d'en bas, l'appareil pointé vers le haut (Canon Asie). Si le fond gêne, change de place avant de déclencher (Nikon USA, « Top 10 Photo Tips »).
