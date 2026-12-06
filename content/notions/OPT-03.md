# OPT-03 · Équivalences entre formats

## Explication

**Trois réglages à convertir, pas un.** La focale équivalente (OPT-02) donne le même cadre sur deux formats ; elle ne donne pas la même photo. Pour la même image, même cadre, même distance, même zone nette, même vitesse, les deux appareils doivent avoir une ouverture de même diamètre : le nombre f se divise par le coefficient de recadrage sur le petit capteur, qui travaille alors à des ISO divisés par le carré du coefficient. Les capteurs de toutes tailles reçoivent alors la même quantité totale de lumière du sujet ; ces conditions s'appellent l'« équivalence » ([Wikipedia, « Image sensor format », révision 1374408806](https://en.wikipedia.org/w/index.php?title=Image_sensor_format&oldid=1374408806), source secondaire, relue le 6 décembre 2026).

**La recette, de plein format vers ton APS-C.** Avec le coefficient de 1,6 d'un APS-C de Canon (1,5 chez Nikon et Sony ; OPT-02) :
- **Focale** divisée par 1,6 : 85 mm deviennent environ 53 mm.
- **Nombre f** divisé par 1,6 : f/4 devient f/2.5.
- **ISO** divisés par 1,6 × 1,6 = 2,56 : ISO 400 deviennent ISO 156, soit ISO 160.
- **Vitesse** inchangée.

L'exposition ne change pas : f/2.5 laisse passer 2,56 fois plus de lumière par surface que f/4, et ISO 160 demande 2,56 fois plus de lumière que ISO 400. C'est le calcul de TutoPhoto, d'après la règle de Wikipedia.

**Pourquoi le plein format floute davantage le fond.** Canon l'a montré avec un 50 mm à f/1.8 : un plein format en mode de recadrage 1,6x et un APS-C, au même endroit, donnent des cercles de flou de même taille ; mais si le plein format s'avance pour cadrer le sujet comme l'APS-C, son arrière-plan est plus flou. Avec un plein format, on se place souvent plus près pour le même cadre, et c'est surtout ce qui fait son flou plus fort ([Canon Asie, SNAPSHOT, « Full-Frame vs APS-C Camera: Which Should I Choose? », Snapshot, 21 janvier 2022](https://snapshot.asia.canon/en/article/full-frame-vs-aps-c-camera-which-should-i-choose), source secondaire, lu le 6 décembre 2026).

**Le bruit suit la lumière totale.** Quand la zone nette est imposée, à vitesse égale, le bruit photonique de l'image ne dépend plus de la taille du capteur (Wikipedia, « Image sensor format ») : deux photos équivalentes reçoivent la même lumière. Dans la pratique, la taille et la structure des pixels, les progrès techniques et la réduction du bruit comptent aussi (Canon Asie).

**Les limites, sur ton boîtier.** Ce sont des déductions de TutoPhoto, tirées de la recette :
- **Les ISO.** L'EOS R50 descend à ISO 100 ([Canon, manuel de l'EOS R50, « Caractéristiques techniques »](https://cam.start.canon/fr/C011/manual/html/UG-11_Reference_0090.html), « Entre 100 et 32000 ISO », relu le 6 décembre 2026). Une photo plein format à ISO 100 demanderait ISO 39 : garde ISO 100 et raccourcis la pose de 2,56 fois, environ 1 IL 1/3 ; l'exposition est la même, mais ton capteur reçoit moins de lumière, et ta photo est plus bruitée que l'original.
- **L'ouverture.** Une photo plein format à f/2.8 demande f/1.75 sur l'APS-C ; si ton objectif n'ouvre pas autant, tu ne peux pas avoir une zone nette aussi courte au même cadre.

## Simulateur

- **Un APS-C, un plein format calculé.** Le boîtier simulé a le capteur APS-C de l'EOS R50 (coefficient 1,6) ; le plein format n'est pas à l'écran : sa zone nette se calcule avec la même formule que le simulateur (NET-01), et un flou acceptable de 43,3 ÷ 1500 ≈ 0,029 mm, la diagonale d'un 36 × 24 mm divisée par 1500 (TutoPhoto).
- **Toutes les ouvertures à toutes les focales.** Le simulateur offre de f/1.4 à f/22 à chaque focale ; un vrai objectif s'arrête à sa plus grande ouverture (OPT-05).
- **Sophia bouge.** Si la distance affichée sous le viseur dépasse 10 m, tu as touché le fond : touche Sophia de nouveau.

## Exercice

Reproduire sur l'APS-C de l'EOS R50, celui du simulateur, une photo faite au plein format : Sophia à 6,7 m, 85 mm, f/4, 1/1600 s, ISO 400 ; sa zone nette, calculée, va d'environ 6,1 à 7,5 m.

- **Prépare.** Mode M, ISO auto coupé ; sur la vue de dessus, « Retour au départ ».
- **La focale seule.** Focale de 50 mm, la plus proche de 85 ÷ 1,6 = 53 mm (elle cadre comme 80 mm en plein format) ; f/4, 1/1600 s, ISO 400. En AF One-Shot, touche Sophia au milieu du viseur : la zone nette va d'environ 5,6 à 8,2 m, nettement plus profonde que l'original.
- **Les trois réglages.** Passe à f/2.5 et ISO 160, sans toucher la vitesse ; touche Sophia : l'indicateur d'exposition reste à « M · −0,2 IL », et la zone nette va d'environ 6,0 à 7,6 m, presque celle de l'original.
- **Questions.** Pourquoi baisser les ISO en ouvrant ? Et si l'original était à ISO 100, f/4, 1/400 s ?
- **Sur ton boîtier.** Prends la plus grande ouverture de ton objectif (OPT-05), multiplie-la par ton coefficient : c'est le nombre f qui donnerait la même zone nette au même cadre en plein format.

Réponses. Ouvrir de f/4 à f/2.5 fait entrer 2,56 fois plus de lumière par surface ; ISO 160, environ 2,5 fois moins sensible que ISO 400, garde la même luminosité, et le capteur reçoit autant de lumière en tout que le plein format. À ISO 100, il faudrait ISO 39, que l'EOS R50 n'a pas : garde ISO 100, f/2.5, et passe à 1/1000 s (400 × 2,56 ≈ 1000) ; même luminosité, même zone nette, mais moins de lumière en tout, donc plus de bruit que l'original.

Les calculs, avec la formule de la zone nette du simulateur (NET-01) : q = c × N × (distance − f) ÷ f², limite proche = distance ÷ (1 + q), limite lointaine = distance ÷ (1 − q) ; c ≈ 0,029 mm pour le plein format, 26,8 ÷ 1500 ≈ 0,018 mm pour l'EOS R50 ; à 6,7 m : plein format à 85 mm et f/4, 6,06 à 7,49 m ; EOS R50 à 50 mm et f/4, 5,63 à 8,27 m ; à 50 mm et f/2.5 (2,52 exactement dans le simulateur), 5,98 à 7,61 m. Exposition : f/4, 1/1600 s et ISO 400 ou f/2.5, 1/1600 s et ISO 160 donnent toutes deux « M · −0,2 IL ». Mesuré dans le site construit (Chromium), Sophia touchée au milieu du viseur : à 50 mm et f/4, mise au point à 6,7 m, « 5,6 m – 8,2 m » ; à f/2.5 et ISO 160, « 6,0 m – 7,6 m » à 6,7 m et « 5,9 m – 7,5 m » à 6,6 m.
