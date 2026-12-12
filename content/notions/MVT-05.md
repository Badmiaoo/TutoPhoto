# MVT-05 · Flou de mouvement créatif

## Explication

**Le principe.** Une vitesse rapide donne une photo nette, mais elle ne rend pas l'impression de mouvement ni de vitesse de quelqu'un qui court. Une vitesse lente laisse le sujet se déplacer pendant que l'obturateur est ouvert, et il devient flou. Ce flou arrive souvent par accident ; choisi, il sert à montrer le mouvement ([Canon Asie, SNAPSHOT, « Camera Settings to Use for Awesome Slow Shutter Shots! », 16 janvier 2019](https://snapshot.asia.canon/en/article/camera-settings-to-use-for-awesome-slow-shutter-shots), lu le 6 décembre 2026). Plus la vitesse est lente, plus le flou de mouvement est grand ; pour une cascade ou une rivière, une vitesse lente rend l'eau soyeuse ([Nikon États-Unis, « Understanding Shutter Speed: Capturing Time in Photography », 10 mars 2025](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/understanding-shutter-speed), lu le 6 décembre 2026).

**Le but, d'après Canon.** Le sujet qui bouge est flou, le fond reste immobile et net. Si les deux sont flous, la photo a l'air simplement ratée, mal mise au point. Le filé fait l'inverse : il suit le sujet, qui reste net, et c'est le fond qui file (MVT-06).

**Les réglages de départ (Canon).**
- **Le mode** : priorité à la vitesse (BOI-08, « Tv » chez Canon, « S » chez Nikon et Sony) ; l'appareil choisit l'ouverture.
- **La vitesse** : elle dépend de la vitesse du sujet et de ton goût. Pour commencer, 1/10 s : d'après Canon, elle floute déjà un sujet qui marche, tout en restant assez rapide pour que le fond ne bouge pas, si la stabilisation est active, l'appareil bien tenu et l'objectif pas à sa plus longue focale. Trop flou : un cran plus rapide, 1/13 s ; pas assez : un cran plus lent, 1/8 s.
- **La sensibilité** : ISO auto si tu hésites (MES-10).
- **La mise au point** : faite d'avance à l'endroit où le sujet va passer, puis gardée en maintenant le déclencheur à mi-course (MAP-08) ; ou faite sur le fond.
- **Attention à l'affichage** : certains boîtiers affichent 1/10 s comme « 10 », et 10 secondes comme « 10" ».

**L'eau.** À main levée au 85 mm, Canon a flouté des fontaines et une cascade au 1/10 s ; pour une eau plus soyeuse, il aurait posé 1 s, mais sur trépied. Dans l'article de Nikon, une petite cascade prend un aspect doux et éthéré à 2,5 s, et l'eau devient un flou blanc et doux à 8 s.

**Le bougé, l'ennemi.** Une vitesse lente rend le bougé plus probable, et si tout est flou, on ne voit plus que le flou est voulu. Canon conseille : bien tenir l'appareil (MVT-03) ou le poser sur un trépied (MVT-12) ; appuyer doucement, ou prendre le retardateur ou une télécommande pour les poses longues ; rester entre 24 et 50 mm en équivalent 24 × 36, soit 16 à 35 mm sur un APS-C.

**En plein jour.** En priorité à la vitesse, l'appareil te laisse choisir une vitesse trop lente pour la lumière. Si même la plus petite ouverture ne suffit pas, l'ouverture clignote : la photo sera surexposée. Baisse la sensibilité ; si ça ne suffit pas, il faut un filtre gris neutre (ND), qui réduit la lumière qui entre. Pour un premier, Canon conseille un ND8 : il retire 3 crans entiers, et permet de passer de 1/60 s à 1/8 s.

## Simulateur

Le simulateur montre ce flou-là : un sujet qui bouge traîne sur la photo (MVT-01), et le fond ne bouge pas si l'appareil reste immobile pendant la pose : coche « Sur trépied », dans la vue de dessus ; à main levée, au 1/13 s, le bougé de la main brouille aussi le fond (MVT-02). Il n'a pas de filtre ND.

