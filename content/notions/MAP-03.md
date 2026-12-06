# MAP-03 · Comment l'AF voit

## Explication

Pour faire le point, l'autofocus se sert de la lumière qui passe par l'objectif. Canon décrit deux méthodes ([Canon Asie, SNAPSHOT, « Canon Technology Explainer: What is Dual Pixel CMOS AF? », 16 décembre 2022](https://snapshot.asia.canon/en/article/canon-technology-explainer-what-is-dual-pixel-cmos-af), lu le 6 décembre 2026) :
- **La détection de contraste** analyse l'image sur le capteur et déplace la mise au point jusqu'à ce que le contraste soit le plus fort. Elle ne connaît pas la distance du sujet : elle est précise, mais plus lente, et cherche davantage.
- **La détection de phase** compare deux images du sujet, formées par de la lumière passée par deux chemins différents dans l'objectif. Elle sait si le point est devant ou derrière le sujet, et de combien bouger l'objectif : elle est plus rapide. Sur un reflex, quand tu vises dans le viseur, un capteur AF à part s'en charge ; sur les hybrides EOS de Canon, ce sont les pixels du capteur d'image (le « Dual Pixel CMOS AF »).

Canon en donne une image : la détection de phase, c'est marcher vers une pastèque les yeux ouverts ; la détection de contraste, les yeux bandés, en tâtonnant ([Canon Asie, SNAPSHOT, « Camera Basics #11: Phase Detection AF », Tomoko Suzuki, 16 mars 2017](https://snapshot.asia.canon/en/article/camera-basics-11-phase-detection-af), lu le 6 décembre 2026).

**Pourquoi l'AF patine.** Il lui faut des différences de lumière dans la zone visée. Les manuels rangent parmi les cas où l'autofocus peut échouer :
- **Canon EOS R50** : « Sujets à faible contraste comme le ciel bleu, des surfaces planes unies », « Sujets insuffisamment éclairés », « Rayures et autres motifs où le contraste est uniquement dans le sens horizontal », les motifs répétitifs, « Sujets minuscules », et des sujets proches et lointains dans un même collimateur, comme des « animaux en cage » ([Canon, manuel de l'EOS R50, « Sélection de la zone autofocus »](https://cam.start.canon/fr/C011/manual/html/UG-06_AF-Drive_0060.html), relu le 6 décembre 2026).
- **Nikon Z 6** : « Le sujet manque de contraste », « Le sujet contient des lignes parallèles au bord horizontal de la vue », « Le sujet est plus petit que le point AF ». En AF-S, le point AF passe du rouge au vert quand le point est fait et clignote en rouge sinon ; mais il « peut parfois s'afficher en vert » sans que le point soit fait ([Nikon, manuel du Z 6, « Mise au point »](https://onlinemanual.nikonimglib.com/z7_z6/fr/05_basic_settings_01.html), relu le 6 décembre 2026).

**Que faire.** Vise un contour contrasté à la même distance (MAP-19 pour déplacer le collimateur) ; sinon, passe en mise au point manuelle (MAP-02) : « Si la mise au point n'est pas possible par autofocus, faites-la manuellement » (Canon, « Sélection de la zone autofocus »). Dans le noir : MAP-15.

**Dans TutoPhoto.** L'autofocus du simulateur ne rate jamais : il mesure la distance exacte au point visé, même sur une surface unie (choix du simulateur, sans source). Cette fiche se travaille avec ton boîtier.

## Exercice

Avec ton boîtier, en AF ponctuel (AF-S, ou « AF One-Shot » chez Canon) et un seul collimateur.
- **Une surface unie.** Vise un mur blanc sans relief, ou un ciel bleu sans nuage, collimateur au milieu, et enfonce le déclencheur à mi-course. L'objectif cherche-t-il ? Le boîtier confirme-t-il le point ?
- **Un contour.** Place le collimateur sur le bord du mur, un cadre de porte ou une prise électrique, et recommence. Le point est-il plus rapide et confirmé ?
- **Des lignes horizontales.** Vise un store à lames horizontales ou les rayons d'une étagère : le manuel du Z 6 range ce cas parmi les difficiles. Note ce que fait ton boîtier.
- **Vérifie** chaque photo agrandie à l'écran (BOI-29) : la confirmation du point ne garantit pas qu'il est fait, le manuel du Z 6 le dit.
