# NET-02 · Netteté perçue

## Explication

**Net, à quelle taille ?** Hors du plan de mise au point, un point devient une petite tache de flou (fiche NET-01). Il paraît net tant que l'œil ne distingue pas cette tache d'un point : le flou acceptable est « the largest blur spot that will still be perceived by the human eye as a point, when viewed on a final image from a standard viewing distance ». Sa bonne valeur « depends on visual acuity, viewing conditions, and the amount of enlargement » ([Wikipedia, « Circle of confusion », révision 1335590423](https://en.wikipedia.org/w/index.php?title=Circle_of_confusion&oldid=1335590423), source secondaire, relue le 6 décembre 2026). La même photo peut donc paraître nette en petit et floue en grand.

**Les trois facteurs** (même source) :
- **ta vue** : à 25 cm, la distance de lecture la plus proche qui reste confortable, une bonne vue sépare 5 paires de lignes par millimètre, soit un flou de 0,2 mm sur l'image finale ;
- **la distance de vue** : on peut souvent supposer qu'un tirage plus grand que 8 × 10 pouces (environ 20 × 25 cm) sera regardé de plus loin, et peut tolérer plus de flou ; mais regardé à 25 cm, il en demande moins ;
- **l'agrandissement**, du capteur à l'image finale : « If the original image will be given greater enlargement, or viewed at a closer distance, then a smaller CoC will be required. »

**Le calcul.** Flou acceptable sur le capteur, en mm = (distance de vue en cm / 25) / (résolution voulue, en paires de lignes par mm à 25 cm) / agrandissement / 2. L'exemple de Wikipedia : vu à 50 cm, à 5 paires de lignes par mm, agrandi 8 fois, (50 / 25) / 5 / 8 / 2 = 0,025 mm.

**La valeur usuelle.** Au moment de la photo, on ne connaît pas souvent la taille finale : on suppose une taille standard. Pour le plein format, une valeur très employée est la diagonale du capteur / 1500, qui revient à 5 lignes par mm sur un tirage de 30 cm de diagonale (Wikipedia). Sur l'APS-C de l'EOS R50, 0,0179 mm (fiche NET-03). Zone nette et hyperfocale se calculent avec cette valeur ; elles changent si tu recadres avant d'agrandir, ou si la taille et la distance de vue changent : l'hyperfocale « is entirely dependent upon what level of sharpness is considered to be acceptable » ([Wikipedia, « Hyperfocal distance », révision 1382493010](https://en.wikipedia.org/w/index.php?title=Hyperfocal_distance&oldid=1382493010), source secondaire, lue le 6 décembre 2026).

**Un écran cache le flou.** Sur un écran de faible définition, comme un moniteur d'ordinateur, c'est l'écran, et non ta vue, qui limite ce que tu vois du flou (« Circle of confusion »). Une photo destinée à l'écran seul peut tolérer plus de flou ; si elle peut être tirée, la règle du tirage s'applique. L'écran arrière du boîtier montre la photo réduite : pour juger la netteté, agrandis-la à la lecture (fiche BOI-29). Sur l'EOS R50, c'est la touche Agrandir/Réduire, et les touches directionnelles parcourent l'image agrandie ([Canon, manuel de l'EOS R50, « Affichage de l'image agrandie »](https://cam.start.canon/fr/C011/manual/html/UG-07_Playback_0040.html), lu le 5 décembre 2026) ; la page ne dit pas jusqu'où.

**Un exemple, calcul de TutoPhoto.** L'EOS R50 : capteur de 22,3 mm de large, photos de 6000 × 4000 pixels ([Canon, manuel de l'EOS R50, « Caractéristiques techniques »](https://cam.start.canon/fr/C011/manual/html/UG-11_Reference_0090.html), lu le 21 novembre 2026). Un tirage de 60 cm de large l'agrandit 600 / 22,3 = 27 fois environ.
- Vu à 1 m : (100 / 25) / 5 / 27 / 2 = 0,015 mm, proche de la valeur usuelle.
- Vu à 25 cm : (25 / 25) / 5 / 27 / 2 = 0,0037 mm, près de cinq fois moins. C'est à peu près la largeur d'un pixel, 22,3 / 6000 = 0,0037 mm : regarder ce tirage de près revient à peu près à regarder la photo à 100 %.
- Au 18 mm à f/8, l'hyperfocale H = f² / (N × c) + f passe de 2,3 m avec la valeur usuelle (fiche NET-03) à 18² / (8 × 0,0037) + 18 = 10 900 mm environ, soit 11 m, pour ce tirage vu de près.

## Simulateur

L'écran de revue montre la photo entière, de 1500 pixels sur son grand côté, réduite à la place disponible ; sur un téléphone, à la largeur de l'écran. Touche la photo : TutoPhoto calcule une fenêtre à 100 %, un pixel de la page pour un photosite du capteur, environ 6000 pixels sur le grand côté avec l'EOS R50 (fiche BOI-29). « Photo entière » revient en arrière.

La zone nette du bulletin et de l'indicateur d'équilibre suit la valeur usuelle, la diagonale du capteur / 1500 : un point à sa limite a un flou de 1,2 pixel sur la photo entière, et de 4,8 pixels à 100 % (calcul de TutoPhoto : 0,0179 mm × 1500 / 22,3 et 0,0179 mm × 6018 / 22,3 ; le simulateur tire le grand côté de 6018 pixels des 24,2 millions de pixels effectifs). « Net » dans le bulletin veut donc dire net sur la photo entière, pas à 100 %.

Limite : le fond du parc est une photo à 360° de 8192 pixels de tour ; au 18 mm, elle n'a qu'environ 1450 pixels sur la largeur du cadre (calcul de TutoPhoto : 63,6° de champ sur 360°). À 100 %, les arbres du fond restent doux quelle que soit la mise au point. Compare plutôt les personnages.

## Exercice

**Dans TutoPhoto.** Choisis l'EOS R50 (fenêtre « Boîtier de référence »), le 50 mm, le mode A (BOI-07) à f/22, l'appareil dans son orientation de départ.
- Photo 1 : point sur le visage de Dennis, l'homme en costume, à gauche. Le bulletin donne « Zone nette : 3,1 m – ∞ ».
- « Revenir au viseur », puis photo 2 : point sur les arbres du fond (un clic dans le haut du viseur). Zone nette : 6,1 m – ∞. Dennis, à 6,3 m d'après la légende de la photo 1, y est encore, de peu.
- Compare son visage sur les deux photos entières : vois-tu une différence ? Puis touche ses cheveux sur chacune pour les voir à 100 %.
- Le calcul, pour vérifier : sur la photo 2, son flou vaut 0,0173 mm, soit 1,16 pixel sur la photo entière, juste sous la limite de 1,20, mais 4,7 pixels à 100 % (calcul de TutoPhoto, formule de la fiche NET-01, avec f/22,6, la valeur exacte de f/22). Essai du 6 décembre 2026 dans le site : le visage paraît le même sur les deux photos entières ; à 100 %, les mèches de cheveux sont nettes sur la photo 1, adoucies sur la photo 2.

**Avec ton boîtier : régler pour un tirage de 60 cm vu de près.** Un paysage avec un premier plan, au 18 mm, à f/8, sur trépied ou sur un appui.
- Photo 1 : point sur un objet à environ 2,3 m, l'hyperfocale usuelle (fiche NET-03).
- Photo 2 : point sur un objet à environ 11 m, l'hyperfocale de ce tirage vu de près (Explication).
- Regarde les deux photos entières sur l'écran : laquelle est la plus nette ?
- Agrandis au plus fort, sur l'horizon puis sur le premier plan à 2 ou 3 m. D'après les formules, la photo 2 garde l'horizon net pour ce tirage, mais sa netteté ne commence qu'à 5,5 m, la moitié de son hyperfocale ; la photo 1 est nette de 1,1 m à l'infini pour la taille usuelle seulement.
- Pour ce tirage, quelle photo choisis-tu ? Fermer davantage le diaphragme rapprocherait l'hyperfocale, mais attention à la diffraction (fiche NET-04) ; l'empilement de mise au point est une autre voie (fiche NET-08).
