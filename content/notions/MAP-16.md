# MAP-16 · Mise au point par zone

## Explication

Dans la rue, un sujet passe vite et l'autofocus peut ne pas suivre. La mise au point par zone règle tout à l'avance : une distance de mise au point et une ouverture choisies pour que la zone nette (NET-01) couvre l'endroit où le sujet sera. Tu n'attends plus l'autofocus ; tu déclenches.

- **Le principe** : les photographes de rue font le point « at a distance and use depth-of-field to ensure the objects just in front and just behind this distance are acceptably sharp » ; exemple donné : au 23 mm à f/8, point à 10 pieds (3 m), tout est net de 6,5 à 16,5 pieds (2 à 5 m), « All this without the need to autofocus, so you can enjoy the fastest response time your camera has to offer » ([Fujifilm, Learning Centre, « When to Prefocus »](https://www.fujifilm-x.com/en-gb/learning-centre/when-to-prefocus/), publié le 30 mars 2021, mis à jour le 15 avril 2024, lu le 6 décembre 2026). La même page rappelle que « acceptably sharp » est subjectif : la zone dépend du flou que tu acceptes, comme l'hyperfocale (NET-03).
- **Le nom** : en anglais, « zone focusing » ; avec un télémètre, qui ne montre pas la profondeur de champ, « rangefinder users often use zone focusing, which is especially applicable to the rapid-fire approach to street photography » ([Wikipedia, « Rangefinder camera », révision 1387325895](https://en.wikipedia.org/w/index.php?title=Rangefinder_camera&oldid=1387325895), source secondaire, lue le 6 décembre 2026). Fujifilm parle de « prefocusing ». « Mise au point par zone » est le nom choisi par TutoPhoto, traduit de l'anglais : aucune source lue ne le donne en français. Rien à voir avec les modes de zone AF (MAP-05), qui choisissent où l'autofocus mesure.
- **Le calcul à l'envers** : on part de la zone voulue pour trouver la mise au point et l'ouverture ; pour des limites proche P et lointaine L, le nombre d'ouverture nécessaire est le plus petit (le diaphragme le plus ouvert) quand le point est à S = 2 × P × L / (P + L) ([Wikipedia, « Depth of field », révision 1383569728](https://en.wikipedia.org/w/index.php?title=Depth_of_field&oldid=1383569728), source secondaire, lue le 6 décembre 2026). Pour 2 à 5 m : S = 2 × 2 × 5 / 7 = 2,86 m. L'ouverture se déduit de la formule de la zone nette de NET-01 (limites S / (1 + q) et S / (1 − q), q = c × N × (S − f) / f²) : q = S / P − 1, puis N = q × f² / (c × (S − f)).
- **Sur ton boîtier** : en mise au point manuelle (MAP-02), tu règles la distance à la bague ; sur un boîtier Fujifilm de la série X, l'échelle de distance du viseur ou de l'écran montre la zone nette autour du point (même page Fujifilm). Avec le découplage (MAP-11), le point fait une fois à la touche arrière reste aussi en place : « you can use this as a way of prefocusing with AF » (même page).

Un exemple, avec le flou acceptable du simulateur (diagonale du capteur / 1500, soit 0,0179 mm sur l'APS-C de l'EOS R50), au 24 mm, pour une zone de 2 à 5 m : q = 2,86 / 2 − 1 = 0,43 ; N = 0,43 × 24² / (0,0179 × 2 833) = 4,9, soit f/5, la valeur de la molette juste au-dessus. Le flou acceptable de Fujifilm est plus strict : avec celui du simulateur, son réglage (23 mm, f/8, point à 3 m) donnerait environ 1,7 à 17 m (q = 0,0179 × 8 × 3 025 / 529 = 0,82).

## Simulateur

L'indicateur d'équilibre sous le viseur et la vue de dessus donnent la zone nette, la pastille du viseur la distance de mise au point. Le simulateur n'a pas de bague : le point se fait par un toucher sur un objet ou sur le sol. En AF-S (MAP-04), la distance reste verrouillée jusqu'au toucher suivant : les photos suivantes gardent la zone réglée, comme un point fait à l'avance.

## Exercice

Régler une zone nette de 2 à 5 m. Dans le simulateur, choisis l'EOS R50 (fenêtre « Boîtier de référence »), le 24 mm, le mode A (BOI-07), l'AF-S ; l'appareil dans son orientation de départ.

- Calcule d'abord (Explication) : point à 2,9 m, f/5.
- Règle f/5. Fais glisser le viseur vers le bas pour pencher l'appareil vers le sol, d'environ un tiers de la hauteur du viseur, puis touche le sol au milieu, un peu sous le centre, jusqu'à ce que la pastille affiche « verrouillée à 2,9 m » : l'indicateur affiche « 2,0 m – 5,3 m » (la limite lointaine va de 5,1 à 5,3 m selon le point exact). Objectif atteint.
- Sans toucher au point, passe à f/8 : « 1,7 m – 10,2 m », plus large que demandé ; puis à f/2.8 : « 2,3 m – 3,9 m », trop étroite.

Chiffres mesurés le 6 décembre 2026 dans le site ; le calcul de f/8, pour vérifier : q = 0,0179 × 8 × (2 900 − 24) / 576 = 0,71 ; limites 2,9 / 1,71 = 1,7 m et 2,9 / 0,29 = 10 m (10,2 m dans le simulateur, dont le point, affiché arrondi, est un peu au-delà de 2,9 m).

Sur ton boîtier, en mise au point manuelle, calcule l'ouverture pour ta focale et ton capteur, fais le point sur un objet à 3 m environ, puis photographie quelqu'un qui passe entre 2 et 5 m sans retoucher la bague ; vérifie la netteté à la lecture agrandie (BOI-29).