- **Le promeneur au 1/13 s.** « Sur trépied » coché, focale 35 mm, mode Tv, 1/13 s, ISO auto ; AF Servo, « 1 collimateur AF ». Touche le viseur entre Sophia et la femme qui porte l'enfant, à hauteur des épaules du promeneur : il passe à 12,5 m. L'appareil règle f/22 et ISO 100 ; l'exposition est à −0,2 IL. Quand le promeneur passe sous le point, l'indicateur affiche « promeneur : traînée de 15,5 fois la limite (19 px sur la photo) ». Sur la photo, le promeneur et le chien sont flous, le groupe et le fond sont nets ; le bulletin donne « le promeneur : traînée de 18,6 px » et « le chien : traînée de 72,4 px ». À 1/1250 s, l'indicateur affiche « promeneur : net, traînée sous la limite (0,2 px sur la photo) ». Mesuré dans le site construit, dans Chromium.
- **Le calcul.** La traînée sur le capteur vaut focale × vitesse du sujet × durée de pose ÷ distance. Le simulateur pose 1/13 s à 2^(−11/3) ≈ 0,079 s, l'échelle exacte des crans d'un tiers : 35 × 1,25 × 0,079 ÷ 12,5 ≈ 0,28 mm, soit 0,28 × 1500 ÷ 22,3 ≈ 19 px sur la photo de 1500 px de large. La limite de netteté du simulateur vaut 1,2 px sur la photo, la diagonale du capteur divisée par 1500 : un choix de TutoPhoto (MVT-01).
- **Au 1/10 s, l'ouverture clignote.** Le parc vaut 12,5 IL : à 1/10 s et ISO 100, il faudrait fermer un peu plus que f/22, la plus petite ouverture de l'objectif du simulateur. L'ouverture clignote, avec « le sujet est trop clair ; la photo sera surexposée », et l'exposition passe à +0,2 IL (+0,5 IL au 1/8 s). C'est le cas où Canon conseille un filtre ND. À f/22, la diffraction n'est pas dessinée par le simulateur (NET-04).

## Exercice

La fiche du référentiel propose une rivière soyeuse, rochers nets : elle se fait avec ton boîtier.

- **Dans TutoPhoto, d'abord.** Prends le promeneur au 1/13 s, puis au 1/1250 s (section « Simulateur »). Compare les deux photos : au 1/13 s, il est flou et le groupe reste net ; au 1/1250 s, il semble arrêté. Passe au 1/10 s : l'ouverture clignote.
- **Prépare.** Une rivière, un ruisseau ou une fontaine, avec des rochers ou un bord immobile dans le cadre. Mode priorité à la vitesse, ISO auto, stabilisation active, focale entre 16 et 35 mm sur un APS-C. Mise au point sur un rocher, puis garde-la.
- **À main levée.** Commence au 1/10 s, comme Canon. Bien tenu, déclencheur pressé en douceur.
- **Sur trépied.** Pose 1 s, avec le retardateur. Si ton boîtier en permet davantage sans que l'ouverture clignote, essaie 2,5 s.
- **Si l'ouverture clignote.** Baisse la sensibilité au plus bas ; si elle y est déjà, reviens à une vitesse plus rapide : sans filtre ND, la lumière est trop forte pour cette vitesse (d'après Canon, cela arrive surtout par beau temps).
- **Compare** les photos agrandies à l'écran (BOI-29) : l'eau est-elle plus lisse à mesure que la vitesse ralentit ? Les rochers restent-ils nets ?

Ce que disent les sources, pour vérifier : plus la vitesse est lente, plus l'eau est floue (Nikon) ; si les rochers sont flous aussi, la photo semble simplement ratée ; Canon conseille alors de mieux tenir l'appareil ou de prendre un trépied.
