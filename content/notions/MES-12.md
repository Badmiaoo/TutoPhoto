# MES-12 · Mesure spot liée au collimateur

## Explication

La mesure spot ne mesure qu'une petite zone de l'image (MES-02). Sur certains boîtiers, cette zone est sous le collimateur choisi (MAP-19) : un sujet décentré se mesure là où il est, sans recadrer ni mémoriser l'exposition (MES-05). Sur d'autres, elle reste au centre. Ce qu'en disent les manuels :
- **Nikon Z 6** : « L'appareil photo mesure un cercle de ⌀4 mm (équivalent à environ 1,5% de la vue) centré sur le point AF sélectionné, ce qui permet de mesurer des sujets décentrés (si le mode AF zone automatique est activé, l'appareil photo mesure à la place le point AF central) » ([Nikon, manuel en ligne Z 7/Z 6, menu i, « Mesure »](https://onlinemanual.nikonimglib.com/z7_z6/fr/07_the_i_button_02.html), relu le 6 décembre 2026). Les modes de zone AF : MAP-05.
- **Canon EOS R50** : la mesure spot couvre « Environ 2,9 % au centre de l'écran », la mesure sélective « Environ 5,8% au centre de l'écran » ([Canon, manuel de l'EOS R50, « Caractéristiques techniques »](https://cam.start.canon/fr/C011/manual/html/UG-11_Reference_0090.html), relu le 6 décembre 2026). Avec ces deux modes, « l'exposition est réglée au moment où la photo est prise (sans verrouiller la valeur d'exposition lorsque le déclencheur est enfoncé à mi-course) » ([« Mode de mesure »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0150.html), relu le 6 décembre 2026) : si tu recadres après avoir visé, la mesure change ; il faut la touche de mémorisation (MES-05).
- **Sony A6000** : « Spot : Mesure uniquement la zone centrale » ([Sony, Manuel d'aide ILCE-6000, « Mode de mesure »](https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000227050.html), relu le 6 décembre 2026).
- **Sony α7 IV**, un autre hybride de Sony (« Interchangeable Lens Digital Camera », en tête de son guide) : le réglage « Spot Metering Point » offre « Center » (la mesure spot se fait toujours au centre) ou « Focus Point Link » (elle suit la zone de mise au point). Le lien ne vaut qu'avec les zones de mise au point « Spot », « Expand Spot » et « Custom », et leurs versions « Tracking » ; avec « Wide », « Zone » et « Center Fix », la mesure spot reste au centre. En suivi du sujet (MAP-10), elle part du point de départ du suivi mais « will not be coordinated with the tracking of the subject » : elle ne suit pas le sujet ([Sony, Help Guide ILCE-7M4, « Spot Metering Point »](https://helpguide.sony.net/ilc/2110/v1/en/contents/TP1000649034.html), relu le 6 décembre 2026).
- **Fujifilm X-S20**, un hybride à objectifs interchangeables (« The camera can be used with lenses for the FUJIFILM X-mount », [Fujifilm, Owner's Manual X-S20, « Attaching a Lens »](https://fujifilm-dsc.com/en/manual/x-s20/first_step/attach_lens/), lu le 6 décembre 2026) : sa mesure spot couvre « an area equivalent to 2% of the frame » ; pour mesurer sous le collimateur, il faut régler « INTERLOCK SPOT AE & FOCUS AREA » sur « ON » ; et le mode de mesure choisi ne s'applique que si la détection des visages et des yeux et celle des sujets sont désactivées ([« Metering »](https://fujifilm-dsc.com/en/manual/x-s20/taking_photo/photometry/)). Le réglage est dans le menu AF/MF : « Choose ON to meter the current focus frame when SPOT or MULTI metering is selected » ([« AF/MF SETTING (Still Photography) »](https://fujifilm-dsc.com/en/manual/x-s20/menu_shooting/af_mf_setting/index.html) ; les deux pages lues le 6 décembre 2026).

Lier la mesure au collimateur ne change pas ce qu'elle fait : elle rend la zone visée comme un ton moyen, et un sujet plus clair ou plus sombre peut encore demander une correction (MES-03).

**Dans TutoPhoto.** Le simulateur n'a pas de mode de mesure : le parc vaut 12,5 IL où que tu vises (EXP-02). Cette fiche se travaille avec ton boîtier.

## Exercice

L'exercice du référentiel : exposer en spot un visage décentré, à contre-jour, sans mémoriser. Il ne se fait tel quel que si ta mesure spot suit le collimateur ; commence donc par le vérifier.

Sur ton boîtier, en mode A (BOI-07), à ISO fixe (sensibilité auto désactivée, MES-10), en mesure spot, avec un collimateur que tu places toi-même (pas en zone automatique) :
- Cadre une scène qui a une partie sombre et une partie claire, sans les viser au centre. Sans bouger l'appareil, place le collimateur sur la partie sombre, appuie à mi-course et note la vitesse affichée ; puis place-le sur la partie claire et note-la de nouveau.
- Si la vitesse change, ta mesure spot suit le collimateur. Si elle ne change pas, elle ne suit pas le collimateur.

Puis le visage : une personne devant un ciel clair, le visage sur un tiers du cadre (CMP-02).
- **Z 6** : point AF sélectionné posé sur le visage ; déclenche.
- **α7 IV** : « Spot Metering Point » sur « Focus Point Link », zone de mise au point « Spot » ; déclenche.
- **X-S20** : « INTERLOCK SPOT AE & FOCUS AREA » sur « ON », détections des visages et des sujets désactivées, collimateur sur le visage ; déclenche.
- **EOS R50** et **A6000** : la mesure spot est au centre : vise le visage au centre, mémorise (MES-05), recadre, déclenche.

Réponses, d'après les manuels :
- **Sur le Z 6, en AF zone automatique, où mesure le spot ?** Au point AF central : le visage décentré n'est pas mesuré.
- **Sur l'α7 IV, en zone « Wide », avec « Focus Point Link » ?** Au centre : le lien ne vaut pas pour cette zone.
- **Sur l'α7 IV, la personne bouge pendant le suivi : la mesure la suit-elle ?** Non, elle reste au point de départ du suivi.
- **Sur l'EOS R50, tu vises le visage au centre en spot, puis tu recadres sans mémoriser ?** La mesure est refaite au déclenchement, au centre du cadre final, sur ce qui s'y trouve.

Dans tous les cas, le ciel n'est pas mesuré : il peut sortir très clair ; regarde ses hautes lumières sur la photo (MES-07).
