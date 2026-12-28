# SIT-06 · Enfant ou chien qui court

## Où, quand, quoi, pourquoi

Un parc, en fin de journée : le chien court de profil, à environ 9 m, à 3,5 m/s (une approximation : MVT-01). L'intention : figer un sujet net. La scène de TutoPhoto a une lumière fixe, celle d'un ciel couvert ; la baisse de lumière du soir n'est pas simulée.

## Recette

Recette écrite à la main (le solveur viendra en V2), boîtier de TutoPhoto (capteur APS-C de l'EOS R50, 50 mm).
- **Mode Tv, 1/1250 s** : on choisit la vitesse pour figer (BOI-08). Le chien laisse alors 0,015 mm sur le capteur, 1,0 px sur la photo, sous le flou acceptable de 1,2 px ; à 1/1000 s, 1,3 px, c'est trop (MVT-01).
- **ISO auto** : si l'ouverture ne suffit plus, la sensibilité monte (MES-10). Ici, à ISO 100, l'appareil prend f/2.2, et la zone nette autour de 9 m va de 7,9 m à 10,5 m.
- **AF Servo, AF zone complète, « Animaux »** : la mise au point suit le chien tant qu'un de ses yeux est visible et dans la zone couverte par l'autofocus (MAP-04, MAP-05, MAP-09, MAP-06). Quand sa tête passe derrière le groupe, ou au bord du cadre, hors de cette zone, TutoPhoto fait aussitôt le point sur le sujet le plus proche de la zone couverte : déclenche avant ou après le groupe, ou tourne l'appareil pour l'en écarter. Ce n'est pas tout à fait le Z 6 : son manuel dit qu'il fait le point sur le visage de l'animal quand ses yeux ne sont pas détectés ([réglage a4](https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_05_a04.html), lu le 9 novembre 2026 ; MAP-09) ; TutoPhoto ne reconnaît le visage du chien que par ses yeux.
- **« Prise de vue en continu à vitesse élevée (7,6 vps) »** : une rafale quand il passe, en gardant le doigt sur « Déclencher », puis on trie la série (BOI-12).

## Défi

Défi SIT-06 : le chien dans le cadre, dans la zone nette, et figé.

La photo doit aussi être sans bougé : à main levée, le flou de bougé à l'œil du chien, une approximation, reste sous le flou acceptable, 1,2 px (MVT-02) ; sur trépied, c'est toujours réussi. La vitesse qui fige le chien, 1/1250 s, suffit largement au 50 mm. Ce critère ne parle que de ta main ; « figé », que de la course du chien.

L'exposition aussi : à 1/3 d'IL près de l'exposition correcte, l'écart que donne la ligne « Exposition » du bulletin. C'est la tolérance que la norme ISO 12232 (méthode SOS) donne à l'exposition automatique d'un appareil, sans correction : un niveau moyen de l'image à 18 % de gris, « plus or minus 1/3 stop » ([Wikipedia, « Film speed », révision 1383727213](https://en.wikipedia.org/w/index.php?title=Film_speed&oldid=1383727213), source secondaire, relue le 9 décembre 2026) ; l'appliquer aux réglages d'un défi est une approximation de TutoPhoto, dite à l'écran. La scène du parc vaut 12,5 IL et les réglages vont par tiers : seuls les plus proches de 0, à −0,2 ou +0,2 IL, réussissent (MES-09).

Le défi ne juge pas si le chien est caché : « dans le cadre » veut dire qu'un de ses yeux est dans l'image, même derrière un personnage ou au bord du cadre. Regarde la photo pour savoir si on voit sa tête.

## Notions

MAP-04 AF ponctuel ou continu ; MAP-05 Modes de zone AF ; MVT-01 Figer le mouvement ; MVT-02 Flou de bougé ; MES-10 ISO auto ; BOI-12 Modes d'entraînement ; BOI-08 Priorité à la vitesse ; MAP-09 Détection des yeux et des sujets ; MAP-06 Collimateurs.
