# NET-03 · Hyperfocale

## Explication

Pour un paysage, tu veux souvent tout net, du premier plan jusqu'au loin. Le réflexe de faire le point sur le fond n'est pas le meilleur : l'hyperfocale donne la mise au point qui rapproche le plus la limite proche de la zone nette (NET-01) tout en gardant l'infini net.

- **La définition** : l'hyperfocale est « the closest distance at which a lens can be focused while keeping objects at infinity acceptably sharp » ; quand tu fais le point à cette distance, « all objects at distances from half of the hyperfocal distance out to infinity will be acceptably sharp » ([Wikipedia, « Hyperfocal distance », révision 1382493010](https://en.wikipedia.org/w/index.php?title=Hyperfocal_distance&oldid=1382493010), source secondaire, lue le 6 décembre 2026). Une autre définition, presque égale, est la distance au-delà de laquelle tout est net quand le point est sur l'infini (même source ; les deux diffèrent d'une focale). Donc : point sur l'infini, la netteté commence à l'hyperfocale ; point sur l'hyperfocale, elle commence à sa moitié.
- **Le calcul** : H = f² / (N × c) + f, avec f la focale, N le nombre d'ouverture et c le flou acceptable (même source). L'hyperfocale « is entirely dependent upon what level of sharpness is considered to be acceptable » (même source) : elle change avec c, donc avec la taille du capteur.
- **Ce qui la fait varier** : elle « depends on aperture setting, camera sensor size and focal length », et « Generally, hyperfocal distance also increases with the focal length » ([Canon Asie, SNAPSHOT, « f/8: Capturing the Details of Buildings and Structures », Teppei Kohno](https://snapshot.asia.canon/en/article/aperture-priority-technique-7-aperture-settings-for-sharp-depictions-of-nightscapes), publié le 25 décembre 2019, mis à jour le 29 janvier 2026, lu le 6 décembre 2026). D'après la formule : plus tu fermes le diaphragme ou plus la focale est courte, plus l'hyperfocale est proche.

Un exemple, avec le flou acceptable du simulateur (diagonale du capteur / 1500, soit 0,0179 mm sur l'APS-C de l'EOS R50) : au 18 mm à f/8, H = 18² / (8 × 0,0179) + 18 = 2 283 mm, soit 2,3 m. Point sur 2,3 m : net de 1,1 m à l'infini. Point sur l'infini : net à partir de 2,3 m seulement.

## Simulateur

L'indicateur d'équilibre sous le viseur et la vue de dessus donnent la zone nette ; « ∞ » dit que la netteté va jusqu'à l'infini. Le simulateur suit la même formule que la fiche NET-01 : sa limite lointaine passe à l'infini exactement quand la mise au point atteint l'hyperfocale H = f² / (N × c) + f. Tu ne règles pas une distance à la main : tu fais le point sur un objet ou sur le sol à la distance voulue, et la pastille du viseur donne la distance.

Le fond du parc (arbres, ciel) est une photo à 360°, placée à 500 m : un point fait sur lui vaut un point sur l'infini.

## Exercice

Un paysage net de 1,5 m à l'infini. Dans le simulateur, choisis l'EOS R50 (fenêtre « Boîtier de référence »), le 18 mm, le mode A (BOI-07) à f/8 ; l'appareil dans son orientation de départ.

- Calcule d'abord l'hyperfocale (Explication) : 2,3 m ; sa moitié : 1,1 m.
- Fais le point sur les arbres du fond (un clic dans le haut du viseur) : l'indicateur affiche « 2,3 m – ∞ ». Tout ce qui est plus près que 2,3 m est flou : l'objectif de 1,5 m n'est pas atteint.
- Fais le point sur le sol de feuilles, en bas au milieu du viseur : la pastille donne environ 3,9 m, l'indicateur « 1,4 m – ∞ ». Ce point est au-delà de l'hyperfocale, donc l'infini reste net, et la netteté commence plus près : objectif atteint.
- Passe à f/5.6, sans toucher au point : « 1,8 m – ∞ ». Le diaphragme plus ouvert éloigne l'hyperfocale (3,2 m) ; le premier plan à 1,5 m n'est plus net.

Le calcul de la deuxième étape, pour vérifier : point à S = 3,9 m, q = c × N × (S − f) / f² = 0,0179 × 8 × 3 882 / 324 = 1,71 ; limite proche S / (1 + q) = 3,9 / 2,71 = 1,44 m ; q au moins égal à 1, donc limite lointaine à l'infini (mesuré le 6 décembre 2026 dans le site).

Sur ton boîtier, refais le même essai sur un vrai paysage : point sur le fond, puis sur un objet un peu au-delà de l'hyperfocale, et compare à la lecture agrandie (BOI-29) la netteté du premier plan.
