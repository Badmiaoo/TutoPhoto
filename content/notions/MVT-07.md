# MVT-07 · Pose longue de jour

## Explication

**Le problème.** En plein jour, la lumière est forte : même en baissant la sensibilité, la vitesse ne ralentit pas beaucoup ([Aki Goto, Canon Asie, SNAPSHOT, « Capturing Drifting Clouds with a 60 sec Exposure » (partie 2), 27 août 2015](https://snapshot.asia.canon/en/article/part-2-capturing-drifting-clouds-with-a-60-sec-exposure), lu le 6 décembre 2026). En priorité à la vitesse, une vitesse trop lente pour la lumière demanderait une ouverture plus petite que celle de l'objectif, et l'ouverture clignote ([Canon Asie, SNAPSHOT, « Camera Settings to Use for Awesome Slow Shutter Shots! », 16 janvier 2019](https://snapshot.asia.canon/en/article/camera-settings-to-use-for-awesome-slow-shutter-shots), lu le 6 décembre 2026).

**Le filtre gris neutre (ND).** Il se place devant l'objectif et réduit la lumière qui atteint le capteur : de jour, il permet une vitesse plus lente sans surexposer ([Taku Kumabe, Nikon États-Unis, « The Joy of Long Exposure Photography », 24 février 2023](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/the-joy-of-long-exposure-photography), lu le 6 décembre 2026). Sa force se dit en crans ou par un facteur, d'après le tableau de Nikon :
- **ND2** : 1 cran, laisse passer 50 % de la lumière ;
- **ND8** : 3 crans, 12,5 % ;
- **ND64** : 6 crans, 1,56 % ;
- **ND1000** : 10 crans, 0,1 %.

Canon conseille un ND8 pour un premier filtre (de 1/60 s à 1/8 s) ; Aki Goto a pris un ND400, qu'il compte pour 8,7 crans. Il existe aussi des filtres ND variables, de 2 à 8 crans d'après Nikon, réglés en tournant le filtre.

**Le calcul.** Doubler la durée de pose double la lumière reçue ([Wikipedia, « Shutter speed », révision 1382495283](https://en.wikipedia.org/w/index.php?title=Shutter_speed&oldid=1382495283)) : chaque cran du filtre double donc la durée de pose. Le facteur dit la même chose d'un coup : un filtre qui laisse passer 1/1000 de la lumière demande une pose 1000 fois plus longue, à ouverture et sensibilité égales. Le calcul est celui de TutoPhoto, tiré de ces deux sources :
- sans filtre, 1/30 s ; avec un ND1000, 1/30 × 1000 ≈ 33 s ;
- un ND400 : 400 ≈ 2 puissance 8,6, d'où les « 8,7 crans » arrondis de Canon ; un ND1000 : 1000 ≈ 1024, 2 puissance 10, d'où ses 10 crans.

**L'effet.** Avec 30, 60 ou 90 s, les détails des nuages se fondent ensemble et les vagues ou les rides de l'eau deviennent un flou (Nikon). Aki Goto a posé 60 s, au ND400, à f/18 et ISO 50, pour montrer des nuages qui dérivent ; la même pose à f/11 était surexposée.

**La méthode, d'après Aki Goto et Nikon.**
- **Un trépied solide**, qui porte l'appareil et l'objectif. Aki Goto a lesté le sien en accrochant son sac à la colonne centrale, et retiré le pare-soleil pour moins donner prise au vent.
- **La mise au point d'abord** : le filtre assombrit le viseur et l'écran, et gêne la mise au point. Aki Goto fait le point par l'autofocus, puis visse le filtre. Pour que l'appareil ne refasse pas le point au déclenchement, voir le découplage AF (MAP-11) ou la mise au point manuelle (MAP-02).
- **Déclencher sans toucher** : une télécommande, une application ou un câble ; sinon le retardateur, à 3, 5 ou 10 s. Même une pression douce sur le déclencheur peut faire bouger l'appareil.
- **Au-delà de 30 s** : la pose B ou la pose T (BOI-10). Aki Goto a réglé 60 s sur sa télécommande à minuterie, l'appareil en pose B.

## Simulateur

Le simulateur n'a ni filtre ND ni pose au-delà de 30 s. Il montre pourquoi le filtre est nécessaire, et permet de faire le calcul.

- **Sans filtre, la vitesse la plus lente.** Mode M, ISO auto coupé, ISO 100, f/22, la plus petite ouverture de l'objectif du simulateur. Au 1/13 s, l'indicateur affiche « M · −0,2 IL » : le parc (12,5 IL) ne permet pas plus lent sans surexposer. En mode Tv, au 1/10 s, l'ouverture clignote déjà.
- **À 30 s.** Mêmes réglages, 30 s : l'indicateur affiche « M · +8,5 IL ». En mode Tv à 30 s, l'ouverture clignote avec « le sujet est trop clair ; la photo sera surexposée ». Mesuré dans le site construit, dans Chromium.
- **Le calcul.** Le simulateur pose 30 s à 2 puissance 5 = 32 s, et f/22 à 2 puissance 4,5 ≈ 22,6 : les réglages valent log2(22,6² ÷ 32) = 4 IL, soit 12,5 − 4 = 8,5 IL de trop. Un ND400 (log2 400 ≈ 8,6 crans) ramène l'exposition à −0,1 IL environ : correct. Un ND1000 (10 crans) donnerait −1,5 IL : il faudrait poser 2 puissance 1,5 ≈ 2,8 fois plus longtemps, 32 × 2,8 ≈ 90 s, en pose B. Ce calcul est celui de TutoPhoto ; le simulateur ne le montre pas, faute de filtre. À f/22, la diffraction n'est pas dessinée par le simulateur (NET-04).

## Exercice

Poser 30 s en plein jour : avec ton boîtier, un trépied et un filtre ND. Le référentiel le propose ; les réglages viennent d'Aki Goto et de Nikon, le calcul de la section « Explication ».

- **Dans TutoPhoto, d'abord.** Mode M, ISO 100, f/22 : cherche la vitesse qui met l'indicateur près de 0, puis passe à 30 s et lis l'écart (section « Simulateur »). Combien de crans de filtre faut-il ?
- **Prépare.** Un sujet qui bouge, des nuages ou de l'eau, et quelque chose d'immobile dans le cadre. Trépied lesté, stabilisation coupée, comme le conseillent les manuels sur trépied (BOI-15), sensibilité au plus bas.
- **Mesure sans filtre.** Mode priorité à l'ouverture, f/11 : note la vitesse que l'appareil choisit, par exemple 1/30 s.
- **Calcule.** Combien de fois faut-il doubler cette vitesse pour atteindre 30 s ? De 1/30 s à 30 s, c'est 900 fois plus long, environ 10 crans : un ND1000 (1/30 × 1000 ≈ 33 s). Avec un ND64 (6 crans), 1/30 × 64 ≈ 2 s seulement.
- **Fais le point**, puis garde-le (MAP-11 ou MAP-02), et visse le filtre.
- **Déclenche.** Mode M, la même ouverture, la même sensibilité, la vitesse calculée ; au-delà de 30 s, en pose B (BOI-10). Télécommande ou retardateur.
- **Vérifie à l'écran** (BOI-29) : trop clair, pose un cran plus court ; trop sombre, un cran plus long. Les nuages et l'eau sont-ils lissés ? Ce qui est immobile reste-t-il net ?
