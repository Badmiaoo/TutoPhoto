# LUM-09 · Flash : portée et chute

## Explication

**Le flash éclaire près, pas loin.** Sa puissance se dit par son nombre guide : le produit de l'ouverture par la distance. Divise le nombre guide par l'ouverture, tu obtiens la distance la plus grande où le flash éclaire assez le sujet. Le nombre guide grandit avec la sensibilité : quatre fois plus d'ISO, deux fois plus de nombre guide ([Wikipedia, « Guide number », révision du 2 novembre 2026](https://en.wikipedia.org/w/index.php?title=Guide_number&oldid=1383385863), lu le 5 décembre 2026). Le flash intégré de l'EOS R50 a un nombre guide d'environ 6, à 100 ISO, en mètres ([Canon, manuel de l'EOS R50, Caractéristiques techniques](https://cam.start.canon/fr/C011/manual/html/UG-11_Reference_0090.html), relu le 5 décembre 2026).

**Le calcul, pour l'EOS R50, à f/4.5 :**
- à 100 ISO : 6 ÷ 4,5 ≈ 1,3 m ;
- à 400 ISO, quatre fois plus : nombre guide 12, et 12 ÷ 4,5 ≈ 2,7 m ;
- à 1600 ISO, seize fois plus : nombre guide 24, et 24 ÷ 4,5 ≈ 5,3 m.

Le manuel donne un peu moins dans sa table de portée, avec l'objectif RF-S 18-45 mm à 18 mm et f/4.5 : environ 0,3 à 1,2 m à 100 ISO, 1,1 à 4,9 m à 1600 ISO. Il ne dit pas d'où vient l'écart : retiens ses chiffres, plus prudents. Le flash a aussi une distance minimale : trop près, ou avec un pare-soleil, le bas de l'image peut s'assombrir, parce que l'objectif fait écran à l'éclair ; retire le pare-soleil ([Canon, manuel de l'EOS R50, « Prise de vue avec le flash intégré »](https://cam.start.canon/fr/C011/manual/html/UG-04_Flash_0020.html), lu le 5 décembre 2026).

**La lumière chute vite avec la distance.** L'éclairement du flash baisse comme le carré de la distance (« Guide number »). Deux fois plus loin, quatre fois moins de lumière ; or chaque IL de moins divise la lumière par deux (fiche EXP-03), donc quatre fois moins, c'est 2 IL de moins. Exemple : une personne à 1,5 m du flash, un mur à 3 m : le mur reçoit 4 fois moins de lumière du flash, 2 IL de moins ; à 6 m, 16 fois moins, 4 IL de moins.

**D'où le fond noir.** En mode automatique (E-TTL II sur l'EOS R50), le boîtier règle la puissance de l'éclair pour le sujet ([Canon, manuel de l'EOS R50, « Réglages des fonctions du flash »](https://cam.start.canon/fr/C011/manual/html/UG-04_Flash_0030.html), relu le 5 décembre 2026). Avec une vitesse rapide, le flash éclaire le sujet mais n'atteint pas le fond, qui reste sous-exposé et paraît noir ([Canon Asie, SNAPSHOT, « Built-in Flash Techniques #4: How to Shoot Portraits Against the Sunset », Teppei Kohno, 21 août 2019, mis à jour le 29 janvier 2026](https://snapshot.asia.canon/en/article/flash-techniques-4-how-to-slow-sync-with-a-built-in-flash), source secondaire, lu le 5 décembre 2026). Le manuel de l'EOS R50 le dit de son réglage qui interdit les vitesses lentes : « La lumière du flash fournit une exposition standard aux sujets, mais l'arrière-plan peut être sombre » (« Réglages des fonctions du flash »).

**Pour éviter le trou noir :**
- **rapprocher le fond du sujet**, ou le sujet du fond : c'est le calcul plus haut ; une personne à 1,5 m du flash et un mur 30 cm derrière elle, donc à 1,8 m : le mur ne perd qu'environ un demi-IL ;
- **laisser entrer la lumière du lieu par une vitesse lente** : c'est la synchronisation lente (« Built-in Flash Techniques #4 »). L'EOS R50 la fait en mode A ou P avec « Synchro lente » sur « 1/250-30sec. auto » ; il propose aussi « Priorité ambiance », qui baisse la part du flash pour garder l'ambiance d'un intérieur sombre (« Réglages des fonctions du flash »). Chez Nikon, c'est le mode de flash « Synchro lente », qui ralentit la vitesse « pour capturer la lumière de l'arrière-plan » ([Nikon, manuel en ligne Z 7/Z 6, Modes de flash](https://onlinemanual.nikonimglib.com/z7_z6/fr/11_on-camera_flash_photography_04.html), relu le 5 décembre 2026) ; chez Sony, « Sync. lente » ([Sony, Manuel d'aide α6000, Mode Flash](https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378506.html)). La vitesse lente expose au flou de bougé : pose l'appareil ou prends un trépied (« Built-in Flash Techniques #4 » ; fiches MVT-02 et MVT-12) ;
- **doser l'éclair** si le sujet sort trop clair ou trop sombre : la correction d'exposition au flash de l'EOS R50 va de −2 à +2 valeurs, par tiers (« Caractéristiques techniques » ; « Réglages des fonctions du flash »).

Le simulateur n'a pas de flash.

## Exercice

Le trou noir, chez toi, le soir. Il faut un flash : le flash intégré si ton boîtier en a un (regarde sa notice), sinon un flash externe en mode automatique.

- Choisis une pièce longue ou une porte ouverte sur un couloir, avec une seule lampe allumée. Place un ami debout à 1,5 m de toi, le fond à au moins 3 m derrière lui.
- Mode M (fiche BOI-09), f/5.6, 1/125 s, 400 ISO, flash en mode automatique. La vitesse doit rester sous la vitesse maximale avec flash de ton boîtier, la vitesse de synchronisation X de sa notice : 1/250 s sur l'EOS R50, qui ne flashe pas avec l'obturateur électronique (« Caractéristiques techniques »). Photo 1.
- Place ton ami à 30 cm d'un mur, et mets-toi à 1,5 m de lui, mêmes réglages. Photo 2.
- Remets ton ami à sa place de la photo 1 et pose l'appareil sur une table ou un trépied. Flash rabattu ou coupé, règle la vitesse pour que l'indicateur d'exposition soit vers 0 sur le fond (fiche MES-09), garde f/5.6 et 400 ISO ; puis remets le flash et déclenche, ton ami immobile. C'est la méthode de « Built-in Flash Techniques #4 » : l'exposition du fond d'abord, l'éclair ensuite. Photo 3.
- Compare les trois photos à l'écran (fiche BOI-29).

Le calcul, avec le flash de l'EOS R50 : à 400 ISO, nombre guide 12 ; à f/5.6, portée 12 ÷ 5,6 ≈ 2,1 m, ton ami à 1,5 m est dedans.

Ce que tu dois voir, d'après les sources :
- **Photo 1** : ton ami bien éclairé, le fond sombre, presque noir. Avec un fond à 4,5 m du flash et ton ami à 1,5 m : 3 fois plus loin, donc 9 fois moins de lumière, un peu plus de 3 IL de moins.
- **Photo 2** : le mur est à 1,8 m du flash, contre 1,5 m pour ton ami : (1,8 ÷ 1,5)² ≈ 1,4, à peine un demi-IL de moins ; le mur paraît presque aussi clair que lui.
- **Photo 3** : la vitesse est bien plus lente ; la lampe éclaire le fond, qui réapparaît, et l'éclair éclaire ton ami. S'il a bougé, son mouvement laisse un flou (« Built-in Flash Techniques #4 »). Si ton ami sort trop clair, baisse la correction d'exposition au flash.

## Situation réelle

Un anniversaire le soir, dans le salon. Au flash, avec une vitesse rapide, tu auras le gâteau et les visages proches, et la pièce noire derrière : la lumière du flash chute avec la distance (« Guide number »). Pour garder l'ambiance du salon, passe en synchronisation lente, appareil posé sur un meuble (« Built-in Flash Techniques #4 »), ou, sur un Canon, essaie « Priorité ambiance » (« Réglages des fonctions du flash »). Les invités au fond de la pièce, au-delà de la portée du flash, resteront sombres : approche-toi d'eux plutôt que de compter sur l'éclair.
