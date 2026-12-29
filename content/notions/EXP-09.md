# EXP-09 · Plage dynamique

## Explication

**Ce que c'est.** La plage dynamique est le rapport entre la plus grande et la plus petite valeur qu'on peut mesurer ; en photo, il se compte en diaphs, c'est-à-dire en IL (EXP-03) : « base-2 (doublings, bits or stops) ». Les photographes parlent de la plage dynamique d'une scène, l'écart de luminance entre ses zones les plus claires et les plus sombres, et de celle d'un appareil, l'écart qu'il peut enregistrer ([Wikipedia, « Dynamic range », révision 1384581363](https://en.wikipedia.org/w/index.php?title=Dynamic_range&oldid=1384581363), source secondaire, lue le 6 décembre 2026). Pour un capteur, cette plage est souvent limitée en haut par la saturation, en bas par le bruit (même source, section « Metrology ») : la lumière la plus forte avant que les pixels saturent, la plus faible qu'il distingue encore de son bruit (EXP-08).

**Quand la scène dépasse le capteur.** Une photo n'a qu'un réglage pour tout le cadre (EXP-14). Si l'écart de la scène dépasse celui du capteur, tu perds un bout : des hautes lumières écrêtées, blanches sans détail, ou des ombres écrêtées, noires sans détail ([Canon, manuel de l'EOS R50, « Mode HDR »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0110.html), lu le 6 décembre 2026). L'histogramme le montre à la lecture : « Si le nombre de pixels sur la gauche est trop élevé, les détails dans les ombres sont perdus, et si le nombre de pixels sur la droite est trop élevé, les détails dans les hautes lumières sont perdus » ([Canon, manuel de l'EOS R50, « Personnalisation de l'affichage des informations de lecture »](https://cam.start.canon/fr/C011/manual/html/UG-07_Playback_0270.html), lu le 6 décembre 2026). Tu choisis alors quoi sacrifier, avec la correction d'exposition (MES-04) : la silhouette ou le fond brûlé d'un contre-jour en sont deux exemples (LUM-06).

**Ce que l'ISO y change.** La plupart des appareils amplifient davantage le signal quand on monte l'ISO : amplifier d'un cran fait sortir de la plage le cran le plus clair des hautes lumières, qui ne se récupère pas ([Richard Butler, « What is ISO invariance, and should I care? », DPReview](https://www.dpreview.com/articles/iso-invar/), source secondaire, texte relevé par Julien le 11 novembre 2026 ; fiche EXP-06). À ISO bas, la plage est la plus large.

