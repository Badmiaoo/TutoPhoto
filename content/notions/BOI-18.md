# BOI-18 · Traitements internes

## Explication

**Ce que le boîtier fait de la photo.** L'appareil calcule une image finie à partir des données du capteur, avec les réglages choisis avant la prise ([Wikipedia, « Raw image format », révision 1385724418](https://en.wikipedia.org/w/index.php?title=Raw_image_format&oldid=1385724418), source secondaire, lue le 5 décembre 2026) : c'est elle qu'il enregistre en JPEG. Plusieurs de ces réglages sont des traitements, dans le menu de prise de vue : réduire le bruit, corriger les défauts de l'objectif, éclaircir les ombres.

**En JPEG ou en RAW.**
- **En JPEG**, le traitement est fait une fois pour toutes. Canon le dit pour les corrections de l'objectif : elles ne s'appliquent pas à une image JPEG ou HEIF déjà prise ([Canon, manuel de l'EOS R50, « Correction des aberrations de l'objectif »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0240.html), lu le 6 décembre 2026).
- **En RAW**, l'appareil garde ces réglages dans le fichier mais remet le calcul à plus tard (Wikipedia, « Raw image format » ; RAW ou JPEG : BOI-16). Sur le Nikon Z f, le traitement RAW dans le boîtier en tire une copie JPEG ou HEIF, et laisse rechoisir entre autres le D-Lighting actif, la réduction du bruit ISO, le contrôle du vignetage et la correction de la diffraction ; « Original » garde le réglage de la prise de vue ([Nikon, manuel en ligne du Z f, « Traitement RAW »](https://onlinemanual.nikonimglib.com/zf/fr/raw_processing_64.html), lu le 6 décembre 2026). Le menu Lecture de l'EOS R50, lui, ne liste pas de traitement RAW ([Canon, manuel de l'EOS R50, « Menus de l'onglet : Lecture »](https://cam.start.canon/fr/C011/manual/html/UG-07_Playback_0020.html), lu le 6 décembre 2026) ; Canon renvoie au logiciel Digital Photo Professional pour traiter ses RAW ([Canon, manuel de l'EOS R50, « Qualité d'image »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0030.html), lu le 6 décembre 2026), qui peut corriger les défauts de l'objectif plus fort que l'appareil (Canon, « Correction des aberrations de l'objectif »).
- **Certains traitements n'existent qu'en JPEG** : la « Réduct. bruit multivues » de l'EOS R50 n'est pas disponible en RAW ni en RAW+JPEG ([Canon, manuel de l'EOS R50, « Réduction du bruit pour les sensibilités ISO élevées »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0260.html), lu le 6 décembre 2026).

**La réduction du bruit en ISO élevée** (le bruit : EXP-08 ; en pose longue : BOI-19).
- **Canon** : « Réduct. bruit en ISO élevée », niveaux Faible, Standard ou Élevée. « Réduct. bruit multivues » prend quatre photos à la suite et les fusionne en un JPEG ; un trépied est recommandé, un sujet qui bouge peut laisser des images rémanentes, et l'appareil affiche « BUSY » pendant le traitement, sans pouvoir photographier (Canon, « Réduction du bruit pour les sensibilités ISO élevées »).
- **Nikon** : « Réduction du bruit ISO », Élevée, Normale ou Faible ; sur Désactivée, l'appareil réduit encore le bruit si nécessaire, moins qu'avec Faible ([Nikon, manuel en ligne du Z f, « Réduction du bruit ISO »](https://onlinemanual.nikonimglib.com/zf/fr/psm_high_iso_nr_131.html), lu le 6 décembre 2026).
- **Sony** : « RB ISO élevée », Normal (le réglage par défaut), Faible pour donner la priorité au rythme de la prise de vue, ou OFF ; un message peut s'afficher pendant le traitement, et tu ne peux pas photographier tant qu'il est là ([Sony, manuel d'aide de l'α6000, « RB ISO élevée (image fixe) »](https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000431577.html), lu le 6 décembre 2026).

**Les corrections de l'objectif** : le vignetage (OPT-08), la distorsion (OPT-07), l'aberration chromatique (OPT-09) et la diffraction (NET-04), chacune dans sa fiche.

**Éclaircir les ombres d'une scène contrastée.**
- **Canon** : « Correction auto de luminosité » corrige la luminosité et le contraste d'une photo sombre, ou trop ou trop peu contrastée. Le bruit peut augmenter ; si tu assombris avec la correction d'exposition (MES-04), l'image peut rester claire : règle alors la fonction sur « Désac. ». En mode M, elle est coupée tant que la case « Désactivée en expo man. » est cochée ([Canon, manuel de l'EOS R50, « Correction automatique de luminosité »](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0120.html), lu le 6 décembre 2026 ; la case est cochée sur la copie d'écran du manuel).
- **Nikon** : « D-Lighting actif » préserve les détails dans les hautes lumières et les ombres, pour les scènes très contrastées, comme un sujet à l'ombre par une forte luminosité ; il est plus efficace en mesure matricielle (MES-02). Choix Automatique, Très élevé, Élevé, Normal, Faible ou Désactivé ; en mode M, Automatique vaut Normal ; du bruit peut apparaître ([Nikon, manuel en ligne du Z f, « D-Lighting actif »](https://onlinemanual.nikonimglib.com/zf/fr/psm_active_d-lighting_129.html), lu le 6 décembre 2026).
- **Sony** : « Opti Dyna » (DRO) analyse l'image par petites zones ; Auto par défaut, ou un niveau de Lv1 à Lv5 ; l'image peut comporter du bruit, surtout si tu augmentes l'effet ([Sony, manuel d'aide de l'α6000, « Opti Dyna (DRO) »](https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378597.html), lu le 6 décembre 2026).
- **Garder les hautes lumières** : la priorité hautes lumières de Canon, EXP-09.

**Le prix.** Les trois marques préviennent : éclaircir les ombres peut ajouter du bruit (pages citées plus haut) ; Sony conseille de choisir le niveau en vérifiant l'image enregistrée (« Opti Dyna »). Agrandis la photo à l'écran pour juger (BOI-29).

Le simulateur ne fait aucun de ces traitements ; ce que son grain simplifie est dit dans la fiche EXP-08.

## Exercice

Régler son boîtier pour un contre-jour en JPEG, avec ton boîtier.

- **Prépare** : qualité JPEG seul (BOI-16) ; mode Av ou P ; mesure évaluative ou matricielle (MES-02). Un sujet à l'ombre, ou de dos au soleil, devant un ciel clair ; le soleil reste hors du cadre (OPT-09).
- **Photo 1, sans correction** : « Correction auto de luminosité » sur « Désac. » (Canon), « D-Lighting actif » sur Désactivé (Nikon) ou « Opti Dyna » sur OFF (Sony). Règle la correction d'exposition pour que le visage soit bien exposé, même si le ciel blanchit.
- **Photo 2, avec correction** : même cadrage, même correction d'exposition, la fonction sur Standard (Canon), Automatique (Nikon) ou Auto (Sony).
- **Juge** à l'écran : les ombres sont-elles plus claires sur la photo 2 ? Le ciel garde-t-il plus de détails ? Agrandis une zone d'ombre : le grain a-t-il augmenté ?
- **Décide** du réglage que tu gardes pour tes contre-jours. Avec Canon, si tu assombris ensuite par la correction d'exposition et que la photo reste claire, c'est la correction de luminosité : remets-la sur « Désac. ».
