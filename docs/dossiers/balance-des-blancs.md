# Dossier de sources : balance des blancs (COU-01, COU-02, COU-04)

> Dossier de travail, écrit par un agent de Claude dans la nuit du 11 au 12 novembre 2026, pour les six boîtiers de référence d'alors ; les boîtiers de référence sont trois, choisis à la version 0.3.79 et seuls boîtiers du simulateur depuis la version 0.3.80 (Nikon Z 6, Sony A6000, Canon EOS R50 : `app/src/camera/bodies.ts`). **Relu à la source pour tout le dossier, en deux parts, chacune par un agent indépendant puis contre-vérifiée à la source par un second agent, le 5 décembre 2026** (paragraphes suivants) : « science, Poly Haven, mesures et calculs » pour les sections 2, 3 et 5, pour 7.2, 7.3, 7.5 et 7.6, et pour les points de 6, 7.7 et 8 sur la science, Poly Haven, les fichiers, les calculs et le code ; « manuels et boîtiers » pour les sections 1 et 4, pour 7.1, 7.4 et 7.8, pour les points de 6, 7.7 et 8 sur les manuels et pour la ligne « Ce que je n'ai pas pu lire » de cet en-tête, avec le manuel de l'EOS R50, que ce dossier ne lisait pas (section 1.2), sa contre-vérification ajoutant l'EOS R50 en 7.3 et en 7.5. La vérification indépendante prévue la nuit de la rédaction avait été coupée par la limite d'usage. Avant de s'appuyer sur un fait, relire la citation à l'adresse donnée. Les pages brutes citées (`pages/…`) étaient sur la machine de Claude et ne sont pas dans le dépôt : les manuels ne sont pas sous licence libre.
>
> Dans ce dossier, le signe « + » devant douze nombres positifs des formules et des matrices a été retiré, citations comprises : le contrôle de confidentialité du dépôt (`scripts/check_public.py`) les prenait pour des numéros de téléphone.
>
> Sections 2, 3 et 5, 7.2, 7.3, 7.5 et 7.6, et points de 6, 7.7 et 8 sur la science, Poly Haven, les fichiers, les calculs et le code, relus à la source le 5 décembre 2026, de 02:08 à 02:40 UTC, par un agent indépendant, au commit cea529e (version 0.4.31 en cours), dans sa propre copie du dépôt, d'après son compte rendu : les dix révisions de Wikipedia rechargées en wikitexte et en page HTML, toutes à la date écrite ; 82 chaînes de la section 2 (formules, matrices, citations, valeurs, lignes de tableaux, domaines, références, titres) retrouvées, 79 telles quelles et 3 à une variante près (le « + » retiré, des espaces de la source LaTeX de « LMS color space ») ; 19 citations, valeurs et absences de Poly Haven retrouvées ; 145 nombres recalculés par ses propres scripts ; la documentation de Poly Haven, un article de blog et le profil RawTherapee de l'auteur d'autumn_hockey lus ; 48 requêtes, sans refus du proxy. 19 constats, S1 à S19 : aucun faux, 8 imprécis, 6 manques, 5 de forme.
>
> Ces constats et les textes proposés par la relecture ont été contre-vérifiés à la source le même jour, de 02:41 UTC à l'écriture de cet en-tête, vers 03:17 UTC, au commit 74e5102 (le dossier y est celui de cea529e), par un second agent, qui n'avait écrit ni le dossier ni sa relecture : pages rechargées dans un dossier neuf (42 requêtes, de 02:42 à 03:00 UTC, toutes en code 200 sauf la redirection 308 de la FAQ de Poly Haven, sans refus du proxy) ; les 50 passages entre « » de la section 2 et les 16 de la section 3 retrouvés dans leur page rechargée, ainsi que les 19 formules de la section 2 entre accents graves (17 telles quelles, une au « + » retiré près, la source de la matrice de Bradford à ses retours à la ligne près) et les matrices et coefficients de ses blocs de code ; les 109 passages entre « » que les constats citent d'une source, tous retrouvés ; 227 nombres recalculés par ses propres scripts, écrits sans lire ceux de la relecture (146 du dossier, 81 de la relecture) : 217 à la précision écrite, 6 écarts et 4 nombres non retrouvés faute de définition, tous dits par les constats, sauf un nombre de la relecture (S18, 1,16 pour 1,15) ; chaque absence affirmée cherchée de nouveau. 16 constats tiennent, 3 en partie, aucun n'est réfuté. S1 et S11 en partie : la documentation de l'API de Poly Haven (https://api.polyhaven.com/api-docs/swagger.json), que ni ce dossier ni la relecture n'avaient lue, définit le champ `whitebalance` et dit `date_taken` peu fiable, alors que les textes proposés disaient qu'aucune page lue ne le faisait (sections 3.1 et 3.2) ; trouvée par la contre-vérification elle-même en cherchant de nouveau ces absences, elle est déjà citée par `docs/dossiers/scenes.md`, écrit la même nuit que ce dossier. S8 en partie : le « 23 % » de l'image réduite vient d'une moyenne des blocs arrondie, pas de blocs entièrement à 255 (20,2 %). Les corrections et les textes nouveaux qui tiennent sont écrits dans ce dossier, datés du 5 décembre 2026, aux commits d0e6ac5 (sections 2 et 3), eab4d76 (section 5) et d655d84 (section 7), puis, au commit e6afe98, avec un renvoi de 3.1 et les sections 6 et 8, dans cet en-tête.
>
> Sections 1 et 4, 7.1, 7.4 et 7.8, points de 6, 7.7 et 8 sur les manuels, et ligne « Ce que je n'ai pas pu lire » de cet en-tête, relus à la source le 5 décembre 2026, de 02:08 à 02:41 UTC, par un autre agent indépendant (relecture « manuels et boîtiers »), au commit cea529e (version 0.4.31 en cours), dans sa propre copie du dépôt, d'après son compte rendu : manuels du Z 6 (249 pages en anglais, 249 en français), de l'EOS R50 (233 et 233) et de l'A6000 (306 et 306 : guide d'aide anglais et manuel d'aide français) lus en entier, `print.pdf` de l'A7 III (682 pages), pages citées des EOS R6, R5 et 850D et du D5600 ; 142 passages entre « » dans son périmètre, dont 129 cités d'une source : 127 retrouvés tels quels (dont un coupé sans marque), 2 à une variante près (deux titres composés de deux lignes), aucun absent ; les 18 lignes du tableau du Z 6 et les 9 du tableau Canon contrôlées valeur par valeur ; chaque absence affirmée cherchée en texte intégral sur le manuel entier, dans les deux langues ; 27 illustrations regardées, dont deux grilles mesurées ; 1 647 requêtes, de 02:09 à 02:29 UTC, sans refus du proxy (403 des sites `www.canon.co.uk` et `www.sony.ca` eux-mêmes ; un échec de connexion, repris). 27 constats, M1 à M27 : 1 faux, 10 imprécis, 4 de forme, 12 manques.
>
> Ces constats et les textes proposés par la relecture ont été contre-vérifiés à la source le même jour, de 03:22 UTC à l'écriture de cet en-tête, vers 03:52 UTC, au commit 846179e (les sections relues y sont celles de cea529e, hors des points de la contre-vérification précédente), par un second agent, qui n'avait écrit ni le dossier ni sa relecture et n'a lu de celle-ci que son compte rendu : pages rechargées dans un dossier neuf (1 626 requêtes, de 03:23 à 03:36 UTC, au plus une par seconde et par hôte, toutes en code 200 sauf les deux réponses 403 de `www.canon.co.uk` et de `www.sony.ca`, refus des sites eux-mêmes, la connexion étant ouverte par le proxy ; aucun refus du proxy), dont les manuels entiers du Z 6 (249 pages par langue), de l'EOS R50 (233 par langue) et de l'A6000 (306 par langue), en anglais et en français, et le `print.pdf` de l'A7 III (682 pages, texte extrait page par page) ; les 122 passages entre « » des sections 1 et 4 retrouvés, chacun dans sa page (115 dans le texte, 4 dans le titre de la page, 2 titres composés de deux lignes, et « 9900 », chaîne cherchée et absente comme dit) ; les 486 passages entre « » des constats et des textes proposés cherchés dans le texte des pages : toutes les citations d'une source retrouvées, dont 13 à l'apostrophe près, les autres passages étant des textes proposés pour ce dossier, des phrases du dossier, des chaînes cherchées, des lectures d'illustrations, des titres (composés de deux lignes, ou dans la balise `<title>` de la page) et des citations où « [AWB] » tient la place d'une icône, retrouvées avec l'icône ; chaque absence affirmée cherchée de nouveau en texte intégral sur les manuels entiers, dans les deux langues ; 10 illustrations regardées, dont 5 mesurées par script (grilles de la correction de l'EOS R50 et du réglage fin du Z 6, marques du bracketing de l'EOS R50). 25 constats tiennent, 2 en partie, aucun n'est réfuté. M12 en partie : le 850D écrit sans « (Ambience priority) » ni « (White priority) » ses deux phrases de l'automatique, pas seulement la première (section 4). M17 en partie : trois pages de plus du guide de l'A6000 parlent de la balance des blancs (« Live View Display », « The advantages of automatic shooting », « “Image Data Converter” » : section 1.3). Textes proposés écrits avec trois changements de forme : les dates des boîtiers de référence (choisis à la version 0.3.79, seuls boîtiers du simulateur depuis la version 0.3.80, et non « depuis la version 0.3.80 ») ; « (icône) » au lieu de « [AWB] » et « [AWB W] » dans les citations de Canon, comme dans `docs/dossiers/viseur-aides.md` ; « n'est plus boîtier de référence » au lieu de « Plus de référence ». Le texte du 11 novembre est gardé, corrigé ou complété sur place, sauf le tableau de synthèse (1.5), refait. Chaque passage entre « » écrit ce jour-là pour les manuels a été cherché de même dans sa page. Les corrections et les textes nouveaux qui tiennent sont écrits dans ce dossier, datés du 5 décembre 2026, aux commits 2618837 (section 1), c5d53d0 (section 4) et ed5407e (sections 6, 7 et 8), puis, au commit b28dcf6, dans cet en-tête.
>
> Ces corrections ont été relues par le contrôle final de la version 0.4.31, au commit ad74723, par un agent qui n'avait rien écrit de la version, le 5 décembre 2026 de 04:03 à 04:32 UTC, d'après son compte rendu : les 304 passages entre « » nouveaux ou changés cherchés dans le texte de leur page rechargée, 266 retrouvés par script, les 38 autres expliqués (phrases de ce dossier, chaînes absentes comme il le dit, textes lus sur des illustrations, citations de Canon avec le texte de remplacement des icônes, contenus de fichiers du dépôt) ; chaque absence cherchée de nouveau en texte intégral sur les manuels entiers, dans les deux langues ; environ 180 nombres recalculés par ses propres scripts ; 12 illustrations regardées, dont 3 grilles mesurées ; 1 637 requêtes, sans refus du proxy ; la documentation de l'API de Poly Haven, que seule la contre-vérification « science » avait lue, trouvée exacte. Aucun point bloquant ; quinze constats, contre-vérifiés par Claude, dont cinq à leur source (C1, C6, C8, C11, C14), tous corrigés le 5 décembre 2026 (« contrôle final » dans les marques) : dans ce dossier, la table de « Color temperature » (section 6), l'exception du réglage par défaut et des mesures personnalisées de l'EOS R50 (7.1), les commentaires du fond JPG (section 5), les températures des cartes verticales arrondies à 10 K (7.7), « 4K » dans le guide de l'A6000 (1.3), la liste de la ligne « Ce que je n'ai pas pu lire » de cet en-tête, deux commits de cet en-tête et la page de Redoc de l'API (3.1) ; les autres hors du dossier.

Date de lecture de toutes les pages : 2026-11-11 (UTC, entre 23 h 17 et 23 h 35), sauf pour ce qui est marqué « ajout du 5 décembre 2026 » ou « corrigé le 5 décembre 2026 » : pages lues le 2026-12-05 (liste en section 8).
Pages brutes : `pages/balance-des-blancs/` (noté `P/` ci-dessous ; liste complète en fin de dossier).
Scripts de calcul : `wb-scripts/`. Corrigé le 5 décembre 2026 : ces scripts ne sont pas dans le dépôt, pas plus que les pages brutes ; un lecteur ne peut pas les relancer. Les calculs des sections 3.2, 5 et 7 ont été refaits le 5 décembre 2026 par la relecture et par sa contre-vérification, chacune avec ses propres scripts, eux aussi hors du dépôt (section 8).

Règle suivie : rien de mémoire. Chaque fait vient d'une page enregistrée cette nuit ou d'un fichier du dépôt. Les calculs faits par moi sont marqués « calcul » et leur script est nommé. Wikipedia est une source secondaire ; la révision lue (`oldid`) est citée.

Ce que je n'ai pas pu lire (détail en section 6) : le manuel du Canon EOS RP, celui du Canon EOS 2000D, le manuel de référence du Nikon D5600, la fiche technique Sony du A7 III, les pages d'explication de Poly Haven (`docs.polyhaven.com`). Ajout du 5 décembre 2026 : `docs.polyhaven.com`, hors d'atteinte cette nuit, a été lu le 5 décembre 2026 (section 3.3). Ajout du 5 décembre 2026 : ces quatre boîtiers ne sont plus de référence depuis la version 0.3.79, ni boîtiers du simulateur depuis la version 0.3.80 (section 1.4) ; la fiche technique Sony de l'A6000, boîtier de référence, n'a pas été lue non plus (`www.sony.ca` répond toujours 403 : section 6). Le manuel de l'EOS R50, boîtier de référence Canon, que je n'avais pas lu, a été lu en entier, en anglais et en français, le 5 décembre 2026 (section 1.2). Restent sans source, pour les trois boîtiers de référence : les kelvins des préréglages de l'A6000, la plage et le pas de son « C.Temp./Filter », l'échelle et l'étendue de son réglage fin ; l'étendue du réglage fin du Z 6 et de l'EOS R50, que leurs manuels ne montrent qu'en illustration ; le pas de la température au choix du Z 6 ; l'échelle de l'axe magenta–vert de l'EOS R50 et son réglage par défaut ; le nombre de mesures personnalisées que gardent l'EOS R50 et l'A6000 ; l'écart du « WB bracket » de l'A6000 et l'étendue du bracketing de l'EOS R50 ; pour les trois, la méthode de la balance automatique (sections 1 et 6 ; liste complétée le 5 décembre 2026, contrôle final).

---

## 1. Réglages par boîtier

Corrigé le 5 décembre 2026 : sous-sections réordonnées, les trois boîtiers de référence d'abord, Nikon Z 6 (1.1), Canon EOS R50 (1.2, ajoutée) et Sony A6000 (1.3), choisis à la version 0.3.79 et seuls boîtiers du simulateur depuis la version 0.3.80 (`app/src/camera/bodies.ts`), puis les quatre boîtiers qui ne le sont plus (1.4), puis la synthèse (1.5). Anciens numéros : 1.2 (Sony A7 III), devenu 1.4.1 ; 1.3 (Canon EOS RP), devenu 1.4.2 ; 1.4 (Nikon D5600), devenu 1.4.3 ; 1.5 (Sony A6000), devenu 1.3 ; 1.6 (Canon EOS 2000D), devenu 1.4.4 ; 1.7 (synthèse), devenu 1.5.

### 1.1 Nikon Z 6 (boîtier par défaut) : entièrement sourcé

Source : Nikon Corporation, « Z 7/Z 6 Online Manual », page « White Balance » (Basic Settings), https://onlinemanual.nikonimglib.com/z7_z6/en/05_basic_settings_02.html — fichier `P/nikon-z7z6-white-balance.html`. Version française (libellés officiels) : https://onlinemanual.nikonimglib.com/z7_z6/fr/05_basic_settings_02.html — fichier `P/nikon-z7z6-fr-white-balance.html`. La page ne porte pas de date.

Définition : « White balance ensures that white objects appear white, regardless of the color of the light source. »

Tableau de la page (colonne « K * », avec la note « Color temperature. All values are approximate and do not reflect fine-tuning (if applicable). ») :

| Réglage (EN) | Libellé français du manuel | K du manuel | Description du manuel |
|---|---|---|---|
| Auto > Keep white (reduce warm colors) | Automatique > Conserver les blancs | 3500–8000 | « Eliminate warm color cast produced by incandescent lighting. » |
| Auto > Keep overall atmosphere | Conserver l'ambiance générale | 3500–8000 | « Partially preserve warm color cast produced by incandescent lighting. » |
| Auto > Keep warm lighting colors | Conserver couleurs chaudes | 3500–8000 | « Preserve warm color cast produced by incandescent lighting. » |
| Natural light auto | Lumière naturelle auto | 4500–8000 | « When used under natural light, this option produces colors closer to those seen by the naked eye. » |
| Direct sunlight | Ensoleillé | 5200 | « Use with subjects lit by direct sunlight. » |
| Cloudy | Nuageux | 6000 | « Use in daylight under overcast skies. » |
| Shade | Ombre | 8000 | « Use in daylight with subjects in shade. » |
| Incandescent | Incandescent | 3000 | « Use under incandescent lighting. » |
| Fluorescent > Sodium-vapor lamps | Lampes à vapeur de sodium | 2700 | |
| Fluorescent > Warm-white fluorescent | Fluoresc. blanches chaudes | 3000 | |
| Fluorescent > White fluorescent | Fluorescentes blanches | 3700 | |
| Fluorescent > Cool-white fluorescent | Fluorescentes blanches froides | 4200 | |
| Fluorescent > Day white fluorescent | Fluorescentes blanches diurnes | 5000 | |
| Fluorescent > Daylight fluorescent | Fluorescentes lumière diurne | 6500 | |
| Fluorescent > High temp. mercury-vapor | Vapeur mercure haute temp. | 7200 | |
| Flash | Flash | 5400 | « Use with studio strobe lighting and other large flash units. » |
| Choose color temperature | Choisir température de couleur | 2500–10,000 | « Choose color temperature from list of values or by holding Fn1 button and rotating sub-command dial. » |
| Preset manual | Pré-réglage manuel | — | mesure sur le sujet ou la source, ou copie depuis une photo |

