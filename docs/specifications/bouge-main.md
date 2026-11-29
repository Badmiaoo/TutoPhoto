# Spécification : bougé de la main (MVT-02, MVT-03, MVT-04, MVT-12, BOI-15)

Écrite par un agent de Claude le 29 novembre 2026, version 0.4.27, d'après le dossier de sources `docs/dossiers/bouge-main.md` (version 0.4.25), relu à la source par un second agent puis contrôlé ; l'en-tête du dossier dit ce que ces relectures n'ont pas vérifié. État : pas encore critiquée. Elle le sera sous deux angles, fidélité aux sources, puis débutant, interface et code, et sera révisée (`docs/etat-des-travaux.md`, « Méthode »). Elle ne change pas le simulateur : le bougé reste non simulé, et sa mise en œuvre, fonction nouvelle, vient après les refontes du plan (décision D10 de Julien). Ses choix sont repris dans `docs/propositions.md`, section 5, « Spécification du bougé de la main » ; Julien les confirme ou les annule.

Règles suivies. Chaque fait vient du dossier, dont la section est citée, avec sa citation entre « » telle que le dossier la donne, ou d'un fichier du dépôt, nommé. Aucune adresse ici : elles sont dans le dossier (sa section 7), et elles entreront dans `data/sources.yaml` avec la mise en œuvre (section 9). Un « calcul » est fait pour cette spécification par six scripts Python, hors du dépôt comme ceux du dossier ; sa formule et ses entrées sont dites, et ses résultats arrondis comme écrit. Les angles de la norme CIPA sont ceux de la table du dossier (section 3.1), arrondis comme elle : trois vitesses de la section 4.4 du dossier, calculées sur les angles non arrondis, diffèrent ici d'environ 1 % (1/84, 1/395 et 1/426 s au lieu de 1/85, 1/399 et 1/430 s). Un choix sans source est dit « choix de TutoPhoto, non sourcé ». Le Z 6, l'A6000 et l'EOS R50 sont les trois boîtiers du simulateur (`app/src/camera/bodies.ts`) ; « la norme » est le brouillon public de la norme CIPA DC-X011-2024 que le dossier a lu, et ses numéros (3-1-17, 4-5-1…) sont ceux de ses sections.

## 1. Périmètre

Ce que le débutant pourra faire : à main levée, voir ses photos se brouiller quand la pose s'allonge ou que la focale monte ; lire dans le bulletin le flou de bougé de chaque photo, en pixels, à côté de la traînée des sujets ; chercher la vitesse la plus lente qu'il tient au 200 mm ; voir ce que la réduction de vibration du Z 6 lui fait gagner, et ce qu'elle ne fait pas (le chien reste flou) ; poser l'appareil sur un trépied.