**Les aides du boîtier.** Elles ne changent pas le capteur ; elles traitent l'image, ou combinent plusieurs vues :
- **Canon EOS R50** : « Priorité hautes lumières » (menu Prise de vue) « améliore la gradation dans les hautes lumières » ; « Le bruit peut légèrement augmenter » et l'ISO commence alors à 200 ([Canon, manuel de l'EOS R50, « Priorité hautes lumières »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0130.html), lu le 6 décembre 2026). Le « Mode HDR » fusionne trois vues à des expositions différentes, en HEIF ou en JPEG, pas en RAW ; il convient aux paysages et aux natures mortes (« Mode HDR »).
- **Nikon Z 6** : le « D-Lighting actif » (menu i) « préserve les détails dans les hautes lumières et les ombres » ; à utiliser « pour les scènes très contrastées, par exemple lors de la prise de vue d'un extérieur très lumineux à travers une porte ou une fenêtre » ; du bruit et des ombres irrégulières peuvent apparaître ([Nikon, manuel en ligne Z 7/Z 6, « Menu i du mode photo »](https://onlinemanual.nikonimglib.com/z7_z6/fr/07_the_i_button_02.html), lu le 6 décembre 2026).
- **Sony A6000** : l'« Opti Dyna (DRO) » (MENU, Réglages de prise de vue, « Opti Dyn/HDR aut ») analyse le contraste entre le sujet et l'arrière-plan, zone par zone, pour « produire une image à la luminosité et la gradation optimales » ; « Auto » par défaut, ou un niveau de Lv1 à Lv5 ([Sony, Manuel d'aide ILCE-6000, « Opti Dyna (DRO) »](https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378597.html), lu le 6 décembre 2026).

Hors du boîtier : la fusion de plusieurs expositions par logiciel (HDR, MES-08 pour la série), ou un filtre gris dégradé, sombre en haut, posé sur le ciel ; il « does not increase the fixed dynamic range available at the film or sensor », mais rend l'exposition plus égale (« Dynamic range »).

## Simulateur

Le simulateur écrête à la saturation du capteur et donne aux ombres un bruit plus fort, en proportion (EXP-08). Ses chiffres pour l'EOS R50 (mesures de [William J. Claff, PhotonsToPhotos, « Input-referred Read Noise versus ISO Setting »](https://www.photonstophotos.net/Charts/RN_e.htm)) : 34 577 électrons à saturation à ISO 100, un bruit de lecture de 4,32 électrons. Calcul de TutoPhoto, en prenant ce bruit pour le bas de la plage : log₂(34 577 / 4,32) = 13,0 IL à ISO 100. À ISO 1600, la saturation tombe à 34 577 × 100 / 1600 = 2 161 électrons, le bruit de lecture à 2,35 : log₂(2 161 / 2,35) = 9,8 IL. Le choix de ce bas (signal égal au bruit) est une convention de ce calcul, non sourcée pour la photo.

Dans ce cadre, presque sans ciel, la scène du parc est peu contrastée ; le parc entier est plus contrasté : entre le haut de son ciel et le sol, le fichier HDR de la même prise de vue compte 5,7 IL, contre 3,0 dans TutoPhoto (calcul de TutoPhoto ; MES-07). Fenêtre « Exposition » : mode Av, « AUTO » décoché sous « Sensibilité ISO », f/8, ISO 100, focale 18 mm. Clique en bas du viseur, sur le sol de feuilles, pour y viser. Fais une photo par correction ; sur l'écran de revue, le bouton « Infos » donne la part de pixels à la valeur maximale, le bulletin le bruit au point visé. Mesuré le 29 décembre 2026 dans le site construit, avec le boîtier simulé, l'EOS R50, au 18 mm, à trois instants de la scène :
- **0** : 1/100 s, moins de 0,1 % de pixels à la valeur maximale ; sol à 155:1 ;
- **+1 IL** : 1/50 s, de 2,4 à 2,5 % ;
- **+2 IL** : 1/25 s, de 11,4 à 11,5 % ;
- **+3 IL** : 1/13 s, de 47,8 à 48,0 % : près de la moitié de l'image est écrêtée ;
- **−2 IL** : 1/400 s, aucun pixel à la valeur maximale ; sol à 77:1 ;
- **−3 IL** : 1/800 s, aucun ; sol à 54:1, encore « excellent ».

Ce que ça montre : dans ce cadre, presque sans ciel, la scène du parc est peu contrastée ; sous-exposer coûte peu, et surexposer brûle vite. La tienne peut donner des chiffres un peu différents, le promeneur et le chien bougent.

## Exercice

Une scène plus contrastée que ton capteur : depuis l'intérieur, une fenêtre ou une porte ouverte sur un extérieur au soleil, avec le mur de la pièce dans le cadre (l'exemple de Nikon). Mode A, ISO 100, la fonction de ton boîtier (Priorité hautes lumières, D-Lighting actif, DRO) désactivée.
- Une photo à correction 0. À la lecture, affiche l'histogramme (BOI-29) : regarde ses deux bords.
- Choisis quoi sacrifier. Correction négative jusqu'à ce que la droite de l'histogramme ne déborde plus : l'extérieur garde ses détails. Puis correction positive jusqu'à voir les détails du mur.
- Correction à 0, active la fonction de ton boîtier et refais la photo ; sur l'EOS R50, essaie aussi le mode HDR, appareil posé.

Ce que tu dois voir, d'après les sources :
- **À 0** : des pixels entassés sur un bord, ou sur les deux : la scène dépasse la plage du capteur.
- **Extérieur protégé** : le mur sombre, ses détails perdus vers la gauche ; **mur détaillé** : la fenêtre blanche, ses détails perdus vers la droite.
- **Avec la fonction ou le mode HDR** : moins de hautes lumières et d'ombres écrêtées, mais parfois plus de bruit (Canon, Nikon).
