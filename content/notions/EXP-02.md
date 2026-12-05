# EXP-02 · Lumière de la scène

## Explication

**Une échelle en IL.** La lumière d'une scène se dit couramment par un indice de lumination (IL, EV en anglais) pour ISO 100 : à proprement parler, ce n'est pas une mesure de la lumière, mais l'indice des réglages qu'un appareil réglé à ISO 100 prendrait pour exposer correctement cette scène ; les fabricants s'en servent ainsi, par exemple pour la plage de leur cellule ([Wikipedia, « Exposure value », révision 1352562239](https://en.wikipedia.org/w/index.php?title=Exposure_value&oldid=1352562239), source secondaire, relue le 5 décembre 2026). Un cran de 1 sur cette échelle correspond à un cran d'exposition, c'est-à-dire à deux fois plus ou deux fois moins de lumière captée, et, à réglages fixes, un indice plus grand correspond à une scène plus lumineuse (même source). Une scène à 16 demande donc des réglages qui laissent passer deux fois moins de lumière qu'une scène à 15 : elle est deux fois plus lumineuse.

**De la nuit au soleil sur la neige.** La table de Wikipedia, tirée des guides d'exposition ANSI PH2.7-1973 et PH2.7-1986, en donne des repères ; en voici une sélection, de la scène la plus claire à la plus sombre (même source) :
- sable clair ou neige en plein soleil, ombres nettes : 16 ;
- scène ordinaire en plein soleil, ombres nettes : 15 ;
- soleil voilé, ombres douces : 14 ;
- ciel couvert lumineux, sans ombres : 13 ;
- ciel couvert épais : 12 ; à l'ombre, par ciel clair : 12 ; au coucher du soleil : 12 ;
- juste après le coucher du soleil : de 9 à 11 ;
- en lumière artificielle, rue bien éclairée : 8 ; rue la nuit et vitrines : de 7 à 8 ; bureaux : de 7 à 8 ;
- intérieur de maison : de 5 à 7 ;
- scène éclairée par la pleine lune, haute dans le ciel (à plus de 40°) : de −3 à −2 ; par la lune au premier ou au dernier quartier : −6 ;
- centre de la Voie lactée : de −11 à −9.

Le calcul de l'écart : de la neige au soleil (16) à la scène éclairée par la pleine lune (−3 à −2), il y a 18 à 19 crans, soit 2¹⁸ ≈ 262 000 à 2¹⁹ ≈ 524 000 fois moins de lumière.

**Avec prudence.** Les valeurs au soleil direct valent d'environ deux heures après le lever à deux heures avant le coucher, pour un sujet éclairé de face ; en règle approximative, on retire 1 pour un éclairage de côté et 2 à contre-jour. Ces valeurs sont arrondies à l'entier, laissent de côté bien des facteurs des guides d'où elles viennent, et sont des repères à manier avec prudence ; le lien entre l'indice et la lumière de la scène marche bien, en général, pour une scène ordinaire de plein jour, moins pour une scène aux contrastes très inhabituels, comme une ville vue de loin, la nuit (même source). Pour régler l'appareil d'après cette table, sans cellule : EXP-11 ; pour les scènes qui trompent la cellule, comme la neige : MES-03.

## Simulateur

TutoPhoto n'a pas le curseur de lumière ambiante que prévoit la fiche du référentiel : le parc n'a qu'une lumière, 12,5 IL, la même où que tu vises. C'est un choix de TutoPhoto, une approximation : à mi-chemin entre « couvert lumineux » (13) et « couvert épais » (12) dans la table, faute de savoir laquelle décrit la photo du ciel et du fond du parc ; cette valeur n'a pas été mesurée.

Tu peux la retrouver à partir de tes réglages. L'indicateur d'exposition, à droite de la réglette (« M · −0,2 IL »), donne l'écart entre la lumière de la scène et l'indice de tes réglages ; le simulateur calcule cet indice par EV₁₀₀ = log₂(N²/t) − log₂(S/100), avec N le nombre f, t la durée de pose en secondes et S l'ISO.

## Exercice

**Sur le papier.** Classe ces cinq scènes de la plus sombre à la plus claire : une rue bien éclairée, en lumière artificielle ; un champ de neige en plein soleil ; un salon éclairé, le soir ; un parc sous un ciel couvert épais ; une scène éclairée par la pleine lune, haute dans le ciel. Combien de fois plus de lumière la neige au soleil donne-t-elle que le parc sous le ciel couvert épais ?

Réponses, d'après la table de l'explication : la scène sous la pleine lune (de −3 à −2), le salon (intérieur de maison, de 5 à 7), la rue (8), le parc (12), la neige (16). De 12 à 16, il y a quatre crans : 2⁴ = 16 fois plus de lumière.

**Dans le simulateur.** Ouvre la fenêtre « Exposition » en touchant le bouton de l'indicateur, choisis « M : Manuel », décoche « Activé » sous « Contrôle de la sensibilité auto. » et règle la correction à « ±0,0 IL ». À f/8 et ISO 100, cherche la vitesse qui amène l'indicateur au plus près de zéro, puis déduis-en la lumière du parc.

Réponse : à 1/100 s, l'indicateur affiche −0,2 IL ; à 1/80 s, +0,2 IL ; aucune vitesse ne donne 0 pile. L'indice de tes réglages vaut log₂(8² × 100) ≈ 12,6 à 1/100 s, et log₂(8² × 80) ≈ 12,3 à 1/80 s : la scène est entre les deux. Le simulateur, qui calcule avec les valeurs exactes des crans, la met à 12,5 : entre « couvert épais » (12) et « couvert lumineux » (13) dans la table.