Notions, et ce qui en est simulé :
- MVT-02, « Flou de bougé » (simulateur du référentiel : « Tremblement selon focale, vitesse, posture et stabilisation ») : le tremblement selon la focale, la vitesse, le capteur et la stabilisation ; pas la posture (section 3.9).
- MVT-04, « Ce que la stabilisation ne fait pas » (« Stabilisation activable : le décor se fige, le sujet reste flou ») : oui, avec le Z 6.
- BOI-15, « Réglages de stabilisation » (« Modes et effet sur le flou de bougé ») : en partie : la réduction de vibration du Z 6, « Normale » ou « Désactivée » ; ni le mode Sport, ni le filé, ni la stabilisation des objectifs de l'A6000 et de l'EOS R50.
- MVT-12, « Trépied et appuis » (« Bougé résiduel selon le support, la colonne centrale et le mode de déclenchement ») : en partie : l'appareil sur trépied, sans bougé ; ni bougé résiduel, ni colonne centrale, ni appuis.
- MVT-03, « Tenir son appareil » (« Postures qui changent l'amplitude du tremblement ») : non ; aucune source lue ne mesure l'effet d'une posture (dossier, section 5).

Renvoyé à plus tard, faute de source ou parce que c'est une autre notion : la translation de l'appareil ; le mode Sport ; le filé (MVT-06) ; le monopode, les appuis de fortune, la colonne centrale ; la posture, la respiration, l'appui sur le déclencheur ; les vibrations de l'obturateur, la temporisation, le premier rideau électronique ; la stabilisation des objectifs de l'A6000 et de l'EOS R50 ; l'avertissement de bougé de l'A6000 et la vitesse qui clignote de l'EOS R50 ; la vitesse minimale « Automatique » de l'ISO auto du Z 6 ; un viseur qui tremble ; la différence d'une personne à l'autre. Raisons : sections 3 et 8.

## 2. Ce que disent les sources

Résumé du dossier, à relire à la source pendant la mise en œuvre.

- **Définitions** (3.1). Norme, 3-1-1 : « “Handheld blur” refers to a movement of a camera caused by unstable hands holding the camera, resulting in blurring of a subject in an image taken. » ; le flou de mouvement, du sujet, est autre chose (« irrespective of any handheld blur »). EOS R50, en français : « Le mouvement de l'appareil photo au moment de l'exposition en prise de vue à main levée s'appelle un flou de bougé. » (1.3).
- **Axes** (3.1, 3.2). Norme, 6-3 : « At a shooting distances of about 20 times the focal length, however, yaw and pitch followed by roll are dominant, making the other directions practically negligible. » ; 6-24 : « the correlation between the yaw/pitch vibration waveforms and the roll vibration waveform is low ». Joshi et al. (2010) : la translation « can be significant », mais « For typical situations, we have found that depth is only needed for accurate deblurring of objects within a meter from the camera. » ; elle est « on the order of a couple millimeters during a long exposure (the longest we have tried is a 1/2 second) ».
- **Amplitude** (3.1). Les angles moyens de lacet et tangage composés (figure 4-5-1c) et de roulis (figure 4-5-1d), par vitesse, de 1/2000 s à 30 s, pour trois classes de masse, lus par le dossier sur les coordonnées des figures ; jusqu'à 1/250 s, ils ne disent qu'un ordre de grandeur. Classes : « Selection Criterion I. WB-H shall be used for total mass of 600 g or more; Selection Criterion II. WB-L shall be used for total mass of less than 400 g; Selection Criterion III. Both WB-L and WB-H shall be used for total mass between 400 g and 600 g. » (4-2-6) ; « WB-H for interchangeable lens cameras and WB-L for compact cameras » (6-3). Masses lues : Z 6 avec le NIKKOR Z 24-70mm f/4 S, 1175 g (calcul du dossier, 1.1) ; EOS R50, 375 g sans objectif (1.3) ; A6000 et objectifs : je ne sais pas.
- **Statistique** (3.1). 3-1-17 : « “Average vibration angle” is the average value for vibration angles caused by vibration with a vibration waveform (3-1-4) at each shutter speed. » Comment l'angle d'une pose est compté : je ne sais pas (le dossier ne le trouve pas). Le flou mesuré, lui, est la largeur d'un bord de la mire : « the number of pixels in the section between 10% to 90% of signal levels (A in Figure 4-2-8) shall be calculated and then multiplied by 10/8 », horizontalement et verticalement, combinés en racine de la somme des carrés (4-2-8, 4-5-1).
- **Forme d'onde et fréquences** (3.1, 3.3, 6). « The waveforms are provided as angle data changing in the time direction for a length of 32 seconds. Data sampling frequency is 500Hz. » (3-1-4) ; les fichiers ne sont pas publics (4-1). Aucune source lue ne donne le spectre du bougé d'un appareil photo. Le tremblement physiologique de la main a des composantes vers 8 à 12 Hz (« Hand tremor frequency (mean 7.7 Hz) was reduced significantly by added inertia (mean 5.2 Hz) », Raethjen et al. 2000), mesurées à la main ou au doigt, pas sur un appareil tenu à deux mains.
- **Flou théorique** (3.1, 4.1). « Yaw/pitch theoretical handheld blur amount [μm] = 35mm film equivalent focal length f [mm] × tan θyp × 1000 » ; pour le roulis, L × tan θr, L la distance au centre de l'image (4-5-1).
- **Seuil** (3.1, 4.3). 3-1-11 : « In this standard, this level is defined as 20 μm. » (sur un 24 × 36, d'après un tirage A4 vu à 600 mm, 6-8) ; les éditions de 2012 et 2015 : 63 µm (6-29). Ramenés à la photo de TutoPhoto : 0,83 et 2,6 px ; la limite de TutoPhoto, d / 1500, vaut 1,2 px (dossier, 4.3).
- **Nombre d'IL** (3.1). L'écart entre les deux vitesses où le flou de référence, stabilisation coupée, et le flou mesuré, stabilisation active, atteignent le seuil, interpolées « on the logarithmic axis », arrondi au demi-IL inférieur (« 0.5 stop increment and fractions less than 0.5 stop are dropped », 4-5-3).
- **Stabilisation du Z 6** (1.1). « 5-axis image sensor shift » ; « Lens shift (available with VR lenses) » ; communiqué de Nikon du 23 août 2018 : « The effects of vibration reduction are equivalent to a shutter speed up to approximately 5.0 stops*2. », « *2Measured in accordance with CIPA standards (using the NIKKOR Z 24-70mm f/4 S, with zoom set at the maximum telephoto position). », édition de la norme non dite (celle de 2015 d'après les dates : déduction du dossier). Menu i : « Choose whether to enable vibration reduction. The options available vary with the lens. » ; « Activée », « Normale », « Sport », « Désactivée » ; Normale et Activée : « Choose for enhanced vibration reduction when photographing static subjects. » ; Sport : « Choose when photographing athletes and other subjects that are moving rapidly and unpredictably. » ; filé : « In Sport, Normal, and On modes, vibration reduction applies only to motion that is not part of the pan » ; trépied : « Pour éviter d’obtenir des résultats inattendus, sélectionnez Désactivé lorsque l’appareil photo est monté sur un trépied. », et « Normal, Sport, or On is recommended if the tripod head is unsecured or the camera is mounted on a monopod. » ; affichage : « When using vibration reduction, wait for the image in the display to stabilize before shooting. »
- **Stabilisation de l'A6000 et de l'EOS R50** (1.2, 1.3). Dans l'objectif. A6000 : « On (default setting): Uses [SteadyShot]. » ; « You cannot set [SteadyShot] when you are using an A-mount lens (sold separately), or when the name of the attached lens does not contain the letters “OSS,” such as “E16mm F2.8.” » ; « We recommend that you set the camera to [Off] when using a tripod. ». EOS R50 : « Image stabilization by the lens reduces camera shake at the time of shooting. » ; « [Act.] Le flou de bougé est corrigé. » ; « [Désac.] La stabilisation de l'image est désactivée. ». Gain en IL : je ne sais pas, pour l'un et l'autre (aucune page d'objectif lue).
- **Autres gains** (2). Nikon School : « That would mean you may be able to shoot a 200mm Vibration Reduction lens at 1/50 of a second, instead of the more traditional 1/200 second. » ; « And VR does nothing to stop your subject’s movement – it only reduces blur coming from operation of the camera. » ; Canon Asie : environ 5 IL pour le RF24-105mm f/4L IS USM, et « The conditions created by the vibratory apparatus differ from actual camera shake, so the published number of IS stops might not completely match what a user experiences when using the camera. »
- **Vitesse de sécurité** (2). Nikon School : « A good rule of thumb is to avoid shutter speeds slower than 1/focal length of the lens when hand holding the camera. » ; la norme part de « around ”1/ focal length (35 mm film equivalent)” » pour sa mesure (4-4-1) ; Wikipedia, source secondaire : « 1/(2*mm) » « may be more appropriate » avec les capteurs actuels, appuyée sur une page non lue.
- **Tenue, trépied, déclenchement** (1, 5). Consignes sans mesure : « Calez les coudes contre le buste. » (Z 6) ; « Reposez légèrement vos bras et vos coudes contre l'avant de votre corps. », « Pour avoir un équilibre parfait, mettez un pied légèrement devant l'autre. » (EOS R50) ; déclencher doucement (Z 6, EOS R50, Nikon School) ; retardateur de 2 s : « This reduces the camera-shake caused by pressing the shutter button. » (A6000). Respiration : aucune source lue. Effet mesuré de la posture, des appuis, de l'appui sur le déclencheur : aucune source lue.
- **Vibrations de l'appareil** (1.1, 1.3). Temporisation d4 du Z 6 (« from about 0.2 to 3 seconds »), premier rideau électronique (« used to reduce blur caused by camera shake at slow shutter speeds »), mode silencieux, obturateur électronique de l'EOS R50 : aucun chiffre.
- **Avertissements et ISO auto** (1, 6). A6000 : icône « Camera-shake warning » (« Avertissement flou de bougé »), absente en S et en M ; EOS R50 : la vitesse clignote en mode Sports et en A+ ; seuils : je ne sais pas. Z 6 : vitesse minimale « Auto », « based on the focal length of the lens », règle non donnée ; A6000 et EOS R50 : pas de vitesse minimale décrite.
- **Variation** (3.1). 6-2 : « The scale and characteristics of camera shake will vary among different individuals, however, and the same person may even produce different results with a different camera or shooting conditions. » ; aucun chiffre.

## 3. Modèle et calculs

### 3.1 Axes : trois rotations, pas de translation

- TutoPhoto simule le lacet (rotation autour de l'axe vertical de l'appareil), le tangage (autour de son axe horizontal) et le roulis (autour de l'axe optique), comme la figure 6-23a de la norme les place (dossier, 3.1). Il ne simule pas la translation.
- Pourquoi : la norme néglige la translation au-delà de 20 fois la focale (6-3, 6-23), et Joshi et al. ne la jugent nécessaire, dans les cas courants, que pour des objets à moins d'un mètre (dossier, 3.2). Dans le parc (`app/src/scene.ts`, `LANDMARKS` et `movers`), le groupe est à 6,5 et 6,6 m devant l'appareil au départ (profondeur le long de l'axe de visée), le banc à 8 m, le chien à 9 m, la poubelle à 10,5 m, le promeneur à 12,5 m, le fond photo à 500 m ; l'appareil se déplace sur la carte jusqu'à z = 5 m (`docs/camera-physique.md`, « Vue de dessus et appareil déplaçable »), soit à 1,5 m du groupe au plus près. Aucun sujet n'est donc à moins d'un mètre.
- Calcul : 20 fois la focale équivalente vaut 1,00 m (Z 6), 1,53 m (A6000) et 1,61 m (EOS R50) au 50 mm, et 4,01 m, 6,14 m et 6,45 m au 200 mm (f_éq = f × 43,27 / diagonale). Au 200 mm, le groupe vu du départ est donc près de cette limite avec les deux APS-C. Le rapport du flou d'une translation T à celui d'une rotation θ, pour un point à la distance Z, vaut T / (Z × tan θ) (formules du dossier, 4.1), quelle que soit la focale : avec T = 2 mm (l'ordre de grandeur de Joshi et al., pour des poses jusqu'à 1/2 s) et θ = 0,246° (angle moyen du critère I à 0,5 s), 0,071 à 6,6 m, 0,155 à 3 m, 0,311 à 1,5 m.
- Ce que ce choix a de non réaliste : sans translation, le flou est sous-estimé ; d'environ 7 % à la distance du groupe pour une pose de 0,5 s, et jusqu'à environ 31 % quand l'appareil est au plus près du groupe, si la translation y est de 2 mm, ce qu'aucune source lue ne dit pour une pose donnée. Les rotations se font autour de la pupille de l'objectif (l'œil de la caméra de Babylon.js) ; une main fait tourner l'appareil autour d'un autre point, ce qui ajoute une translation : non simulé.

### 3.2 Amplitude selon le temps de pose

- Angles : colonnes « Lacet et tangage, I » et « Roulis, I » de la table du dossier (section 3.1), aux vitesses réelles de la norme : 1/8, 1/16, 1/32, 1/64, 1/128 et 1/256 s pour 1/8 à 1/250 (3-1-18, cité par le dossier) ; puissances de 2 pour les autres (1/512, 1/1024, 1/2048, 16 et 32 s), choix de calcul, le dossier ne les citant pas. Ce sont, aux crans entiers, les valeurs exactes des vitesses de TutoPhoto (t = 2^(−k/3), `app/src/camera/exposure.ts`).
- Classe de masse : le critère I (WB-H, 600 g et plus), pour les trois boîtiers et à toutes les focales. Pour le Z 6 avec le 24-70 mm (1175 g), c'est la classe de la norme ; pour l'A6000 et l'EOS R50, la masse avec un objectif n'est pas connue (dossier, 1.2, 1.3) : choix de TutoPhoto, appuyé sur la phrase de la norme qui réserve WB-H aux appareils à objectifs interchangeables (6-3). Ce qu'il a de non réaliste, si l'appareil et son objectif pèsent moins de 600 g : calcul, la norme prendrait le critère III, dont les angles valent 1,00 fois ceux du critère I à 1/60 s, 1,05 à 1/30 s, 1,12 à 1/8 s, 1,21 à 0,5 s et à 1 s, 1,34 à 8 s, 2,09 à 30 s ; sous 400 g, le critère II, 1,09, 1,10, 1,26, 1,42, 1,41, 1,67 et 3,18 fois. Le bougé simulé serait sous-estimé d'autant. La masse de l'objectif virtuel de TutoPhoto (18 à 200 mm, ouvrant à f/1.4, qui n'existe pas) n'a pas de sens physique.
- Focale : l'angle ne dépend pas de la focale ; le déplacement de l'image, oui (f × tan θ, 4-5-1). Que l'angle lui-même dépende de la focale ou de la longueur de l'objectif : je ne sais pas (dossier, 6).
- Lacet et tangage : la norme ne les donne que composés ; leur répartition : je ne sais pas (dossier, 6). Choix de TutoPhoto, non sourcé : même amplitude sur les deux axes, tirages indépendants. Le roulis est tiré à part, indépendamment, comme le permet la faible corrélation que dit la norme (6-24).
- Interpolation, pour l'indicateur d'équilibre (section 4.7) : linéaire en fonction de log₂ de la durée entre deux vitesses de la table, comme le dossier (4.4) ; sous 1/2048 s (1/2500 à 1/4000 s de l'échelle de TutoPhoto), proportionnelle à la durée, choix de TutoPhoto : au 200 mm, calcul, de 0,04 à 0,11 px selon le boîtier.

### 3.3 De l'angle moyen à l'angle d'une photo

- La norme donne un angle moyen par vitesse, sans dire comment l'angle d'une pose est compté (dossier, 3.1 et 6 : « la statistique de l'« angle moyen » : Je ne sais pas »).
- Choix de TutoPhoto, non sourcé : l'angle d'une pose est l'étendue du chemin pendant la pose, l'écart entre le plus grand et le plus petit angle, axe par axe ; lacet et tangage sont composés en racine de la somme des carrés de leurs étendues. Raison : la norme compare ce flou théorique, f × tan θ, au flou mesuré sur le bord de la mire ; or, pour un mouvement uniforme de longueur L, le bord flou est une rampe dont la largeur de 10 à 90 % vaut 0,8 L, et 0,8 L × 10/8 = L (calcul) : la règle de 4-2-8 mesure l'étendue du mouvement, axe par axe, combinée comme les deux axes de 4-5-1. C'est un argument, pas une phrase de la norme ; si elle compte autrement (écart à l'angle du début de la pose, écart quadratique), le flou simulé est faux d'un facteur que je ne sais pas.
- TutoPhoto ne tire pas un angle autour de la moyenne : chaque photo a son propre chemin (section 3.4), tiré au hasard, et son angle est l'étendue de ce chemin pendant sa pose. Sur beaucoup de photos, la moyenne de ces étendues retrouve l'angle moyen de la norme (calcul, section 3.4).
- Dispersion d'une photo à l'autre : celle du modèle, pas celle de la norme, qui n'en donne aucun chiffre (6-2 ; 6-7 dit seulement qu'environ 200 photos suffisent à contenir ses variations). Calcul, 512 tirages, étendue rapportée à sa moyenne, déciles 1, 5 et 9 : 0,37, 0,96 et 1,71 à 1/125 s ; 0,47, 0,94 et 1,66 à 1/60 s ; 0,62, 0,96 et 1,46 à 1/8 s ; 0,74, 0,98 et 1,31 à 1 s ; 0,87, 1,00 et 1,13 à 8 s. Les photos des poses courtes varient le plus.

### 3.4 Le chemin pendant la pose

- Modèle, choix de TutoPhoto, non sourcé dans sa forme : sur chaque axe, une somme de 23 sinusoïdes, θ(τ) = Σ a_k cos(2π f_k τ + φ_k), de fréquences f_k = 2^(k/2) Hz pour k de −12 à 10 (de 1/64 Hz à 32 Hz), d'amplitudes a_k fixes et de phases φ_k tirées au hasard pour chaque prise (section 3.11). τ est le temps, en secondes, depuis le début de la pose de la première vue de la prise. Le chemin ne dépend pas du temps de pose : la main ne connaît pas la vitesse, et la pose découpe dans ce chemin une fenêtre de sa durée.
- Pourquoi des sinusoïdes : le chemin se calcule à tout instant, ce dont la photo a besoin (un rendu par instant de la pose, `sampleInstant`, `app/src/camera/optics.ts`) ; il est lisse, et l'angle croît proportionnellement à la pose aux vitesses rapides, comme la table (de 1/2000 à 1/125 s, l'angle rapporté à la durée vaut de 1,2 à 1,6 °/s, calcul sur la table) ; il est continu d'une vue à l'autre d'une rafale ; aux poses longues, il tourne et revient, comme les trajectoires mesurées de Joshi et al. (figure 5) et de Köhler et al. (figure 2), au lieu d'une ligne droite.
- Amplitudes : ajustées pour que la moyenne de l'étendue (section 3.3) retrouve la table du critère I à ses 17 vitesses. Calcul : Levenberg-Marquardt sur le logarithme des amplitudes, écarts pris en logarithme, de même poids aux 17 vitesses, régularisation de poids 0,02 sur les différences secondes du logarithme des amplitudes ; 512 tirages de phases communs, de graine fixe ; étendue lue sur une grille de 12 points par période de 32 Hz, de 65 à 8193 points par pose. Lacet et tangage ont les mêmes amplitudes (section 3.2), le roulis les siennes. Degrés, arrondis au cent-millième :

| k | f_k (Hz) | a_k, lacet et tangage (°) | a_k, roulis (°) |
| --- | --- | --- | --- |
| −12 | 0,0156 | 0,01023 | 0,11111 |
| −11 | 0,0221 | 0,01443 | 0,10763 |
| −10 | 0,0313 | 0,02034 | 0,10388 |
| −9 | 0,0442 | 0,02856 | 0,09980 |
| −8 | 0,0625 | 0,03970 | 0,09431 |
| −7 | 0,0884 | 0,05377 | 0,08633 |
| −6 | 0,125 | 0,06887 | 0,07643 |
| −5 | 0,177 | 0,07984 | 0,06573 |
| −4 | 0,25 | 0,08082 | 0,05615 |
| −3 | 0,354 | 0,07222 | 0,04835 |
| −2 | 0,5 | 0,05941 | 0,04169 |
| −1 | 0,707 | 0,04709 | 0,03610 |
| 0 | 1 | 0,03713 | 0,03025 |
| 1 | 1,41 | 0,02938 | 0,02521 |
| 2 | 2 | 0,02362 | 0,02004 |
| 3 | 2,83 | 0,01913 | 0,01559 |
| 4 | 4 | 0,01523 | 0,01299 |
| 5 | 5,66 | 0,01164 | 0,01056 |
| 6 | 8 | 0,00859 | 0,00826 |
| 7 | 11,3 | 0,00633 | 0,00630 |
| 8 | 16 | 0,00482 | 0,00434 |
| 9 | 22,6 | 0,00398 | 0,00256 |
| 10 | 32 | 0,00368 | 0,00131 |

- Ce qu'il retrouve, calcul sur 4000 tirages indépendants de ceux de l'ajustement (2000 pour 2 et 4 s, 1000 au-delà) : la moyenne de l'étendue de lacet et tangage vaut de 0,95 à 1,04 fois l'angle de la table de 1/125 s à 30 s, et de 0,85 à 1,10 fois de 1/2000 à 1/250 s, où la table ne dit qu'un ordre de grandeur ; celle du roulis, de 0,94 à 1,18 fois de 1/125 s à 30 s, et de 0,63 à 1,25 fois en dessous (la table y donne 0,0010° à 1/1000 et à 1/500 s, une étendue qui ne croîtrait pas avec la pose : la lecture de la figure n'y est pas assez fine).
- Ce qu'il donne en plus, conséquences du modèle et non mesures : une vitesse angulaire quadratique moyenne de 1,07 °/s par axe ; un chemin de lacet et tangage parcouru à 1,34 °/s en moyenne, plus long que son étendue de 1,28 fois à 1/30 s, 1,70 fois à 1/8 s, 3,55 fois à 1 s, 12,5 fois à 8 s, 40 fois à 30 s ; des amplitudes les plus fortes vers 0,2 Hz en lacet et tangage, et aux fréquences les plus basses en roulis ; 0,009° et 0,006° par axe à 8 et 11,3 Hz, la bande du tremblement physiologique.
- Ce qui est sourcé et ce qui ne l'est pas : seuls les angles moyens par vitesse viennent de la norme. La forme du chemin, les fréquences, la répartition des amplitudes entre elles et la loi des phases sont des choix de TutoPhoto ; d'autres spectres donneraient les mêmes moyennes, et rien ne dit que celui-ci est le spectre d'une main. Au-delà de 32 Hz, rien n'est simulé ; le fichier de la norme, échantillonné à 500 Hz, ne peut rien contenir au-delà de 250 Hz (calcul du dossier).

### 3.5 Du chemin à l'image

- Chaque rendu de la photo tourne l'appareil de l'angle du chemin à son instant, en plus de l'orientation visée. La rotation se compose dans le repère de l'appareil (lacet autour de son axe vertical, tangage autour de son axe horizontal, roulis autour de l'axe optique), pas en ajoutant des angles d'Euler à `camera.rotation`, qui tournent autour de la verticale du monde : appareil incliné de 40°, la limite du viseur (`app/src/scene.ts`), un lacet ajouté à l'angle d'Euler ne ferait que cos(40°) ≈ 0,77 de ce lacet autour de l'axe de l'appareil, le reste en roulis (calcul).
- Le chemin est pris par rapport à son angle au début de la pose : chaque vue commence au cadrage du viseur au moment où elle est prise, puis s'en écarte. Choix de TutoPhoto, non sourcé : sans cela, chaque photo serait décalée de la dérive lente du chemin (jusqu'à environ un degré), alors que le photographe vise dans un viseur qui montre cette dérive.
- Le rendu étant une projection en perspective, le déplacement est celui d'une vraie rotation : f × tan θ au centre, comme la norme (4-5-1), environ f × θ × (1 + x² / f²) à la distance x du centre (dossier, 4.1). Au bord du grand côté, le facteur vaut 1,99 (Z 6), 1,43 (A6000) et 1,38 (EOS R50) à 18 mm, 1,13, 1,05 et 1,05 à 50 mm, 1,01 et moins à 200 mm (calcul, comme le dossier). Le roulis ajoute L × tan θr à la distance L du centre, nul au centre : au coin de la photo, calcul, critère I, 0,15 px à 1/60 s, 0,31 px à 1/30 s, 0,86 px à 1/8 s, 2,25 px à 0,5 s, 3,21 px à 1 s, 4,64 px à 2 s, 14,3 px à 30 s, à 0,01 px près pour les trois boîtiers.

### 3.6 Flou en pixels de la photo, pour les trois boîtiers

Calcul : flou moyen de lacet et tangage au centre, f × tan θ × 1500 / grand côté du capteur (formules du simulateur : `PHOTO_LONG_SIDE` et `sensorMmToPixels`, `app/src/camera/optics.ts`), θ du critère I (section 3.2), f la focale réelle, grands côtés de 35,9, 23,5 et 22,3 mm (`app/src/camera/bodies.ts`) ; arrondi au centième de pixel. Une photo en a plus ou moins (section 3.3).

| Vitesse | 18 mm : Z 6 / A6000 / EOS R50 | 50 mm : Z 6 / A6000 / EOS R50 | 200 mm : Z 6 / A6000 / EOS R50 |
| --- | --- | --- | --- |
| 1/1000 s | 0,02 / 0,03 / 0,03 | 0,05 / 0,08 / 0,08 | 0,20 / 0,31 / 0,33 |
| 1/250 s | 0,06 / 0,10 / 0,10 | 0,18 / 0,27 / 0,28 | 0,70 / 1,07 / 1,13 |
| 1/60 s | 0,24 / 0,37 / 0,39 | 0,67 / 1,02 / 1,07 | 2,67 / 4,08 / 4,30 |
| 1/15 s | 0,82 / 1,25 / 1,31 | 2,27 / 3,46 / 3,65 | 9,07 / 13,86 / 14,60 |
| 1/4 s | 2,06 / 3,15 / 3,32 | 5,72 / 8,75 / 9,22 | 22,90 / 34,98 / 36,86 |
| 1 s | 4,87 / 7,44 / 7,84 | 13,53 / 20,67 / 21,78 | 54,11 / 82,66 / 87,11 |

Un même angle fait 1,53 fois plus de pixels sur l'A6000 et 1,61 fois plus sur l'EOS R50 que sur le Z 6 (35,9 / 23,5 et 35,9 / 22,3) : la photo a 1500 px sur un grand côté plus court.

### 3.7 Seuil du flou visible

- Trois seuils possibles (dossier, 4.3 ; calcul refait) : 20 µm sur un 24 × 36 (norme de 2024), 0,83 px de la photo pour les trois boîtiers ; 63 µm (éditions de 2012 et 2015), 2,62 px ; d / 1500 (TutoPhoto), 1,20 px.
- Choix : d / 1500, pour le bulletin et pour les défis. Raisons : c'est déjà la limite de la zone nette, de la traînée du sujet (« Vitesse : traînée du sujet visé », `docs/camera-physique.md`) et du bulletin, et le débutant voit ainsi une seule limite pour tous les flous de la photo, 1,2 px ; un seuil de 0,83 px pour le bougé seul ferait dire « bougé » à une photo dont le sujet est dit « figé » à un flou plus grand. Prendre d / 1500, venu du flou de mise au point (source secondaire, Wikipedia, citée par cette section de `docs/camera-physique.md`), reste un choix de TutoPhoto. Le seuil de la norme sert à l'indicateur d'équilibre (section 4.7).
- Conséquence, calcul : vitesse où le flou moyen atteint le seuil (section 3.2), et règle 1/focale équivalente (f_éq = f × 43,27 / diagonale).

| Boîtier, focale | d / 1500 (1,2 px) | 20 µm (0,83 px) | 1/f_éq |
| --- | --- | --- | --- |
| Z 6, 18 / 50 / 200 mm | 1/9, 1/35, 1/160 s | 1/16, 1/53, 1/226 s | 1/18, 1/50, 1/201 s |
| A6000, 18 / 50 / 200 mm | 1/17, 1/56, 1/236 s | 1/27, 1/84, 1/395 s | 1/28, 1/77, 1/307 s |
| EOS R50, 18 / 50 / 200 mm | 1/18, 1/59, 1/245 s | 1/29, 1/90, 1/426 s | 1/29, 1/81, 1/323 s |

  Avec d / 1500, le flou moyen atteint la limite à une vitesse de 1,3 à 2 fois plus lente que 1/f_éq ; avec 20 µm, à une vitesse de 0,9 à 1,3 fois celle de 1/f_éq, ce que le dossier a trouvé au 50 et au 200 mm (4.4). Mais le bulletin juge chaque photo : à la vitesse où la moyenne atteint la limite, près d'une photo sur deux la dépasse (section 4.9). Au 200 mm, ces vitesses tombent entre 1/500 et 1/125 s, là où les angles lus sur la figure sont les moins précis (dossier, 4.4).

### 3.8 Stabilisation

- **Où.** Z 6 : dans le boîtier, « 5-axis image sensor shift », et dans les objectifs VR. L'objectif virtuel de TutoPhoto n'a pas de stabilisation : le Z 6 n'a que la sienne. Ce que font ensemble la stabilisation du boîtier et celle d'un objectif VR : je ne sais pas (non simulé). A6000 et EOS R50 : dans l'objectif seulement (section 2).
- **Gain.** Z 6 : 5,0 IL, le chiffre de Nikon avec le 24-70 mm à 70 mm, appliqué à toutes les focales et à l'objectif virtuel : choix de TutoPhoto ; à une autre focale ou avec un autre objectif, le gain est inconnu (dossier, 1.1). Ce chiffre est « up to approximately », par une édition de la norme non dite. A6000 et EOS R50 : inconnu. Paramètre à sourcer avant la mise en œuvre (le gain, en IL, d'un objectif stabilisé de chacun, par une page du constructeur, à la norme CIPA, et l'édition de la norme) ; aucune valeur n'est inventée ici. Tant qu'il ne l'est pas, l'objectif virtuel de ces deux boîtiers n'a pas de stabilisation, comme un objectif sans les lettres « OSS » sur l'A6000, dont le réglage SteadyShot ne se règle alors pas (section 2) ; l'interface le dit (section 4.1).
- **Comment un gain en IL agit.** La norme définit G IL par deux vitesses : la vitesse T_off où le flou sans stabilisation atteint le seuil, et la vitesse T_on où le flou avec stabilisation l'atteint ; G = log₂(T_on / T_off) (4-5-3). TutoPhoto stabilise en comprimant le temps : pendant une pose de durée T, le chemin stabilisé parcourt le chemin sans stabilisation d'une pose de T / 2^G. Son étendue moyenne est donc l'angle moyen de la norme à T / 2^G, et l'écart des deux vitesses vaut G IL à tout seuil. Calcul, Z 6 à 70 mm, G = 5 : à 63 µm, T_off = 1/21,1 s et T_on = 1,52 s ; à 20 µm, 1/75,4 s et 0,425 s ; à d / 1500, 1/51,6 s et 0,620 s ; 5,00 IL dans les trois cas. L'autre voie, diviser l'amplitude du chemin par 2^G, ne retrouve pas la définition : 7,2 IL au seuil de 20 µm, et aucune vitesse au seuil de 63 µm, l'angle à atteindre (1,645°) dépassant le plus grand de la table (1,056° à 30 s).
- Ce que la compression a de non réaliste : la forme du flou qui reste avec la stabilisation (le chemin ralenti 2^G fois) n'est pas sourcée (« ce que la stabilisation laisse comme flou résiduel, en forme : Je ne sais pas », dossier, 6). Le Z 6 compense « five axes » sans que les pages lues les nomment : TutoPhoto comprime aussi le roulis, choix de TutoPhoto, non sourcé. Le gain de la norme est mesuré sur un appareil vibrant, qui n'est pas une main (Canon Asie, section 2).
- **Modes.** « Normale » et « Désactivée ». « Activée » a la même description que « Normale », et le manuel dit que les options changent avec l'objectif, sans dire lesquelles viennent avec quel objectif : TutoPhoto ne montre que « Normale », choix de TutoPhoto. Sport : non simulé, aucune source lue n'en chiffre l'effet sur le bougé. Filé : non simulé (MVT-06) ; l'appareil ne tourne pas pendant la pose, hors du bougé.
- **Trépied.** Sur trépied, pas de bougé, donc rien à compenser : la réduction de vibration laissée « Normale » n'y change rien dans TutoPhoto. Ce que sont les « résultats inattendus » du Z 6 sur trépied : je ne sais pas ; non simulé, et l'interface le dit (section 4.1).
- **Viseur.** Le Z 6 stabilise l'image de l'écran avec la réduction de vibration (« wait for the image in the display to stabilize ») : sans objet dans TutoPhoto, dont le viseur ne tremble pas (section 4.3).

### 3.9 Trépied, appuis, posture, respiration

- Trépied (MVT-12) : appareil immobile, comme TutoPhoto le fait aujourd'hui pour toutes les photos. Aucune source lue ne chiffre ce qui bouge encore sur un trépied (vent, appui sur le déclencheur, vibrations, colonne centrale) : non simulé, et la notion n'a donc pas son « bougé résiduel ».
- Monopode, tête mal serrée, appuis de fortune : aucune amplitude lue ; non proposés.
- Posture, coudes, pieds, respiration, déclenchement en douceur (MVT-03) : aucune mesure de leur effet (dossier, section 5). La main de TutoPhoto est la main moyenne de la norme, mesurée sur « many people », dont la posture n'est pas dite (dossier, 3.1) ; elle est la même pour tous et à chaque photo. La fiche de MVT-03 pourra expliquer les consignes des manuels, en disant que TutoPhoto n'en simule pas l'effet.

### 3.10 Vibrations de l'obturateur, temporisation, retardateur

Aucune amplitude lue (dossier, 1.1 et 1.3) : ni la temporisation d4 du Z 6, ni le premier rideau électronique, ni le mode silencieux ne sont simulés, et le bougé de TutoPhoto ne comprend aucun choc de l'obturateur. Le retardateur ne change rien au bougé : l'appui sur le déclencheur n'est pas simulé, et l'appareil reste à main levée pendant le compte (A6000 et EOS R50 : le retardateur de 2 s réduit le bougé de l'appui, sans chiffre). Que les angles de la norme comprennent l'appui sur le déclencheur : je ne sais pas.

### 3.11 Tirage aléatoire

- **Graine.** À main levée seulement, une graine de 32 bits est tirée par `Math.random` : à l'appui pour une vue par vue, au premier appui pour une rafale, à la fin du compte pour le retardateur. Sur trépied, rien n'est tiré.
- **Phases.** Les 69 phases (23 par axe, lacet, tangage, roulis, dans cet ordre) viennent d'un générateur à graine fixe, le même que celui de `scripts/compare_builds.cjs` (mulberry32), alimenté par la graine.
- **Une photo.** τ = 0 au début de la pose ; la pose couvre [0, T].
- **Une rafale.** Une seule graine : la vue i couvre [τ_i, τ_i + T], τ_i étant l'écart de son instant à celui de la première vue (le début de la pose de chaque vue, sur l'horloge de la scène, `ui/shutter.ts`). Les vues d'une rafale sont des fenêtres d'un même chemin, et deux vues rapprochées ont des bougés liés.
- **La loupe de l'écran de revue.** La photo recalculée garde la graine, τ_i, la durée et le gain de sa vue (`PhotoReplay`), et ses rendus suivent le même chemin : même orientation au même instant, même flou de bougé, en plus de « même instant, même orientation, même mise au point » (en-tête de `app/src/camera/photo.ts`). Elle ne tire pas de graine.
- **Reproductibilité.** `scripts/compare_builds.cjs` remet `Math.random` à une graine fixe avant chaque déclenchement et chaque loupe : la graine du bougé, tirée la première après cette remise, est la même à chaque passage, et deux passages d'une même construction rendent les mêmes photos. Sur trépied, aucun tirage ne s'ajoute à ceux du bruit (`bindNoise`, `app/src/camera/noise.ts`) : les photos doivent rester, à l'octet près, celles de la construction d'avant le bougé (section 6).

### 3.12 Coût du calcul

- Règle d'aujourd'hui (`plannedSamples`, `app/src/camera/optics.ts`) : le nombre de rendus est le plus grand de (0,9 × plus grand flou de mise au point / 4)² et de la plus longue traînée / 4, en pixels de la photo, de 16 à 256 ; le calcul s'arrête après 5 s (`TIME_BUDGET_MS`, `app/src/camera/photo.ts`). Le bougé y entre par la longueur de son chemin pendant la pose, en pixels, au coin du cadre où elle est la plus grande (les quatre coins essayés : aux courtes focales, le bord bouge jusqu'à deux fois plus que le centre, section 3.5), ajoutée à la plus longue traînée des sujets (le chemin d'un sujet en mouvement sur une photo bougée est au plus la somme des deux). Choix de TutoPhoto.
- Calcul, rendus demandés par le bougé seul, ceil(longueur moyenne du chemin de lacet et tangage au centre / 4 px), sans stabilisation ; au coin, la longueur est plus grande, surtout à 18 mm (section 3.5) :

| Pose | 18 mm : Z 6 / A6000 / EOS R50 | 50 mm : Z 6 / A6000 / EOS R50 | 200 mm : Z 6 / A6000 / EOS R50 |
| --- | --- | --- | --- |
| 1/8 s | 1 / 1 / 1 | 2 / 3 / 3 | 7 / 10 / 10 |
| 1/4 s | 2 / 2 / 2 | 4 / 5 / 5 | 13 / 19 / 20 |
| 0,5 s | 3 / 4 / 4 | 7 / 10 / 10 | 25 / 38 / 40 |
| 1 s | 5 / 7 / 8 | 13 / 19 / 20 | 49 / 75 / 79 |
| 2 s | 9 / 14 / 15 | 25 / 38 / 40 | 98 / 150 / 158 |
| 4 s | 18 / 27 / 29 | 49 / 75 / 79 | 196 / 299 / 315 |
| 8 s | 36 / 54 / 57 | 98 / 150 / 158 | 391 / 598 / 630 |
| 15 s | 71 / 108 / 114 | 196 / 299 / 315 | 781 / 1193 / 1257 |
| 30 s | 141 / 215 / 227 | 391 / 597 / 630 | 1563 / 2388 / 2517 |

  Le bougé ne change pas le coût des photos aux vitesses courantes : 16 rendus aux réglages de départ, le minimum, tant que le chemin fait au plus 64 px, soit au moins jusqu'à 0,5 s au 50 mm et 1/8 s au 200 mm sur les trois boîtiers, et jusqu'à 1 s et 1/4 s sur le Z 6 (calcul, table ci-dessus, pour un chemin de longueur moyenne et sans traînée de sujet) ; il fait monter à 256 les poses longues à main levée aux longues focales : au 200 mm, dès 4 s avec l'A6000 et l'EOS R50, dès 8 s avec le Z 6 ; au 50 mm, dès 15 s (A6000, EOS R50) et 30 s (Z 6) ; à 18 mm, jamais au centre (227 rendus au plus, à 30 s), mais le coin, qui y bouge jusqu'à deux fois plus, peut y mener à 30 s. Avec 5,0 IL, une pose de 30 s au 200 mm sur le Z 6 n'en demande que 50 (calcul : le chemin d'une pose de 30 / 32 s).
- Au-delà de 256 : les copies du rendu sont espacées de longueur / 256 px le long du chemin (6,1 px au 200 mm à 8 s sur le Z 6 ; 24,4, 37,3 et 39,3 px à 30 s sur les trois boîtiers). Le lissage d'aujourd'hui ne dépend que du flou de mise au point (rayon 0,45 × flou / √M, au plus 12 px, `smoothingFactor` et le shader de finition de `photo.ts`) : sur une zone nette, les copies resteraient visibles, ce qu'une vraie pose ne montre pas. Choix de TutoPhoto, non sourcé : quand l'écart des copies du bougé, longueur / rendus faits, dépasse 4 px, le lissage prend au moins un rayon de la moitié de cet écart, toujours au plus 12 px ; au-delà de 24 px d'écart, au 200 mm à 30 s, des copies restent visibles, et la spécification le dit (section 8). Le nombre de rendus n'est pas relevé : 256 rendus prennent 2,0 s sur le téléphone de Julien, mesure du 9 novembre 2026 (`docs/camera-physique.md`, « Photo calculée »), et le plafond de 5 s ne bouge pas.
- Photo arrêtée par le plafond de 5 s : les rendus faits restent répartis sur toute la pose (`sampleOrder`, version 0.4.8) : le bougé garde son étendue, avec des copies plus espacées (longueur / rendus faits), que le lissage ci-dessus suit. La carte de profondeur de la photo, rendue une fois au cadrage visé, sert encore au lissage : sur une photo bougée, elle est décalée de l'image du bougé (au plus son étendue) ; l'effet n'est pas mesuré.

## 4. Comportement et interface

### 4.1 Réglages nouveaux

- Où : dans la fenêtre « Mode de déclenchement », qui garde son nom, deux rubriques après les modes. Choix de TutoPhoto : un bouton de plus dans le panneau ajouterait une ligne à la grille des boutons sur téléphone (`app/src/style.css`, règles de `.meter-row`) et réduirait le viseur ; la tenue de l'appareil et le déclenchement vont ensemble dans les manuels (trépied et retardateur, section 2).
- **Tenue de l'appareil** : « À main levée » (par défaut) ou « Sur trépied ». Par défaut à main levée, choix de TutoPhoto : c'est la prise de vue du débutant sans matériel, et les manuels conseillent le trépied pour les poses lentes, ce qui suppose l'appareil tenu à la main le reste du temps. Sous la rubrique, une phrase : « Sur trépied, l'appareil ne bouge pas : TutoPhoto ne simule ni le vent, ni l'appui sur le déclencheur, ni les vibrations de l'obturateur. »
- **Réduction de vibration** (nom du Z 6, décision D3 : « Les noms des modes et des menus restent ceux du Nikon Z 6 ») :
  - Z 6 : « Normale » ou « Désactivée ». Valeur par défaut : celle de la page « Defaults » du manuel du Z 6, à lire avant la mise en œuvre ; le dossier ne la cite pas et je ne sais pas laquelle c'est. Si la page n'en donne pas, la valeur par défaut est un choix à noter dans `docs/propositions.md`. Phrase sous la rubrique : « Dans le boîtier : jusqu'à environ 5,0 IL d'après Nikon, mesurés avec un 24-70 mm à 70 mm ; TutoPhoto applique ce gain à toutes les focales. Sur trépied, le manuel conseille « Désactivée » ; ce qui arrive sinon, TutoPhoto ne le simule pas. »
  - A6000 et EOS R50 : rubrique grisée, avec la phrase « Sur ce boîtier, la stabilisation est dans l'objectif ; l'objectif de TutoPhoto n'en a pas : son gain n'est pas connu. » ; la photo est calculée sans stabilisation.
- Mémoire : deux champs de plus dans la clé « tutophoto.boitier » (`STORAGE`, `app/src/camera/settings.ts`), à la fin, « support » et « vr » : la tenue et la réduction de vibration restent d'une visite à l'autre, comme les autres réglages du boîtier.
- Bouton « Mode de déclenchement » : son libellé ajoute « · trépied » sur trépied (« Vue par vue · trépied ») ; rien à main levée. Choix de TutoPhoto : le débutant voit que l'appareil est sur trépied sans ouvrir la fenêtre.
- Fenêtre « Boîtier de référence » : la phrase qui dit ce que change le boîtier (`bodyNote`, `app/src/texts.ts` : « Le boîtier choisi ne change que le capteur (taille, définition, bruit) et la zone couverte par l'autofocus ») ajoute la stabilisation : dans le boîtier pour le Z 6, dans l'objectif pour les deux autres, dont l'objectif de TutoPhoto n'en a pas.

### 4.2 Noms

- Dans l'interface : les noms du Z 6 (D3), « Réduction de vibration », « Normale », « Désactivée ». « À main levée » et « trépied » sont les mots des manuels en français (« prise de vue à main levée », EOS R50 ; « trépied », les trois).
- Dans la fiche de BOI-15, quand elle sera écrite : le champ `terms` du référentiel donnera les noms des trois manuels en français, Nikon Z 6 : « Réduction de vibration » (« Activée », « Normale », « Sport », « Désactivée ») ; Sony A6000 : « SteadyShot » ; Canon EOS R50 : « Stabilisateur d'image » (« Mode Stabilisé », « Act. », « Désac. ») (dossier, 1.1 à 1.3). MVT-02 et MVT-12 nomment un phénomène et un accessoire, pas un réglage : pas de `terms`.
- « Flou de bougé » : le titre de MVT-02, et le mot des manuels de l'EOS R50 et de l'A6000 en français (« Avertissement flou de bougé »).

### 4.3 Viseur

Le viseur ne tremble pas. Choix de TutoPhoto, non sourcé, comme le viseur sans flou de mouvement (décision D32 (1), en attente de Julien). Raisons : le débutant vise au doigt ou à la souris, et sa main ne tient pas l'appareil virtuel ; un viseur qui tremblerait d'une main modèle gênerait la visée sans rien lui apprendre que la photo ne montre ; il ferait aussi bouger le point de mise au point et les lectures de la carte de profondeur du viseur (autofocus, indicateur d'équilibre). Ce que cela a de non réaliste : à main levée, l'image d'un vrai viseur bouge un peu, et le Z 6 la stabilise avec la réduction de vibration (section 2). Aucun flou n'est ajouté au viseur : le plafond du flou du viseur à densité 2 (décision D25, en attente) n'est pas concerné.

### 4.4 Photo et légende

La photo est calculée avec le bougé de sa vue (section 3.5). La légende ajoute la tenue après le boîtier : « Nikon Z 6 · à main levée, réduction de vibration Normale » ; « Nikon Z 6 · sur trépied » ; « Canon EOS R50 · à main levée, sans stabilisation ».

### 4.5 Bulletin

- Une ligne de plus, après celle du bruit et avant les traînées des sujets : « Flou de bougé : 0,5 px, sous le flou acceptable (limite 1,2 px) », ou « au-delà du flou acceptable » ; sur trépied : « Flou de bougé : aucun, appareil sur trépied ».
- La valeur est l'étendue du chemin de l'image du point visé pendant la pose, horizontale et verticale composées en racine de la somme des carrés (section 3.3), en pixels de la photo. Point visé : celui de la ligne du bruit (œil, visage, sujet le plus proche ou point touché de la zone automatique, sinon point de mise au point). Elle se calcule sur le chemin lui-même, échantillonné finement (au plus 1 ms entre deux points, et au moins 64 points par pose), et non sur les seuls instants des rendus : c'est le flou d'une vraie pose, que la photo approche par ses copies.
- Le bulletin garde séparés le flou de bougé, qui touche toute l'image, et la traînée de chaque sujet, calculée comme aujourd'hui pour un appareil qui suit l'orientation visée (`measureThing`, `app/src/camera/bulletin.ts`). La photo montre leur somme ; le bulletin ne la juge pas. Choix de TutoPhoto : séparer les deux causes est ce que le débutant doit apprendre (MVT-04 : « Elle compense le bougé, pas le mouvement du sujet ») ; la norme sépare aussi « handheld blur » et « motion blur » (3-1-1).
- Les autres lignes (exposition, zone nette, bruit, traînées) ne changent pas. Les sujets « dans le cadre » restent jugés à l'orientation visée, sans le bougé (au plus environ un degré, section 3.5).

### 4.6 Défis

Un critère de plus dans chacun des trois défis, « Photo sans bougé » : le flou de bougé au point jugé, au plus la limite d / 1500. SIT-01 : aux yeux du sujet du portrait ; SIT-05 : aux yeux de chaque membre du groupe ; SIT-06 : aux yeux du sujet qui court. Sur trépied, le critère est toujours rempli. Notion à revoir : MVT-02, dont la fiche doit exister quand le critère paraît (chaque notion « À revoir » du bulletin ouvre sa page `fiches/<ID>.html`, que la construction produit depuis `content/`, `app/src/ui/ficheDialog.ts`) ; BOI-15 et MVT-12 aussi, si leurs fiches sont écrites dans la même version. Raison : les intentions des trois situations demandent une photo nette (« Isoler le sujet, regard net », « Tout le monde net », « Figer un sujet net », `data/situations.yaml`), et une photo bougée ne l'est pas. Choix de TutoPhoto ; l'autre voie est de ne rien changer aux défis.

### 4.7 Indicateur d'équilibre

- La ligne de la vitesse (`balance-motion`, `app/src/ui/balance.ts`) donne d'abord le flou de bougé moyen attendu, puis le sujet visé comme aujourd'hui : « 1/100 s · bougé moyen 0,5 px · chien : traînée de 6,6 fois la limite (8 px sur la photo) » ; « 1/100 s · bougé moyen 0,5 px · sujet visé immobile » ; sur trépied, « 1/100 s · trépied · … ».
- Valeur : l'angle moyen de la norme (critère I, section 3.2) pour une pose de durée T, ou de T / 2^G avec la réduction de vibration du Z 6, converti en f × tan θ au centre de l'image, en pixels de la photo. C'est une moyenne attendue, pas celle de la prochaine photo ; la note de l'indicateur le dit.
- Sommet « vitesse » : orange quand le bougé moyen dépasse le seuil de la norme de 2024 (20 µm, 0,83 px), rouge quand il dépasse la limite d / 1500 (1,2 px), ou quand la traînée du sujet visé dépasse la limite, comme aujourd'hui ; le point suit (poids de l'orange et du rouge du bruit, `draw`). Calcul, par interpolation dans la table de la section 4.9 : quand le bougé moyen est au seuil de la norme, environ une photo sur cinq dépasse 1,2 px ; à 1,2 px, environ une sur deux (45,8 % à 1/160 s au 200 mm sur le Z 6, bougé moyen de 1,20 px). Les deux seuils sont sourcés ; s'en servir pour l'orange et le rouge est un choix de TutoPhoto.
- Note de l'indicateur (`balanceNote`, `app/src/texts.ts`) : « Bougé de la main non simulé. » est remplacé par une phrase qui dit d'où vient le bougé moyen (la norme CIPA, une main moyenne), qu'une photo en a plus ou moins, et les deux seuils.
- Ce n'est pas un affichage de boîtier : c'est une aide de TutoPhoto. Elle ne tranche pas la décision D17 (4) de Julien (l'« Alerte de vitesse trop lente » du simulateur de BOI-07, en attente) : sans réponse, la fiche de BOI-07 dit que cette aide est celle de TutoPhoto.

### 4.8 Avertissements des boîtiers, ISO auto

- L'icône « Camera-shake warning » de l'A6000 et la vitesse qui clignote de l'EOS R50 ne sont pas simulées : leurs seuils ne sont pas connus, et l'EOS R50 ne la fait clignoter qu'en modes Sports et A+, que TutoPhoto n'a pas (dossier, 1.2, 1.3).
- ISO auto : rien ne change. La vitesse minimale reste réglée à la main, 1/30 s par défaut (`DEFAULT_MIN_SHUTTER`, `app/src/camera/settings.ts`) ; l'option « Automatique » du Z 6 n'est pas simulée, sa règle n'étant pas donnée (dossier, 1.1). À 1/30 s et 200 mm, le bougé moyen vaut 5,1 px sur le Z 6 sans stabilisation (calcul, comme la section 3.6) : la fiche de MVT-02 apprendra à relever la vitesse minimale aux longues focales.

### 4.9 Ce que la fiche de MVT-02 pourra faire faire

- Exercice du référentiel, « Vitesse la plus lente utilisable à main levée au 200 mm » : Z 6, réduction de vibration « Désactivée », à main levée, mode S, focale 200 mm ; de 1/1000 s, allonger la pose d'un cran à la fois, prendre dix photos à chaque vitesse et compter celles que le bulletin dit « au-delà du flou acceptable ». Puis la même chose avec « Normale », et avec l'A6000 ou l'EOS R50.
- Prédiction du modèle, à vérifier dans les essais (section 7), calcul sur 6000 tirages, lacet et tangage au centre, part des photos au-delà de 1,2 px (vitesses exactes de TutoPhoto) :

| Vitesse | Z 6 | A6000 | EOS R50 |
| --- | --- | --- | --- |
| 1/500 s | 0,0 % | 3,4 % | 4,4 % |
| 1/400 s | 0,4 % | 11,6 % | 14,3 % |
| 1/320 s | 4,1 % | 26,7 % | 30,5 % |
| 1/250 s | 13,7 % | 43,1 % | 46,9 % |
| 1/200 s | 28,8 % | 58,5 % | 61,9 % |
| 1/160 s | 45,8 % | 72,4 % | 74,3 % |
| 1/125 s | 59,3 % | 80,1 % | 82,3 % |

  Neuf photos sur dix au moins restent sous la limite jusqu'à 1/320 s avec le Z 6, 1/500 s avec les deux APS-C ; la règle 1/focale donne 1/200 s, et 1/f_éq 1/307 et 1/323 s (section 3.7). Avec la réduction de vibration (5,0 IL, soit 15 crans d'un tiers), chaque part est celle de la vitesse 15 crans plus rapide sans elle : neuf sur dix jusqu'à 1/10 s avec le Z 6. Ces vitesses tombent là où la table ne dit qu'un ordre de grandeur (section 3.7).
- Les explications de la fiche viennent du dossier : la règle 1/focale (Nikon School, Canon Asie) et sa variante 1/(2 × focale) (Wikipedia, source secondaire), la norme CIPA et ce que TutoPhoto en tire, le capteur (un même angle fait plus de pixels sur un APS-C, section 3.6), la stabilisation (sections 3.8, 4.1), et ce qui n'est pas simulé (section 8).

### 4.10 Ce que les valeurs par défaut changent aux photos d'aujourd'hui

Calcul, flou moyen au centre aux réglages de départ (50 mm, f/8, 1/100 s, `DEFAULT_SETTINGS`, `app/src/camera/exposure.ts`), à main levée :
- Z 6 : 0,46 px sans réduction de vibration, 0,2 % des photos au-delà de 1,2 px ; 0,01 px avec 5,0 IL (pose équivalente de 1/3251 s).
- A6000 et EOS R50, sans stabilisation dans TutoPhoto : 0,71 et 0,75 px ; 9,0 % et 11,6 % des photos au-delà de la limite (calcul sur 6000 tirages).
- Chaque photo à main levée a son bougé, et ne se refait plus à l'identique d'une construction à l'autre ; le bulletin a une ligne de plus, la légende une mention de plus, la ligne de la vitesse de l'indicateur un bougé moyen. Aux réglages de départ, la photo garde 16 rendus.

## 5. Changements prévus dans le code

- `app/src/camera/shake.ts`, nouveau, sans rendu, testé sans navigateur : la table du critère I (lacet et tangage, roulis) et l'angle moyen interpolé (section 3.2), pour l'indicateur ; les fréquences et les amplitudes de la section 3.4 ; la graine, le générateur et les phases (section 3.11) ; les angles du chemin à l'instant τ ; la fenêtre d'une vue (graine, τ_i, durée, gain) et ses angles rapportés au début de la pose, temps comprimé de 2^G (section 3.8) ; le chemin de l'image d'un point du cadre sous ces rotations (rayon tourné, puis projeté), son étendue et sa longueur en pixels.
- `app/src/camera/optics.ts` : `plannedSamples` reçoit la longueur du chemin du bougé (section 3.12) ; une fonction du rayon de lissage minimal du bougé (moitié de l'écart des copies, au-delà de 4 px, au plus 12 px).
- `app/src/camera/photo.ts` : `PhotoRequest` reçoit la fenêtre du bougé (absente sur trépied) ; avant chaque rendu, l'orientation visée composée avec la rotation du bougé à l'instant du rendu, dans le repère de l'appareil (par `rotationQuaternion`, remis à son état après la photo) ; `PhotoReplay` garde la fenêtre du bougé, et son orientation reste l'orientation visée, sans bougé (aujourd'hui `camera.rotation.clone()` après les rendus, qu'il faudra relever avant eux) ; `PhotoResult` rend l'étendue au point visé et la longueur du chemin ; le shader de finition prend le rayon minimal du lissage du bougé.
- `app/src/camera/bodies.ts` : `Body.stabilization`, l'emplacement (boîtier ou objectif) et le gain en IL, ou null quand il n'est pas sourcé (A6000, EOS R50), avec ses sources en commentaire.
- `app/src/camera/settings.ts` : réglages `support` (« handheld », « tripod ») et `vibrationReduction` (« normal », « off »), valeurs de départ et validation ; champs « support » et « vr » de « tutophoto.boitier ».
- `app/src/ui/panel/releaseDialog.ts`, `app/simulateur/index.html`, `app/src/texts.ts`, `app/src/style.css` : les deux rubriques, leurs phrases, la rubrique grisée de l'A6000 et de l'EOS R50, le libellé du bouton, `bodyNote` et `balanceNote`.
- `app/src/ui/shutter.ts` : graine à l'appui, au premier appui d'une rafale et à la fin du compte du retardateur (`pressStart`, `pressEnd`, `startCountdown`, `shootSeries`), fenêtre de chaque vue ; légende (`showWhole`) ; la loupe (`magnify`) passe la fenêtre gardée.
- `app/src/camera/bulletin.ts` : la géométrie de la vue reçoit la fenêtre du bougé ; `ThingMeasure` et `Bulletin` reçoivent le flou de bougé (aux points jugés, au point visé) ; `Criterion` reçoit la clé du critère « Photo sans bougé », que `judgeChallenge` ajoute aux trois défis.
- `app/src/ui/challenges.ts` : la ligne de `renderBulletin`, le texte du critère (`CRITERION_KEYS`), et « MVT-02 » dans `NOTION_TITLES` (« Flou de bougé », titre que `scripts/validate.py` compare à `data/`).
- `app/src/ui/balance.ts` : la ligne de la vitesse et l'état de son sommet (section 4.7).
- Tests rapides : `app/tests/shake.test.ts`, nouveau (section 7) ; `app/tests/settings.test.ts`, `app/tests/bulletin.test.ts`, `app/tests/optics.test.ts` pour les réglages, le critère et le nombre de rendus.
- `scripts/test_app.cjs` et `scripts/compare_builds.cjs` : section 6.
- Fiches et données, dans la même version : `content/notions/MVT-02.md`, nouvelle ; MVT-01, BOI-07, SIT-05 et MES-04 revues (section 6) ; les sources de `data/sources.yaml` (section 9), et le champ `sources` des notions qui auront une fiche ; BOI-15, MVT-04, MVT-12 et MVT-03 dans la même version ou après.
- Documentation : `docs/camera-physique.md` (« Flou de mouvement et de bougé », « Vitesse : traînée du sujet visé », « Défis et bulletin », « Photo calculée », et une section du bougé), `docs/questions-ouvertes.md` (« Bougé de la main »), `docs/architecture.md` (le module nouveau), `docs/tests-a-faire-faire.md` (section 7).

## 6. Effets sur ce qui existe

- **Défis.** Le critère nouveau (section 4.6). SIT-01 à f/2 (1/1600 s d'après sa fiche) et SIT-06 à 1/1000 s : bougé de 0,03 à 0,08 px au 50 mm (calcul), sans effet. SIT-05 à f/8 et 1/100 s : avec le Z 6, 0,2 % des photos manquent le critère sans réduction de vibration, presque aucune avec ; avec l'A6000 ou l'EOS R50, environ une photo sur dix (section 4.10). Dans la routine de test, les photos des défis sont prises à 1/4000 s (réglages de départ de leur étape) : bougé négligeable.
- **Bulletin et légende.** Une ligne et une mention de plus (sections 4.4, 4.5) ; les autres lignes ne changent pas.
- **Indicateur d'équilibre.** La ligne de la vitesse et son sommet (section 4.7) : avec l'A6000 ou l'EOS R50 aux réglages de départ, le bougé moyen (0,71 et 0,75 px) reste sous le seuil de la norme, et le sommet reste vert.
- **Fiches dont les textes ou les exercices changent.** MVT-01 (« l'appareil, lui, ne bouge pas pendant la pose. Le bougé de la main n'est ni sourcé ni simulé. ») et BOI-07 (« Le bougé de la main n'est pas simulé : TutoPhoto ne peut pas juger le « sans bougé ». ») : à réécrire ; leurs vitesses (1/200 et 1/800 s au 50 mm pour MVT-01, environ 1/1600 s pour BOI-07) ne laissent que 0,03 à 0,38 px de bougé moyen. SIT-05 : la recette à 1/100 s dit ce que le bougé fait avec chaque boîtier. MES-04 : son exercice passe à 1/50 s en mode A ; bougé moyen de 0,87 px sur le Z 6 sans réduction de vibration, 17,7 % des photos au-delà de la limite (calcul) : la fiche dit que la ligne du bougé peut alors dire « au-delà », sans rapport avec l'exposition. MES-10 : la vitesse minimale (section 4.8). Les autres fiches (EXP-04, EXP-05, EXP-06, EXP-11, BOI-08, BOI-12, SIT-13…) donnent des vitesses de 1/100 s ou plus rapides au 50 mm : leurs valeurs ne changent pas ; leur bulletin a une ligne de plus.
- **Routine de test** (`scripts/test_app.cjs`). La plupart des étapes photographient à 1/4000 s (`shutter: s0.shutter + 16` dans leurs réglages de départ) : bougé moyen de 0,01 px au 50 mm (calcul), sans effet sur leurs contrôles. L'étape « profondeur de champ » prend sa photo de référence à f/22 et 1/10 s au 135 mm, puis ajuste sur elle, qu'elle suppose nette, le flou de la photo à f/1.4 et 1/2500 s : bougé moyen de 8,6 px et de 0,05 px sur le Z 6 sans réduction de vibration, 0,42 px et 0,001 px avec (calcul) ; de combien le diamètre ajusté en changerait, je ne l'ai pas calculé. Cette étape pose donc l'appareil sur trépied, par l'accès de la routine (`reset`, `app/src/routineAccess.ts`), comme toute étape dont une mesure suppose une photo sans bougé. Des contrôles nouveaux portent sur le bougé (section 7).
- **Comparaison de deux constructions** (`scripts/compare_builds.cjs`). Entre `main` et la branche, aux réglages de départ, les photos diffèrent (bougé à main levée) ; pour vérifier que rien d'autre ne change, comparer aussi avec l'appareil sur trépied, posé dans la mémoire du navigateur avant le parcours (champ « support » de « tutophoto.boitier ») : photos et pixels du viseur identiques à ceux de `main` ; le HTML et les textes ne diffèrent que par les rubriques nouvelles, la ligne du bulletin, la légende et la ligne de l'indicateur. Deux passages de la branche à main levée doivent rendre les mêmes relevés (section 3.11).
- **Coût.** Inchangé aux vitesses courantes, 16 rendus aux réglages de départ ; jusqu'à 256 rendus pour les poses longues à main levée aux longues focales (section 3.12).

## 7. Essais à faire à la mise en œuvre

- **Tests rapides** (`app/tests/shake.test.ts`) : même graine, mêmes phases ; la moyenne de l'étendue sur 4000 tirages de graine fixe, rapportée à la table du critère I, entre 0,92 et 1,08 de 1/125 s à 30 s et entre 0,80 et 1,20 en dessous pour le lacet et tangage, entre 0,80 et 1,25 de 1/125 s à 30 s et entre 0,55 et 1,35 en dessous pour le roulis (marges autour des écarts de la section 3.4) ; ces moyennes refont, dans le dépôt, le calcul de cette spécification. Avec la compression de 2^G, la vitesse où la moyenne atteint un seuil est 2^G fois plus lente, à trois seuils ; l'étendue au centre d'un chemin de lacet seul vaut f × tan(étendue) ; l'orientation se compose dans le repère de l'appareil ; `plannedSamples` avec la longueur du bougé.
- **Routine, contrôles nouveaux** (profils d'ordinateur et de téléphone), `Math.random` remplacé par un tirage à graine fixe, comme dans `scripts/compare_builds.cjs`, pour que le hasard ne fasse pas échouer un contrôle : aux réglages de départ, le bulletin a la ligne du bougé ; au 200 mm à 1/8 s, réduction de vibration « Désactivée », l'indicateur donne un bougé moyen de 14,5 px (section 3.6), la ligne du bulletin dit « au-delà », et sa valeur est entre 0,25 et 2,6 fois 14,5 px (calcul, 20 000 tirages à 1/8 s : 0,1 % des photos sous 0,35 fois la moyenne, 0,1 % au-dessus de 2,18 fois ; extrêmes 0,29 et 2,48 fois) ; avec « Normale », un bougé moyen de 0,70 px (l'angle de 1/256 s, calcul) ; sur trépied, la ligne dit « aucun » ; avec l'A6000, la rubrique de la réduction de vibration est grisée ; deux vues d'une rafale n'ont pas le même bougé ; la loupe d'une photo bougée montre le même chemin que la photo (même mesure que celle des deux loupes, sur des zones réduites) ; au 200 mm, où le bougé change peu dans le cadre (section 3.5), la largeur du flou d'un bord net du fond, entre une photo sur trépied et la même à main levée, rapportée à l'étendue écrite dans le bulletin, entre 0,8 et 1,25.
- **Comparaison de deux constructions** : les deux comparaisons de la section 6.
- **Sur téléphone** (essais à ajouter à `docs/tests-a-faire-faire.md`) : durée d'une photo à main levée au 200 mm à 4 s avec l'EOS R50 (256 rendus prévus), et ce qu'en montre la photo (copies, flou continu) ; lisibilité de la ligne de la vitesse de l'indicateur, plus longue, sur un petit écran.
- **Avec des débutants** : le débutant distingue-t-il le flou de bougé de la traînée du chien, et trouve-t-il, sans aide, que la réduction de vibration ne fige pas le chien (MVT-04) ?

## 8. Ce que la simulation ne fait pas, ou pas de façon réaliste

- Le chemin du bougé est une somme de sinusoïdes ajustée aux moyennes de la norme ; la forme d'onde de la norme n'est pas publique, et le spectre trouvé n'est pas une mesure (section 3.4).
- L'angle d'une pose est compté comme une étendue ; si la norme compte autrement, le flou est faux d'un facteur inconnu (section 3.3).
- La dispersion d'une photo à l'autre est celle du modèle ; aucune source ne la donne (section 3.3).
- Une seule main, la main moyenne de la norme : ni différence d'une personne à l'autre (elle existe, 6-2, sans chiffre), ni fatigue, ni effet de la posture, des coudes, des pieds, de la respiration ou de l'appui sur le déclencheur (section 3.9).
- La classe de masse I pour les trois boîtiers, à toutes les focales ; un angle qui ne dépend pas de la focale ; lacet et tangage d'égale amplitude (section 3.2).
- Pas de translation, et des rotations autour de la pupille de l'objectif (section 3.1).
- La réduction de vibration du Z 6 à 5,0 IL à toutes les focales ; la forme du flou résiduel (temps comprimé) ; le roulis compensé ; le mode Sport, le filé, les « résultats inattendus » sur trépied ; la stabilisation d'un objectif VR avec celle du boîtier (section 3.8).
- L'A6000 et l'EOS R50 sans stabilisation, parce que son gain n'est pas connu, alors que ces boîtiers en ont avec un objectif stabilisé (section 3.8).
- Le trépied immobile : ni vent, ni vibrations, ni colonne centrale ; pas de monopode ni d'appui (section 3.9). Ni choc de l'obturateur, ni temporisation, ni premier rideau électronique, ni effet du retardateur (section 3.10).
- Le viseur ne tremble pas, et ne montre pas la stabilisation de son image (section 4.3).
- Ni l'avertissement de l'A6000, ni la vitesse qui clignote de l'EOS R50, ni la vitesse minimale « Automatique » du Z 6 (section 4.8).
- Le bulletin juge le bougé et la traînée séparément ; la photo montre leur somme (section 4.5).
- Chaque vue d'une rafale commence au cadrage du viseur : la dérive du bougé d'une vue à l'autre n'y est pas (section 3.5).
- Sous 1/2000 s, l'angle moyen de l'indicateur est extrapolé, proportionnel à la pose (section 3.2).
- Au-delà de 256 rendus, des copies espacées, que le lissage ne comble que jusqu'à 24 px d'écart : au 200 mm à 30 s, elles restent visibles (section 3.12). Le lissage suit la carte de profondeur du cadrage visé, décalée de l'image du bougé (section 3.12).
- Les paires place-instant de la photo lient l'instant à la direction de la place sur le disque d'ouverture (`docs/etat-des-travaux.md`, « Défauts connus, hors du plan ») : sur une zone floue d'une photo bougée, chaque partie du chemin du bougé serait floutée par une partie du disque seulement, comme la traînée d'un sujet flou ; non mesuré.

## 9. Sources à ajouter à `data/sources.yaml`

Avec la mise en œuvre, chacune relue à son adresse (dossier, section 7), pour les fiches, le code et `docs/camera-physique.md`. Certaines pages ont déjà leur entrée, pour d'autres passages : `nikon-z6-specifications` et `nikon-z6-specifications-fr`, `nikon-z6-product`, `nikon-z6-metering-fr` (la page du menu i en français), `nikon-z6-taking-photographs-fr`, `canon-eos-r50-basic-operations-fr`, `nikon-z6-defaults` et `nikon-z6-defaults-fr` ; leur libellé dira ce qui est relu. Le communiqué de Nikon du 23 août 2018 a une entrée, `nikon-z6-launch-2018`, à une autre adresse que celle que lit le dossier. À ajouter ou à compléter : le brouillon de la norme CIPA DC-X011-2024 et la page des normes de la CIPA (historique des éditions) ; le communiqué de Nikon du 23 août 2018 et la page du Z 6 (5,0 IL) ; les pages du manuel du Z 6 en anglais et en français : « Vibration Reduction » du menu i, « Specifications » (stabilisation, masse), « Defaults » (valeur par défaut de la réduction de vibration), « Taking Photographs (AUTO Mode) » (tenue) ; les pages « SteadyShot » de l'A6000 en anglais et en français ; les pages « Image Stabilizer (IS Mode) » et « Holding the Camera » de l'EOS R50 en anglais et en français ; le document de Nikon School (règle 1/focale, stabilisation, trépied) ; l'article de Canon Asie ; la révision 1386715474 de l'article « Image stabilization » de Wikipedia, source secondaire ; et la page qui chiffrera le gain d'un objectif stabilisé de l'A6000 ou de l'EOS R50, si elle est trouvée (section 3.8). Où chaque source est citée : `python3 scripts/validate.py --citations`.

## 10. Choix faits sans Julien

Repris, avec leur raison et l'autre voie, dans `docs/propositions.md`, section 5, « Spécification du bougé de la main (travail sans place fixe ; version 0.4.27) » ; ce qui attend Julien a sa ligne dans « Décisions en attente » de `docs/etat-des-travaux.md`.
