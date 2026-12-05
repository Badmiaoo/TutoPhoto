# EXP-03 · Diaphs et IL

## Explication

**Un cran, c'est deux fois.** En photo, le cran (« stop » en anglais) est aussi une unité qui compte les rapports de lumière ou d'exposition : un cran de plus, c'est un facteur deux ; un cran de moins, un facteur un demi ; cette unité s'appelle aussi l'IL, ou EV en anglais ([Wikipedia, « F-number », révision 1382682702](https://en.wikipedia.org/w/index.php?title=F-number&oldid=1382682702), source secondaire, relue le 5 décembre 2026). Le manuel du Nikon Z 6 compte en « IL » ; celui du Canon EOS R50 en « valeur ». « Diaph », dans le titre de cette fiche, désigne le même cran ; aucune page lue ne le définit.

**Les trois réglages comptent dans la même unité.** D'après les pages de Wikipedia :
- **la vitesse** : doubler la durée de pose double la lumière reçue ([« Shutter speed », révision 1382495283](https://en.wikipedia.org/w/index.php?title=Shutter_speed&oldid=1382495283), relue le 22 novembre 2026) : de 1/200 s à 1/100 s, un IL de plus ;
- **l'ouverture** : d'un cran entier au suivant (f/2.8, f/4, f/5.6, f/8, f/11…), la lumière est divisée par deux ; la suite suit les puissances de √2, et ses nombres sont arrondis pour être faciles à retenir (« F-number ») : f/5.6 vaut en fait 5,66 = √2⁵. Le nombre f se multiplie par 1,4 pour un IL, par 2 pour deux IL ;
- **l'ISO** : doubler le nombre ISO double la sensibilité ([« Film speed », révision 1383727213](https://en.wikipedia.org/w/index.php?title=Film_speed&oldid=1383727213), lue le 5 décembre 2026) : d'ISO 100 à ISO 200, un IL de plus.

On additionne donc les IL : en base 2, chaque pas de 1 double l'exposition, et ce pas s'appelle couramment un cran (« Film speed »). Un IL de moins à la vitesse se rattrape par un IL de plus à l'ouverture ou à l'ISO : c'est le compte des expositions équivalentes (EXP-07).

**Les tiers de cran.** Sur les boîtiers modernes, les crans d'un tiers sont les plus courants, car ils suivent l'échelle des ISO ; certains boîtiers vont par demi-cran ; de f/2.8, un tiers plus fermé donne f/3.2, deux tiers f/3.5, un cran entier f/4 ; les vitesses des boîtiers numériques suivent en général la même échelle, avec quelques nombres d'usage, 1/15, 1/30 et 1/60 s plutôt que 1/16, 1/32 et 1/64 (« F-number »). Sur le Z 6, le réglage « b1 : Incrément de l'exposition » choisit le pas de la vitesse, de l'ouverture, de l'ISO et de la correction d'exposition ; il vaut « 1/3 IL » par défaut ([Nikon, manuel en ligne Z 7/Z 6, « b1 : Incrément de l'exposition »](https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_05_b01.html) et [« Réglages par défaut »](https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_01.html), lus le 5 décembre 2026). Sur l'EOS R50, la vitesse se règle par « un tiers de valeur », et l'ISO « par palier d'un tiers ou d'une valeur » ([Canon, manuel de l'EOS R50, « Caractéristiques techniques »](https://cam.start.canon/fr/C011/manual/html/UG-11_Reference_0090.html), lu le 5 décembre 2026). Trois clics d'un tiers font un IL.

## Simulateur

Les molettes « Ouverture », « Vitesse » et « ISO » de TutoPhoto vont toutes par tiers de cran, comme le Z 6 par défaut ; il n'y a pas de réglage du pas. Le simulateur calcule avec les valeurs exactes (f/5.6 vaut 5,66) et affiche les nombres arrondis, comme un boîtier. L'indicateur d'exposition, à droite de la réglette (« M · −0,2 IL »), donne l'écart en IL : c'est le compteur de cette fiche.

## Exercice

Ouvre la fenêtre « Exposition » en touchant le bouton de l'indicateur, choisis « M : Manuel », décoche « Activé » sous « Contrôle de la sensibilité auto. » et règle la correction à « ±0,0 IL ».

- Règle f/8, 1/100 s et ISO 100 : l'indicateur affiche −0,2 IL.
- Raccourcis la pose de 2 IL : combien de clics « − » sur la molette « Vitesse », et quelle vitesse ? Que dit l'indicateur ?
- Rattrape ces 2 IL par l'ouverture seule : combien de clics, et quelle ouverture ?
- Reviens à f/8 : comment rattraper les mêmes 2 IL par l'ISO ?

Réponses, mesurées dans TutoPhoto, avec le calcul :
- six clics (deux IL de trois tiers) : 1/125, 1/160, 1/200, 1/250, 1/320, 1/400 s. La pose est quatre fois plus courte (2² = 4) ; l'indicateur affiche −2,2 IL ;
- six clics « − » sur la molette « Ouverture » : f/7.1, f/6.3, f/5.6, f/5, f/4.5, f/4. Le nombre f est divisé par 2, la surface d'ouverture multipliée par 4 ; l'indicateur revient à −0,2 IL ;
- six clics « + » sur la molette « ISO » : ISO 400, quatre fois ISO 100 ; l'indicateur revient aussi à −0,2 IL.

Sur le papier, compte les IL entre f/2.8 et f/8, entre 1/60 s et 1/500 s, entre ISO 100 et ISO 1600. Réponses : trois IL (f/2.8, f/4, f/5.6, f/8) ; trois IL (1/60, 1/125, 1/250, 1/500 s, crans entiers de l'échelle 2:1 de « Shutter speed ») ; quatre IL (2⁴ = 16).
