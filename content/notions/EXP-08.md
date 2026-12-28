# EXP-08 · Bruit numérique

## Explication

Le bruit, ce sont des variations aléatoires de luminosité ou de couleur dans l'image : de petites taches presque invisibles sur une photo prise en bonne lumière, une image où l'on ne distingue plus le sujet dans les cas extrêmes ([Wikipedia, « Image noise », révision 1389406858 du 3 décembre 2026](https://en.wikipedia.org/w/index.php?title=Image_noise&oldid=1389406858), source secondaire, lue le 5 décembre 2026). Dans un appareil numérique, l'article en décrit notamment trois sources :
- **le bruit photonique** : le nombre de photons reçus varie au hasard d'un instant à l'autre ; c'est le bruit dominant dans les parties claires de l'image. Son écart type vaut la racine carrée du nombre de photons captés ([William J. Claff, PhotonsToPhotos, « Sensor Analysis Primer - Gain »](https://www.photonstophotos.net/GeneralTopics/Sensors_&_Raw/Sensor_Analysis_Primer/Gain.htm), source secondaire pour cette loi). Le rapport signal sur bruit vaut donc N ÷ √N = √N pour N photons : il croît avec la lumière captée, et les ombres, qui en reçoivent moins, sont plus bruitées ;
- **le bruit de lecture** : les fluctuations de la chaîne électronique qui convertit la charge du capteur en nombre ;
- **la chaleur du capteur** : des courants de fuite ajoutent du bruit, d'autant plus que la pose est longue ; il apparaît en points isolés, et le capteur est plus bruité l'été que l'hiver.

Ce qui compte le plus, c'est **la quantité de lumière captée sur tout le capteur** (même source). Par faible lumière, une exposition correcte demande une vitesse lente, une grande ouverture, ou les deux, pour capter plus de photons, ce qui réduit le bruit photonique ; quand la vitesse (le mouvement) et l'ouverture (la profondeur de champ) sont au bout, monter l'ISO réduit le bruit de lecture (même source ; voir EXP-06).

La taille du capteur joue pour la même raison : pour un même cadrage, à même nombre f et même vitesse, la lumière captée est à peu près proportionnelle à la surface du capteur : un grand capteur en capte plus et donne une image nettement moins bruitée ; l'article cite un capteur Four Thirds à ISO 800, à peu près aussi bruité qu'un plein format, quatre fois plus grand, à ISO 3200 (même source).

L'appareil sait réduire le bruit, avec des limites. Sur l'EOS R50 :
- **la réduction du bruit en ISO élevée** (faible, standard, élevée) est surtout efficace aux ISO élevés ; la « réduction du bruit multivues » prend quatre photos à la suite et les fusionne en un seul JPEG ; un trépied est recommandé, un sujet qui bouge peut laisser des images rémanentes, et elle n'est pas disponible en RAW ([Canon, manuel de l'EOS R50, « Réduction du bruit pour les sensibilités ISO élevées »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0260.html), lu le 5 décembre 2026) ;
- **la réduction du bruit pour les expositions longues** traite les poses d'une seconde ou plus, contre les points lumineux et l'effet de bande ; le traitement peut durer aussi longtemps que la pose ([Canon, manuel de l'EOS R50, « Réduction du bruit pour les expositions longues »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0250.html)).

Le prix : aucun traitement ne distingue à coup sûr le bruit des fins détails ; les appareils réduisent plus fort aux ISO élevés, et les fins détails s'y lissent ([Wikipedia, « Image noise »](https://en.wikipedia.org/w/index.php?title=Image_noise&oldid=1389406858)).

## Simulateur

Le simulateur calcule le bruit photonique et le bruit de lecture à partir de mesures d'un capteur réel, celui de l'EOS R50, dans le viseur et sur la photo (voir EXP-06) ; il se voit à la loupe à 100 %. L'indicateur d'équilibre, sur la ligne de l'ISO, et le bulletin de la photo donnent le rapport signal sur bruit au point visé, avec les seuils 40:1 et 10:1. C'est une approximation : ce rapport ne compte que le vert ; le grain est tiré selon une loi normale, moins juste dans les ombres très sombres ; et les mesures du bruit de lecture portent déjà, d'ISO 100 à 636 et à ISO 6400, une réduction du bruit dont la page ne dit pas la force ([William J. Claff, PhotonsToPhotos, « Input-referred Read Noise versus ISO Setting »](https://www.photonstophotos.net/Charts/RN_e.htm), relue le 27 décembre 2026). Le simulateur n'ajoute ni le bruit dû à la chaleur, ni la réduction du bruit que règle l'appareil (choix de TutoPhoto du 9 novembre 2026).

## Exercice

But : à luminosité finale égale, comparer le bruit de deux réglages.

En mode M, décoche « AUTO » sous « Sensibilité ISO » (voir MES-10) et laisse la correction d'exposition à « ±0,0 IL ». Règle f/8, 1/100 s, ISO 100 et la focale à 35 mm : l'indicateur affiche « M · −0,2 IL ». Au bouton de mise au point, garde « Autofocus One-Shot » et « 1 collimateur AF », puis touche le sol de feuilles tout en bas du cadre, entre Dennis, l'homme en costume, et Sophia, la femme au haut blanc : rien n'y bouge. Au milieu du cadre, l'ombre de Sophia passe par moments, et le rapport signal sur bruit change avec elle. Lis le rapport signal sur bruit sur la ligne de l'ISO de l'indicateur d'équilibre, en haut à gauche du viseur ; sur un téléphone, touche le petit triangle pour l'ouvrir.

Passe ensuite à 1/1600 s et ISO 1600, sans rien toucher d'autre. L'indicateur affiche toujours −0,2 IL : la photo aura la même luminosité. De combien le rapport signal sur bruit change-t-il ?

Réponse :
- de 1/100 s à 1/1600 s, la pose est 16 fois plus courte (4 IL, 2 puissance 4 = 16) : le capteur reçoit 16 fois moins de photons ;
- le rapport signal sur bruit valant √N, il est divisé par √16 = 4 ;
- mesuré le 28 décembre 2026 dans le site construit, le sol touché à 6,6 m : environ 83:1, puis 20:1. Le calcul ne compte que le bruit photonique ; le bruit de lecture, qui s'y ajoute et pèse un peu plus quand la lumière captée baisse, explique un écart un peu plus grand que 4. Les chiffres changent avec le point touché ; le rapport reste proche de 4.

À luminosité égale, la photo la moins bruitée est celle qui a capté le plus de lumière.
