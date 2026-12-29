# EXP-01 · Exposition et luminosité

## Explication

**L'exposition, c'est la lumière captée.** En photo, l'exposition est la quantité de lumière par unité de surface qui atteint le capteur ; elle dépend du temps de pose, du nombre f de l'objectif et de la luminance de la scène ([Wikipedia, « Exposure (photography) », révision 1361908989](https://en.wikipedia.org/w/index.php?title=Exposure_%28photography%29&oldid=1361908989), source secondaire, lue le 5 décembre 2026). Une pose plus longue, une ouverture plus grande, une scène plus lumineuse donnent une exposition plus forte (même source). L'ISO n'est pas dans cette liste.

**L'ISO règle combien de lumière il faut.** Un film plus sensible, à l'ISO plus élevé, demande moins d'exposition pour donner une image lisible, et les appareils numériques ont des réglages d'ISO variables (même source). Le manuel du Nikon Z 6 le dit de même : « Plus la sensibilité est élevée, moins il vous faut de lumière pour réaliser votre prise de vue » ([Nikon, manuel en ligne Z 7/Z 6, commande ISO](https://onlinemanual.nikonimglib.com/z7_z6/fr/06_shooting_controls_02.html), relu le 22 novembre 2026). Sur un boîtier numérique, monter l'ISO augmente le gain, l'amplification du signal ([Richard Butler, « What is ISO invariance, and should I care? », DPReview, publié le 27 juillet 2026, mis à jour le 16 septembre 2026](https://www.dpreview.com/articles/iso-invar/), source secondaire, texte relevé par Julien le 11 novembre 2026). L'ISO éclaircit donc la photo sans ajouter de lumière.

**Deux choses distinctes.** Retiens : l'ouverture, la vitesse et la lumière de la scène font la lumière captée ; l'ISO l'amplifie, et la luminosité de la photo vient des deux. Deux photos de même luminosité peuvent avoir reçu des quantités de lumière très différentes.

**Pourquoi ça compte : le bruit.** Le bruit photonique vient de la scène elle-même, pas de l'appareil : il vaut la racine carrée du nombre de photons reçus ([Spencer Cox, « ISO Invariance Explained », Photography Life, mis à jour le 22 août 2022](https://photographylife.com/iso-invariance-explained), source secondaire, texte relevé par Julien le 11 novembre 2026). Le calcul : pour n photons, le rapport du signal à ce bruit vaut n / √n = √n ; avec 16 fois moins de lumière, il est divisé par √16 = 4. D'où la phrase de DPReview : régler l'ISO plus haut que nécessaire fait capter moins de lumière, et « this reduction in light leaves the image looking noisier ». Le bruit de lecture, qui vient de l'appareil, s'y ajoute (Photography Life) : la détérioration peut être un peu plus forte que ce calcul. Le détail du bruit et de l'ISO : EXP-06.

## Simulateur

TutoPhoto n'a pas la jauge de lumière captée que prévoit la fiche du référentiel. Ce qui en tient lieu : la ligne de l'ISO de l'indicateur d'équilibre, en haut à gauche du viseur, qui donne le rapport signal sur bruit au point visé (par exemple « ISO 100 · bruit excellent (signal/bruit 95:1) »). Sur un téléphone, l'indicateur est replié au départ : touche le petit triangle pour l'ouvrir.

Le simulateur suit la distinction de cette fiche. La lumière captée y dépend de l'ouverture, de la vitesse et de la lumière du parc ; l'ISO change la luminosité de l'image, pas le nombre d'électrons qu'un photosite reçoit, et le bruit est calculé à partir de mesures d'un capteur réel (EXP-06). L'indicateur d'exposition, à droite de la réglette, donne l'écart à l'exposition correcte (« M · −0,2 IL ») : il parle de luminosité, ISO compris.

## Exercice

Ouvre la fenêtre « Exposition » en touchant le bouton de l'indicateur (« M · −0,2 IL »), choisis « M : Exposition manuelle », décoche « AUTO » sous « Sensibilité ISO » et règle la correction à « ±0,0 IL ». Au bouton de mise au point, choisis « Autofocus One-Shot » et « 1 collimateur AF », garde la focale à 50 mm, puis touche un endroit sombre du sol, tout en bas du cadre, entre Dennis, l'homme en costume, et Sophia, la femme au haut blanc : rien n'y bouge. Au milieu du cadre, Sophia ou son ombre passent par moments, et le rapport signal sur bruit change avec elles. Si l'indicateur écrit « hautes lumières écrêtées au point visé », touche un endroit plus sombre.

- Règle f/8, 1/100 s et ISO 100 : l'indicateur affiche −0,2 IL. Lis le rapport signal sur bruit.
- Passe à ISO 1600 sans rien changer d'autre : la photo devient bien plus claire, +3,8 IL, mais la lumière captée est la même. Le rapport signal sur bruit change-t-il beaucoup ?
- Garde ISO 1600 et raccourcis la pose à 1/1600 s : l'indicateur revient à −0,2 IL, la même luminosité qu'au départ. Combien de fois moins de lumière le capteur reçoit-il, et que devient le rapport signal sur bruit ?

Réponses. De ISO 100 à ISO 1600, la luminosité est multipliée par 16 (quatre crans d'un IL, 2⁴ = 16), et le rapport signal sur bruit change peu : dans notre essai, 95:1 puis 96:1. De 1/100 s à 1/1600 s, la pose est 16 fois plus courte : le capteur reçoit 16 fois moins de lumière, et le rapport tombe à 23:1, divisé par environ 4, comme le calcul de l'explication (√16 = 4). Même luminosité, deux quantités de lumière : la photo qui en a reçu le moins est la plus bruitée. Mesuré le 29 décembre 2026 dans le site construit, avec le boîtier simulé, l'EOS R50, au 50 mm, le sol touché à 8,5 m, à trois instants de la scène : les chiffres changent avec le point touché, le rapport reste proche de 4.
