# MAP-01 · Plan de mise au point

## Explication

Faire le point, c'est choisir la distance où l'image sera la plus nette. Les points à cette distance donnent sur le capteur des points ; ceux qui sont plus près ou plus loin donnent des taches floues, et la netteté baisse peu à peu à mesure qu'un objet s'éloigne du plan de mise au point ([Wikipedia, « Depth of field », révision 1383569728](https://en.wikipedia.org/w/index.php?title=Depth_of_field&oldid=1383569728), source secondaire, lue le 5 décembre 2026). Ce n'est pas un point mais un plan : sur un boîtier ordinaire, il est parallèle au capteur, et la zone nette s'étend entre deux plans parallèles à lui ([Wikipedia, « Scheimpflug principle », révision 1376929725](https://en.wikipedia.org/w/index.php?title=Scheimpflug_principle&oldid=1376929725), source secondaire, lue le 5 décembre 2026). Tout ce qui est à la même distance de l'appareil est donc net, au centre comme au bord du cadre.

- **Le déplacer.** L'autofocus place ce plan sur le sujet visé ; en mise au point manuelle, c'est toi qui le déplaces, en tournant la bague de mise au point de l'objectif ([Canon, manuel de l'EOS R50, « Mise au point manuelle »](https://cam.start.canon/fr/C011/manual/html/UG-06_AF-Drive_0100.html), lu le 5 décembre 2026). Avec un objectif RF, l'EOS R50 peut afficher la distance de mise au point ([Canon, manuel de l'EOS R50, « Affichage des informations de prise de vue »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0400.html), lu le 5 décembre 2026).
- **Plus de netteté derrière que devant.** La zone nette s'étend toujours plus loin derrière le sujet que devant lui (Wikipedia, « Depth of field ») : place le plan sur ce qui doit être net, pas au milieu de la scène.
- **Jusqu'où s'étend la zone** dépend de l'ouverture, de la focale et de la distance : c'est la profondeur de champ (NET-01).

## Simulateur

TutoPhoto n'a pas de bague de mise au point : en AF One-Shot, toucher le viseur fait le point à l'endroit touché et verrouille la distance, que le bandeau du viseur affiche (« verrouillée à »). La vue de dessus dessine le plan de mise au point et la zone nette, et cercle de vert les sujets que la photo jugerait nets ; le viseur montre le flou (fenêtre « Aperçu », « Profondeur de champ (approchée) »). Le fond du parc est une photo, que TutoPhoto place à 500 m : y faire le point revient à le faire au loin.

## Exercice

Faire le point sur trois sujets à des distances différentes, et voir le plan se déplacer. Avec la focale à 35 mm, choisis le mode Av à f/1.4, ISO 100 avec l'ISO auto activé et la correction d'exposition à « ±0,0 IL » ; en AF One-Shot, 1 collimateur AF. Touche « Retour au départ » sur la vue de dessus et, si tu as tourné l'appareil, fais glisser le viseur jusqu'à revoir le groupe au milieu du cadre.

- **Le groupe.** Touche l'œil de Sophia, la femme au haut blanc : « verrouillée à 6,5 m » (ou 6,6 m), zone nette de 5,8 m à 7,6 m environ. L'homme en costume, à gauche, et la femme qui porte un enfant, à droite, sont nets eux aussi : ils sont dans le même plan, loin du point touché.
- **La poubelle.** Touche la poubelle grise, à droite : environ 10,1 m (10,1 à 10,3 m selon l'endroit touché), zone de 8,4 m à 12,8 m. Le groupe devient flou ; la zone s'étend de 1,7 m devant le point et de 2,7 m derrière.
- **Le fond.** Touche le haut des arbres : « verrouillée à 500,0 m », zone de 44,2 m à l'infini. Tout le parc devant toi est flou.

Calculs (formule de NET-01) : flou acceptable du capteur de TutoPhoto, 26,8 / 1500 = 0,0179 mm ; N = 1,414 (f/1.4 exact) ; q = 0,0179 × 1,414 × (S − 35) / 35² ; chiffres mesurés le 6 décembre 2026 dans le site construit.
- S = 6550 mm (affiché 6,5 m) : q = 0,135 ; zone de 6,55 / 1,135 = 5,8 m à 6,55 / 0,865 = 7,6 m.
- S = 10 100 mm : q = 0,208 ; zone de 10,1 / 1,208 = 8,4 m à 10,1 / 0,792 = 12,8 m.
- S = 500 m : q = 10,3, plus grand que 1 : la limite lointaine est l'infini ; la limite proche, 500 / 11,3 = 44,2 m.

## Situation réelle

Pour un portrait, le plan de mise au point va sur l'œil (voir MAP-09 et le défi SIT-01) ; pour un groupe, sur une rangée de visages à la même distance. Si l'autofocus n'y arrive pas, l'EOS R50 permet de passer en mise au point manuelle, d'agrandir l'image et de tourner la bague en la regardant ; les bords des sujets nets peuvent alors s'afficher en couleur (« Mise au point manuelle »).
