# MVT-06 · Filé

## Explication

**Le principe.** Pour un filé, tu choisis une vitesse lente et tu tournes l'appareil au rythme du sujet pendant la pose. Si tu suis bien, le sujet reste net sur la photo, et le fond, qui a défilé pendant que l'obturateur était ouvert, est étiré dans le sens du mouvement. Une vitesse rapide fige le sujet, mais il paraît arrêté et la photo ne dit pas sa vitesse ; le filé la montre. Il ne demande pas d'équipement particulier, et sert pour les trains et le sport automobile comme pour des enfants ou des animaux qui courent ([Canon Asie, SNAPSHOT, « Camera FAQ #14 : How do I take panning shots? », Yuya Yamasaki, 30 juin 2016](https://snapshot.asia.canon/en/article/camera-faq-14-how-do-i-take-panning-shots), lu le 6 décembre 2026).

**Quelle vitesse.** Il n'y a pas de vitesse unique : elle dépend de la vitesse du sujet et de l'effet voulu. Des repères proposent de partir du 1/30 s ou du 1/20 s, puis de monter ou de descendre ([Nikon États-Unis, « 10 Tips for Better Camera Panning », conseils de Dave Black, 6 novembre 2013](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/10-tips-for-better-camera-panning), lu le 6 décembre 2026). Canon donne le même compromis : plus rapide, le filé réussit plus souvent mais le fond est moins étiré ; plus lent, le fond file davantage, mais il faut suivre le sujet plus longtemps sans écart. Son conseil : commencer rapide, puis ralentir à mesure que tu sais suivre. Le mode priorité à la vitesse (BOI-08) te laisse choisir la vitesse.

**Le geste.**
- **Avec le corps** : épaules relâchées, pieds écartés de la largeur des épaules, face à l'endroit où tu veux prendre la photo ; tourne avec les hanches, pas avec les mains, en accélérant si le sujet s'approche (Canon).
- **Avant et après** : commence à suivre le sujet avant d'appuyer, et continue après le déclenchement, comme on accompagne un swing au golf (Nikon).
- **Garde quelque chose de net** : un filé où tout est flou gêne, il faut un élément net pour retenir le regard ; avec deux ou trois éléments nets, la photo a de bonnes chances d'être réussie (Nikon).

**Ce qui rend le filé plus facile ou plus dur.**
- **La focale** : à la même vitesse, un téléobjectif doit tourner davantage qu'un grand-angle ; un filé au téléobjectif et à vitesse lente est le plus difficile (Canon).
- **La distance** : un sujet loin de toi semble aller moins vite, il est plus facile à suivre ; un sujet proche du fond donne une plus forte impression de vitesse. Plutôt que de suivre un coureur au 50 mm au bord de la piste, Nikon conseille de reculer et de prendre une focale plus longue.
- **Le fond** : en filé, un fond chargé ne gêne pas, il file avec le reste (Nikon).

**La mise au point et la stabilisation.** Nikon laisse choisir le mode d'autofocus qui te convient : le suivi (MAP-10), ou le point fait d'avance sur l'endroit où le sujet va passer. La stabilisation aide ; sur les objectifs Nikon VR, Dave Black garde « Normal » pour la plupart des filés. Les réglages de ton boîtier pour le filé : BOI-15.

**Rate, recommence.** Même avec de l'expérience, il faut souvent dix, vingt ou trente essais pour un filé réussi ; Nikon conseille de s'entraîner là où le sujet repasse souvent, comme une course cycliste sur piste.

## Simulateur

L'appareil de TutoPhoto ne tourne pas pendant la pose : le filé n'y est pas simulé. Il montre l'inverse : le sujet qui bouge traîne sur la photo, le fond ne file pas (MVT-01).

- **Le chien au 1/30 s.** Focale 50 mm, mode Tv, 1/30 s, ISO auto ; AF Servo, AF zone complète, « Animaux ». Ne tourne pas l'appareil. Quand le chien passe, l'indicateur affiche « chien : traînée de 34,1 fois la limite (41 px sur la photo) » ; à 1/1250 s, « chien : net, traînée sous la limite (1,0 px sur la photo) ». Mesuré dans le site construit, dans Chromium.
- **Le calcul.** La traînée sur le capteur vaut focale × vitesse du sujet × durée de pose ÷ distance. Le chien court à 3,5 m/s (une approximation : MVT-01), et le cran « 1/30 » dure 1/32 s dans TutoPhoto (2 puissance −5) : 50 × 3,5 ÷ 32 ÷ 9 ≈ 0,61 mm à 9 m, soit 0,61 × 1500 ÷ 22,3 ≈ 41 px sur la photo de 1500 px de large.
- **Ce que donnerait le filé.** Si tu tournais l'appareil exactement au rythme du chien, c'est le fond qui se déplacerait d'autant dans l'image, et le chien resterait net. Pour une rotation pure, un point fixe se déplace dans l'image d'environ focale × angle tourné, quelle que soit sa distance : environ 41 px de fond étiré ici. C'est un calcul de TutoPhoto, pas une mesure ni une source.

## Exercice

La fiche du référentiel propose un filé d'un cycliste au 1/30 s : il se fait avec ton boîtier.

- **Dans TutoPhoto, d'abord.** Fais la photo du chien au 1/30 s sans tourner l'appareil (section « Simulateur »), puis au 1/1250 s. Regarde les deux photos : au 1/30 s, le chien est étiré et le fond ne file pas. C'est ce que le filé inverse.
- **Prépare.** Au bord d'une piste cyclable ou d'une rue calme, de profil par rapport au passage. Mode priorité à la vitesse (BOI-08), 1/250 s pour commencer : Canon conseille de partir rapide, et c'est la plus rapide des trois vitesses de ses exemples, 1/250, 1/60 et 1/15 s au 70 mm. Stabilisation réglée pour le filé (BOI-15), mise au point en suivi ou faite d'avance sur l'endroit du passage.
- **Filé.** Face à l'endroit voulu, pieds écartés ; suis le cycliste avant qu'il arrive, déclenche en continuant de tourner les hanches, et suis-le encore après.
- **Ralentis.** Quand le cycliste est net sur la plupart des vues à 1/250 s, passe à 1/60 s, puis au 1/30 s, le départ que proposent les repères cités par Nikon. Compare les vues agrandies à l'écran (BOI-29) : le fond file-t-il davantage ? Le cycliste reste-t-il net, au moins sa tête ?
- **Change la distance.** Recule, et prends une focale plus longue pour garder le même cadrage : le filé est-il plus facile ?

Ce que disent les sources, pour vérifier : plus la vitesse est lente, plus le fond est étiré et plus le filé est difficile (Canon) ; plus le sujet est loin, plus il est facile à suivre (Nikon) ; beaucoup de vues seront ratées, même chez un professionnel (Nikon).
