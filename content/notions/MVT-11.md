# MVT-11 · Zoom pendant la pose et mouvement volontaire

## Explication

**Bouger exprès.** D'ordinaire, le bougé est un défaut (fiche MVT-02). Ici, on bouge l'appareil exprès pendant la pose, pour l'effet : les points de l'image glissent sur le capteur et laissent des traînées, des textures ; le mouvement devient l'élément principal de la composition ([Wikipedia, « Intentional camera movement », révision du 20 novembre 2026](https://en.wikipedia.org/w/index.php?title=Intentional_camera_movement&oldid=1386694698), source secondaire, lu le 6 décembre 2026 ; la page demande plus de sources depuis 2011). Le filé, où l'appareil suit un sujet qui bouge, en est un cas particulier (fiche MVT-06). Trois gestes :
- **déplacer** l'appareil, à main levée : vers le haut, le bas, un côté, vers le sujet ou en reculant, ou en va-et-vient. Le résultat dépend surtout du sens et de la vitesse du mouvement ; il faut recommencer souvent pour trouver le bon geste. Des poses de 1/20 à 1/2 s sont courantes ; à 1/8 s, les sujets peuvent garder leur forme, mais perdent le détail de leur surface (« Intentional camera movement ») ;
- **zoomer** pendant la pose, en tournant la bague d'un zoom (en anglais « zoom burst ») : des traînées floues partent du centre de l'image, presque comme si l'appareil avançait vers le sujet. Il faut une vitesse lente, en général plus lente que 1/60 s, donc peu de lumière ou une petite ouverture ([Wikipedia, « Zoom burst », révision du 7 juin 2026](https://en.wikipedia.org/w/index.php?title=Zoom_burst&oldid=1358179390), source secondaire, lu le 6 décembre 2026) ;
- **tourner** l'appareil autour de l'axe de l'objectif : le centre reste net, les bords tournent en spirale (ci-dessous).

**Tourner pendant la pose.** Kazuo Nakahara a photographié un passage souterrain en tournant l'appareil pendant une pose de 1/8 s, au 24 mm, à f/9 et ISO 800, en priorité à la vitesse ([Canon Asie, SNAPSHOT, « Slow Shutter Art: Creating Surreal, Spinning Radial Blurs », Kazuo Nakahara, Digital Camera Magazine, 15 juillet 2016](https://snapshot.asia.canon/en/article/slow-shutter-art-creating-surreal-spinning-radial-blurs), source secondaire, lu le 6 décembre 2026). Ses conseils :
- un grand-angle : le centre du cercle est plus facile à placer, et les bords sont plus flous ; le sujet principal au centre ;
- la stabilisation coupée ;
- 1/8 s : plus rapide, le flou diminue ; plus lent, la photo à main levée devient difficile ;
- commencer à tourner avant d'appuyer sur le déclencheur, et tourner plutôt vite ; coudes contre le corps, l'appareil près du corps, la main gauche, qui tient l'objectif, comme axe.

**Zoomer pendant une pose de nuit.** Yuta Nakamura a fait jaillir les étoiles comme une pluie de météores, depuis un point haut qui domine le lac Yamanaka et le mont Fuji : 24-105 mm, f/4, 30 s, ISO 3200, mode M, sur un trépied stable ([Canon Asie, SNAPSHOT, « Slow Shutter Art: Using Zoom Burst to Transform Stars in the Sky into a Meteor Shower », Yuta Nakamura, 1er septembre 2016](https://snapshot.asia.canon/en/article/slow-shutter-art-using-zoom-burst-to-transform-stars-in-the-sky-into-a-meteor-shower), source secondaire, lu le 6 décembre 2026). Pendant les 15 premières secondes, il tourne la bague du téléobjectif vers le grand-angle, sans que les lumières de la ville du bord du lac entrent dans l'image ; pendant les 15 dernières, il reste au grand-angle, pour que les lumières de la ville soient nettes, et pour cadrer le lac et la montagne. Ses conseils :
- tourner la bague à vitesse constante, pour des traînées régulières ;
- un trépied stable : tout bougé se voit dans les traînées ;
- avec des lumières de ville plus vives, elles jailliront probablement aussi ; pour l'éviter, assembler une photo normale de la ville et la photo zoomée du ciel.

**L'exposition.** Ces poses lentes demandent peu de lumière : l'ISO le plus bas de l'appareil, souvent 100, une petite ouverture et, de jour, un filtre ND ou un polariseur, qui retire environ deux crans (« Intentional camera movement » ; les filtres : fiche OPT-12).

## Simulateur

Le simulateur ne bouge pas exprès ni ne zoome pendant la pose : à main levée, il n'a que le bougé de la main, involontaire (MVT-02) ; sur trépied, l'appareil reste immobile. Il sert à préparer l'exposition d'une pose lente de jour. Mode M, ISO auto coupé, ISO 100, f/22, dans le parc (12,5 IL), mesuré dans le site construit, dans Chromium :
- au 1/13 s, l'indicateur affiche « M · −0,2 IL » (fiche MVT-07) ;
- au 1/8 s, la vitesse de Nakahara, « M · +0,5 IL » ; en mode Tv, à 1/8 s, l'ouverture clignote : « le sujet est trop clair ; la photo sera surexposée » ;
- au 1/2 s, la plus lente des poses courantes, « M · +2,5 IL ».

Le calcul, de TutoPhoto : f/22 vaut 2 puissance 4,5 ≈ 22,6 dans le simulateur ; à 1/2 s, les réglages valent log2(22,6² ÷ 0,5) = 10 IL, soit 12,5 − 10 = 2,5 IL de trop. Un polariseur, environ 2 crans, laisse +0,5 IL ; un ND8 (log2 8 = 3 crans), −0,5 IL. Le simulateur n'a pas de filtre : il ne montre pas ce dernier pas.

## Exercice

**Au simulateur : la vitesse lente au grand jour.** Mode M, ISO auto coupé, ISO 100, f/22. Cherche la vitesse la plus lente sans surexposer, puis lis l'indicateur à 1/8 s et à 1/2 s. Ce que tu dois trouver : 1/13 s (−0,2 IL) ; +0,5 IL à 1/8 s ; +2,5 IL à 1/2 s. Quel filtre faut-il pour poser 1/2 s ? Un ND8 (−0,5 IL), ou un polariseur, s'il te suffit d'une photo un peu claire (+0,5 IL).

**Avec ton boîtier.**
- **Tourner, de jour** : priorité à la vitesse, 1/8 s, l'ISO le plus bas, stabilisation coupée (fiche BOI-15), le plus court de ton zoom. Un sujet au centre : une fleur, une personne. Tourne, puis déclenche en tournant ; fais cinq essais, plus ou moins vite. Si la photo est trop claire, attends que la lumière baisse, ou mets un filtre.
- **Zoomer sur des lumières de ville, à l'heure bleue** : trépied, mode M, l'ISO le plus bas, une pose de quelques secondes (la page « Zoom burst » montre un gratte-ciel de nuit à 6 s). Photo 1 : zoome pendant toute la pose, à vitesse constante. Photo 2 : zoome pendant la première moitié, puis reste au grand-angle. Laquelle garde les lumières nettes au milieu des traînées ?
- **Déplacer** : devant des arbres, à 1/8 s puis à 1/2 s, bouge l'appareil de haut en bas pendant la pose. Où les troncs gardent-ils leur forme ?
