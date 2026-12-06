# PLA-02 · Position du soleil

## Explication

**Deux nombres disent où est le soleil** : sa direction, l'azimut, comptée en degrés depuis le nord dans le sens des aiguilles d'une montre (90 à l'est, 180 au sud, 270 à l'ouest), et sa hauteur au-dessus de l'horizon, en degrés ([SunCalc, Volodymyr Agafonkin, version 2.1.4 du 10 novembre 2026](https://github.com/mourner/suncalc/tree/v2.1.4), lu le 6 décembre 2026). La direction de la lumière sur ton sujet en découle (fiche LUM-03).

**Le trajet change avec la saison.** Dans l'hémisphère nord, le soleil d'hiver se lève au sud-est, passe bas au sud et se couche au sud-ouest ; celui d'été se lève au nord-est, passe haut au sud et se couche au nord-ouest ; aux équinoxes, il se lève plein est et se couche plein ouest, partout sauf aux pôles. Dans l'hémisphère sud, c'est l'inverse : il passe au nord ([Wikipedia, « Sun path », révision du 20 novembre 2026](https://en.wikipedia.org/w/index.php?title=Sun_path&oldid=1386777930), source secondaire, lu le 6 décembre 2026).

**Ce que ça donne à Paris en 2027**, en heure légale arrondie à la minute, d'après SunCalc 2.1.4 :
- **20 mars** : lever à 6 h 54, à l'est (azimut 89) ; au plus haut à 12 h 58, à 41 degrés ; coucher à 19 h 03, à l'ouest (271) ;
- **21 juin** : lever à 5 h 47, au nord-est (52) ; au plus haut à 13 h 52, à 65 degrés ; coucher à 21 h 58, au nord-ouest (308) ;
- **21 décembre** : lever à 8 h 41, au sud-est (126) ; au plus haut à 12 h 49, à 18 degrés ; coucher à 16 h 56, au sud-ouest (234).

Ces positions concordent, à moins d'un dixième de degré, avec le calcul de l'Observatoire naval des États-Unis aux heures essayées ([U.S. Naval Observatory, « Celestial Navigation Data for Assumed Position and Time »](https://aa.usno.navy.mil/data/celnav), lu le 6 décembre 2026).

**Le soleil est au plus haut au sud**, au milieu de la journée solaire, qui à Paris tombe vers 13 h en hiver et vers 14 h en été, heure légale. Sa hauteur se calcule : 90 moins la latitude, plus la déclinaison du soleil, qui va d'environ +23,4 degrés au solstice de juin à −23,4 en décembre, et vaut 0 aux équinoxes. Pour Paris, à 48,9 degrés de latitude : 90 − 48,9 + 23,4 = 64,5 degrés en juin, 41,1 aux équinoxes, 17,7 en décembre, comme SunCalc à moins de deux dixièmes de degré près (calcul de TutoPhoto ; déclinaison du 21 juin 2027 à midi en temps universel, 23,44 degrés, d'après l'Observatoire naval).

**La hauteur fait la longueur des ombres.** Une ombre sur un sol plat mesure la hauteur de l'objet divisée par la tangente de la hauteur du soleil (calcul de TutoPhoto) : à midi à Paris, une personne de 1,70 m a une ombre d'environ 0,80 m en juin (hauteur 65 degrés), de 2 m aux équinoxes (41 degrés), de 5,30 m en décembre (18 degrés). Canon le dit pour la photo de rue : l'intensité de la lumière dépend de la météo, et la longueur des ombres, de l'heure ([Canon Asie, SNAPSHOT, « Sunrise, Sunset: Achieving Dramatic Contrasts in Street Photography », Kazuyuki Okajima, Takashi Karaki et Kazuo Nakahara, Digital Camera Magazine, 4 septembre 2019](https://snapshot.asia.canon/en/article/sunrise-sunset-achieving-dramatic-contrasts-in-street-photography), source secondaire, lu le 6 décembre 2026).

**Planifier.** Pour un bâtiment, Canon conseille de te demander avant la prise de vue quand le soleil éclairera telle partie de la façade et où tomberont les ombres ([Canon Asie, SNAPSHOT, « 4 Tips to Capture the Beauty of Buildings », Isaiah Tan, 5 novembre 2015](https://snapshot.asia.canon/en/article/4-tips-to-capture-the-beauty-of-buildings), source secondaire, lu le 6 décembre 2026). Une application de position du soleil donne sa direction à un endroit et une heure donnés ; sur place, le soleil se déplace pendant la prise de vue, et le cadrage se rattrape : au lever, Takashi Karaki s'est décalé peu à peu vers la droite pour garder le soleil au-dessus d'un pont (« Sunrise, Sunset »). Les heures du lever, du coucher, de l'heure dorée : fiche PLA-01.

## Exercice

Choisir l'heure où une façade sera éclairée.

- Choisis une façade près de chez toi. Trouve son orientation, la direction vers laquelle elle regarde, avec une boussole ou un plan orienté au nord : est (90), sud (180), ouest (270), nord (0), ou entre les deux.
- Règle de TutoPhoto, tirée de la géométrie : une façade reçoit le soleil en direct quand il est au-dessus de l'horizon et que son azimut s'écarte de moins de 90 degrés de l'orientation de la façade. Plus l'écart approche 90, plus la lumière est rasante.
- Dans une application de position du soleil, cherche pour ton lieu et une date les heures où l'azimut entre dans cette plage, puis en sort.
- Vérifie d'abord ton outil sur Paris, le 21 juin 2027 : le soleil doit passer plein est (azimut 90) vers 9 h 22, plein sud vers 13 h 53 et plein ouest vers 18 h 24 (SunCalc 2.1.4).
- Va voir la façade à l'heure trouvée, photographie-la, puis compare avec ton plan.

Ce que tu dois trouver, à Paris, d'après les valeurs plus haut :
- **Façade tournée vers l'est** : éclairée le matin, du lever jusqu'au passage du soleil au sud, vers 13 h 53 le 21 juin et 12 h 49 le 21 décembre.
- **Façade tournée vers l'ouest** : éclairée l'après-midi, du passage au sud jusqu'au coucher.
- **Façade tournée vers le sud** : toute la journée le 21 décembre, le soleil restant entre 126 et 234 ; le 21 juin, seulement de 9 h 22 à 18 h 24 environ.
- **Façade tournée vers le nord** : le 21 juin, tôt le matin, jusqu'à 9 h 22, et le soir, après 18 h 24 ; le 21 décembre, jamais.