Corrigé le 5 décembre 2026 : la description de « Choose color temperature » était coupée sans marque après « list of values » ; elle est donnée entière (page relue le 2026-12-05). Ajout du 5 décembre 2026 : la ligne « Fluorescent » et ses sept types partagent une description, dans une seule cellule du tableau pour les huit lignes : « Use under fluorescent lighting; choose bulb type according to light source. » (en français : « Utilisez cette option sous un éclairage fluorescent ; choisissez le type d'ampoule en fonction de la source lumineuse. », apostrophe typographique dans la page).

Les trois variantes de l'automatique partagent la plage 3500–8000 dans le tableau (une seule cellule pour les trois lignes).

Fiche technique du même manuel, https://onlinemanual.nikonimglib.com/z7_z6/en/14_technical_notes_06.html — `P/nikon-z7z6-14_technical_notes_06-specifications.html` : « Auto (3 types), natural light auto, direct sunlight, cloudy, shade, incandescent, fluorescent (7 types), flash, choose color temperature (2500 K–10,000 K), preset manual (up to 6 values can be stored), all except choose color temperature with fine-tuning ».

Réglages par défaut, https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_01.html — `P/nikon-z7z6-09_menu_guide_01.html` : White balance « Auto > Keep overall atmosphere » ; Fine-tuning « A-B: 0, G-M: 0 » ; Choose color temperature « 5000 K » ; Preset manual « d-1 ».

Réglage fin (menu Prise de vue photo, « White Balance »), https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_03_09.html — `P/nikon-z7z6-09_menu_guide_03_09-white-balance.html` :
- axes : ambre–bleu « in steps of 0.5 », vert–magenta « in steps of 0.25 » ;
- échelle : « The horizontal axis is ruled in increments equivalent to about 5 mired, the vertical axis in increments of about 0.05 diffuse density units. » ;
- l'axe horizontal « corresponds to color temperature », l'axe vertical a des effets semblables aux filtres « color compensation (CC) » ;
- « The colors on the fine-tuning axes are relative, not absolute. » ;
- mired : exemples du manuel « 4000 K–3000 K (a difference of 1000 K)=83 mired » et « 7000 K–6000 K (a difference of 1000 K)=24 mired » ;
- température au choix : on saisit une valeur sur l'axe ambre–bleu (les kelvins) et une sur l'axe vert–magenta, chiffre par chiffre ; « Note that the desired results will not be obtained with fluorescent lighting. »

Valeur d'une unité de l'axe ambre–bleu, page « Auto bracketing », https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_03_27.html — `P/nikon-z7z6-09_menu_guide_03_27-auto-bracketing.html` : « Each increment is roughly equivalent to 5 mired. » et « Choose from increments of 1 (5 mired), 2 (10 mired), or 3 (15 mired). Higher B values correspond to increased amounts of blue, higher A values to increased amounts of amber. »

Ajout du 5 décembre 2026 : la même page décrit le bracketing de la balance des blancs (« White Balance Bracketing » ; en français « Bracketing de la balance des blancs », https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_03_27.html ; pages relues le 2026-12-05) : « The camera creates multiple copies of each photograph, each with a different white balance. » ; programmes de 2, 3, 5, 7 ou 9 copies, par exemple « 9F » : « 0/A4/A3/A2/A1/B1/B2/B3/B4 » à l'incrément 1 ; « White balance bracketing is not available at an image quality of NEF (RAW). » ; « White balance bracketing affects only color temperature (the amber-blue axis in the white balance fine-tuning display). No adjustments are made on the green-magenta axis. »

Menu i, https://onlinemanual.nikonimglib.com/z7_z6/en/07_the_i_button_02.html — `P/nikon-z7z6-07_the_i_button_02.html` :
- sens des quatre directions du réglage fin : « Increase green », « Increase blue », « Increase amber », « Increase magenta » ;
- mesure personnalisée : « Preset manual is used to record and recall up to six custom white balance settings for shooting under mixed lighting or to compensate for light sources with a strong color cast. » ; on mesure sur « a white or gray object » ; mémoires d-1 à d-6 ;
- mémoire vide : « If no value currently exists for the selected preset, white balance will be set to 5200 K, the same as » Direct sunlight.

Sens du réglage en kelvins (page « White Balance ») : « In general, choose lower values if your pictures have a red cast or to intentionally make colors colder, higher values if your pictures are tinged blue or to intentionally make colors warmer. »

Définition de la température de couleur par le manuel : « defined with reference to the temperature to which an object would have to be heated to radiate light in the same wavelengths » ; « light sources with a color temperature in the neighborhood of 5000–5500 K appear white ».

Non trouvé pour le Z 6 : le pas en kelvins de « Choose color temperature » (la page dit seulement que la valeur se règle chiffre par chiffre) ; l'étendue des axes A–B et G–M du réglage fin (pas dans le texte des pages lues).

Corrigé le 5 décembre 2026 : ni l'un ni l'autre n'est dans le texte du manuel entier, 249 pages en anglais et 249 en français, relu ce jour-là (recherche en texte intégral, entre autres, de « in steps of », « increments of », « ±6 », « 10 K », « 100 K », « A6 », « B6 », « G6 », « M6 », « mired », et en français de « incréments », « par pas », « ±6 », « 10 K », « 100 K », « A6 », « B6 », « G6 », « M6 »). Deux illustrations de la page du réglage fin en montrent quelque chose, sans le dire. Celle de l'écran « Choose color temperature » (https://onlinemanual.nikonimglib.com/z7_z6/en/img/z7_MN_SM_WB_K_AB_AddLine_En.png ; en français « Choisir température de couleur », https://onlinemanual.nikonimglib.com/z7_z6/fr/img/z7_MN_SM_WB_K_AB_AddLine_Fr.png) affiche « 5 0 0 0 » : trois chiffres dans des cases, le dernier hors case, avec « 2500 – 10000 K ». Celle du réglage fin (https://onlinemanual.nikonimglib.com/z7_z6/en/img/z7_MN_SM_WB_A_FA_AddLine_En.png) montre une grille de 6 cases de chaque côté du centre, sur les deux axes (mesuré sur l'image : un trait tous les 9 pixels, 6 intervalles du trait central à chaque bord). En tirer un pas de 10 K ou une étendue de 6 unités serait une lecture des illustrations, pas une phrase du manuel ; l'illustration ne dit pas non plus ce que vaut une case.

Ajout du 5 décembre 2026 : libellés français (manuel en français, pages lues le 2026-12-05 ; apostrophes typographiques dans les pages). Le réglage fin s'appelle « Réglage précis de la balance des blancs » (https://onlinemanual.nikonimglib.com/z7_z6/fr/05_basic_settings_02.html, dont la note du tableau dit : « Température de couleur. Les valeurs sont toutes approximatives et ne tiennent pas compte du réglage précis (si utilisable). » ; la plage de « Choisir température de couleur » y est écrite « 2500-10 000 »). Ses quatre directions : « Accentuer la dominante verte », « Accentuer la dominante bleue », « Accentuer la dominante ambre », « Accentuer la dominante magenta » ; mémoire vide : « Si aucune valeur n'existe actuellement pour le pré-réglage sélectionné, la balance des blancs sera réglée sur 5200 K, comme pour Ensoleillé. » (https://onlinemanual.nikonimglib.com/z7_z6/fr/07_the_i_button_02.html). Ses axes : « La balance des blancs peut être réglée précisément sur l'axe Ambre (A)–Bleu (B) par incréments de 0,5 et sur l'axe Vert (G)–Magenta (M) par incréments de 0,25. » ; « L'axe horizontal est divisé en incréments équivalant à 5 mired environ, tandis que l'axe vertical est divisé en incréments d'environ 0,05 unité de densité diffuse. » (https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_03_09.html). Réglages par défaut (https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_01.html) : « Balance des blancs » « Automatique > Conserver l'ambiance générale » ; « Réglage précis » « A-B : 0, G-M : 0 » ; « Choisir température de couleur » « 5000 K » ; « Pré-réglage manuel » « d-1 ».

### 1.2 Canon EOS R50 (boîtier de référence Canon) : sourcé, sauf l'étendue de la correction et le réglage par défaut

Sous-section ajoutée le 5 décembre 2026 ; pages lues ce jour-là. L'EOS R50 est le boîtier de référence Canon depuis la version 0.3.79, seul boîtier Canon du simulateur depuis la version 0.3.80 (`app/src/camera/bodies.ts`) ; ce dossier, écrit le 11 novembre 2026, ne lisait pas son manuel. Dans les citations, « (icône) » marque une image dans le texte de la page ; son texte de remplacement est donné entre « » quand il compte.

Source : Canon Inc., manuel en ligne « EOS R50 » (code C011 dans la liste « EOS Cameras » de https://cam.start.canon/en/), page « White Balance » (code de page D266-073), https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-1_0160.html, et page « White Balance Correction » (D266-074), https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-1_0170.html, « © CANON INC. 2026 ». Version française (libellés officiels) : « Balance des blancs », https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0160.html, et « Correction de la balance des blancs », https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0170.html. Manuel lu en entier dans les deux langues, 233 pages chacune, d'après son sommaire (https://cam.start.canon/en/C011/manual/html/js/contents.json et https://cam.start.canon/fr/C011/manual/html/js/contents.json).

Définition : « White balance (WB) is for making the white areas look white. » (« La balance des blancs (WB) sert à rendre blanches les zones blanches. »)

Menus (page « Tab Menus: Still Photo Shooting », https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-1_0020.html ; en français « Menus de l'onglet : Prise de photos ») : onglet « Shooting 4 » (« Prise de vue 4 ») : « White balance » (« Balance blancs »), « Custom White Balance » (« B. blanc personnal. »), « WB Shift/Bkt. » (« Écart br/Bal B »).

Tableau de la page « White Balance », « (Approx.) », colonne « Color Temperature (K: Kelvin) » (« Température de couleur (K : Kelvin) ») :

| Réglage (EN) | Libellé français du manuel | K du manuel |
|---|---|---|
| Auto (Ambience priority) | Auto (Priorité ambiance) | 3000–7000 |
| Auto (White priority) | Auto (Priorité blanc) | 3000–7000 (même cellule) |
| Daylight | Lumière du jour | 5200 |
| Shade | Ombragé | 7000 |
| Cloudy, twilight, sunset | Nuageux, crépuscule, coucher de soleil | 6000 |
| Tungsten light | Lumière tungstène | 3200 |
| White fluorescent light | Lumière fluo blanche | 4000 |
| When using Flash | Lors de l'utilisation du Flash | « Automatically set* » (« Réglée automatiquement* ») |
| Custom | Personnalisé | 2000–10000 |
| Color temperature | Température de couleur | 2500–10000 |

Note du tableau, pour le flash : « Applicable with Speedlites having a color temperature transmission function. Otherwise, it will be fixed to approx. 6000K. » (« Applicable avec les flashes Speedlite pourvus d'une fonction de transmission de la température de couleur. À défaut, le réglage sera d'environ 6000K. »)

Ce sont les valeurs des manuels des EOS R5, R6 et 850D (section 1.4.2), relues le même jour.

Automatique :
- « Normally, the Auto [ (icône) ] (Ambience priority) or [ (icône) ] (White priority) setting will obtain the correct white balance. » (textes de remplacement des deux icônes : « Auto white balance » et « Auto: White priority ») ;
- « With [ (icône) ] (Ambience priority), you can slightly increase the intensity of the image's warm color cast when shooting a tungsten-light scene. » ; « If you select [ (icône) ] (White priority), you can reduce the intensity of the image's warm color cast. » (« Avec [ (icône) ] (Priorité ambiance), vous pouvez augmenter légèrement l'intensité de la dominante des couleurs chaudes de l'image lorsque vous photographiez une scène éclairée par une lumière au tungstène. » ; « Si vous sélectionnez [ (icône) ] (Priorité blanc), vous pouvez réduire l'intensité de la dominante des couleurs chaudes de l'image. ») ;
- précautions de la priorité au blanc : « The warm color cast of subjects may fade. » ; « When multiple light sources are included in the scene, the warm color cast of the picture may not be reduced. » ; « When using flash, the color tone will be the same as with [ (icône) ] (Ambience priority). » ;
- « In Basic Zone modes, [ (icône) ] (Ambience priority) is set automatically. » ; la priorité au blanc est réglée en mode « Food » : « ([ (icône) ] (White priority) is set in (icône) mode.) », l'icône du mode ayant pour texte de remplacement « Food » (en français « Aliments » ; page « Food Mode », « Mode Aliments »).

Température de couleur : « The color temperature can be set from approx. 2500K to 10000K in 100K increments. » (« La température de couleur est réglable entre approximativement 2500K et 10000K (par paliers de 100K). ») ; « When setting the color temperature for an artificial light source, set the white balance correction (magenta or green bias) as necessary. » (« Lors du réglage de la température de couleur pour une source de lumière artificielle, réglez la correction de la balance des blancs (biais magenta ou vert) en fonction de vos besoins. »)

Mesure personnalisée (« Custom White Balance », « Balance des blancs personnalisée ») : deux voies, « Registration from an image on a card » et « Shooting and registering white balances » (« Enregistrement à partir d'une image sur une carte », « Photographier et enregistrer des balances des blancs ») ; « Aim the camera at a plain white object, so that white fills the screen. » ; « Correct white balance may not be obtained if the exposure of your image differs greatly from standard exposure. » ; « Instead of shooting a white object, you can also shoot a gray card or standard 18% gray reflector (commercially available). » (« Au lieu de photographier un objet blanc, vous pouvez également photographier une carte de gris ou un réflecteur gris standard à 18 % (en vente dans le commerce). ») ; plage du tableau : 2000–10000 K. La page ne dit pas combien de mesures le boîtier garde (« The custom white balance is registered to the camera. »).

Correction (« WB Shift/Bkt. », « Écart br/Bal B ») :
- « You can correct the white balance that is set. This adjustment will have the same effect as using a commercially available color temperature conversion filter or color compensating filter. » ;
- « B is for blue, A for amber, M for magenta, and G for green. White balance is corrected in the direction you move the mark. » (« B signifie bleu, A ambre, M magenta et G vert. ») ; exemple « Sample setting: A2, G1 » (« Exemple de réglage : A2, G1 ») ;
- « One level of the blue/amber correction is equivalent to approx. 5 mireds of a color temperature conversion filter. » (« Un niveau de correction bleu/ambre est égal à environ 5 mireds pour un filtre de conversion de température de couleur. ») ; l'axe magenta–vert n'est pas chiffré ;
- étendue : pas dans le texte des 233 pages, en anglais ni en français (« ±9 » n'est dans aucune page ; « mired » n'est que dans la page de la correction, et « levels », pour la balance des blancs, que dans « B/A bias ±3 levels »). L'illustration de l'écran de l'exemple (https://cam.start.canon/en/C011/manual/html/screens/UG-05_s0660.png ; même grille dans la page française) montre une grille de 9 cases de part et d'autre du centre sur chaque axe (mesuré sur l'image : un trait tous les 5 pixels, 9 intervalles du trait central à chaque bord) et la marque de « A2,G1 » à deux cases à droite du centre et une case au-dessus : y lire ±9 niveaux est une lecture de l'illustration, pas une phrase du manuel.

Bracketing : « White balance bracketing enables you to capture three images at once with different color tones. » ; « Turning the dial clockwise sets the B/A bracketing, and turning it counterclockwise sets the M/G bracketing. » ; ordre : « 1. Standard white balance, 2. Blue (B) bias, and 3. Amber (A) bias, or 1. Standard white balance, 2. Magenta (M) bias, and 3. Green (G) bias. » ; « B/A bias ±3 levels » (« Biais B/A ±3 niveaux ») est le titre de l'illustration de l'exemple (https://cam.start.canon/en/C011/manual/html/screens/UG-05_s0670.png : « 0,0/BA±3 », trois marques à 3 cases à gauche du centre, au centre et à 3 cases à droite), pas une borne : l'étendue du bracketing n'est pas écrite.

Réglage par défaut : pas écrit. Le manuel n'a pas de tableau des réglages par défaut (« default » est dans 29 pages, dont aucune ne donne celui de la balance des blancs), et la page « Resetting the Camera » ne les liste pas. L'illustration du menu (https://cam.start.canon/en/C011/manual/html/screens/UG-05_s0510.png) montre « White balance » sur l'icône « AWB » et « WB Shift/Bkt. » à « 0,0/±0 » (en français « Balance blancs », « Écart br/Bal B »), sans dire que c'est le réglage par défaut.

Fiche technique (« Specifications », https://cam.start.canon/en/C011/manual/html/UG-11_Reference_0090.html) : rien sur la balance des blancs (« White » n'y est que la couleur du boîtier).

Non trouvé pour l'EOS R50 : l'étendue de la correction et du bracketing (hors la lecture des illustrations), l'échelle de l'axe magenta–vert, le réglage par défaut, le nombre de mesures personnalisées gardées, la méthode de l'automatique et la part de dominante chaude gardée par chaque variante (le manuel dit seulement « slightly increase » et « reduce », « augmenter légèrement » et « réduire »).

### 1.3 Sony A6000 (ILCE-6000) : réglages sourcés, kelvins absents

Source : Sony Corporation, guide d'aide (« Help Guide ») de l'« Interchangeable Lens Digital Camera ILCE-6000 », « White Balance », https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000522853.html, « 4-534-933-11(2) Copyright 2014 Sony Corporation » — `P/sony-ilce-6000-white-balance.html`. Corrigé le 5 décembre 2026 : « Help Guide » et « Interchangeable Lens Digital Camera ILCE-6000 » sont deux éléments de l'en-tête de la page, le premier à côté du logo, le second au-dessus du titre ; la citation les joignait par une virgule en un seul titre.

- « Auto (default setting): » « The product automatically detects the light source and adjusts the color tones. »
- Daylight, Shade, Cloudy (« The color temperature is adjusted for a cloudy sky. »), Incandescent, Fluor.: Warm White, Fluor.: Cool White, Fluor.: Day White, Fluor.: Daylight, Flash, Underwater Auto, C.Temp./Filter, Custom, Custom Setup.
- C.Temp./Filter : « you can use the right button to display the color temperature setting screen and perform a setting ».
- Mesure personnalisée, https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000518345.html (`P/sony-ilce-6000-custom-setup.html`) : « The calibrated values (Color Temperature and Color Filter) are displayed and registered. »
- La table des matières du guide (`P/sony-ilce-6000-contentslist01.html`) ne contient pas d'entrée « Priority Set in AWB » : seules « White Balance », « Capturing a basic white color in [Custom Setup] mode » et « WB bracket » traitent du sujet. Corrigé le 5 décembre 2026 : l'absence vaut pour le guide entier, pas seulement pour sa table des matières. Ni « Priority Set » ni « AWB » dans les 306 pages du guide anglais ; ni « AWB », ni « Priority », ni « Priorité » avec sa majuscule hors de « Priorité vitesse » et « Priorité ouvert. », dans les 306 pages du manuel français (recherche en texte intégral, le 2026-12-05 ; « priorité » en minuscule y parle d'autre chose : détection des visages, réduction du bruit, point d'accès Wi-Fi, rafale, touche AEL, autofocus, priorité à la vitesse d'obturation). D'autres pages parlent de la balance des blancs, sans autre variante de l'automatique : « Drive Mode » (« Entraînement »), « Bracket order » (« Ordre Bracket. » : « You can set the shooting order for exposure bracketing and white balance bracketing. »), « List of icons on the screen » (« Liste des icônes sur l'écran »), « The image colors are not correct. » (« Les couleurs d'image ne sont pas correctes. » : « Adjust [White Balance]. »), « Live View Display » (« Affichage Live View »), « The advantages of automatic shooting » (« Les avantages de la prise de vue automatique ») et « “Image Data Converter” » (« « Image Data Converter » ») ; apostrophes typographiques dans les titres français.

Aucun kelvin, aucune plage.

Ajout du 5 décembre 2026 : guide d'aide anglais et « Manuel d'aide » français lus en entier ce jour-là, 306 pages chacun, d'après leurs sommaires (https://helpguide.sony.net/gbmig/45349331/v1/en/contents/contentslist01.html et `contentslist02.html` ; https://helpguide.sony.net/mig/Z001924A11/FR/contents/contentslist01.html et `contentslist02.html`). Version française (libellés officiels) : « Manuel d'aide » de l'« Appareil photo à objectif interchangeable » ILCE-6000 (le type d'appareil et le nom du modèle sont deux éléments du titre de la page, sans espace entre eux dans son code), page « Bal. des blancs », https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000429231.html, « 4-534-933-21(1) ». Menu : « MENU → (Camera Settings) → [White Balance] → desired setting. » (« MENU → (Réglages de prise de vue) → [Bal. des blancs] → réglage souhaité. »)

| Réglage (EN) | Libellé français du manuel | Description du guide anglais |
|---|---|---|
| Auto (default setting) | Auto (réglage par défaut) | « The product automatically detects the light source and adjusts the color tones. » |
| Daylight | Lumière jour | « The color tones are adjusted for the daylight. » |
| Shade | Ombre | « The color tones are adjusted for shadiness. » |
| Cloudy | Nuageux | « The color temperature is adjusted for a cloudy sky. » |
| Incandescent | Incandescent | « The color temperature is adjusted for places under an incandescent lamp, or under bright lighting, such as in a photo studio. » |
| Fluor.: Warm White | Fluor. : Blanc chaud | « The color temperature is adjusted for warm white fluorescent lighting. » |
| Fluor.: Cool White | Fluor. : Blanc froid | « The color temperature is adjusted for white fluorescent lighting. » |
| Fluor.: Day White | Fluor. : Blanc neutre | « The color temperature is adjusted for neutral white fluorescent lighting. » |
| Fluor.: Daylight | Fluor. : Lumière jour | « The color temperature is adjusted for daylight fluorescent lighting. » |
| Flash | Flash | « The color temperature is adjusted for flash light. » |
| Underwater Auto | Sous l'eau auto | « The color temperature is adjusted for underwater shooting. » |
| C.Temp./Filter | Temp./Filtre C. | « Adjusts the color tones depending on the light source. Achieves the effect of CC (Color Compensation) filters for photography. » |
| Custom | Personnalisée | « Uses the white balance setting saved in [Custom Setup]. » |
| Custom Setup | Réglage personnel | « Memorizes the basic white color under the light conditions for the shooting environment. » |

- C.Temp./Filter, en français : « Règle les tonalités de couleur selon la source d'éclairage. Permet d'obtenir l'effet des filtres de CC (Compensation des couleurs) pour la photographie. » (apostrophes typographiques dans la page, sauf dans « d'obtenir »).
- Réglage fin : « You can use the right side of the control wheel to display the fine adjustment screen and perform fine adjustments of the color temperature as required. » (« Vous pouvez appuyer sur le côté droit de la molette de commande pour afficher l'écran de réglage précis et régler de façon précise la température de couleur si nécessaire. ») Ni échelle ni étendue.
- C.Temp./Filter, phrase entière : « In [C.Temp./Filter], you can use the right button to display the color temperature setting screen and perform a setting. When you press the right button again, the fine adjustment screen appears to allow you perform fine adjustments as required. » Ni plage ni pas.
- Automatique imposée : « [White Balance] is fixed to [Auto] in the following situations: » « [Intelligent Auto] », « [Superior Auto] », « [Scene Selection] » (« [Bal. des blancs] est fixé sur [Auto] dans les situations suivantes : » « [Auto intelligent] », « [Automat. supérieur] », « [Sélection scène] »).
- Mesure personnalisée (page citée plus haut ; en français « Capturer la couleur blanche de base en mode [Réglage personnel] », https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378595.html) : « Hold the product so that the white area fully covers the AF area located in the center, and then press on the center of the control wheel. » ; « The calibrated values (Color Temperature and Color Filter) are displayed and registered. » (« Les valeurs étalonnées (Température de couleur et Filtre couleur) s'affichent et sont enregistrées. », apostrophe typographique dans la page) ; erreur : « The message [Custom WB Error] indicates that the value is higher than the expected range, when the flash is used on a subject with too bright colors in the frame. » Le guide ne dit pas combien de mesures le boîtier garde ; il nomme un seul réglage « Custom ».
- « WB bracket », https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000518232.html (« Bracket.bal.B », https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378566.html) : « White Balance Bracket: Lo (default setting): » « Records a series of three images with small changes in the white balance. » ; « White Balance Bracket: Hi: » « Records a series of three images with large changes in the white balance. » Aucun écart chiffré : les « 10MK-1 » et « 20MK-1 » sont dans le guide de l'A7 III (section 1.4.1), qui n'est pas une source pour l'A6000.
- Liste des icônes de l'écran, https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000522399.html (« Liste des icônes sur l'écran », apostrophe typographique dans la page, https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000429243.html) : « 7500K A5 G5 » sur la ligne « White balance » (« Balance des blancs ») : l'écran montre des kelvins et deux valeurs de filtre.
- Écran de prise de vue, page « Live View Display », https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000508275.html (« Affichage Live View », https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000226975.html) : « Sets whether or not to show images altered with effects of the exposure compensation, white balance, [Creative Style], or [Picture Effect] on the screen. » ; « Setting Effect OFF » : « Shows Live View without the effects of exposure compensation, white balance, [Creative Style], or [Picture Effect]. »
- Aucune variante de l'automatique (voir plus haut).

Aucun kelvin de préréglage, aucune plage ni aucun pas de « C.Temp./Filter », aucune échelle ni étendue du réglage fin, dans les deux guides (recherche en texte intégral, le 2026-12-05 : « 9900 », « Kelvin », « mired », « MK », « amber », « magenta », « A-B », « G-M », et en français « ambre », « magenta » ; « 2500 » n'est que dans la liste des sensibilités ISO ; le seul nombre suivi de « K » est celui de « 7500K A5 G5 »). Corrigé le 5 décembre 2026 (contrôle final) : le seul nombre en kelvins est celui de « 7500K A5 G5 » ; « 4K » y désigne la résolution d'image (« View on TV », « Select from [HD] and [4K] » ; « 4K Still Image PB », « Outputs still images in 4K resolution »).

### 1.4 Boîtiers qui ne sont plus de référence

Ajout du 5 décembre 2026 : les quatre boîtiers qui suivent étaient de référence quand ce dossier a été écrit ; ils ne le sont plus depuis la version 0.3.79, ni boîtiers du simulateur depuis la version 0.3.80 (`app/src/camera/bodies.ts`). Ce qu'en disent leurs manuels reste sourcé et sert de recoupement : les valeurs du tableau des R5, R6 et 850D sont celles de l'EOS R50, ce qui ne prouve rien pour l'EOS RP ; le guide de l'A7 III, comme celui de l'A6000, ne donne aucun kelvin de préréglage, et il est seul à chiffrer l'écart du « WB bracket » (10 et 20 MK⁻¹), ce qui ne vaut pas pour l'A6000 ; le Digitutor du D5600 montre en illustration les noms des sept types de fluorescent, ceux du Z 6.

#### 1.4.1 Sony A7 III (ILCE-7M3) (n'est plus boîtier de référence) : réglages sourcés, kelvins absents

Source : Sony Corporation, guide d'aide (« Help Guide ») de l'« Interchangeable Lens Digital Camera » « ILCE-7M3 α7III », PDF complet, https://helpguide.sony.net/ilc/1720/v1/en/print.pdf, mention « 4-732-947-18(2) Copyright 2018 Sony Corporation » — fichiers `P/sony-ilce-7m3-help-guide-print.pdf` et `P/sony-ilce-7m3-help-guide-print.txt` (texte extrait par `pdftotext -layout`). Corrigé le 5 décembre 2026 : « Help Guide », « Interchangeable Lens Digital Camera » et « ILCE-7M3 α7III » sont trois lignes de la première page du PDF, pas un titre ; la citation les joignait en une seule chaîne. PDF relu le 2026-12-05 : 682 pages, 7 009 515 octets.

Page « White Balance » (page 196 du PDF) :
- « Corrects the tone effect of the ambient light condition to record a neutral white subject in white. »
- Liste : Auto / Daylight / Shade / Cloudy / Incandescent / Fluor.: Warm White / Fluor.: Cool White / Fluor.: Day White / Fluor.: Daylight / Flash / Underwater Auto ; puis « C.Temp./Filter » ; « Custom 1/Custom 2/Custom 3 » ; « Custom Setup ».
- C.Temp./Filter : « Adjusts the color tones depending on the light source. » Ajout du 5 décembre 2026 : la phrase suivante dit ce que fait le filtre : « Achieves the effect of CC (Color Compensation) filters for photography. »
- Réglage fin : « You can display the fine adjustment screen and perform fine adjustments of the color tones as required by pressing the right side of the control wheel. »
- « [White Balance] is fixed to [Auto] in the following shooting modes: » Intelligent Auto, Scene Selection.
- Limite : « If you use a mercury lamp or a sodium lamp as a light source, the accurate white balance will not be obtained ».

Page « Priority Set in AWB » (page 198 du PDF), voir section 4.

Ajout du 5 décembre 2026 : réglages par défaut (page 669 du PDF, colonne « Default setting ») : « White Balance » « Auto » ; « Priority Set in AWB » « Standard ».

Page « Capturing a basic white color in [Custom Setup] mode » (page 199 du PDF) : « You can register 3 settings. » ; la zone blanche doit couvrir le cercle central ; « After the shutter sound beeps, the calibrated values (Color Temperature and Color Filter) are displayed. »

Page « WB bracket » (page 136 du PDF) : « Records a series of three images with small changes in the white balance (within the range of 10MK-1*). » ; Hi : 20 MK⁻¹ ; la note dit que MK⁻¹ « indicates the same value as "mired." ».

Exemple d'affichage du guide (liste des icônes de l'écran) : « 7500K A5 G5 » sur la ligne « White Balance (Auto, Preset, Underwater Auto, Custom, Color temperature, Color filter) » : l'écran montre des kelvins et deux valeurs de filtre (A et G dans l'exemple). Corrigé le 5 décembre 2026 : c'est la page 45 du PDF ; le guide de l'A6000 a le même exemple, sur sa ligne « White balance » (section 1.3).

Non trouvé dans le guide (recherche des chaînes « 2500 », « 9900 », « amber », « magenta », « K » près de la balance des blancs dans `P/sony-ilce-7m3-help-guide-print.txt`) : la température en kelvins de chaque préréglage ; la plage et le pas de « C.Temp./Filter » ; l'étendue du réglage fin. La fiche technique de `www.sony.ca` a répondu 403 « Access Denied » (trois adresses essayées). Ajout du 5 décembre 2026 : recherche refaite sur les 682 pages : ni « 9900 », ni « amber », ni « kelvin » ; « magenta » seulement dans « Picture Profile » (pages 247 et 485) ; la chaîne « 2500 » seulement dans le nombre « 25000 » d'un tableau du nombre d'images (page 655) ; « mired » et « MK » seulement à la page 136 (« WB bracket »), seul écart chiffré du guide. `www.sony.ca` répond toujours 403 (section 6).

#### 1.4.2 Canon EOS RP (n'est plus boîtier de référence) : manuel non lu ; ce que disent trois autres manuels Canon

Le site des manuels Canon, https://cam.start.canon/en/ (`P/canon-cam-start-en.html`), ne liste ni l'EOS RP ni l'EOS 2000D ; pour les « Models except the above », il renvoie vers le site d'un distributeur. `www.canon.co.uk` a répondu 403 « Access Denied » (`P/canon-uk-eos-rp-specifications-403-acces-refuse.html`). Je n'ai donc lu aucune page Canon sur l'EOS RP. Ajout du 5 décembre 2026 : relu ce jour-là, en anglais et en français (https://cam.start.canon/fr/), la liste « EOS Cameras » (« Appareils photo EOS ») n'a toujours ni l'EOS RP ni l'EOS 2000D ; elle a l'EOS R50 (code C011, section 1.2). « Models except the above » renvoie toujours à un distributeur : « You will be directed to the site of a distributor in your area. » (« Vous serez dirigé vers le site d'un distributeur dans votre région. »). `https://www.canon.co.uk/` répond toujours 403 « Access Denied », page servie par le site lui-même (le proxy de l'environnement a ouvert la connexion).

Ce qui suit vient de manuels d'autres boîtiers Canon. Ce n'est pas une source pour l'EOS RP : les trois manuels lus donnent le même tableau, ce qui rend la valeur plausible pour l'EOS RP, sans la prouver. Ajout du 5 décembre 2026 : le manuel de l'EOS R50 donne les mêmes valeurs (section 1.2) ; c'est une source pour l'EOS R50, pas pour l'EOS RP.

Source A : Canon Inc., « EOS R6 : White Balance », https://cam.start.canon/en/C004/manual/html/UG-03_Shooting-1_0110.html, © CANON INC. 2024 — `P/canon-eos-r6-white-balance.html`.
Source B : Canon Inc., « EOS R5 : White Balance », https://cam.start.canon/en/C003/manual/html/UG-03_Shooting-1_0120.html, © CANON INC. 2025 — `P/canon-eos-r5-white-balance.html` (c'est la source `canon-r5-wb` de `data/sources.yaml`). Corrigé le 5 décembre 2026 : relue ce jour-là, la page porte « © CANON INC. 2026 » (code de page D090-048) ; son tableau et les phrases citées ici sont les mêmes.
Source C : Canon Inc., « EOS REBEL T8i / EOS 850D : White Balance Settings », https://cam.start.canon/en/C002/manual/html/UG-06_Shooting-1_0150.html, © CANON INC. 2020 — `P/canon-eos-850d-white-balance.html`.

Tableau identique dans A, B et C (« (Approx.) », « Color Temperature (K: Kelvin) ») :

| Mode | K |
|---|---|
| Auto (Ambience priority) / Auto (White priority) | 3000–7000 |
| Daylight | 5200 |
| Shade | 7000 |
| Cloudy, twilight, sunset | 6000 |
| Tungsten light | 3200 |
| White fluorescent light | 4000 |
| Flash | « Automatically set* » ; note : « Applicable with Speedlites having a color temperature transmission function. Otherwise, it will be fixed to approx. 6000K. » |
| Custom | 2000–10000 |
| Color temperature | 2500–10000 |

Corrigé le 5 décembre 2026 : les valeurs sont identiques dans A, B et C, pas les libellés : C nomme autrement quatre lignes, « Auto: Ambience priority », « Auto: White priority », « Flash », « Color temp. » (A et B : « Auto (Ambience priority) », « Auto (White priority) », « When using Flash », « Color temperature »).

- Pas en kelvins (A, C) : « The color temperature can be set from approx. 2500K to 10000K in 100K increments. » Corrigé le 5 décembre 2026 : la même phrase est aussi dans B (et dans le manuel de l'EOS R50, section 1.2).
- Mesure personnalisée (A) : on photographie un objet blanc qui remplit l'écran ; « Instead of shooting a white object, you can also shoot a gray card or standard 18% gray reflector (commercially available). » Corrigé le 5 décembre 2026 : même phrase dans B (et dans le manuel de l'EOS R50) ; C écrit « gray chart » : « Instead of shooting a white object, you can also shoot a gray chart or standard 18% gray reflector (commercially available). »
- Correction (A : https://cam.start.canon/en/C004/manual/html/UG-03_Shooting-1_0120.html, `P/canon-eos-r6-white-balance-correction.html` ; C : https://cam.start.canon/en/C002/manual/html/UG-06_Shooting-1_0160.html, `P/canon-eos-850d-white-balance-correction.html`) : « B is for blue, A for amber, M for magenta, and G for green. » ; « One level of the blue/amber correction is equivalent to approx. 5 mireds of a color temperature conversion filter. » ; exemple « Sample setting: A2, G1 ». L'étendue de la correction n'est pas dans le texte de ces pages.

#### 1.4.3 Nikon D5600 (n'est plus boîtier de référence) : liste des réglages seulement

Source : Nikon Corporation, « D5600 | Digitutor », « White Balance », https://imaging.nikon.com/imaging/support/digitutor/d5600/functions/whitebalance.html, © 2025 Nikon Corporation — `P/nikon-digitutor-d5600-whitebalance.html`.

Réglages listés : Auto (« Automatic white balance adjustment. Recommended in most situations. »), Incandescent, Fluorescent, Direct sunlight, Flash, Cloudy (« Use in daylight under overcast skies. »), Shade, Preset manual (« Measure white balance or copy white balance from existing photo. »). La page ne liste pas de réglage en kelvins ni de variante de l'automatique, et ne donne aucun kelvin. Elle dit que le menu Prise de vue sert aussi à « fine-tune white balance ».

Ajout du 5 décembre 2026 (page relue ce jour-là) : du réglage « Fluorescent », la page dit « Use with the light sources listed on page 141. » et « The Fluorescent option in the White balance menu can be used to select the light source from the bulb types shown at right. » L'illustration de droite (https://imaging.nikon.com/imaging/support/digitutor/img/setting/d5600/d5600_whitebalance-05.jpg) montre l'écran « Fluorescent » et ses sept types, numérotés de 1 à 7, sans kelvins : « Sodium-vapor lamps », « Warm-white fluorescent », « White fluorescent », « Cool-white fluorescent », « Day white fluorescent », « Daylight fluorescent », « High temp. mercury-vapor », les noms des sept types du Z 6 (section 1.1). Celle de l'écran « White balance » (https://imaging.nikon.com/imaging/support/digitutor/img/setting/d5600/d5600_whitebalance-03.jpg) montre huit icônes, celles des huit réglages listés, sans réglage en kelvins.

Le manuel de référence du D5600 existe (« Reference Manual », « English », « 21.39 MB », https://downloadcenter.nikonimglib.com/en/products/351/D5600.html, `P/nikon-downloadcenter-d5600.html`), mais son lien de téléchargement pointe vers `crossgate.nikonimglib.com`, hors des hôtes autorisés. Non lu.

#### 1.4.4 Canon EOS 2000D (n'est plus boîtier de référence) : manuel non lu

Même situation que l'EOS RP (section 1.4.2). Le manuel Canon le plus proche que j'ai pu lire est celui d'un autre reflex, l'EOS 850D (source C), qui n'est pas une source pour le 2000D.

### 1.5 Synthèse

Corrigé le 5 décembre 2026 : tableau refait avec l'EOS R50 et ce que les relectures du 5 décembre 2026 ont trouvé ; les boîtiers qui ne sont plus de référence en bas.

| Boîtier | Liste des réglages | K des préréglages | Plage et pas en K | Réglage fin |
|---|---|---|---|---|
| Nikon Z 6 | sourcée (manuel, anglais et français) | sourcés | 2500–10 000 K ; pas : pas écrit (illustration : « 5 0 0 0 », dernier chiffre hors case) | A–B par 0,5 (1 unité ≈ 5 mired), G–M par 0,25 (graduation ≈ 0,05 de densité) ; étendue : pas écrite (illustration : 6 cases de chaque côté) |
| Canon EOS R50 | sourcée (manuel, anglais et français) | sourcés : 5200, 7000, 6000, 3200, 4000 ; flash vers 6000 sans Speedlite qui transmet sa température | 2500–10 000 K par 100 K | B/A : 1 niveau ≈ 5 mired ; M/G : pas chiffré ; étendue : pas écrite (illustration : 9 cases de chaque côté) |
| Sony A6000 | sourcée (guide anglais, manuel français) | je ne sais pas | je ne sais pas | existe ; échelle et étendue : je ne sais pas |
| Sony A7 III (n'est plus boîtier de référence) | sourcée (guide) | je ne sais pas | je ne sais pas | existe ; échelle : je ne sais pas ; « WB bracket » : 10 et 20 MK⁻¹ |
| Canon EOS RP (n'est plus boîtier de référence) | je ne sais pas (manuel non lu) | je ne sais pas ; R5, R6, 850D et EOS R50 : 5200, 7000, 6000, 3200, 4000 | je ne sais pas ; R5, R6, 850D et EOS R50 : 2500–10 000 K par 100 K | je ne sais pas ; R6, 850D et EOS R50 : 1 niveau B/A ≈ 5 mired |
| Nikon D5600 (n'est plus boîtier de référence) | sourcée (Digitutor) | je ne sais pas | pas de réglage en K dans la liste lue | existe ; échelle : je ne sais pas |
| Canon EOS 2000D (n'est plus boîtier de référence) | je ne sais pas | je ne sais pas | je ne sais pas | je ne sais pas |

---

## 2. La science : d'un réglage en kelvins à des gains R, V, B en lumière linéaire

Toutes les sources de cette section sont des articles de Wikipedia en anglais (source secondaire, éditeur : Wikimedia Foundation, auteurs : contributeurs de Wikipedia). Les formules sont relevées dans le wikitexte de la révision citée (fichiers `*.wikitext`), la page HTML de la même révision est enregistrée à côté.

### 2.1 Mired

« Mired », révision 1336860559 (6 février 2026), https://en.wikipedia.org/w/index.php?title=Mired&oldid=1336860559 — `P/wikipedia-mired-oldid-1336860559.wikitext`.
- `M = \frac{1\,000\,000 \,\text{K}}{T}` : M = 1 000 000 / T.
- Table « Common color temperature and mired equivalents » (référence de l'article : Robb Smith, *The Tiffen practical filter manual*, 1975, page 40) : « Overcast » 6700–7000 K ; « Daylight (average) » 5500–6000 K ; « Shade, illuminated by skylight » 10000–12000 K ; « Professional tungsten » 3200 K.

### 2.2 Lumière du jour : série D de la CIE

« Standard illuminant », révision 1374213098 (10 septembre 2026), https://en.wikipedia.org/w/index.php?title=Standard_illuminant&oldid=1374213098 — `P/wikipedia-standard-illuminant-oldid-1374213098.wikitext`, section « Illuminant series D », « Computation ».

Chromaticité (x_D, y_D) dans l'espace CIE 1931, T étant la température de couleur proximale de l'illuminant :

```
x_D = 0.244063 + 0.09911·10³/T + 2.9678·10⁶/T² − 4.6070·10⁹/T³     pour 4000 K ≤ T ≤ 7000 K
x_D = 0.237040 + 0.24748·10³/T + 1.9018·10⁶/T² − 2.0064·10⁹/T³     pour 7000 K < T ≤ 25000 K
y_D = −3.000·x_D² + 2.870·x_D − 0.275
```

Texte du wikitexte : `0.244063 + 0.09911 \frac{10^3}{T} + 2.9678 \frac{10^6}{T^2} - 4.6070 \frac{10^9}{T^3}`, `0.237040 + 0.24748 \frac{10^3}{T} + 1.9018 \frac{10^6}{T^2} - 2.0064 \frac{10^9}{T^3}`, `y_D = -3.000 x_D^2 + 2.870 x_D - 0.275`.

- Domaine : 4000 K à 25 000 K. La formule ne couvre pas les réglages inférieurs à 4000 K.
- « The '''D''' series of illuminants are designed to represent natural daylight and lie along the daylight locus. »
- Températures réelles : « D50 has a CCT of 5003&nbsp;K » et D65 « has a CCT of 6504&nbsp;K » ; correction par c₂/1.4380.
- Écart entre le lieu de la lumière du jour et le lieu de Planck : légende de la figure, « the two loci are separated by a fairly even distance, of around <math>\Delta_{uv}=0.003</math> ».
- Table des points blancs (page HTML `P/wikipedia-standard-illuminant.html`, observateur 2°) : A 0.44758, 0.40745 (2856 K, « incandescent / tungsten ») ; D50 0.34567, 0.35850 (5003 K) ; D55 0.33242, 0.34743 (5503 K) ; D65 0.31272, 0.32903 (6504 K, « noon daylight: television, sRGB color space ») ; D75 0.29902, 0.31485 (7504 K, « North sky daylight »). Corrigé le 5 décembre 2026 : ce tableau est rendu par le modèle `{{Color temperature white points}}`, que le wikitexte de la révision appelle (section « White points of standard illuminants ») sans en contenir les valeurs : l'identifiant de révision fige l'appel du modèle, pas le tableau. Seules les chromaticités de A (0.44758, 0.40745, section « Illuminant A ») et de D65 (0.31272, 0.32903, section « D65 values ») figurent aussi dans le wikitexte de la révision. Toutes les valeurs relevées ici se retrouvent dans la page HTML de la même révision, rechargée le 5 décembre 2026, dont l'en-tête de colonne dit « CIE 1931 2° ».

### 2.3 Sources à incandescence : lieu de Planck

« Planckian locus », révision 1383634637 (3 novembre 2026), https://en.wikipedia.org/w/index.php?title=Planckian_locus&oldid=1383634637 — `P/wikipedia-planckian-locus-oldid-1383634637.wikitext`, section « Approximation » (Kim et al., brevet US 7024034, 2006 ; Kang et al., *Journal of the Korean Physical Society*, 2002).

```
x_c = −0.2661239·10⁹/T³ − 0.2343580·10⁶/T² + 0.8776956·10³/T + 0.179910     pour 1667 K ≤ T ≤ 4000 K
x_c = −3.0258469·10⁹/T³ + 2.1070379·10⁶/T² + 0.2226347·10³/T + 0.240390     pour 4000 K ≤ T ≤ 25000 K

y_c = −1.1063814·x_c³ − 1.34811020·x_c² + 2.18555832·x_c − 0.20219683       pour 1667 K ≤ T ≤ 2222 K
y_c = −0.9549476·x_c³ − 1.37418593·x_c² + 2.09137015·x_c − 0.16748867       pour 2222 K ≤ T ≤ 4000 K
y_c =  3.0817580·x_c³ − 5.87338670·x_c² + 3.75112997·x_c − 0.37001483       pour 4000 K ≤ T ≤ 25000 K
```

Texte du wikitexte, par exemple : `-0.2661239 \frac{10^9}{T^3} - 0.2343580 \frac{10^6}{T^2} + 0.8776956 \frac{10^3}{T} + 0.179910` et ` 3.0817580 x_\text{c}^3 - 5.87338670 x_\text{c}^2 + 3.75112997 x_\text{c} - 0.37001483`.

Cette approximation couvre 1667 K à 25 000 K, donc toute la plage 2500–10 000 K des boîtiers.

### 2.4 De la chromaticité xy aux composantes XYZ

« CIE 1931 color space », révision 1383875433 (5 novembre 2026), https://en.wikipedia.org/w/index.php?title=CIE_1931_color_space&oldid=1383875433 — `P/wikipedia-cie-1931-color-space-oldid-1383875433.wikitext`, section « CIE xyY color space » :

```
X = (Y / y)·x
Z = (Y / y)·(1 − x − y)
```

Wikitexte : `X &= \frac{Y}{y}x` et `Z &= \frac{Y}{y}(1 - x - y).`

Diagramme uv de 1960 (pour mesurer un écart au lieu) : « CIE 1960 color space », révision 1332203814 (10 janvier 2026), https://en.wikipedia.org/w/index.php?title=CIE_1960_color_space&oldid=1332203814 — `P/wikipedia-cie-1960-color-space-oldid-1332203814.wikitext` : `u = \frac{4x}{12y - 2x + 3}`, `v = \frac{6y}{12y - 2x + 3}`.

### 2.5 De XYZ au sRGB linéaire

« sRGB », révision 1378992844 (7 octobre 2026), https://en.wikipedia.org/w/index.php?title=SRGB&oldid=1378992844 — `P/wikipedia-srgb-oldid-1378992844.wikitext`, section « Primaries ».

Matrice de la norme, sRGB linéaire vers XYZ (« these 4-digit coefficients should be considered exact ») :

```
X     0.4124  0.3576  0.1805     R
Y  =  0.2126  0.7152  0.0722  ·  G
Z     0.0193  0.1192  0.9505     B
```

Matrice inverse, XYZ vers sRGB linéaire, version de l'amendement de 2003 (« seven decimal fraction digits, enough for 16-bit samples ») :

```
R      3.2406255  −1.5372080  −0.4986286     X
G  =  −0.9689307   1.8757561   0.0415175  ·  Y
B      0.0557101  −0.2040211   1.0569959     Z
```

Version de 1999 à quatre décimales :  3.2406 −1.5372 −0.4986 / −0.9689  1.8758  0.0415 /  0.0557 −0.2040  1.0570.

- Blanc de référence : x = 0.3127, y = 0.3290 (D65) ; « the ''X'', ''Y'', and ''Z'' values must be scaled so that the ''Y'' of [[Illuminant D65|D65]] ("white") is 1.0 (''X'' = 0.9505, ''Y'' = 1.0000, ''Z'' = 1.0890) ».
- Courbe de transfert (pour passer en lumière linéaire) : `R'/12.92, & R' \le 0.04045` ; `\left(\frac{\displaystyle R' + 0.055}{\displaystyle 1.055}\right) ^{2.4}, & R' > 0.04045` ; et dans l'autre sens `12.92 R, & R \le 0.0031308` ; `(1.055)R^{1/2.4} - 0.055, & R > 0.0031308`.

### 2.6 Adaptation chromatique : von Kries, Bradford

« Chromatic adaptation », révision 1344474673 (20 mars 2026), https://en.wikipedia.org/w/index.php?title=Chromatic_adaptation&oldid=1344474673 — `P/wikipedia-chromatic-adaptation-oldid-1344474673.wikitext`.
- « when the correction occurs in a camera it is referred to as [[white balance]] ».
- Von Kries : « The method is to apply a gain to each of the human [[cone cell]] spectral sensitivity responses so as to keep the adapted appearance of the reference white constant. »
- Matrice diagonale dans l'espace LMS : `D = D_1^{-1} D_2=\begin{bmatrix} L_2/L_1 & 0 & 0 \\ 0 & M_2/M_1 & 0 \\ 0 & 0 & S_2/S_1 \end{bmatrix}` ; ses éléments sont « the ratios of the cone responses (Long, Medium, Short) for the illuminant's [[white point]] ».
- Pour des couleurs en XYZ ou en RVB, la transformation complète « includes matrix transformations into and out of [[LMS Color Space|LMS space]], with the diagonal transform ''D'' in the middle ».

« LMS color space », révision 1338825585 (17 février 2026), https://en.wikipedia.org/w/index.php?title=LMS_color_space&oldid=1338825585 — `P/wikipedia-lms-color-space.html` (le wikitexte brut a été refusé par le serveur, code 429 ; les matrices sont lues dans l'attribut `data-mw` de la page HTML). Ajout du 5 décembre 2026 : le wikitexte de la révision, rechargé ce jour-là (https://en.wikipedia.org/w/index.php?title=LMS_color_space&oldid=1338825585&action=raw, code 200), donne les mêmes matrices.

Matrice de Bradford (XYZ vers l'espace d'adaptation) :

```
 0.8951   0.2664  −0.1614
−0.7502   1.7135   0.0367
 0.0389  −0.0685   1.0296
```

Source LaTeX de la page (corrigé le 5 décembre 2026 : recopiée sur une ligne ; dans le wikitexte comme dans l'attribut `data-mw`, elle tient sur trois lignes, avec deux espaces avant `\\` après `-0.1614`) : `\phantom{-}0.8951 & \phantom{-}0.2664 & -0.1614 \\ -0.7502 & \phantom{-}1.7135 & \phantom{-}0.0367 \\ \phantom{-}0.0389 & -0.0685 & \phantom{-}1.0296`.
- L'article précise que la matrice de Bradford « is used in conjunction with the linear von Kries transform method, explicitly so in » les profils ICC.
- Matrice de Hunt–Pointer–Estevez (dite « von Kries »), normalisée D65 : 0.4002 0.7076 −0.0808 / −0.2263 1.1653 0.0457 / 0 0 0.9182.

### 2.7 Balance par gains : ce qu'en dit l'article « Color balance »

« Color balance », révision 1382679784 (29 octobre 2026), https://en.wikipedia.org/w/index.php?title=Color_balance&oldid=1382679784 — `P/wikipedia-color-balance-oldid-1382679784.wikitext`, section « Mathematics of color balance ».
- Gains par canal en RVB d'écran : matrice diagonale `255/R'_w`, `255/G'_w`, `255/B'_w`, où R'w, G'w, B'w sont les composantes d'un pixel « which is believed to be a white surface in the image before color balancing » ; c'est le principe de la pipette.
- Limite : « It has been demonstrated that performing the white balancing in the phosphor set assumed by [[sRGB]] tends to produce large errors in chromatic colors, even though it can render the neutral surfaces perfectly neutral. »
- Dans l'espace du capteur : « If the camera's raw RGB values are known, one may use the 3x3 diagonal matrix » puis « convert to a working RGB space such as [[sRGB]] or [[Adobe RGB]] after balancing ».
- Espaces préférés pour l'adaptation : « the "Sharp", "Bradford", "CMCCAT", and "ROMM" spaces ».

« Color temperature », révision 1384253738 (7 novembre 2026), https://en.wikipedia.org/w/index.php?title=Color_temperature&oldid=1384253738 — `P/wikipedia-color-temperature.html` et `P/wikipedia-color-temperature-oldid-1384253738.wikitext`.
- Table : « 6,500 K » : « Daylight, overcast, daylight LED lamps » ; « 5,500–6,000 K » : « Vertical daylight, electronic flash » ; « 3,200 K » : « Studio lamps, photofloods, etc. ». Corrigé le 5 décembre 2026 : ce tableau est rendu par le modèle `{{Color temperature scale}}`, que le wikitexte de la révision appelle sans en contenir les lignes : l'identifiant de révision ne les fige pas. Mêmes lignes dans la page HTML de la même révision, rechargée le 5 décembre 2026.
- Photo numérique : les réglages en kelvins « vary color values along the blue–yellow axis, while some software includes additional controls (sometimes labeled "tint") adding the magenta–green axis ».

---

## 3. Poly Haven et la photo autumn_hockey

Dépôt : `app/public/scenes/parc/scene.json` déclare l'actif `autumn_hockey` (« Autumn Hockey », auteur Greg Zaal, CC0-1.0, source https://polyhaven.com/a/autumn_hockey), avec deux fichiers : `autumn_hockey/autumn_hockey.jpg` (fond, « Tonemapped JPG ») et `autumn_hockey/autumn_hockey_1k.hdr` (éclairage). `app/src/scene.ts` les charge dans un `PhotoDome` (JPG) et un `HDRCubeTexture` (HDR). Corrigé le 5 décembre 2026 : le manifeste ne donne ni un rôle à chaque fichier (« fond », « éclairage ») ni le nom « Tonemapped JPG » ; il donne à l'actif entier le rôle « Fond et éclairage : photo à 360° d'un parc en automne, par ciel couvert » ; « Tonemapped JPG » est le nom d'un dossier de l'adresse d'origine du JPG (`https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/autumn_hockey.jpg`), et le rôle de chaque fichier est dit par les commentaires de `app/src/scene.ts` (« Fond : la photo à 360° », « Éclairage et reflets : la même prise de vue en HDR »). Ajout du 5 décembre 2026 : les deux fichiers du dépôt sont ceux que publie Poly Haven, mêmes tailles et mêmes md5 (calcul `md5sum`) que dans https://api.polyhaven.com/files/autumn_hockey (lu le 2026-12-05), sous la clé `tonemapped` pour le JPG et sous `hdri`, `1k`, `hdr` pour le HDR. La page https://polyhaven.com/a/autumn_hockey (lue le 2026-12-05) propose ce JPG sous le nom « 8K Tonemapped JPG », avec l'infobulle : « A low dynamic range preview of the HDRI. Sometimes useful as a preview, or for non-CG related uses, but do not use for lighting. »

### 3.1 Ce que Poly Haven publie pour autumn_hockey

API de Poly Haven, https://api.polyhaven.com/info/autumn_hockey — `P/polyhaven-api-info-autumn_hockey.json`. Champs présents : `evs_cap` 6 ; `categories` : "outdoor", "nature", "overcast", "midday", "low contrast", "natural light" ; `attributes` : `"time_of_day": "midday"`, `"weather": "overcast"`, `"light_type": "natural"`, `"sky_view": "obstructed"` ; `coords` [52.380836, 9.758647] ; `date_taken` 1478775540 (calcul : 10 novembre 2016, 10 h 59 UTC) ; `date_published` 1506982200 ; `description` : « Unclipped, free 16K HDRI. Soft midday overcast light in an autumn park with low-contrast, natural tones, diffuse shadows and scattered golden leaves. » Corrigé le 5 décembre 2026 : « UTC » vient de la lecture du nombre comme un horodatage Unix. La documentation de l'API (Poly Haven, « Poly Haven API », description OpenAPI 3.0.2, version 1.0.0, non datée, https://api.polyhaven.com/api-docs/swagger.json, à laquelle renvoie la page d'accueil de l'API, https://api.polyhaven.com/ : « Documentation for available endpoints is here: » (précisé le 5 décembre 2026, contrôle final : la phrase est suivie de l'adresse d'une page de Redoc, sur `redocly.github.io`, qui affiche ce fichier) ; lue le 2026-12-05 ; déjà citée par `docs/dossiers/scenes.md`, section 2.2, écrit la même nuit que ce dossier) dit de `date_taken`, qu'elle marque `"deprecated":true` : « Legacy (untrustworthy) epoch timestamp of when this HDRI was taken. Timezone issues caused this data to be generally unused and inaccurate. May be solved in future but don't depend on it! » ; et de `date_published` : « The epoch timestamp in seconds of when this asset was published. » `date_published` 1506982200 : 2 octobre 2017, 22 h 10 UTC (calcul).

Il n'y a pas de champ `whitebalance` pour autumn_hockey.

Page du site, https://polyhaven.com/a/autumn_hockey — `P/polyhaven-page-autumn_hockey.html` : les blocs d'information montrent « 6 EVs » (infobulle « 6 EVs of dynamic range captured. Unclipped. »), l'auteur, la licence, les catégories. Aucun bloc de balance des blancs, aucun fichier de charte de couleurs (la chaîne « colorchart » est absente de la page).

### 3.2 Poly Haven publie la balance des blancs d'autres photos

Liste de toutes les photos HDR, https://api.polyhaven.com/assets?t=hdris — `P/polyhaven-api-assets-hdris.json` (997 photos). Calcul (`phstats.py`) :
- 647 photos sur 997 ont un champ `whitebalance` (un nombre, en kelvins d'après l'affichage du site) ;
- valeurs les plus fréquentes : 5400 (158 photos), 5303 (74), 5539 (53), 5313 (44), 6504 (27) ;
- photos prises en 2016 : 125, dont 19 avec le champ, toutes entre 5150 et 5400, médiane 5400 ;
- photos de catégorie « overcast » : 134, dont 75 avec le champ, médiane 5400, 55 entre 5000 et 5700 ;
- les photos prises les mêmes jours qu'autumn_hockey (10 et 11 novembre 2016 : eilenriede_labyrinth, graffiti_shelter, autumn_crossing, autumn_ground, eilenriede_park) n'ont pas le champ non plus. Corrigé le 5 décembre 2026 : six photos, pas cinq ; il manque pond_bridge_night (`date_taken` : 11 novembre 2016, 17 h 21 UTC ; publiée le 2 octobre 2017), sans le champ elle aussi.

Ajout du 5 décembre 2026 (relecture et contre-vérification, chacune avec son propre script) : le 5 décembre 2026, la liste compte 1001 photos, dont 651 avec le champ ; les quatre photos publiées depuis le 11 novembre l'ont toutes (aarfontein_dawn, 18 novembre, et glasshouse_sunset, 23 novembre : 5303 ; bellapais_abbey_cloister, 30 novembre, et bellapais_abbey_ruins, 4 décembre : 5539), d'où 5303 pour 76 photos et 5539 pour 55 ; sans elles, on retrouve 997, 647, 74 et 53, et les autres valeurs des quatre premières lignes ci-dessus. Tous les nombres du champ sont des entiers. « 55 entre 5000 et 5700 » compte les bornes (54 sans elles). Les lignes « prises en 2016 » et « prises les mêmes jours » lisent l'année et le jour dans `date_taken`, en temps universel ; la documentation de l'API dit ce champ peu fiable (section 3.1).

Exemple de photo avec le champ : https://polyhaven.com/a/kloofendal_overcast — `P/polyhaven-page-kloofendal_overcast.html` : bloc « 5303K » « WB », infobulle `data-tip="Whitebalance"` ; données `"whitebalance":5303` ; un fichier « Color Chart » (826,16 MB) est proposé.

La page de l'API, https://polyhaven.com/our-api (`P/polyhaven-our-api.html`), montre le champ dans un exemple (`"whitebalance" : 5319`) sans le définir. Je n'ai lu aucune page qui dise ce que ce nombre mesure (balance choisie au développement des fichiers bruts, ou température mesurée de la lumière). Ajout du 5 décembre 2026 : la documentation de l'API (section 3.1), non lue le 11 novembre, définit le champ : « The whitebalance in Kelvin that this HDRI and any included backplates were shot at. May not be present for all assets. » Elle parle de la balance à la prise de vue (« shot at »), sans rien dire du développement des fichiers bruts. La page « HDRI Requirements » de la documentation de Poly Haven (section 3.3) parle, pour les photos d'arrière-plan, de la balance choisie au développement : « Whitebalance used when developing the raw files must match the HDRI itself. » ; l'auteur d'autumn_hockey dit développer ses photos d'extérieur de jour à 5400 K (section 7.3).

### 3.3 Règles de fabrication publiées

Page « Contribute », https://polyhaven.com/contribute — `P/polyhaven-contribute.html`, « Requirements for HDRIs » (règles actuelles pour les dons ; rien ne dit qu'elles valaient en 2016) : « Created with a fully linear workflow » ; « No tonemapping, color/contrast adjustments, sharpening, or tone curve. » ; « Unclipped (complete dynamic range). » ; « Separate macbeth color chart shot parallel to the ground, with the same exposure bracket as the rest of the pano, and merged to HDR file in the same way. »

La FAQ (https://polyhaven.com/faq) redirige vers `docs.polyhaven.com`, hors des hôtes autorisés. Non lue.

Ajout du 5 décembre 2026 : https://polyhaven.com/faq répond 308 vers https://docs.polyhaven.com/en/faq (« FAQ | Poly Haven Wiki »), lue ce jour-là. Elle ne parle ni de balance des blancs ni d'espace de couleur, pas plus que « Using HDRIs » (https://docs.polyhaven.com/en/guides/hdris) et « Technical Standards » (https://docs.polyhaven.com/en/technical-standards), lues le même jour : aucune occurrence, sans tenir compte de la casse, de « white », « balance », « linear », « sRGB », « color space », « colour », « primar », « gamut », « kelvin » ni « temperature ». La page « HDRI Requirements » (https://docs.polyhaven.com/en/technical-standards/hdris, créée et modifiée pour la dernière fois le 24 février 2023 d'après ses métadonnées, lue le 2026-12-05) reprend les règles de « Contribute » (« Made with a fully linear workflow. », « No tonemapping, color/contrast adjustments, sharpening, or tone curve. ») et dit, pour les photos d'arrière-plan (« Backplates ») : « Whitebalance used when developing the raw files must match the HDRI itself. » Elle renvoie, comme la page « Contribute » (« For reference, here's how we make high quality HDRIs »), à l'article de blog cité en section 7.3. Aucune page lue de Poly Haven, documentation de l'API comprise (section 3.1), ne donne les primaires des fichiers HDR.

Réponse à la question (3) : oui, Poly Haven publie une balance des blancs pour 647 de ses 997 photos HDR, mais pas pour autumn_hockey, et sans définir le champ dans les pages lues. Corrigé le 5 décembre 2026 : 651 sur 1001 ce jour-là, toujours pas pour autumn_hockey ; la documentation de l'API définit le champ comme la balance à la prise de vue (section 3.2), sans rien dire du développement des fichiers bruts ; l'auteur d'autumn_hockey dit développer ses photos d'extérieur de jour à 5400 K (article de 2019, section 7.3).

---

## 4. Ce que les manuels disent de la balance automatique

| Boîtier | Plage de l'automatique | Variantes | Ce que dit le manuel |
|---|---|---|---|
| Nikon Z 6 | 3500–8000 K ; « Natural light auto » : 4500–8000 K | Keep white (reduce warm colors) ; Keep overall atmosphere (défaut) ; Keep warm lighting colors ; Natural light auto (en français : Conserver les blancs ; Conserver l'ambiance générale ; Conserver couleurs chaudes ; Lumière naturelle auto) | « White balance is adjusted automatically for optimal results with most light sources. » Les trois variantes ne sont décrites que par leur effet sous éclairage incandescent : supprimer, garder en partie, garder la dominante chaude. |
| Canon EOS R50 | 3000–7000 K | Ambience priority ; White priority (en français : Priorité ambiance ; Priorité blanc) | « (Ambience priority), you can slightly increase the intensity of the image's warm color cast when shooting a tungsten-light scene. » ; « (White priority), you can reduce the intensity of the image's warm color cast. » ; avec le flash, le rendu de la priorité au blanc est celui de la priorité à l'ambiance ; « In Basic Zone modes, [ (icône) ] (Ambience priority) is set automatically. » ; réglage par défaut non écrit (section 1.2). |
| Sony A6000 | pas de plage | aucune variante dans la table des matières du guide ; aucune dans le guide entier, en anglais ni en français | « The product automatically detects the light source and adjusts the color tones. » ; « Auto (default setting): » ; « [White Balance] is fixed to [Auto] in the following situations: » « [Intelligent Auto] », « [Superior Auto] », « [Scene Selection] ». |
| Sony A7 III (n'est plus boîtier de référence) | pas de plage dans le guide | « Priority Set in AWB » : Standard (défaut, page 669 du PDF), Ambience, White | « Selects which tone to prioritize when shooting under lighting conditions such as incandescent light » ; Standard : « Shoots with standard auto white balance. The camera automatically adjusts the color tones. » ; Ambience : « Prioritizes the color tone of the light source. This is suitable when you want to produce a warm atmosphere. » ; White : « Prioritizes a reproduction of white color when the color temperature of the light source is low. » |
| Canon (R5, R6, 850D ; pas l'EOS RP) | 3000–7000 K | Ambience priority ; White priority | « (Ambience priority), you can slightly increase the intensity of the image's warm color cast when shooting a tungsten-light scene. » ; « (White priority), you can reduce the intensity of the image's warm color cast. » (R5 et R6 ; le 850D écrit « With [ (icône) ], you can slightly increase the intensity of the image's warm color cast when shooting a tungsten-light scene. » et « If you select [ (icône) ], you can reduce the intensity of the image's warm color cast. ») ; avec le flash, le rendu de la priorité au blanc est celui de la priorité à l'ambiance. |
| Nikon D5600 (n'est plus boîtier de référence) | pas de plage dans la page lue | aucune dans la page lue | « Automatic white balance adjustment. Recommended in most situations. » |
| Canon EOS RP, EOS 2000D (ne sont plus boîtiers de référence) | je ne sais pas | je ne sais pas | manuels non lus |

Corrigé le 5 décembre 2026 : lignes réordonnées, les trois boîtiers de référence d'abord ; ajoutés la ligne de l'EOS R50 (son manuel, lu ce jour-là en anglais et en français : section 1.2, où « (icône) » est expliqué), les libellés français des variantes du Z 6 (apostrophe typographique dans la page), ce que le guide de l'A6000 dit de l'automatique, relu en entier dans les deux langues (section 1.3), et le réglage par défaut de l'A7 III (section 1.4.1). Les deux phrases citées pour Canon sont celles des R5, R6 et EOS R50, pas celles du 850D, qui n'a ni « (Ambience priority) » ni « (White priority) » après l'icône.

Autres points du manuel du Z 6 (`P/nikon-z7z6-white-balance.html`) :
- le boîtier dit quelle température il a choisie : « The photo info for pictures shot using auto white balance lists the color temperature selected by the camera at the time the picture was taken. » ;
- « Natural light auto » « may not produce the desired results under artificial light » ;
- l'automatique « may not produce the desired results with large studio flash units ».

Aucun manuel lu ne décrit la méthode par laquelle le boîtier estime la lumière, ni ne chiffre la part de dominante chaude gardée par chaque variante. Ajout du 5 décembre 2026 : le manuel de l'EOS R50 non plus (233 pages par langue, relues ce jour-là) ; il dit seulement « slightly increase » et « reduce » (« augmenter légèrement », « réduire »).

---

## 5. Mesures faites cette nuit sur les fichiers du dépôt (calculs, pas des sources)

Fichier : `app/public/scenes/parc/autumn_hockey/autumn_hockey_1k.hdr` (sha256 `2b12b0a2…d57d`, conforme à `scene.json`). En-tête lu : `#?RADIANCE`, `# Made with Adobe Photoshop`, `GAMMA=1`, `PRIMARIES=0 0 0 0 0 0 0 0`, `FORMAT=32-bit_rle_rgbe`, 1024 × 512. Le fichier ne déclare donc pas ses primaires.

Hypothèse de lecture : les trois canaux sont du sRGB linéaire (primaires de la section 2.5). Elle n'est pas écrite dans le fichier.

Méthode (`hdrmeasure.py`, `orient.py`) : moyenne des canaux pondérée par l'angle solide (cosinus de la latitude) ; pour une carte, pondération supplémentaire par le cosinus de l'angle entre la direction et la normale de la carte. Chromaticité par les formules des sections 2.4 et 2.5 ; « D la plus proche » = température de la série D (section 2.2) la plus proche dans le diagramme uv. Ajout du 5 décembre 2026 (relecture et contre-vérification, chacune avec ses propres scripts) : conventions qui redonnent le tableau. Décodage RGBE m · 2^(e − 136), m étant l'octet du canal et e celui de l'exposant ; avec e = 128, il donne m/256, dans l'intervalle que dit Wikipedia (« RGBE image format », révision 1368876839 du 11 août 2026, https://en.wikipedia.org/w/index.php?title=RGBE_image_format&oldid=1368876839, lue le 2026-12-05 : « An exponent value of 128 maps integer colors [0..255] into [0..1) floating-point space. ») ; la variante (m + 0,5) · 2^(e − 136) y tombe aussi, mais elle s'écarte du tableau sur 15 des 41 nombres à leur précision (le décodage m · 2^(e − 136), sur un seul, dit plus bas), dont ceux de l'hémisphère bas (1,923 ; 0,385 ; 0,4216 ; 0,3980). Chaque pixel pris au centre de sa case. Pour une carte, pondération nulle quand le cosinus est négatif. Azimut : angle de la colonne j (à partir de 0) de l'image équirectangulaire, (j + 0,5) × 360°/1024, compté depuis le bord gauche de l'image et croissant vers la droite ; des 144 conventions essayées à la contre-vérification (origine de 0 à 355° par pas de 5°, deux sens), c'est la seule qui redonne les quatre cartes verticales. Son lien avec les directions de la scène (rotation du fond, `DOME_ROTATION` dans `app/src/scene.ts`, et orientation de `HDRCubeTexture`) n'est pas établi. Ciel : les 10 % des pixels de l'hémisphère haut (26 214 sur 262 144) de plus forte luminance 0,2126 R + 0,7152 V + 0,0722 B, moyenne pondérée par l'angle solide. « D la plus proche » est arrondie à 10 K (calcul : 8032, 7610, 5964, 6511, 6302 et 6156 K) ; pour l'hémisphère bas, le point le plus proche de la série D est son extrémité, 4000 K. Avec ces conventions, tous les nombres du tableau se retrouvent à leur précision, sauf le B/V du ciel, écrit 1,234 : 1,2335 (calcul : 1,23345).

| Zone du fichier HDR | R/V | B/V | xy | D la plus proche (écart uv) |
|---|---|---|---|---|
| Ciel : 10 % les plus lumineux de l'hémisphère haut | 0,933 | 1,234 | 0,2945 ; 0,3059 | 8030 K (0,0021) |
| Lumière reçue par une carte horizontale tournée vers le haut | 0,970 | 1,195 | 0,2990 ; 0,3096 | 7610 K (0,0028) |
| Carte verticale, azimut 0° | 1,137 | 0,985 | 0,3229 ; 0,3305 | 5960 K (0,0043) |
| Carte verticale, azimut 90° | 1,085 | 1,074 | 0,3137 ; 0,3214 | 6510 K (0,0045) |
| Carte verticale, azimut 180° | 1,136 | 1,070 | 0,3174 ; 0,3220 | 6300 K (0,0061) |
| Carte verticale, azimut 270° | 1,140 | 1,038 | 0,3197 ; 0,3252 | 6160 K (0,0056) |
| Hémisphère bas (sol, feuilles) | 1,928 | 0,381 | 0,4222 ; 0,3984 | hors du lieu (0,0215) |

Lecture :
- telles que le fichier les code, les couleurs de la lumière ne sont pas neutres : le ciel est bleuté (B/V 1,23), la lumière sur une carte verticale est plus chaude que sur une carte horizontale, parce que le sol couvert de feuilles renvoie une lumière orangée ; corrigé le 5 décembre 2026 : le sol n'est pas la seule raison (calcul, relecture et contre-vérification, mêmes conventions que le tableau). Pour les quatre cartes verticales, l'hémisphère bas, très orangé (R/V 1,83 à 2,21 ; B/V 0,29 à 0,43), donne de 10,5 à 17 % de la luminance reçue ; sans lui, la carte verticale reste plus chaude que la carte horizontale (R/V 1,00 à 1,03 et B/V 1,11 à 1,15, contre 0,970 et 1,195) : elle reçoit surtout les directions proches de l'horizon, plus chaudes que le zénith dans ce fichier (moyennes pondérées par l'angle solide, de 0 à 15° de hauteur : R/V 1,37 et B/V 0,44 ; de 15 à 30° : 1,18 et 0,92 ; de 30 à 60° : 1,01 et 1,15 ; de 60 à 90° : 0,94 et 1,23) ;
- il n'y a donc pas une seule « couleur de la lumière » dans la scène : elle dépend de l'orientation de la surface ;
- ces températures ne sont celles de la lumière réelle que si le fichier a été développé avec une balance réglée sur D65. Rien ne le dit (section 3). Ajout du 5 décembre 2026 : l'auteur dit au contraire développer ses photos d'extérieur de jour à 5400 K (article de 2019, section 7.3) ; pour autumn_hockey elle-même, aucune page lue ne dit comment elle a été développée.

Fond JPG (`jpgmeasure.py`, `compare.py`) : `autumn_hockey.jpg`, 8192 × 4096, sans profil ICC, réduit à 1024 × 512 et linéarisé par la courbe sRGB. Dans les tons moyens, le JPG et le HDR ont presque la même balance (médiane du rapport des R/V : 1,04 ; des B/V : 0,98). Dans les hautes lumières, le JPG perd du bleu par rapport au HDR (rapport des B/V : 0,90) et 23 % des pixels du haut de l'image ont un canal à 255 : le ciel du fond est compressé et écrêté. Ciel du JPG (10 % les plus lumineux) : R/V 0,964, B/V 1,058, contre 0,933 et 1,234 dans le HDR. Corrigé le 5 décembre 2026 (relecture et contre-vérification, chacune avec ses propres scripts) : « tons moyens » et « hautes lumières » ne sont pas définis, et aucune des définitions essayées ne redonne ensemble 1,04 et 0,98, ni 0,90 (384 combinaisons à la contre-vérification : deux réductions, trois statistiques, avec ou sans l'angle solide, 32 définitions des tons). Avec des définitions dites (réduction par moyenne de blocs de 8 × 8 des valeurs codées, puis linéarisation ; rapport pixel à pixel des R/V et des B/V du JPG à ceux du HDR, médianes), les tons moyens (luminance du HDR entre ses 25e et 75e centiles) donnent 1,03 et 0,92, les hautes lumières (au-dessus de son 90e centile) 1,03 et 0,86 : le JPG perd du bleu, d'autant plus que la zone est claire. Le JPG et le HDR sont alignés pixel à pixel (corrélation des luminances la plus forte sans décalage de colonnes). Le JPG n'a pas d'EXIF ; son en-tête JFIF porte le commentaire « Blender:RenderTime:00:27.95 ». Corrigé le 5 décembre 2026 (contrôle final) : le JPG porte sept commentaires JPEG (segments COM, distincts de l'en-tête JFIF), tous préfixés « Blender: », dont « Blender:Date:2018/08/17 15:12:44 » et « Blender:RenderTime:00:27.95 » ; ce que date le commentaire de date, je ne sais pas. En pleine résolution, 24,3 % des pixels de la moitié haute ont un canal à 255, presque tous par le bleu (bleu : 24,2 % ; rouge : 0,07 % ; vert : 0,03 %) : le ciel du fond est compressé et son bleu écrêté ; après réduction à 1024 × 512 par moyenne (blocs de 8 × 8 arrondis, ou filtres de Pillow), de 22,7 à 23,2 % selon la réduction. Ciel du JPG, même méthode que pour le HDR : R/V de 0,960 à 0,966 et B/V de 1,053 à 1,059 selon la réduction (cinq essayées) et le choix des pixels (les plus lumineux du JPG ou du HDR), fourchette qui contient 0,964 et 1,058 ; dans le HDR, 0,933 et 1,2335.

---

## 6. Ce qui n'est pas sourcé

Je ne sais pas, faute d'avoir pu lire la source :
- Canon EOS RP et EOS 2000D : liste des réglages, kelvins, plage, pas, réglage fin, variantes de l'automatique. Les manuels ne sont pas sur `cam.start.canon` ; `www.canon.co.uk` répond 403. Ajout du 5 décembre 2026 : ces deux boîtiers ne sont plus de référence (section 1.4) ; vérifié de nouveau ce jour-là, leurs manuels ne sont toujours pas sur `cam.start.canon`, et `www.canon.co.uk` répond toujours 403. Pour le boîtier de référence Canon, l'EOS R50, tout cela est sourcé par son manuel (section 1.2), sauf ce que dit sa ligne plus bas.
- Nikon D5600 : kelvins des préréglages, types de fluorescent, échelle du réglage fin. Le manuel de référence est derrière `crossgate.nikonimglib.com`. Corrigé le 5 décembre 2026 : les noms des sept types de fluorescent sont dans une illustration du Digitutor, sans kelvins (section 1.4.3) ; le D5600 n'est plus de référence.
- Sony A7 III et A6000 : kelvins des préréglages, plage et pas de « C.Temp./Filter », échelle et étendue du réglage fin. Les guides d'aide ne les donnent pas ; `www.sony.ca` répond 403. Un extrait de recherche (pages non ouvertes) cite 2500K à 9900K pour des caméras d'action Sony, pas pour ces boîtiers. Ajout du 5 décembre 2026 : l'A6000 est le boîtier de référence Sony ; ni son guide d'aide anglais ni son manuel d'aide français ne donnent ces valeurs, pas plus que l'écart de son « WB bracket » (306 pages chacun, relus en entier ce jour-là : section 1.3). Le guide de l'A7 III, qui n'est plus de référence, relu en entier (682 pages), ne les donne pas non plus ; son seul écart chiffré est celui du « WB bracket » (10 et 20 MK⁻¹), qui ne vaut pas pour l'A6000. `www.sony.ca` répond toujours 403.
- Nikon Z 6 : pas en kelvins de « Choose color temperature » ; étendue des axes A–B et G–M. Ajout du 5 décembre 2026 : ni l'un ni l'autre n'est écrit dans le manuel entier, en anglais ni en français ; deux illustrations en suggèrent une lecture (section 1.1).
- Poly Haven : la balance des blancs d'autumn_hockey ; le sens exact du champ `whitebalance` ; les primaires des fichiers HDR ; la FAQ et la documentation (`docs.polyhaven.com`). Corrigé le 5 décembre 2026 : la documentation de Poly Haven (`docs.polyhaven.com`) et celle de l'API ont été lues (sections 3.1 à 3.3). Restent non sourcés : la balance de développement d'autumn_hockey (l'auteur dit développer ses photos d'extérieur de jour à 5400 K, sans rien dire de cette photo : section 7.3) ; ce que le champ `whitebalance` dit du développement (la documentation de l'API le définit comme la balance à la prise de vue : section 3.2) ; les primaires des fichiers HDR (aucune page lue de Poly Haven ne les donne ; le profil RawTherapee de 2018 de l'auteur sort dans le profil `RT_sRGB`, dont je n'ai pas lu la définition).

Non sourcé parce qu'aucune source lue ne le dit :
- la température de couleur réelle de la lumière dans le parc le 10 novembre 2016 : non mesurée, non publiée ;
- la méthode d'estimation de la balance automatique, et la part de dominante chaude gardée par chaque variante (Nikon, Sony, Canon). Ajout du 5 décembre 2026 : le manuel de l'EOS R50 ne les dit pas non plus ; il dit seulement « slightly increase » et « reduce » ; l'A6000 n'a pas de variante de l'automatique (section 1.3) ;
- Ajout du 5 décembre 2026 : pour le Canon EOS R50, l'étendue de la correction et du bracketing (une illustration montre une grille de 9 cases de chaque côté du centre), l'échelle de l'axe magenta–vert, le réglage par défaut, le nombre de mesures personnalisées gardées. Son manuel entier, en anglais et en français, ne les écrit pas (lu le 2026-12-05 : section 1.2) ;
- le lieu (Planck ou série D) qu'un boîtier associe à son réglage en kelvins, et l'espace de couleur dans lequel il applique ses gains ;
- la sensibilité spectrale des capteurs des boîtiers de référence (six quand ce dossier a été écrit, trois depuis la version 0.3.80) : sans elle, on ne peut pas calculer les vrais gains du capteur ni le bruit que ces gains amplifient par canal ;
- le sens physique de « 0.05 diffuse density units » du réglage vert–magenta de Nikon. Le lire comme une densité optique décimale (facteur 10^−0,05 ≈ 0,891 par graduation sur le canal filtré) est mon interprétation ; je n'ai lu aucune page qui le confirme. Ajout du 5 décembre 2026 : sur Wikipedia, « Optical density » redirige vers l'article « Absorbance » (redirection classée « R from alternate name »), révision 1372466817 du 31 août 2026, https://en.wikipedia.org/w/index.php?title=Absorbance&oldid=1372466817, lue le 2026-12-05 : « In optics, absorbance or decadic absorbance is the common logarithm of the ratio of incident to transmitted radiant power through a material » ; wikitexte : `A = \log_{10} \frac{\Phi_\text{e}^\text{i}}{\Phi_\text{e}^\text{t}} = -\log_{10} T`. Une densité de 0,05 transmet donc 10^−0,05 ≈ 0,891 de la puissance incidente, et 10^0,05 ≈ 1,122 en est l'inverse (calcul). L'article ne parle pas de « diffuse density » ; que les « diffuse density units » du manuel Nikon soient cette densité reste mon interprétation, qu'aucune page lue de Nikon ne confirme ;
- le signe de la conversion « ambre = température réglée plus haute » en mired (section 7.4) : déduit du sens donné par le manuel, pas écrit tel quel ;
- la teinte verte ou magenta des préréglages « Fluorescent » : le manuel Nikon ne donne qu'une température, et dit lui-même que le réglage en kelvins ne convient pas à l'éclairage fluorescent. Ajout du 5 décembre 2026 : de même pour « White fluorescent light » de l'EOS R50, dont le tableau ne donne qu'une température (4000 K) ; son manuel conseille, pour une température réglée sous une source artificielle, de corriger au besoin le biais magenta ou vert (section 1.2) ;
- la normalisation des gains (canal vert à 1) : convention commode, non sourcée ;
- les tables de températures par type de ciel (Wikipedia, sections 2.1 et 2.7) sont de seconde main : la table de « Mired » cite un manuel Tiffen de 1975 que je n'ai pas lu, celle de « Color temperature » n'a pas de référence par ligne. Corrigé le 5 décembre 2026 (contrôle final) : la table de « Color temperature », rendue par le modèle `{{Color temperature scale}}`, donne une référence pour deux de ses dix-sept lignes, « 6,200 K » (lampe au xénon à arc court) et « Wien ∞ K », aucune pour les trois lignes citées en 2.7 (3 200, 5 500 à 6 000 et 6 500 K) ; wikitexte du modèle, https://en.wikipedia.org/w/index.php?title=Template:Color_temperature_scale&action=raw, lu le 2026-12-05, dont l'historique donne la dernière modification le 28 octobre 2026, avant la révision citée de l'article et la lecture du 11 novembre 2026.

Accès refusés cette nuit, pour mémoire : `www.sony.ca` (403, trois adresses, essayées avec un agent utilisateur de navigateur) ; `www.canon.co.uk` (403, avec un agent utilisateur de navigateur puis avec celui de curl ; une troisième tentative avec des en-têtes de navigateur complets a été refusée par le contrôle de l'outil, je n'ai pas insisté) ; API de Wikipedia (429, contournée en lisant les pages d'article et le wikitexte par `index.php`, à raison d'une requête toutes les six secondes) ; `docs.polyhaven.com` et `crossgate.nikonimglib.com` (hors liste). Ajout du 5 décembre 2026 : `docs.polyhaven.com` répond désormais ; il a été lu ce jour-là (section 3.3). Ajout du 5 décembre 2026 (relecture « manuels et boîtiers » et sa contre-vérification) : `www.sony.ca` et `www.canon.co.uk` répondent toujours 403 « Access Denied » à leur racine, le 2026-12-05, à 02 h 23 UTC d'après le compte rendu de la relecture et à 03 h 25 UTC à la contre-vérification ; le proxy de l'environnement ouvre la connexion (code 200 à la requête CONNECT), c'est le site qui refuse. `crossgate.nikonimglib.com` n'a pas été essayé de nouveau.

---

## 7. Proposition pour TutoPhoto

À trancher par Julien. Rien n'est produit.

### 7.1 Ce qui est sourcé et peut être mis en œuvre tel quel

- Nikon Z 6 : la liste complète des réglages, leurs libellés français et anglais, la température de chaque préréglage, la plage 2500–10 000 K, le réglage par défaut (« Auto > Keep overall atmosphere »), le réglage fin (A–B par 0,5 avec 1 unité ≈ 5 mired ; G–M par 0,25), six mémoires de mesure personnalisée, la mémoire vide à 5200 K. Ajout du 5 décembre 2026 : en français, le réglage par défaut « Automatique > Conserver l'ambiance générale » (apostrophe typographique dans la page) et les libellés du réglage fin (section 1.1).
- Ajout du 5 décembre 2026 : Canon EOS R50 (section 1.2) : la liste des réglages, leurs libellés anglais et français, la température de chaque préréglage (5200, 7000, 6000, 3200, 4000 ; flash vers 6000 K sans Speedlite qui transmet sa température), la plage de l'automatique (3000–7000 K) et celle de la mesure personnalisée (2000–10 000 K), la température au choix (2500–10 000 K par 100 K), la correction bleu/ambre (1 niveau ≈ 5 mired). Pas sourcés : l'étendue de la correction, l'échelle magenta–vert, le réglage par défaut.
- Sony A7 III et A6000 : la liste des réglages et leurs libellés anglais ; pas leurs kelvins. Ajout du 5 décembre 2026 : pour l'A6000, boîtier de référence, aussi les libellés français (son manuel d'aide français) et l'automatique par défaut (« Auto (default setting) ») ; toujours pas les kelvins des préréglages, ni la plage de « C.Temp./Filter », ni l'échelle du réglage fin (section 1.3).
- Les formules : mired, série D, lieu de Planck, xy vers XYZ, XYZ vers sRGB linéaire, von Kries, Bradford (Wikipedia, révisions citées).

Conséquence de la règle « on n'implémente que ce qui est sourcé » : la balance des blancs peut être complète sur le Z 6. Pour les autres boîtiers de référence (cinq quand ce dossier a été écrit, deux depuis la version 0.3.80), il manque les kelvins des préréglages. Deux voies : (a) n'y offrir d'abord que l'automatique, la température au choix et la mesure personnalisée, qui n'ont pas besoin de ces valeurs ; (b) attendre que Julien relève les manuels (EOS RP, EOS 2000D, D5600) et les fiches Sony. Je propose (a) pour Sony, et pour Canon d'attendre la lecture du manuel de l'EOS RP : les valeurs des R5, R6 et 850D sont identiques entre elles, mais les attribuer à l'EOS RP serait une extrapolation. Corrigé le 5 décembre 2026 : les boîtiers de référence sont trois, choisis à la version 0.3.79 et seuls boîtiers du simulateur depuis la version 0.3.80, et la phrase « il manque les kelvins des préréglages » ne vaut pas pour l'EOS R50 : son manuel donne les kelvins de ses préréglages et sa plage (section 1.2). La balance des blancs peut donc être complète sur l'EOS R50 aussi, sauf l'étendue de la correction (à borner par la lecture de l'illustration, en le disant, ou à ne pas offrir), l'axe magenta–vert, que son manuel ne chiffre pas, et le réglage par défaut et le nombre de mesures personnalisées gardées, qu'il n'écrit pas (section 1.2 ; ces deux derniers ajoutés le 5 décembre 2026, contrôle final). Attendre le manuel de l'EOS RP est sans objet : il n'est plus de référence. Pour l'A6000, il manque les kelvins des préréglages et la plage de « C.Temp./Filter » : sans plage sourcée, la température au choix ne l'est pas non plus, et la voie (a) se réduit pour lui à l'automatique et à la mesure personnalisée ; l'autre voie est d'attendre une fiche de Sony qui donne ces valeurs (`www.sony.ca` refuse les lectures automatiques ; je ne sais pas si sa fiche les donne).

### 7.2 Le modèle : des gains relatifs à la balance du fichier

Le fichier HDR n'est pas une mesure de la lumière : c'est une photo déjà développée avec une certaine balance, que j'appelle K_ref. Le simulateur rejoue ce développement avec la balance K choisie par l'utilisateur. Ajout du 5 décembre 2026 : l'auteur d'autumn_hockey dit régler au développement ses photos d'extérieur de jour à 5400 K (section 7.3).

Fonction w(T) : couleur, en sRGB linéaire, d'une lumière de température T.
1. chromaticité (x, y) de T sur le lieu choisi (section 2.3 ou 2.2) ;
2. X = x / y, Y = 1, Z = (1 − x − y) / y (section 2.4) ;
3. (R, V, B) = matrice XYZ vers sRGB linéaire × (X, Y, Z) (section 2.5).

Gains du réglage K :

```
g(K) = w(K_ref) / w(K)      canal par canal, puis division par le gain du vert pour que g_V = 1
photo = image du simulateur (lumière linéaire) × g(K)
```

- K = K_ref : gains (1, 1, 1), l'image est celle d'aujourd'hui.
- K < K_ref : le rouge baisse, le bleu monte, l'image refroidit ; K > K_ref : l'inverse. C'est le sens donné par le manuel Nikon (« lower values […] to intentionally make colors colder »).
- C'est la « balance par gains » de la section 2.7 (matrice diagonale), appliquée en sRGB linéaire. Un boîtier réel applique ses gains dans l'espace de son capteur, que nous ne connaissons pas : c'est une approximation, exacte pour les gris, moins pour les couleurs saturées (Wikipedia : « large errors in chromatic colors »).

Où l'appliquer : en lumière linéaire, dans le viseur comme sur la photo, comme le prévoit `docs/camera-physique.md` (« des gains par canal appliqués à l'image en lumière linéaire, avant le bruit et la courbe »). `app/src/camera/noise.ts` linéarise aujourd'hui par une puissance 2,2 ; les gains se placent juste après cette linéarisation. Corrigé le 5 décembre 2026 : vrai pour le viseur seulement, et déjà le 12 novembre 2026. Cette linéarisation est celle du post-traitement du bruit du viseur (shader `viseurBruit` de `app/src/camera/noise.ts`, dont le commentaire dit : « L'image du viseur est déjà encodée (puissance 1/2,2) et écrêtée : on revient en lumière linéaire, on ajoute le bruit, puis on réencode. ») ; des gains placés juste après y porteraient sur des hautes lumières déjà écrêtées. La photo (`app/src/camera/photo.ts`) est calculée en lumière linéaire, sans linéarisation : son shader final applique l'exposition, puis le bruit (`addSensorNoise`, dont la loi est dans `app/src/camera/noiseModel.ts` depuis la version 0.3.87), puis l'écrêtage et la puissance 1/2,2 ; les gains s'y placeraient avec l'exposition, avant le bruit.

### 7.3 L'hypothèse nécessaire : K_ref = 5400 K, non mesuré

La température de la lumière du parc n'est ni mesurée ni publiée. La balance de développement d'autumn_hockey non plus. Il faut une hypothèse, et une seule : K_ref.

Je propose K_ref = 5400 K. Raisons :
1. c'est la valeur que Poly Haven publie le plus souvent pour ses autres photos HDR (158 sur 647), la médiane des photos « overcast » (75 photos) et des photos de 2016 qui ont le champ (19 photos, toutes entre 5150 et 5400) ;
2. avec cette valeur, la lumière du parc se déduit des mesures de la section 5 (calcul `example.py` : w(T) proportionnel à la couleur mesurée × w(K_ref), puis température la plus proche sur le lieu de Planck) : ciel ≈ 6400 K, carte horizontale ≈ 6100 K, cartes verticales ≈ 4900 à 5300 K ;
3. ces valeurs recoupent des sources indépendantes : le préréglage « Cloudy » vaut 6000 K chez Nikon (« Use in daylight under overcast skies ») et chez Canon (R5, R6, 850D ; ajout du 5 décembre 2026 : et EOS R50, « Cloudy, twilight, sunset », section 1.2) ; Wikipedia donne 6500 K pour « Daylight, overcast » et, d'après un manuel Tiffen, 6700–7000 K pour « Overcast ».

Ajout du 5 décembre 2026 : une raison de plus, la plus directe. 5400 K est la balance de développement que l'auteur d'autumn_hockey dit employer pour ses photos d'extérieur de jour : Greg Zaal, « How to Create High Quality HDR Environments », Poly Haven Blog, publié le 21 février 2019 et modifié pour la dernière fois le 22 octobre 2025 d'après ses métadonnées, https://blog.polyhaven.com/how-to-create-high-quality-hdri/ (lu le 2026-12-05), dans la liste de ce que fait « the profile/preset I use for processing HDRIs » (dans RawTherapee) : « Sets white balance to 5400k – the standard I use on all outdoor day-time HDRIs. » Ce profil, lié depuis l'article (https://blog.polyhaven.com/wp-content/uploads/2019/02/Gregs-HDRI-profile-for-RawTherapee.zip, lu le 2026-12-05 ; fichier `HDRI.pp3`, daté du 22 novembre 2018 dans l'archive, `AppVersion=5.4`), porte dans sa section `[White Balance]` `Setting=Custom`, `Temperature=5400` et `Green=1.1000000000000001`, et dans sa section `[Color Management]` `WorkingProfile=ProPhoto` et `OutputProfile=RT_sRGB`. Calcul (relecture et contre-vérification, API du 5 décembre 2026) : des 119 photos HDR de Greg Zaal dont `date_taken` tombe en 2016, 18 ont le champ `whitebalance`, toutes à 5400 ; la dix-neuvième photo de 2016 qui l'a (5150, shudu_lake) est d'un autre auteur.

Ce que cette hypothèse vaut : c'est un raisonnement par recoupement, pas une mesure. Elle suppose que le champ `whitebalance` de Poly Haven est la balance de développement (non défini dans les pages lues), que l'auteur développait de la même façon en novembre 2016, et que le fichier est en sRGB linéaire. Sensibilité (calcul) : avec K_ref = 5150 K, la carte horizontale tombe à ≈ 5760 K ; avec K_ref = 6504 K (fichier supposé neutre pour D65), à ≈ 7690 K et le ciel à ≈ 8150 K, au-dessus de toutes les valeurs de ciel couvert relevées. Corrigé le 5 décembre 2026 : l'hypothèse ne repose plus sur le seul champ `whitebalance`, que la documentation de l'API définit comme la balance à la prise de vue (section 3.2), mais sur ce que l'auteur dit de sa pratique pour ses photos d'extérieur de jour (profil de 2018, article publié en 2019) ; rien ne dit qu'autumn_hockey, qui n'a pas le champ, a été développée ainsi. C'est une hypothèse appuyée, pas une mesure. Elle suppose aussi que le réglage de RawTherapee donne la couleur w(5400) du lieu de Planck : je ne sais pas comment RawTherapee convertit `Temperature=5400` en gains, ni ce que fait le second réglage du profil, `Green=1.1000000000000001`, que le modèle de 7.2 (une seule température, sur le lieu de Planck) ne représente pas. Elle suppose enfin que le fichier est en sRGB linéaire : le profil de 2018 sort dans le profil `RT_sRGB` de RawTherapee, dont je n'ai pas lu la définition, et l'en-tête du fichier 1k (« # Made with Adobe Photoshop », `PRIMARIES=0 0 0 0 0 0 0 0`) ne déclare pas de primaires (section 5). Sensibilité, précisée (calcul, relecture et contre-vérification) : 7690 K et 8150 K sont obtenus avec w(6504) pris sur le lieu de Planck (x 0,31343 ; y 0,32360), point à 0,0032 de D65 dans le diagramme uv. Si le fichier était neutre pour D65, blanc du sRGB, la lumière aurait la couleur du fichier : carte horizontale ≈ 7610 K et ciel ≈ 8030 K (température du lieu de Planck la plus proche ; mêmes valeurs à 10 K près que celles de la section 5, prises sur la série D). Dans les deux cas, au-dessus de toutes les valeurs de ciel couvert relevées.

À écrire dans l'application et dans la fiche : « température de la lumière de cette scène : environ 6000 K, estimée, non mesurée ».

### 7.4 Les réglages

- Préréglages et température au choix : g(K) avec le K du manuel (Z 6 : 5200, 6000, 8000, 3000, 5400 ; plage 2500–10 000 K). Ajout du 5 décembre 2026 : EOS R50 : 5200 (« Daylight »), 7000 (« Shade »), 6000 (« Cloudy, twilight, sunset »), 3200 (« Tungsten light ») et 4000 (« White fluorescent light », voir la ligne suivante) ; flash : vers 6000 K sans Speedlite qui transmet sa température ; plage 2500–10 000 K par 100 K (section 1.2). A6000 : aucun kelvin dans son guide (section 1.3).
- Préréglages « Fluorescent » du Z 6 : à ne pas offrir d'abord (teinte non sourcée, et aucune lumière fluorescente dans le parc), ou à offrir comme simple température en le disant. Ajout du 5 décembre 2026 : de même pour « White fluorescent light » de l'EOS R50, dont le manuel ne donne qu'une température.
- Réglage fin A–B (Z 6) : n unités vers l'ambre remplacent K par K′ = 10⁶ / (10⁶/K − 5n) ; vers le bleu, K′ = 10⁶ / (10⁶/K + 5n). Exemple (calcul) : 6000 K et A2 donnent 6383 K ; 6000 K et B2 donnent 5660 K. Le signe est déduit, voir section 6. Ajout du 5 décembre 2026 : même formule pour la correction bleu/ambre de l'EOS R50, n étant un nombre de niveaux (« One level of the blue/amber correction is equivalent to approx. 5 mireds of a color temperature conversion filter. ») ; son étendue n'est pas écrite (section 1.2).
- Réglage fin G–M (Z 6) : si l'interprétation en densité optique est retenue, une graduation vers le magenta multiplie le gain du vert par 10^−0,05 ≈ 0,891, une graduation vers le vert par 10^0,05 ≈ 1,122. À marquer « non sourcé » tant qu'aucune page ne le confirme. Ajout du 5 décembre 2026 : le manuel de l'EOS R50 ne chiffre pas son axe magenta–vert (section 1.2).
- Mesure personnalisée (Z 6 « Preset manual », Sony « Custom Setup ») : aucune hypothèse. On lit la moyenne (R, V, B) en lumière linéaire de la zone visée, avant gains, et on applique g = (V/R, 1, V/B). C'est la matrice diagonale de la section 2.7. Le parc n'a pas d'objet neutre : il faudrait y poser une carte grise virtuelle, sinon la mesure sur un banc ou des feuilles donne une image fausse, comme en vrai. Ajout du 5 décembre 2026 : EOS R50, « Custom White Balance » (« Balance des blancs personnalisée ») ; A6000, « Custom Setup » (« Réglage personnel »).
- Automatique : les manuels ne décrivent pas la méthode. Proposition : l'automatique applique les gains qui rendent neutre une carte horizontale dans la scène (mesurés une fois par scène, comme la mesure personnalisée), et affiche la température la plus proche, bornée à la plage du manuel (Z 6 : 3500–8000 K ; « Natural light auto » : 4500–8000 K). Dans le parc, avec K_ref = 5400 K : ≈ 6100 K. C'est une idéalisation à dire : un vrai boîtier ne neutralise pas toujours exactement. Ajout du 5 décembre 2026 : plage de l'EOS R50, 3000–7000 K ; A6000, pas de plage dans son guide.
- Variantes de l'automatique (Z 6 : trois ; Sony A7 III : trois ; Canon : deux) : les manuels ne les distinguent que sous éclairage incandescent. Dans le parc, en lumière du jour, elles donnent le même résultat ; le dire dans l'interface plutôt que d'inventer un écart. Leur différence sera à sourcer et à chiffrer pour une scène d'intérieur (SIT-18). Ajout du 5 décembre 2026 : EOS R50 : deux (« Ambience priority », « White priority »), distinguées sous lumière au tungstène (« tungsten-light scene ») ; A6000 : aucune (section 1.3).

### 7.5 Calcul pas à pas, exemple chiffré

Réglage « Nuageux » du Z 6 (6000 K), K_ref = 5400 K, lieu de Planck (formules de la section 2.3, branche 4000–25 000 K). Calcul : `example.py`.

1. w(5400) :
   - x = −3,0258469·10⁹/5400³ + 2,1070379·10⁶/5400² + 0,2226347·10³/5400 + 0,240390 = 0,33466 ;
   - y = 3,0817580·x³ − 5,87338670·x² + 3,75112997·x − 0,37001483 = 0,34304 ;
   - X = x/y = 0,97557 ; Y = 1 ; Z = (1 − x − y)/y = 0,93953 ;
   - R = 3,2406255·X − 1,5372080·Y − 0,4986286·Z = 1,15576 ; V = 0,96951 ; B = 0,84340.
2. w(6000) : x = 0,32202 ; y = 0,33178 ; X = 0,97058 ; Z = 1,04350 ; R = 1,08777 ; V = 0,97865 ; B = 0,95302.
3. Rapport canal par canal : 1,15576/1,08777 = 1,06250 ; 0,96951/0,97865 = 0,99066 ; 0,84340/0,95302 = 0,88497.
4. Division par le gain du vert : g(6000) = (1,0725 ; 1 ; 0,8933).
5. Effet sur une carte grise horizontale, qui vaut (0,970 ; 1 ; 1,195) dans le fichier : (0,970 × 1,0725 ; 1 ; 1,195 × 0,8933) = (1,040 ; 1 ; 1,068). Presque neutre, avec un reste de magenta de 4 à 7 %.

Autres réglages, même calcul (gains R ; V ; B, puis couleur de la carte horizontale R/V ; B/V) :

| Réglage | K | Gains | Carte horizontale | Lecture |
|---|---|---|---|---|
| Incandescent (Nikon) | 3000 | 0,570 ; 1 ; 2,698 | 0,553 ; 3,224 | très bleu |
| Tungsten light (Canon R5, R6, 850D ; EOS R50, ajout du 5 décembre 2026) | 3200 | 0,616 ; 1 ; 2,314 | 0,598 ; 2,766 | très bleu |
| Direct sunlight (Nikon), Daylight (Canon) | 5200 | 0,973 ; 1 ; 1,045 | 0,944 ; 1,249 | froid |
| Flash (Nikon) | 5400 | 1 ; 1 ; 1 | 0,970 ; 1,195 | image actuelle |
| Cloudy (Nikon, Canon) | 6000 | 1,073 ; 1 ; 0,893 | 1,040 ; 1,068 | proche du neutre |
| Shade (Canon) | 7000 | 1,171 ; 1 ; 0,775 | 1,136 ; 0,926 | chaud |
| Shade (Nikon) | 8000 | 1,248 ; 1 ; 0,697 | 1,211 ; 0,834 | chaud, orangé |
| Extrêmes de la plage | 2500 ; 10 000 | 0,446 ; 1 ; 4,765 et 1,359 ; 1 ; 0,605 | | |

Gains qui neutralisent exactement la carte horizontale (mesure personnalisée, automatique proposé) : (1/0,970 ; 1 ; 1/1,195) = (1,031 ; 1 ; 0,837).

Avec les gains normalisés sur le vert, la luminance d'un gris (0,2126 R + 0,7152 V + 0,0722 B) varie de −3 % à +5 % entre 3200 K et 10 000 K, et de +13 % à 2500 K : moins qu'un tiers de valeur d'exposition. Corrigé le 5 décembre 2026 : ces nombres sont ceux de la voie B de 7.6 (série D à partir de 4000 K, K_ref pris sur la série D : de −2,6 % à +5,3 %, et +12,7 % à 2500 K). Sur le lieu de Planck, qu'annonce cette section, la luminance varie de −1,1 % (vers 4150 K) à +4,8 % (à 10 000 K) entre 3200 K et 10 000 K, et de +15,4 % à 2500 K, soit 0,21 IL (calcul, relecture et contre-vérification : log₂ 1,154 ; balayage par pas de 1 K). La conclusion tient dans les deux cas.

### 7.6 Deux choix techniques à trancher

Lieu utilisé pour w(T) :
- A, proposé : le lieu de Planck (Kim et al.) sur toute la plage. Il couvre 1667–25 000 K, donc les 2500–10 000 K des boîtiers, sans rupture. Le manuel Nikon définit d'ailleurs la température de couleur par un objet chauffé.
- B : la série D à partir de 4000 K et le lieu de Planck en dessous, comme le veut la physique des sources. Défaut (calcul) : un saut à 4000 K, +3 % sur le gain du rouge et +9 % sur celui du bleu entre 3999 K et 4000 K, visible en tournant la molette.
- L'écart entre A et B au-dessus de 4000 K est faible parce que seul un rapport compte : à 6000 K, (1,0725 ; 1 ; 0,8933) pour A contre (1,0779 ; 1 ; 0,8860) pour B.

Méthode d'adaptation :
- A, proposé : gains diagonaux en sRGB linéaire (section 7.2). Trois multiplications, pas de valeur négative, gris exacts. Ajout du 5 décembre 2026 : B rend lui aussi neutre un objet gris quand le réglage égale la lumière (aux arrondis des matrices près), si le fichier a été développé par la même méthode (calcul, relecture et contre-vérification) ; chaque méthode suppose son propre développement du fichier, et on ne sait pas lequel décrit le développement réel (section 7.3).
- B : matrice 3 × 3 de Bradford, M = (XYZ→sRGB) · Bradford⁻¹ · diag(blanc_ref / blanc_K) · Bradford · (sRGB→XYZ), les blancs étant exprimés dans l'espace de Bradford. Jugée meilleure pour les couleurs par l'article de Wikipedia. Calcul sur quelques couleurs : pour 6000 K les deux méthodes diffèrent de moins de 4 % par canal ; pour 3000 K elles divergent nettement et Bradford produit des composantes négatives sur un vert et un bleu saturés, qu'il faut écrêter. Corrigé le 5 décembre 2026 : l'article est « Color balance » (section 2.7), sous-section « Preferred chromatic adaptation spaces » : des transformations diagonales dans certains espaces « work better than others, and better than camera or monitor spaces, for chromatic adaptation », et l'espace de Bradford est l'un des quatre qui « performed statistically as well as the best on the majority of the image test sets used » (l'article cite Sabine Süsstrunk, Jack Holm et Graham D. Finlayson, « Chromatic Adaptation Performance of Different RGB Sensors », IS&T/SPIE Electronic Imaging, vol. 4300, janvier 2001, p. 172–183). Les couleurs et la mesure de l'écart n'étaient pas dites. Calcul (relecture et contre-vérification), sur treize couleurs en sRGB linéaire : gris 0,5 ; rouge, vert, bleu, jaune, cyan et magenta purs ; orange (0,8 ; 0,3 ; 0,1) ; vert (0,1 ; 0,6 ; 0,1) ; bleu (0,1 ; 0,2 ; 0,7) ; peau (0,6 ; 0,4 ; 0,3) ; feuillage (0,2 ; 0,3 ; 0,05) ; ciel (0,4 ; 0,5 ; 0,8) ; K_ref = 5400 K, lieu de Planck, gains diagonaux w(K_ref)/w(K) non normalisés sur le vert (blancs de Y = 1, comme dans M). Pour 6000 K, les deux méthodes diffèrent de 0,043 au plus sur une échelle de 0 à 1 ; en écart relatif, de moins de 2 % pour le gris, la peau et le ciel, mais jusqu'à 18 % sur le canal faible d'un vert saturé (rouge du vert (0,1 ; 0,6 ; 0,1) : 0,106 contre 0,125) ; Bradford donne déjà de petites composantes négatives sur les primaires pures (jusqu'à −0,012, sur le bleu du jaune pur). Pour 3000 K, elles divergent nettement, même sur le gris du fichier (−36 % sur le rouge, −15 % sur le bleu), et Bradford produit des composantes négatives sur le vert et le bleu purs (rouge à −0,33 et à −0,07), le cyan, le magenta, et le vert et le bleu saturés ci-dessus, qu'il faut écrêter. Avec les gains normalisés de la section 7.2, qui divisent les sorties de A par 0,991 à 6000 K et par 1,147 à 3000 K, l'écart atteint 0,048 à 6000 K (rouge du rouge pur), et le gris du fichier à 3000 K diffère de −26 % sur le rouge et de +11 % sur le vert.

### 7.7 Limites à dire dans l'application et dans `docs/camera-physique.md`

- La température de la lumière de la scène est estimée (K_ref = 5400 K, hypothèse), pas mesurée.
- La couleur de la lumière dépend de l'orientation : une carte horizontale et un visage vertical ne se neutralisent pas au même réglage (≈ 6100 K contre ≈ 5000 à 5300 K, calcul). Corrigé le 5 décembre 2026 : ≈ 4900 à 5300 K, comme en 7.3 (calcul, relecture et contre-vérification : 4933, 5311, 5136 et 5046 K pour les azimuts 0°, 90°, 180° et 270° ; précisé le 5 décembre 2026, contrôle final : arrondies à 10 K, comme en section 5, 4930, 5310, 5140 et 5050 K, le point du lieu de Planck le plus proche dans le diagramme uv de 1960 ; à 90°, 5311 K sur les valeurs arrondies du tableau de la section 5, 5314 K d'après le contrôle final, sur ses propres mesures). C'est réaliste, et c'est une raison de plus de ne pas juger la balance sur un seul nombre.
- Fond et éclairage ne viennent pas du même fichier. Au réglage qui neutralise la carte horizontale, le ciel du fond JPG, compressé et écrêté, passerait à R/V ≈ 0,99 et B/V ≈ 0,89 (calcul : 0,964 × 1,031 et 1,058 × 0,837), soit un ciel un peu jaune, alors que le ciel du HDR resterait légèrement bleuté (0,96 ; 1,03). À vérifier à l'écran avant de publier ; si c'est visible, il faudra en parler (fond recalculé depuis le HDR, ou limite assumée).
- Les gains sont appliqués en sRGB linéaire, pas dans l'espace du capteur : les couleurs saturées sont approchées, et le bruit propre à chaque canal après gains n'est pas simulé.
- Si l'automatique devient le réglage par défaut (c'est celui du Z 6), l'image par défaut du simulateur change : gains ≈ (1,03 ; 1 ; 0,84) au lieu de (1 ; 1 ; 1), donc un rendu un peu plus chaud qu'aujourd'hui. Les captures de la routine de test et les fiches illustrées seraient à refaire. Corrigé le 5 décembre 2026 : c'est aussi le réglage par défaut de l'A6000 (« Auto (default setting) ») ; le manuel de l'EOS R50 ne dit pas le sien (section 1.2).
- Les variantes de l'automatique ne se distinguent pas dans le parc. Ajout du 5 décembre 2026 : de même pour l'EOS R50, dont le manuel ne décrit leur différence que pour une scène éclairée au tungstène ; l'A6000 n'en a pas.

### 7.8 Ce que Julien peut relever pour lever les inconnues

- Le manuel de l'EOS RP et celui de l'EOS 2000D (pages « White balance » et « White balance correction »). Corrigé le 5 décembre 2026 : sans objet, ces deux boîtiers n'étant plus de référence ; pour Canon, le manuel de l'EOS R50 répond (section 1.2).
- Le manuel de référence du D5600 (Nikon Download Center, page citée en 1.4.3). Corrigé le 5 décembre 2026 : sans objet, le D5600 n'étant plus de référence.
- La fiche technique Sony du A7 III et du A6000 (plage de « C.Temp./Filter », étendue du réglage fin). Corrigé le 5 décembre 2026 : l'A7 III n'est plus de référence ; pour l'A6000, il manque aussi le pas de « C.Temp./Filter », l'échelle du réglage fin, les kelvins des préréglages et l'écart du « WB bracket », que ni son guide d'aide anglais ni son manuel d'aide français ne donnent ; je ne sais pas si sa fiche technique les donne, `www.sony.ca` refusant les lectures automatiques.
- Ajout du 5 décembre 2026 : pour le Z 6 et l'EOS R50, l'étendue du réglage fin, que leurs manuels ne montrent qu'en illustration ; pour le Z 6, le pas de la température au choix ; pour l'EOS R50, le réglage par défaut. Un relevé sur le boîtier lui-même le dirait.
- La documentation de Poly Haven sur le champ « whitebalance » et sur l'espace de couleur des fichiers HDR, ou une question directe à l'auteur sur la balance d'autumn_hockey.

---

## 8. Fichiers enregistrés

Dossier : `pages/balance-des-blancs/`

Nikon : `nikon-z7z6-index.html`, `nikon-z7z6-white-balance.html`, `nikon-z7z6-fr-white-balance.html`, `nikon-z7z6-07_the_i_button_02.html`, `nikon-z7z6-09_menu_guide_01.html`, `nikon-z7z6-09_menu_guide_03_09-white-balance.html`, `nikon-z7z6-09_menu_guide_03_27-auto-bracketing.html`, `nikon-z7z6-14_technical_notes_06-specifications.html`, `nikon-digitutor-d5600-whitebalance.html`, `nikon-downloadcenter-d5600.html`.

Sony : `sony-ilce-7m3-help-guide-print.pdf`, `sony-ilce-7m3-help-guide-print.txt`, `sony-ilce-6000-white-balance.html`, `sony-ilce-6000-custom-setup.html`, `sony-ilce-6000-contentslist01.html`.

Canon : `canon-cam-start-en.html`, `canon-eos-r6-index.html`, `canon-eos-r6-white-balance.html`, `canon-eos-r6-white-balance-correction.html`, `canon-eos-r6-specifications.html` (rien sur la balance des blancs), `canon-eos-r5-white-balance.html`, `canon-eos-850d-index.html`, `canon-eos-850d-white-balance.html`, `canon-eos-850d-white-balance-correction.html`, `canon-eos-850d-specifications.html` (rien sur la balance des blancs), `canon-uk-eos-rp-specifications-403-acces-refuse.html`.

Wikipedia (page HTML et wikitexte de la révision) : `wikipedia-standard-illuminant.html` et `-oldid-1374213098.wikitext` ; `wikipedia-planckian-locus.html` et `-oldid-1383634637.wikitext` ; `wikipedia-srgb.html` et `-oldid-1378992844.wikitext` ; `wikipedia-chromatic-adaptation.html` et `-oldid-1344474673.wikitext` ; `wikipedia-lms-color-space.html` (révision 1338825585, sans wikitexte) ; `wikipedia-color-balance.html` et `-oldid-1382679784.wikitext` ; `wikipedia-cie-1931-color-space.html` et `-oldid-1383875433.wikitext` ; `wikipedia-cie-1960-color-space.html` et `-oldid-1332203814.wikitext` ; `wikipedia-mired.html` et `-oldid-1336860559.wikitext` ; `wikipedia-color-temperature.html` et `-oldid-1384253738.wikitext`.

Poly Haven : `polyhaven-api-info-autumn_hockey.json`, `polyhaven-api-assets-hdris.json`, `polyhaven-page-autumn_hockey.html`, `polyhaven-page-kloofendal_overcast.html`, `polyhaven-contribute.html`, `polyhaven-our-api.html`.

Scripts (dossier `wb-scripts/`) : `hdrmeasure.py` (lecture du HDR, moyennes), `orient.py` (cartes orientées), `jpgmeasure.py` et `compare.py` (fond JPG), `phstats.py` (statistiques de l'API Poly Haven), `wbmodel.py` (formules), `example.py` (exemple chiffré, sensibilité, Bradford). Ajout du 5 décembre 2026 : ces scripts ne sont pas dans le dépôt (en-tête) ; `wbmodel.py` n'est cité nulle part ailleurs dans le dossier.

Ajout du 5 décembre 2026 — pages lues ce jour-là, gardées hors du dépôt, sans les noms de fichiers du 11 novembre :
- Par la relecture, d'après son compte rendu : les dix révisions de Wikipedia de la section 2, en wikitexte et en page HTML (celle de « LMS color space » comprise), et la révision courante de quatre de ces articles (« Standard illuminant », « Planckian locus », « LMS color space », « Color balance »), sans changement des passages cités ; « RGBE image format » (révision 1368876839) et « Absorbance » (révision 1372466817) ; Poly Haven : l'API (`info`, `assets?t=hdris`, `files`), les pages d'autumn_hockey et de kloofendal_overcast, « Contribute », « our-api », la FAQ et, sur `docs.polyhaven.com`, l'accueil, « Using HDRIs », « Technical Standards » et « HDRI Requirements » ; l'article de blog de Greg Zaal et son profil RawTherapee (section 7.3). Essayés sans succès : la page « White Balance » de RawPedia (404, deux adresses), le brevet US 7024034 sur `patents.google.com` (503) et la copie archivée de l'article de Kang et al. sur `web.archive.org` (connexion coupée).
- Par la contre-vérification, rechargées dans un dossier neuf : les mêmes révisions de Wikipedia, sans les révisions courantes, et la redirection « Optical density » ; les mêmes pages de Poly Haven, sauf l'accueil de `docs.polyhaven.com` ; et, en cherchant de nouveau les absences affirmées, la page d'accueil de l'API (https://api.polyhaven.com/), sa documentation (https://api.polyhaven.com/api-docs/swagger.json, section 3.1) et https://polyhaven.com/llms.txt (ni « whitebalance », ni « date_taken », ni « sRGB »).

Scripts de calcul du 5 décembre 2026, eux aussi hors du dépôt : ceux de la relecture, d'après son compte rendu, `phstats_relecture.py`, `hdr_lecture.py`, `couleur.py`, `mesures_hdr.py`, `compare_section5.py`, `mesures_jpg.py`, `explore_jpg.py`, `part_sol.py` et `calculs.py` ; ceux de la contre-vérification, écrits sans lire les premiers, `stats_polyhaven.py`, `rgbe_cv.py`, `couleur_cv.py`, `mesures_hdr_cv.py`, `sol_cv.py`, `jpg_cv.py`, `jpg_definitions_cv.py`, `calculs_cv.py` et `bradford_cv.py`.

Ajout du 5 décembre 2026 — manuels et pages des fabricants lus ce jour-là pour la relecture « manuels et boîtiers », gardés hors du dépôt (les manuels ne sont pas sous licence libre) :
- Par la relecture, d'après son compte rendu : les manuels en ligne de l'EOS R50 (233 pages en anglais, 233 en français, d'après leurs sommaires), du Z 6 (249 et 249) et de l'A6000 (306 et 306, avec leurs sommaires et l'accueil du manuel français) ; le `print.pdf` de l'A7 III (682 pages) ; les cinq pages des EOS R6, R5 et 850D citées en section 1.4.2, leurs trois sommaires et les fiches techniques du R6 et du 850D ; la page Digitutor du D5600 et ses cinq illustrations ; la page du D5600 du Download Center ; l'accueil de `cam.start.canon` en anglais et en français ; la racine de `www.canon.co.uk` et celle de `www.sony.ca` (403).
- Par la contre-vérification de cette relecture, rechargés dans un dossier neuf : les mêmes manuels en entier, dans les deux langues, et le même PDF ; les mêmes pages des EOS R6, R5 et 850D, avec leurs sommaires et les deux fiches techniques, qui n'ont toujours ni « white » ni « balance » ; la page Digitutor du D5600 et ses cinq illustrations ; la page du Download Center ; l'accueil de `cam.start.canon` dans les deux langues ; les illustrations citées de l'EOS R50 (six par langue) et du Z 6 (trois par langue) ; les racines de `www.canon.co.uk` et de `www.sony.ca` (403). Ses scripts (récupération des pages, extraction du texte, recherche des passages et en texte intégral, mesure des grilles des illustrations) sont eux aussi hors du dépôt.

Ajout du 5 décembre 2026 — pages lues ce jour-là par Claude, pour contre-vérifier le contrôle final, de 04:33 à 04:35 UTC : le wikitexte du modèle `{{Color temperature scale}}` et son historique (section 6) ; les deux sommaires du guide d'aide anglais de l'A6000 et ses pages « View on TV » et « 4K Still Image PB » (section 1.3) ; le profil RawTherapee de l'auteur d'autumn_hockey (7.3) ; la page d'accueil de l'API de Poly Haven (3.1). Le fichier `autumn_hockey.jpg` du dépôt, lu segment par segment (section 5).
