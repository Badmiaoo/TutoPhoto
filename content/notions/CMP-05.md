# CMP-05 · Simplifier

## Explication

- **Savoir ce que tu photographies.** Une erreur courante du débutant : photographier la première chose qu'il voit et s'arrêter là. Demande-toi ce qui t'a donné envie de faire la photo ; si c'est un sujet précis, pourquoi garder tout le reste ? Un arrière-plan qui montre autre chose (des herbes, une rivière, des bâtiments) dispute l'attention au sujet ([Nikon USA, « Composing Photographs », avec Diane Berkenfeld, 2012](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/composing-photographs), source secondaire, relu le 5 décembre 2026).
- **Les moyens de retirer ce qui gêne**, d'après le même guide : te rapprocher pour remplir le viseur avec le sujet, à pied ou, si ce n'est pas possible, en zoomant ou avec un objectif plus long ; changer d'angle de prise de vue ; choisir une grande ouverture, qui floute le fond jusqu'à n'en laisser que des couleurs douces ; placer le sujet devant un fond d'une autre couleur ou d'une autre luminosité, par exemple un sujet au soleil devant un fond à l'ombre.
- **Le fond d'un portrait.** Il ne doit pas détourner l'attention du sujet : un mur uni, un feuillage vert sombre, tout ce qui est simple, sans lignes ni motifs marqués, convient ; rien de pire qu'une ligne, un poteau ou une branche qui traverse la tête du sujet ou semble en sortir. La photo parle du sujet : ne photographie pas tout ce qui l'entoure, rapproche-toi ou zoome. Des vêtements unis distraient moins que des motifs vifs ([Nikon USA, « Take Better Portraits », avec Gary Small, 2012](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/take-better-portraits), source secondaire, lu le 5 décembre 2026).
- **Pourquoi la focale compte autant que l'ouverture.** Pour une mise au point sur le sujet à la distance S, un objet à l'infini donne une tache de flou de diamètre f × f ÷ (N × (S − f)), f étant la focale et N le nombre d'ouverture ([Wikipedia, « Circle of confusion », révision 1335590423](https://en.wikipedia.org/w/index.php?title=Circle_of_confusion&oldid=1335590423), source secondaire, relue le 5 décembre 2026) ; un fond plus proche donne une tache plus petite (NET-06). La tache croît comme le carré de la focale, mais seulement comme l'inverse de N : passer de 24 mm à 200 mm la multiplie par environ 70 ; ouvrir de f/8 à f/1.4, par environ 6.

## Simulateur

Trois des moyens de la fiche sont dans TutoPhoto : la focale (boutons « Focale », de 18 à 200 mm), l'ouverture (en mode Av) et le pas de côté ou en avant (« Touche la carte pour déplacer l'appareil », sur la vue de dessus). Les personnages ne se déplacent pas, et l'appareil reste à 1,6 m du sol : pas de prise de vue d'en bas ni d'en haut. Le viseur montre le flou du fond par une approximation (« Profondeur de champ (approchée) », fenêtre « Aperçu ») ; la photo, elle, le calcule. Le fond du parc est une photo à 360° placée très loin : ses arbres ont le flou d'un fond à l'infini (NET-06).

## Exercice

Un portrait de Sophia, la femme au haut blanc, au milieu du groupe : d'abord chargé, puis simplifié. Choisis le mode Av, ISO 100 avec l'ISO auto activé et la correction d'exposition à « ±0,0 IL » ; garde « AF One-Shot » et « 1 collimateur AF ». Touche « Retour au départ » sur la vue de dessus. Pour chaque photo, touche le visage de Sophia pour faire le point, vérifie que le bandeau sous le viseur indique « verrouillée à » environ 6,5 m, parcours les bords du cadre, puis déclenche.

- **Chargé.** Cadre horizontal, 18 mm, f/8. Le cadre montre le banc à gauche, des poubelles à droite, les voisins de Sophia, parfois le promeneur, et les arbres du parc ; la zone nette va de 1,7 m à l'infini : tout est net, tout dispute l'attention à Sophia.
- **Ouvrir seulement.** Même cadre, f/1.4. La zone nette se resserre (de 4,3 m à 13,4 m), mais le fond reste presque aussi lisible : au grand-angle, ouvrir ne suffit pas.
- **Serrer.** Cadre vertical (sur un téléphone, tiens-le debout ; sur un ordinateur, rétrécis la fenêtre du navigateur jusqu'à ce que le viseur soit plus haut que large), 135 mm, f/8. Sophia remplit le cadre, de la tête aux cuisses ; les arbres derrière elle ne sont plus que des taches sombres et douces, et ses voisins sont sortis du cadre.
- **Compare** les trois photos à l'écran de revue : sur laquelle le regard va-t-il droit à Sophia ?

Calculs, pour le capteur de 22,3 × 14,9 mm (flou acceptable de 0,018 mm, la diagonale divisée par 1500, comme le simulateur), avec la formule de l'explication :
- à 18 mm et f/8, mise au point à 6,6 m : 18 × 18 ÷ (8 × 6 582) = 0,006 mm, 0,3 fois le flou acceptable : le fond est net. Le cadre fait 6,6 × 22,3 ÷ 18 = 8,2 m de large à la distance de Sophia (formule de CMP-01) ;
- à 18 mm et f/1.4 (1,41 exactement dans le simulateur) : 18 × 18 ÷ (1,41 × 6 582) = 0,035 mm, 1,9 fois le flou acceptable, soit 0,2 % de la largeur du cadre : un flou à peine visible ;
- à 135 mm et f/8, mise au point à 6,5 m : 135 × 135 ÷ (8 × 6 365) = 0,36 mm, 20 fois le flou acceptable, 2,4 % de la largeur du cadre vertical (14,9 mm). Le cadre fait 6,5 × 14,9 ÷ 135 = 0,72 m de large et 6,5 × 22,3 ÷ 135 = 1,07 m de haut ; la zone nette, calculée comme le fait le simulateur, va de 6,2 m à 6,8 m.

Mesuré dans le site construit (Chromium) le 6 décembre 2026, l'appareil dans sa direction de départ : à 18 mm, verrouillée à 6,6 m, zone nette de 1,7 m à l'infini à f/8 et de 4,3 m à 13,4 m à f/1.4, le banc et les poubelles dans le cadre ; à 135 mm en vertical, Sophia de la tête aux cuisses, ses voisins hors du cadre (vu aussi pour CMP-01).

## Situation réelle

Avant un portrait, regarde d'abord le fond, puis le sujet : cherche un fond simple (un mur uni, un feuillage sombre), vérifie qu'aucun poteau ni aucune branche ne sort de la tête (Nikon USA, « Take Better Portraits ») ; sinon, déplace-toi, ou déplace la personne ([Nikon USA, « Top 10 Photo Tips For Better Images », Corey Rich et Dave Black, 2017](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/top-10-photo-tips-for-better-images), source secondaire, lu le 5 décembre 2026 ; voir CMP-01). Rapproche-toi ou zoome jusqu'à ne garder que la personne ; en mode A, ouvre le diaphragme pour flouter ce qui reste (BOI-07) ; plus la focale est longue et le fond loin, plus il sera flou (NET-06). Si la personne est au soleil, un fond à l'ombre la détache (Nikon USA, « Composing Photographs »).
