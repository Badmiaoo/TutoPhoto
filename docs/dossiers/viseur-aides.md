# Dossier de sources « viseur-aides »

> Dossier de travail, écrit par un agent de Claude dans la nuit du 11 au 12 novembre 2026, pour les six boîtiers de référence d'alors (section 0). **Relu à la source par un second agent pour les sections 1 à 4 seulement** : la vérification indépendante prévue la nuit de la rédaction a été coupée par la limite d'usage ; les sections 1, 3 et 4 ont été relues le 12 novembre 2026, la section 2 le 30 novembre 2026 (paragraphes suivants). Restent à relire à la source par un second agent : la section 0, hors des corrections et des ajouts du 30 novembre 2026 ; la section 5 (horizon virtuel) ; la section 6 (manuels voisins de Canon) ; les sections 7 et 8, hors des points réécrits le 30 novembre 2026. Le compte « 98 citations, 0 absente » du 11 novembre n'a pas été refait. Avant de s'appuyer sur un fait, relire la citation à l'adresse donnée. Les pages brutes citées (`pages/…`) étaient sur la machine de Claude et ne sont pas dans le dépôt : les manuels ne sont pas sous licence libre.
>
> Section 1 (grilles de cadrage) relue à la source le 12 novembre 2026 par l'agent qui a mis en œuvre la version 0.3.56 : pages rechargées aux adresses données, citations retrouvées mot pour mot, illustration du D5600 identique, recherche en texte intégral refaite sur la copie de travail du manuel du Z 6 (« third » n'y apparaît que dans « third-party » et « a third time ») ; rien à corriger. Deux ajouts : la page française du guide de l'A6000 (même adresse avec `/fr/`) répond 404 ; les lignes de l'illustration du D5600 sont mesurées dans `docs/camera-physique.md`.
>
> Sections 3 et 4 (histogramme à la lecture, hautes lumières) relues à la source le 12 novembre 2026 par l'agent qui a mis en œuvre la version 0.3.57 : pages du Z 6, de l'A7 III et de l'A6000 rechargées aux adresses données, pages « f1 », « f3 », « g1 », « g6 », « Defaults » et « Specifications » du Z 6 comprises ; chaque citation de ces deux sections cherchée dans le texte de la page rechargée, toutes retrouvées ; illustrations des pages « RGB histogram » et « Highlights » du Z 6 et de l'affichage « Histogram » de l'A7 III regardées sur la copie enregistrée le 11 novembre ; rien à corriger. La recherche en texte intégral dans les 249 pages du manuel du Z 6 (mots « blink » et « zebra ») n'a pas été refaite : sur la page « Photo Information » relue, « blink » n'apparaît pas. Trois phrases de plus, lues sur ces pages : pour le Z 6, « If the image contains objects with a wide range of brightnesses, the distribution of tones will be relatively even. » et « Histograms can provide a rough idea of overall exposure when bright ambient lighting makes it difficult to see pictures in the display. » ; pour l'A7 III, après la phrase sur les pics de l'histogramme, « You cannot correct such defects using a computer after shooting. Perform exposure compensation before shooting as necessary. » De la section 2, seules les pages « Camera Controls » du Z 6 et « Switching the screen display » de l'A7 III ont été relues. Le reste de la section 2 et les sections 5 à 8 restent à relire.
>
> Section 2 (histogramme en prise de vue) relue à la source le 30 novembre 2026, de 03:28 à 04:10 UTC, par un agent indépendant, au commit b84e322 (version 0.4.30), dans sa propre copie du dépôt, avec ce que dit le manuel du Canon EOS R50, boîtier de référence depuis la version 0.3.79, dans le simulateur depuis la version 0.3.80, de l'histogramme de prise de vue, des zébrures et d'une alerte des zones sous-exposées (ligne 2 de « Après le plan » de `docs/etat-des-travaux.md`) : pages citées rechargées en anglais et en français, avec leurs illustrations ; les 47 passages entre « » de la section retrouvés (45 tels quels, un à l'apostrophe près, une ligne de tableau recomposée) ; recherche en texte intégral refaite dans les 249 pages du manuel du Z 6 et les 306 du guide de l'A6000, en anglais et en français (« zebra » n'apparaît dans aucune page du Z 6 ; « blink », dans le texte d'une seule, sans rapport avec l'exposition, et dans le nom d'une illustration de la page HDR) ; le guide français de l'A6000 trouvé à `https://helpguide.sony.net/mig/Z001924A11/FR/` ; manuel de l'EOS R50 lu en entier dans les deux langues (233 pages chacun). Aucun faux dans la section 2 ; 27 constats, R1 à R27 : 1 faux, hors de la section 2 (le nombre de pages du `print.pdf` de l'A7 III), 7 imprécis, 3 de forme, 16 manques.
>
> Ces constats et les textes proposés par la relecture ont été contre-vérifiés à la source le même jour, de 04:12 UTC à l'écriture de cet en-tête, vers 05:04 UTC, au commit 205efa7 (version 0.4.30), par un second agent, qui n'avait écrit ni le dossier ni sa relecture : pages rechargées dans un dossier neuf (1 792 requêtes, de 04:15 à 04:23 UTC, 1 790 en code 200 et 2 en 404, l'adresse `/fr/` du guide de l'A6000 et sa page d'accueil), dont les trois manuels de référence en entier dans les deux langues ; les 173 passages entre « » des constats et des textes proposés cherchés dans le texte de leur page rechargée, tous retrouvés (157 tels quels, 15 en sautant les icônes, un avec sa coupe « […] ») ; les 47 passages de la section 2 retrouvés de même (45 tels quels, un à l'apostrophe près, une ligne de tableau recomposée) ; chaque absence cherchée de nouveau en texte intégral sur les manuels entiers ; les illustrations regardées, et mesurées par script quand une description en dépend. 25 constats tiennent, 2 en partie, aucun n'est réfuté. R8 en partie : la page d8 dit qu'une icône s'affiche quand d8 est sur « Off », la page des écrans nomme un « Live view preview indicator », aucune page ne dit que c'est la même chose. R11 en partie : sur l'illustration `p_histogram.png` de l'A7 III, la seconde photo est plus claire et son histogramme décalé vers la droite, non plus sombre et tassé à gauche comme le décrivait la relecture ; et la page ne dit pas que ses deux suites du bouton DISP sont celles des réglages par défaut. Les corrections et les textes nouveaux qui tiennent sont écrits dans ce dossier, avec la date de lecture de leurs pages, aux commits 672e27b (sections 2 et 4) et ec7e926 (sections 0, 7, 8 et 9), puis, au commit 272fa5a, dans cet en-tête, avec une phrase de 4.2 sur « IRE ». Ils ont été relus par le contrôle final de la version 0.4.30, au commit 7175a4f, par un agent qui n'avait rien écrit de la version, le 30 novembre 2026 de 05:16 à 05:31 UTC, puis, après un arrêt par la limite d'usage, le 5 décembre 2026 de 01:25 à 01:47 UTC, d'après son compte rendu : les passages entre « » ajoutés ou changés retrouvés sur leur page, les absences cherchées de nouveau en texte intégral, les illustrations décrites regardées ; aucun point bloquant ; ses constats, contre-vérifiés par Claude, sont corrigés le 5 décembre 2026 sans lecture nouvelle des pages : trois ajouts du 30 novembre sans leur marque de date (2.1, 4.2), et la date du choix des boîtiers de référence, la version 0.3.79 (`CHANGELOG.md`, section 0.4.30).

Aides affichées dans le viseur et à la lecture : grilles de cadrage, histogramme en prise de vue, histogramme à la lecture, hautes lumières (lecture et prise de vue), horizon virtuel. Notions du référentiel : CMP-02 (tiers, centre, symétrie ; simulateur « Grilles superposables »), CMP-04 (horizon ; « Rotation du cadre et niveau »), MES-06 (histogramme ; « Histogramme en direct et après la prise, relié aux zones de l'image »), MES-07 (alertes de surexposition et zébras ; « Alerte à la lecture ; zébras en visée, selon le boîtier », brique réécrite à la version 0.3.91 ; « Clignotement et zébras réglables » avant).

- Date de lecture des pages : 2026-11-11 (UTC, `date -u +%F`), sauf pour ce qui est marqué « ajout du 30 novembre 2026 », « corrigé », « complété », « précisé » ou « réécrit le 30 novembre 2026 », et pour les sous-sections 2.5 et 4.3 : pages lues le 2026-11-30.
- Pages brutes : `pages/viseur-aides/` (les noms de fichiers cités plus bas sont dans ce dossier). Celles du 30 novembre 2026 sont gardées hors du dépôt par la relecture et par la contre-vérification, sans ces noms de fichiers (section 9) ; pour les ajouts de ce jour-là, une source est donnée par son adresse.
- Contrôle des citations : `va-scripts/quotes.py` cherche chaque citation dans le texte de la page enregistrée (espaces normalisés) ; 98 citations, 0 absente.
- Rien n'est écrit de mémoire. Ce qu'une page ne dit pas est noté « le manuel ne le dit pas » ; ce que je n'ai pas pu lire est noté « Je ne sais pas ».
- Une illustration n'est pas un texte : quand je décris une image du manuel, je l'écris (« illustration »), avec le fichier de l'image (pour les ajouts du 30 novembre 2026, son adresse ou son nom sur le site).

## 0. Manuels trouvés, manuels introuvables

| Boîtier | Manuel officiel sur un hôte autorisé | État |
|---|---|---|
| Nikon Z 6 | Nikon, « Z 7/Z 6 Online Manual », `https://onlinemanual.nikonimglib.com/z7_z6/en/` (et `/fr/`) | Lu. Copie de travail des 249 pages du manuel anglais dans `z6-manuel-complet/`, pour les recherches en texte intégral. La page ne porte pas de date ; le manuel couvre le microprogramme « C » 3.30 (`z6-15_changes_made_via_firmware_updates_02.html`). |
| Sony A7 III (ILCE-7M3) | Sony, « Help Guide », `https://helpguide.sony.net/ilc/1720/v1/en/` (et `/fr/`), numéro de manuel 4-732-947-18(2), « Copyright 2018 Sony Corporation » | Lu (pages HTML et `print.pdf`, fichier `a7iii-print.pdf` ; 683 pages relevées le 11 novembre 2026). Corrigé le 30 novembre 2026 : le fichier servi ce jour-là, daté du 3 février 2026 par le serveur, a 682 pages (`pdfinfo`, `pypdf`) ; je ne sais pas si c'était le même fichier le 11 novembre. Les numéros de page cités en section 2 tiennent. |
| Canon EOS RP | Aucun | Introuvable. `cam.start.canon` ne liste pas l'EOS RP (liste des modèles dans `canon-top_common.js` : EOS-1D X Mark III, 850D, R5, R6, M50 Mark II, R3, R7, R10, R6 Mark II, R50, R8, R100, R5 Mark II, R1, R50 V, etc.). `www.canon.co.uk` répond « Access Denied » (403, `canon-uk-eos-rp-refus.html`). `www.dpreview.com` répond 403 (page de contrôle « Just a moment... »), non lu. |
| Nikon D5600 | Pas de manuel lisible ; une page Nikon « Digitutor » | Le « Download Center » liste « Reference Manual, English, 21.39 MB » (`nikon-dc-d5600.html`, `https://downloadcenter.nikonimglib.com/en/products/351/D5600.html`), mais le téléchargement passe par `crossgate.nikonimglib.com`, hôte non autorisé (refus 403 du proxy). `https://onlinemanual.nikonimglib.com/d5600/en/` répond 404. Seule page officielle lue : Digitutor, grille en visée écran (voir 1.4). |
| Sony A6000 (ILCE-6000) | Sony, « Help Guide », `https://helpguide.sony.net/gbmig/45349331/v1/en/`, numéro de manuel 4-534-933-11(2), « Copyright 2014 Sony Corporation ». Version française (ajout du 30 novembre 2026) : « Manuel d'aide », `https://helpguide.sony.net/mig/Z001924A11/FR/`, numéro de manuel 4-534-933-21(1), « Copyright 2014 Sony Corporation », 306 pages listées par ses deux sommaires ; `https://helpguide.sony.net/gbmig/45349331/v1/fr/` répond 404 | Lu (pages HTML). Attention : `https://helpguide.sony.net/ilc/1410/v1/en/` est le guide de l'ILCA-77M2, pas de l'A6000. Le 30 novembre 2026 : les 306 pages en anglais et les 306 du « Manuel d'aide » français lues pour les sections 2, 4.2 et 4.3. |
| Canon EOS 2000D | Aucun | Introuvable : absent de la liste de `cam.start.canon` ; `www.canon.co.uk` refuse la lecture. |
| Canon EOS R50 | Canon, « Advanced User Guide » (titre des pages : « Product Manual »), `https://cam.start.canon/en/C011/manual/html/` ; en français « Guide d'utilisation avancée », même adresse avec `/fr/` ; « These operating instructions are for the EOS R50 with firmware ver. 1.5.0 or later installed. » ; pied des pages « © CANON INC. 2026 » | Ligne ajoutée le 30 novembre 2026. Lu en entier ce jour-là (233 pages en anglais, 233 en français, d'après le sommaire `js/contents.json` et les liens des pages), pour les sections 2.5, 4.2 et 4.3. Boîtier de référence depuis la version 0.3.79, dans le simulateur depuis la version 0.3.80. |

Ajout du 30 novembre 2026 : les boîtiers de référence sont aujourd'hui le Nikon Z 6, le Sony A6000 et le Canon EOS R50, choisis à la version 0.3.79 et seuls boîtiers du simulateur depuis la version 0.3.80, qui a retiré le Nikon D5600, le Sony A7 III, le Canon EOS RP et l'EOS 2000D (`app/src/camera/bodies.ts`, l. 4 ; `CHANGELOG.md`, sections 0.3.79 et 0.3.80). Ce dossier a été écrit le 11 novembre 2026 pour les six boîtiers d'alors : dans toutes ses sections, les passages des autres boîtiers restent, pour ce qu'ils sourcent.

Pour Canon, j'ai lu deux manuels voisins sur `cam.start.canon` (EOS R6 et EOS 850D). Ce ne sont ni l'EOS RP ni l'EOS 2000D : ils ne sourcent rien pour ces deux boîtiers. Ils sont en section 6, à part.

## 1. Grilles de cadrage

### 1.1 Nikon Z 6

Source A — Nikon, « Z 7/Z 6 Online Manual », page « d9: Framing Grid Display », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_05_d09.html`, fichier `z6-09_menu_guide_05_d09.html`.
- Nom exact du réglage : « d9: Framing Grid Display » (groupe « d: Shooting/display » des réglages personnalisés, menu « Custom Settings »).
- Citation (texte complet de la page) : « Choose On to display a grid for reference when framing shots. »
- Le manuel ne décrit pas la grille : ni nombre de lignes, ni choix de type. Recherche en texte intégral sur les 249 pages (`z6-manuel-complet/`) : aucune mention de tiers, de « 3×3 » ou de « 4×4 », aucune illustration de la grille.

Source B — version française, « d9 : Affichage du quadrillage », `https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_05_d09.html`, fichier `z6-fr-09_menu_guide_05_d09.html`.
- Citation : « Choisissez Activé pour afficher un quadrillage de référence lors du cadrage des images. »

Source C — « Defaults », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_01.html`, fichier `z6-09_menu_guide_01.html`.
- Réglage par défaut : ligne « d9 / Framing grid display / Off » du tableau « Custom Settings Menu Defaults ».

Source D — « f2: Custom Control Assignment », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_05_f02.html`, fichier `z6-09_menu_guide_05_f02.html`.
- La grille peut être attribuée à une commande : « Framing grid display » : « Press the control to turn the framing grid display on or off. »

### 1.2 Sony A7 III

Source — Sony, « Help Guide » ILCE-7M3, page « Grid Line », `https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001653165.html`, fichier `a7iii-grid-line-TP0001653165.html` (même texte dans `a7iii-print.pdf`, page 308).
- Nom exact : « Grid Line », chemin « MENU → (Camera Settings2) → [Grid Line] → desired setting ».
- Citation : « Sets whether the grid line is displayed or not. The grid line will help you to adjust the composition of images. »
- Types proposés, avec le texte du manuel :
  - « Rule of 3rds Grid » : « Place main subjects close to one of the grid lines that divide the image into thirds for a well-balanced composition. »
  - « Square Grid » : « Square grids make it easier to confirm the horizontal level of your composition. »
  - « Diag. + Square Grid » : « Place a subject on the diagonal line to express an uplifting and powerful feeling. »
  - « Off » : « Does not display the grid line. »
- La page n'a pas d'illustration des grilles et ne donne ni le nombre de cases de « Square Grid » ni le tracé des diagonales. Elle ne marque pas de réglage par défaut.

Version française — « Quadrillage », `https://helpguide.sony.net/ilc/1720/v1/fr/contents/TP0001663039.html`, fichier `a7iii-fr-grid-line-TP0001663039.html`.
- Noms français : « Quadrillage » ; « Grille règle des tiers », « Grille carrée », « Diag. + Grille carrée », « OFF ».
- Citation : « Active/désactive l'affichage du quadrillage. Le quadrillage vous aide à ajuster la composition des images. »

### 1.3 Sony A6000

Source — Sony, « Help Guide » ILCE-6000, page « Grid Line », `https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000518347.html`, fichier `a6000-grid-line-TP0000518347.html`.
- Nom exact : « Grid Line », chemin « MENU → (Custom Settings) → [Grid Line] → desired setting ».
- Mêmes trois types et mêmes textes que l'A7 III : « Rule of 3rds Grid », « Square Grid », « Diag. + Square Grid ».
- Réglage par défaut donné : « Off (default setting): Does not display the grid line. »

### 1.4 Nikon D5600

Source — Nikon, « Digitutor », D5600, page « Framing Grid (Live View) », `https://imaging.nikon.com/imaging/support/digitutor/d5600/functions/framing_grid_liveview.html`, fichier `d5600-digitutor-framing-grid-liveview.html` (pied de page « © 2025 Nikon Corporation »). C'est une page d'aide de Nikon, pas le manuel.
- Citation : « To start live view, rotate the live view switch during viewfinder photography. » ; la page ajoute qu'une commande (icône non rendue en texte) fait défiler les affichages, dont les légendes sont : « Show detailed photo indicators », « Show movie indicators », « Hide indicators », « Framing grid », « Show basic photo indicators ».
- Illustration « Framing grid » (`d5600-digitutor-img-framing_grid-04.jpg`) : trois lignes verticales et trois lignes horizontales, soit seize cases. C'est ma lecture de l'image ; le texte ne donne pas ce nombre.
- Grille dans le viseur optique du D5600 : Je ne sais pas (manuel non lisible).

### 1.5 Canon EOS RP, Canon EOS 2000D

Je ne sais pas : aucun manuel lisible sur les hôtes autorisés. Voir la section 6 pour deux manuels voisins.

## 2. Histogramme en prise de vue

Ajout du 30 novembre 2026 : boîtiers de référence depuis la version 0.3.79, seuls boîtiers du simulateur depuis la version 0.3.80, Nikon Z 6 (2.1), Sony A6000 (2.3) et Canon EOS R50 (2.5). L'A7 III (2.2), le D5600, l'EOS RP et l'EOS 2000D (2.4) n'en sont plus ; ce qui est sourcé pour eux reste.

### 2.1 Nikon Z 6

Source A — « Camera Controls », section « The DISP Button », `https://onlinemanual.nikonimglib.com/z7_z6/en/02_getting_to_know_the_camera_02.html`, fichier `z6-02_getting_to_know_the_camera_02.html`.
- Comment on l'affiche : « Use the DISP button to view or hide indicators in the monitor or viewfinder. » ; « In photo mode, pressing the DISP button cycles the display as follows: », avec, dans l'ordre des vignettes de la page : « Indicators on », « Simplified display », « Histogram » (note 1), « Virtual horizon », « Information display » (note 2), « Flash info » (notes 2 et 3).
- Note 1 : « Not displayed when Off is selected for Custom Setting d8 (Apply settings to live view) or On is selected for Overlay shooting in multiple exposure mode. »
- Note 2 : « Not displayed in the viewfinder. » Elle porte sur « Information display » et « Flash info », pas sur l'histogramme.
- Ajout du 30 novembre 2026, note 3 : « Displayed when an optional SB-5000, SB-500, SB-400, or SB-300 flash unit is mounted on the accessory shoe or a WR-R10 wireless remote controller commands a flash unit via radio flash control. »
- Ajout du 30 novembre 2026, mode vidéo : « In movie mode, pressing the DISP button cycles the display as follows: », puis « Indicators on », « Simplified display », « Histogram », « Virtual horizon », sans renvoi aux notes. La note 1 n'est rattachée qu'à la suite du mode photo ; la page d8 dit que, quel que soit son réglage, « the effects of the aforementioned settings are always visible in movie mode » (Source C).
- Ce qu'il représente : le manuel ne le dit pas pour la prise de vue (luminance ou couches RVB). Recherche refaite le 30 novembre 2026 dans les 249 pages : « luminance » n'y apparaît pas ; « histogram » apparaît sur cinq pages, dont une seule pour la prise de vue, celle-ci. Illustration (`z6-img-z7_MT_LV_TR_ExpPre_Hist.png`, `https://onlinemanual.nikonimglib.com/z7_z6/en/img/z7_MT_LV_TR_ExpPre_Hist.png`), description corrigée le 30 novembre 2026 : un seul histogramme, une aire blanche pleine sur fond noir, dans un cadre au liseré gris partagé en quatre parts à peu près égales par trois traits gris, en bas à droite de l'image, au-dessus de la ligne des réglages. L'image entière est en niveaux de gris (rouge, vert et bleu égaux en chacun de ses 320 × 214 pixels, vérifié par script) : elle ne dit pas si l'histogramme porte sur la luminance ou sur des couches. Même dessin sur l'illustration du mode vidéo (`z7_MT_LV_movie_ExpPre_Hist.png`).

Source B — version française, « Commandes de l’appareil photo » (apostrophe typographique dans la page ; corrigé le 30 novembre 2026), `https://onlinemanual.nikonimglib.com/z7_z6/fr/02_getting_to_know_the_camera_02.html`, fichier `z6-fr-02_getting_to_know_the_camera_02.html`.
- Noms français de la suite : « Indicateurs activés », « Affichage simplifié », « Histogramme », « Horizon virtuel », « Affichage des informations », « Infos des flashes » (ce dernier ajouté le 30 novembre 2026).
- Ajout du 30 novembre 2026, notes en français : note 1, « Non affiché lorsque Désactivé est sélectionné pour le réglage personnalisé d8 (Appliquer réglages à visée écran) ou que Activée est sélectionné pour Prise de vue avec superposition en mode de surimpression. » ; note 2, « Non affichés dans le viseur. »

Source C — « d8: Apply Settings to Live View », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_05_d08.html`, fichier `z6-09_menu_guide_05_d08.html` ; en français (ajout du 30 novembre 2026) « d8 : Appliquer réglages à visée écran », même adresse avec `/fr/`.
- Citation (texte complet de la page ; complétée le 30 novembre 2026, la citation du 11 novembre s'arrêtant sans marque de coupe après « in photo mode ») : « Choose On to preview how changes to such settings as white balance, Picture Controls, and exposure compensation affect color and brightness in photo mode, or select Off to adjust brightness and hue for ease of viewing (regardless of the option selected, the effects of the aforementioned settings are always visible in movie mode). A g icon is displayed when Off is selected. » (« g » est le rendu en texte d'une icône.)
- Ajout du 30 novembre 2026, valeurs françaises : « Activé », « Désactivé » (page d8) ; la ligne de d8 de la page « Réglages par défaut » écrit « Activée ».
- Par défaut : ligne « d8 / Apply settings to live view / On » (`z6-09_menu_guide_01.html`).
- Ajout du 30 novembre 2026, autres pages sur d8 : « When using the viewfinder for extended periods, you can adjust viewfinder brightness and hue for ease of viewing by selecting Off for Custom Setting d8 (Apply settings to live view). » (« Camera Controls », encadré « Extended Use ») ; « Photographs and movies do not appear to have the same exposure as the preview shown in the display: To preview the effects of changes to settings that affect exposure and color, select On for Custom Setting d8 (Apply settings to live view). Note that changes to Monitor brightness and Viewfinder brightness have no effect on images recorded with the camera. » (« Problems and Solutions », `https://onlinemanual.nikonimglib.com/z7_z6/en/13_troubleshooting_01.html`) ; « To adjust the color and brightness of the view through the lens so that shots are easier to frame, select Off for Custom Setting d8 (Apply settings to live view). » (« The Nikon Creative Lighting System », encadré « Studio Strobe Lighting », `…/z7_z6/en/14_technical_notes_02.html`). « Apply settings to live view » figure parmi les options du menu i du mode photo (« f1: Customize i Menu »). Les écrans du mode photo ont un « Live view preview indicator » (« The Camera Display and Control Panel », `…/z7_z6/en/14_technical_notes_01.html`, légende 46 du moniteur et légende 2 du viseur ; en français « Indicateur d’aperçu en visée écran ») ; cette page ne dit pas quand il s'affiche, et « live view preview » n'apparaît sur aucune autre des 249 pages : aucune ne dit qu'il est l'icône que nomme la page d8.

### 2.2 Sony A7 III (n'est plus boîtier de référence)

Ajout du 30 novembre 2026. L'A7 III n'est plus boîtier de référence depuis la version 0.3.79, ni boîtier du simulateur depuis la version 0.3.80. Ses passages restent : ils donnent le vocabulaire de Sony, le même que celui du guide de l'A6000 (« Display All Info. », « No Disp. Info. », « Histogram », « For viewfinder » ; en français « Afficher ttes infos », « Pas d'info affich », « Histogramme », « Pour le viseur »), et décrivent ce que le guide de l'A6000 ne décrit pas (recherche de « histogram » dans ses 306 pages : cinq pages, 2.3) : la définition détaillée de l'histogramme ; son déplacement avec la correction d'exposition ; la lecture des pics ; l'image sur laquelle il est calculé et l'écart avec la photo finale ; les affichages absents par défaut des suites du bouton DISP ; les axes (« Pixel count », « Brightness ») ; l'alerte des zones surexposées et sous-exposées à la lecture (4.1). Ce sont des faits d'un autre boîtier (ILCE-7M3, guide de 2018) : ils ne prouvent rien pour l'A6000.

Source A — « Switching the screen display (while shooting/during playback) », `https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001653116.html`, fichier `a7iii-switching-display-TP0001653116.html` (PDF pages 49 et 50).
- Comment on l'affiche, bouton DISP : « During shooting (Monitor) » : « Display All Info. → No Disp. Info. → Histogram → Level → For viewfinder → Display All Info. » ; « During shooting (Viewfinder) » : « Level → No Disp. Info. → Histogram → Level ».
- Ajout du 30 novembre 2026 : « The displayed contents and their position are just a guideline, and may differ from the actual display. » La page ne dit pas que ces deux suites sont celles des réglages par défaut ; aucun des trois affichages qu'elle dit absents par défaut n'y figure : « The following are not displayed in the default settings. » « Graphic Display », « Monitor Off », « Display All Info. (when using the viewfinder) ». En français : « Les contenus affichés et leurs positions sont donnés à titre indicatif, et peuvent être différents de l’affichage réel. » ; « Les éléments suivants ne sont pas affichés dans les réglages par défaut. » « Aff. graphique », « Écran désactivé », « Afficher ttes infos (lors de l’utilisation du viseur) ».
- Ce qu'il représente : « A histogram shows the luminance distribution, displaying how many pixels there are by luminance. It shows darker toward the left and brighter toward the right. »
- « The histogram changes depending on the exposure compensation. »
- « A peak at the right or left end of the histogram indicates that the image has an overexposed or underexposed area, respectively. »
- Sur quoi il est calculé : « The information in the histogram display does not indicate the final photograph. It is information about image displayed on the screen. » Fin de la note, ajoutée le 30 novembre 2026 : « The final result depends on the aperture value, etc. »
- Écart avec la lecture : « The histogram display is extremely different between shooting and playback in the following cases: » (flash ; sujet peu lumineux, comme une scène de nuit).
- Illustration (`a7iii-img-p_disp_monitor_2.png`, `https://helpguide.sony.net/ilc/1720/v1/en/contents/image/p_disp_monitor_2.png`), description corrigée le 30 novembre 2026 : les cinq écrans de la suite, reliés par des flèches ; sur « Histogram », un seul histogramme, une aire sombre pleine dans un cadre, en bas à droite, au-dessus de la ligne des réglages ; l'écran « For viewfinder », sans le sujet, porte aussi un histogramme, en bande sous l'échelle d'exposition et le niveau. Viseur (`p_disp_finder_2.png`) : « Level », « No Disp. Info. », « Histogram », l'histogramme en bas à droite.
- Ajout du 30 novembre 2026, axes : « (A): Pixel count », « (B): Brightness », légendes de l'illustration `p_histogram.png` (en français « (A) : Nombre de pixels », « (B) : Luminosité »). Illustration : une photo en noir et blanc et son histogramme, (A) le long de l'axe vertical, (B) sous une bande dégradée du sombre au clair ; une flèche mène à la même photo, plus claire, dont l'histogramme est décalé vers la droite. C'est une lecture de l'image, pas un texte (calcul sur l'image : niveau de gris moyen des deux photos, 92 puis 129 sur 255) ; la page ne légende pas la seconde photo.

Source B — « DISP Button (Monitor/Finder) », `https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001653118.html`, fichier `a7iii-disp-button-TP0001653118.html` (PDF page 52).
- « Histogram : Displays the luminance distribution graphically. »

Version française (`a7iii-fr-switching-display-TP0001662878.html`, `https://helpguide.sony.net/ilc/1720/v1/fr/contents/TP0001662878.html`) : « Afficher ttes infos », « Pas d'info affich », « Histogramme », « Niveau », « Pour le viseur ».

### 2.3 Sony A6000

Source A — « Switching the screen display (Shooting) », `https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000518212.html`, fichier `a6000-switching-display-shooting-TP0000518212.html`.
- Suite du bouton DISP : « Graphic Display → Display All Info. → No Disp. Info. → Histogram → For viewfinder* → Graphic Display ».
- « Some display modes are not available in the default settings. » (la page ne dit pas lesquels).
- « Histogram is not displayed during panorama shooting. »
- Ajout du 30 novembre 2026 : « * [For viewfinder] is not displayed in viewfinder mode. » ; « In movie mode, [For viewfinder] cannot be displayed. » Les affichages proposés se choisissent dans le menu (« To change the display modes, press MENU → (Custom Settings) → [DISP Button] and change the setting. », l'icône de l'onglet n'étant pas reprise), séparément pour l'écran et pour le viseur (« You can select different settings for both the viewfinder and the monitor. Look through the viewfinder to set the display settings for the viewfinder. »). Aucune page du guide ne dit lesquels manquent par défaut (recherche de « default settings » dans les 306 pages : quatre pages, une seule sur le bouton DISP, celle-ci).
- Ajout du 30 novembre 2026, illustrations (`https://helpguide.sony.net/gbmig/45349331/v1/en/contents/image/p_switch_disp_04.png` sous « Histogram », `p_switch_disp_06.png` sous « For viewfinder* ») : sur « Histogram », un dessin au trait, l'image vide, la vitesse et l'ouverture en bas à gauche (« 1/250 », « F3.5 », lus sur l'image), un seul histogramme, une aire noire pleine dans un cadre, en bas à droite ; sur « For viewfinder », un écran d'informations sans le sujet, avec une échelle d'exposition et un histogramme en bande, deux colonnes de cases à droite.

Source B — « DISP Button (Finder) » et « DISP Button (Monitor) », `…/contents/TP0000518214.html` et `…/contents/TP0000518215.html`, fichiers `a6000-disp-button-finder-TP0000518214.html` et `a6000-disp-button-monitor-TP0000518215.html`.
- « Histogram: Displays the luminance distribution graphically. »
- Ajout du 30 novembre 2026 : « DISP Button (Monitor) » propose aussi « For viewfinder: Displays information suited for shooting with the viewfinder. » ; « DISP Button (Finder) » ne le propose pas.

Version française (ajout du 30 novembre 2026) — Sony, « Manuel d'aide » de l'ILCE-6000, « Changement d'affichage d’écran (Prise de vue) » (deux apostrophes différentes dans la page), `https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378510.html`.
- « Aff. graphique → Afficher ttes infos → Pas d'info affich → Histogramme → Pour le viseur* → Aff. graphique » ; « * [Pour le viseur] ne s’affiche pas dans le mode viseur. » ; « Certains modes d'affichage ne sont pas disponibles dans les réglages par défaut. » ; « L’histogramme ne s’affiche pas pendant la prise de vue panoramique. »
- « Bouton DISP (Écran) » et « Bouton DISP (Viseur) » (`…/FR/contents/TP0000431583.html`, `…/FR/contents/TP0000431584.html`) : « Histogramme： » « Affiche un graphique de distribution de luminance. » (deux-points pleine chasse dans la page).
- Pour les affichages qu'ils ont en commun, les guides français de l'A6000 et de l'A7 III écrivent les mêmes libellés (2.2).

Source C (ajout du 30 novembre 2026) — « Live View Display », `https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000508275.html` ; en français « Affichage Live View », `https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000226975.html`.
- « Sets whether or not to show images altered with effects of the exposure compensation, white balance, [Creative Style], or [Picture Effect] on the screen. »
- « Setting Effect ON (default setting): Displays Live View in conditions close to what your picture will look like as a result of applying all your settings. » ; « Setting Effect OFF: Shows Live View without the effects of exposure compensation, white balance, [Creative Style], or [Picture Effect]. » ; « Live View is always displayed with the appropriate brightness even in [Manual Exposure] mode. » En français : « Définit. d'effet activé (réglage par défaut) », « Définit. d'effet désac. ».
- « When [Live View Display] is set to [Setting Effect OFF], the brightness of the shot image will not be the same as that of the displayed Live View. » ; « When the shooting mode is set to [Intelligent Auto], [Superior Auto], [Sweep Panorama], [Movie] or [Scene Selection], [Live View Display] cannot be set to [Setting Effect OFF]. »
- « Manual Exposure » (`…/contents/TP0000522862.html`) : « The brightness of the image on the monitor may differ from the actual image being shot. »
- Le guide ne dit pas ce que devient l'histogramme avec « Setting Effect OFF » : « histogram » n'apparaît que sur cinq des 306 pages (les deux pages d'affichage, à la prise de vue et à la lecture, les deux pages « DISP Button » et la liste des icônes), aucune sur ce réglage.

### 2.4 Nikon D5600, Canon EOS RP, Canon EOS 2000D (ne sont plus boîtiers de référence)

Je ne sais pas. La page Digitutor du D5600 (1.4) liste les affichages de la visée écran sans histogramme, mais elle n'est pas le manuel : je n'en conclus rien. Rechargée le 30 novembre 2026, elle n'a toujours aucune occurrence de « histogram » et liste les mêmes affichages.

### 2.5 Canon EOS R50

Sous-section ajoutée le 30 novembre 2026 ; pages lues ce jour-là. Dans les citations de Canon, « (icône) » marque une image dans le texte de la page, avec son texte de remplacement entre « » quand il compte ; « () » est un renvoi de page, rendu sans texte.

Manuel : Canon, « Advanced User Guide » (titre des pages : « Product Manual »), `https://cam.start.canon/en/C011/manual/html/`, pour le microprogramme 1.5.0 et suivants (« These operating instructions are for the EOS R50 with firmware ver. 1.5.0 or later installed. ») ; en français « Guide d'utilisation avancée », même adresse avec `/fr/`. Lu en entier, en anglais et en français (233 pages chacun, d'après le sommaire `js/contents.json` et les liens des pages).

Source A — « Shooting Information Display », section « Histogram », `https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-1_0400.html` ; en français « Affichage des informations de prise de vue », même adresse avec `/fr/`.
- « You can select the content and display size of the histogram. » Menu [Shooting : Shooting info. disp.] → [Histogram disp] : « Select the content ([Brightness] or [RGB]) and display size ([Large] or [Small]). »
- En français : [Prise de vue : Affichage info pdv] → [Histogramme] ; « Sélectionnez le contenu ([Luminosité] ou [RVB]) et la taille d'affichage ([Grande] ou [Petite]). »
- Réglage par défaut : le manuel ne le dit pas (recherche de « default » dans les 233 pages : 29 pages, aucune pour ce réglage). Illustrations (`screens/UG-05_s1540.png`, `UG-05_s1550.png`) : les captures du menu montrent « Histogram disp » sur « Brightness », « Display size » sur « Large » ; une capture n'est pas un réglage par défaut.
- Écrans d'informations : « You can customize the details and screens of information shown on the screen or in the viewfinder when you shoot. » ; [Screen info. settings] pour l'écran, [VF info/toggle settings] pour le viseur (en français [Réglages info écran], [Réglages bascul./infos viseur]) ; pour chaque écran, « Press the (icône) (icône) keys to select options to show on the information screen. » Illustrations (`UG-05_s1420.png`, « Edit screen 1 », pour l'écran ; `UG-05_s1460.png`, « Edit screen 2 », pour le viseur) : parmi les éléments que l'on coche, une icône en forme d'histogramme, décochée sur les deux écrans montrés. Le texte ne nomme pas l'histogramme parmi ces éléments et ne dit pas quels écrans le montrent par défaut.

Source B — « Information Display », `https://cam.start.canon/en/C011/manual/html/UG-11_Reference_0080.html` ; en français « Affichage des informations ».
- « Each time you press the (icône « INFO ») button, the information display will change. » ; « The display will show only the settings currently applied. » En français : « Chaque fois que vous appuyez sur la touche (icône « INFO ») , l'affichage des informations change. »
- Écran de la prise de photos : « (23) Histogram (Brightness/RGB) », « (35) Exposure simulation », « (41) Exposure level indicator » ; en français « (23) Histogramme (Luminosité/RVB) », « (35) Simulation d'exposition », « (41) Indicateur de niveau d'exposition ».
- Illustration (`screens/UG-11_s0020_M.svg`, image intégrée de 721 × 481 pixels) : l'histogramme en haut de l'écran, dans sa moitié droite, à gauche de la colonne d'icônes : une seule aire claire dans un cadre gris translucide partagé par quatre traits verticaux, sur environ un tiers de la largeur et un tiers de la hauteur de l'écran ; plus bas à droite, l'icône « Exp.SIM » (élément 35, `UG-11_s0030_M.svg`).
- Pendant l'enregistrement d'une vidéo : « The electronic level, grid lines, and histogram cannot be displayed during movie recording (and if they are currently displayed, recording a movie will clear the display). »

Source C — « General Still Photo Shooting », `https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-1_0440.html` ; en français « Prise de photos standard ».
- « White display of the [ (icône « Display simulation ») ] icon indicates that your shots will be about as bright as the image displayed. »
- « If the [ (icône) ] icon is blinking, it indicates that the image is displayed at a brightness that differs from the actual shooting result because of low- or bright-light conditions. However, the actual image recorded will reflect the exposure setting. »
- « Display simulation may not be performed under some shooting settings. The [ (icône) ] icon and histogram will be displayed in gray. The image will be displayed on the screen at the standard brightness. The histogram may not be properly displayed in low- or bright-light conditions. »
- « No histogram is displayed when [ (icône « Shooting ») : Display simulation] () is set to [Disable] or [Exposure only during (icône) DOF]. » En français : « Aucun histogramme n'est affiché si [ (icône « Prise de vue ») : Afficher simulation] () est réglé sur [Désac.] ou [Expo seulement pdt (icône) DOF]. »
- Précautions de la même page : « Under low- or bright-light conditions, the displayed image may not reflect the brightness of the captured image. » ; « If there is a very bright light source in the image, the bright area may appear black on the screen. However, the actual captured image will correctly show the bright area. »

Source D — « Display Simulation », `https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-1_0380.html` ; en français « Simulation de l'affichage », menu [Prise de vue : Afficher simulation].
- « With display simulation, display of image brightness and depth of field more closely matches the actual brightness (exposure) of your shots. »
- « Exposure+DOF » : « Image brightness and depth of field as displayed closely matches the actual brightness (exposure) of your shots. If you set exposure compensation, the image brightness will change accordingly. »
- « Exposure » : « Image brightness as displayed closely matches the actual brightness (exposure) of your shots. If you set exposure compensation, the image brightness will change accordingly. »
- « Exposure only during (icône) DOF » : « Normally, the image is displayed at standard brightness, so it is easy to see. Only when you press and hold the button assigned to depth-of-field preview will image brightness resemble actual brightness (exposure) of your shot, and you can check depth of field (). »
- « Disable » : « The image is displayed at standard brightness, so it is easy to see. Even if you set exposure compensation, the image is displayed at the standard brightness. »
- En français : « Exposition+DOF », « Exposition », « Expo seulement pdt (icône) DOF », « Désac. ».
- Réglage par défaut : le manuel ne le dit pas. Illustrations (`UG-05_s1350.png`, `UG-05_s1360.png`) : le menu montre l'icône « Exp.SIM » en face de « Display simulation », et « Exposure » en surbrillance dans la liste.
- « Optical Viewfinder Simulation » (`…/UG-05_Shooting-1_0390.html`, en français « Simulation du viseur optique ») : « Setting this feature to [On] sets [ (icône « Shooting ») : Display simulation] to [Disable]. » Le manuel ne dit pas en une phrase qu'il n'y a alors pas d'histogramme ; il le dit en deux (celle-ci et la Source C).
- Filtres créatifs : « No histogram is displayed. » (« Creative Filters Mode », `UG-02_BasicShooting_0200.html` ; « Shooting Creative Filters », `UG-05_Shooting-1_0230.html`).
- HDR PQ : « Unused signal values are roughly indicated by image areas in gray in the histogram when [ (icône « Shooting ») : HDR shooting (icône « HDR PQ ») ] is set to [Enable]. » (« HDR Shooting », `UG-05_Shooting-1_0100.html`).

Ce que le manuel ne dit pas (« histogram » : 10 pages ; « luminance » : aucune ; « default » : 29 pages, aucune pour ces réglages) : sur quelle image l'histogramme de prise de vue est calculé ; qu'il suit la correction d'exposition (il le dit de l'image affichée, avec « Exposure » et « Exposure+DOF ») ; si l'histogramme de prise de vue est tracé comme ceux de la lecture, les seuls que le manuel définisse (« Customizing Playback Information Display », `UG-07_Playback_0270.html` : « [Brightness] display » : « This histogram is a graph showing the distribution of the image's brightness level, with the horizontal axis indicating the brightness level (darker on the left and brighter on the right) and the vertical axis indicating the pixel count at each brightness level. » ; « [RGB] display » : « This histogram is a graph showing the distribution of each primary color's brightness level in the image (RGB or red, green, and blue), with the horizontal axis indicating the color's brightness level (darker on the left and brighter on the right) and the vertical axis indicating the pixel count at each color brightness level. ») ; les réglages par défaut de « Histogram disp », de « Display simulation » et des écrans d'informations. Zébrures : en 4.2.

## 3. Histogramme à la lecture

### 3.1 Nikon Z 6

Source A — « Photo Information », `https://onlinemanual.nikonimglib.com/z7_z6/en/08_more_about_playback_02.html`, fichier `z6-08_more_about_playback_02.html`.
- « Photo information is superimposed on images displayed in full-frame playback. » ; on fait défiler les pages avec le sélecteur (haut, bas) ou « press the DISP button to cycle through photo information as shown below. »
- Pages, dans l'ordre du schéma : « 1 File information », « 2 None (image only) », « 3 Overview data », « 4 Location data », « 5 Shooting data », « 6 RGB histogram », « 7 Highlights », « 8 Exposure data ».
- Les pages 2, 3, 5, 6, 7 et 8 portent la note : « Displayed only if the corresponding option is selected for Playback display options in the playback menu. »
- Page « RGB Histogram », légendes : « Histogram (RGB channel) », « Histogram (red channel) », « Histogram (green channel) », « Histogram (blue channel) ». Illustration (`z6-img-z7_MTR_PB_Info2_Add.png`) : la photo en vignette à gauche, quatre histogrammes empilés à droite, dans cet ordre de haut en bas. Le manuel ne définit pas « RGB channel » (il n'écrit pas « luminance »).
- Page « Overview Data » : un élément « Histogram » (légende 8) ; illustration (`z6-img-z7_photo_information01_eu.png`, écran 3) : un seul histogramme à droite de la vignette.
- Définition : « Histograms show tone distribution, with pixel brightness (tone) plotted on the horizontal axis and the number of pixels on the vertical axis. »
- Limite annoncée : « Camera histograms are intended as a guide only and may differ from those displayed in imaging applications. »
- Lecture : « If the image is dark, tone distribution will be shifted to the left. » ; « If the image is bright, tone distribution will be shifted to the right. » ; « Increasing exposure compensation shifts the distribution of tones to the right, while decreasing exposure compensation shifts the distribution to the left. »
- Loupe : quand on agrandit la photo avec l'histogramme affiché, « The histogram will be updated to show only the data for the portion of the image visible in the display. »

Source B — « Playback Display Options », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_02_03.html`, fichier `z6-09_menu_guide_02_03.html` (français : « Options de visualisation », `z6-fr-09_menu_guide_02_03.html`).
- « Choose the information available in the playback photo information display. »
- La page « Defaults » (`z6-09_menu_guide_01.html`) ne donne pas de valeur par défaut pour « Playback display options » : je ne sais pas quelles pages sont cochées à la sortie d'usine.

Source C — « f3: OK Button », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_05_f03.html`, fichier `z6-09_menu_guide_05_f03.html`.
- Option « View histograms » du mode lecture : « In both full-frame and thumbnail playback, a histogram is displayed while the J button is pressed. » (« J » est le rendu en texte de l'icône de la commande OK.)

Source D — « Specifications », `https://onlinemanual.nikonimglib.com/z7_z6/en/14_technical_notes_06.html`, fichier `z6-14_technical_notes_06.html`.
- Ligne « Playback » : « […] histogram display, highlights, photo information […] ».

Noms français (`z6-fr-08_more_about_playback_02.html`, `https://onlinemanual.nikonimglib.com/z7_z6/fr/08_more_about_playback_02.html`, « Informations sur les photos ») : « Aperçu des données », « Histogramme RVB », « Hautes lumières », « Données d'exposition » ; « Histogramme (canal RVB) », « Histogramme (canal rouge) », « Histogramme (canal vert) », « Histogramme (canal bleu) ».

### 3.2 Sony A7 III

Source A — même page « Switching the screen display » (`a7iii-switching-display-TP0001653116.html`).
- « During playback (Monitor/Viewfinder) » : « Display Info. → Histogram → No Disp. Info. → Display Info. »
- « The settings for playback are also applied in [Auto Review]. »

Source B — « List of icons on the monitor », `https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001667671.html`, fichier `a7iii-icones-TP0001667671.html` (PDF pages 47 et 48).
- Écran de lecture « Histogram display », zone 4 : « Histogram (Luminance/R/G/B) ». Illustrations (`a7iii-img-p_iconlist_cx62000_05.png`, `a7iii-img-p_disp_playback_2.png`) : vignette de la photo et quatre histogrammes empilés à droite.

Source C — « Auto Review », `https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001629729.html`, fichier `a7iii-auto-review-TP0001629729.html`.
- « The DISP (Display Setting) settings are applied for the Auto Review display. »

### 3.3 Sony A6000

Source — « Switching the screen display (during playback) », `https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000508292.html`, fichier `a6000-switching-display-playback-TP0000508292.html`.
- « Display Info. → Histogram → No Disp. Info. → Display Info. »
- « The DISP (Display Setting) settings are applied for the Auto Review display. »
- La page ne dit pas ce que l'histogramme de lecture contient (luminance, couches).

### 3.4 Nikon D5600, Canon EOS RP, Canon EOS 2000D

Je ne sais pas.

## 4. Hautes lumières

### 4.1 À la lecture

Nikon Z 6 — page « Photo Information » (`z6-08_more_about_playback_02.html`), page d'information « Highlights ».
- Légende : « Highlights (areas that may be overexposed) » ; en français « Hautes lumières (zones susceptibles d'être surexposées) » (`z6-fr-08_more_about_playback_02.html` ; l'apostrophe de la page est typographique).
- Illustration (`z6-img-z7_MTR_PB_Info9_Add.png`) : une zone de l'image entourée d'un trait pointillé.
- Le manuel n'écrit pas que ces zones clignotent : le mot « blink » n'apparaît dans aucune des 249 pages pour cet affichage. Il ne donne pas non plus le seuil à partir duquel une zone est signalée.

Sony A7 III (n'est plus boîtier de référence) — page « Switching the screen display » (`a7iii-switching-display-TP0001653116.html`), à propos de l'affichage « Histogram » en lecture.
- « If the image has an overexposed or underexposed area, the corresponding section will blink on the histogram display (overexposed/underexposed warning). »
- En français (`a7iii-fr-switching-display-TP0001662878.html`) : « Si l'image présente des zones surexposées ou sous-exposées, la partie correspondante clignote sur l'affichage de l'histogramme (avertissement surexposition/sous-exposition). » (apostrophes typographiques dans la page).
- L'alerte porte donc sur les zones surexposées et sur les zones sous-exposées. Le seuil n'est pas donné.

Sony A6000 — les pages lues (`a6000-switching-display-playback-TP0000508292.html`, `a6000-icones-TP0000522399.html`) ne parlent pas d'un clignotement. Je ne sais pas. Ajout du 30 novembre 2026 : la recherche en texte intégral dans les 306 pages du guide, en anglais et en français, ne trouve aucune alerte à la lecture (4.3).

Nikon D5600, Canon EOS RP, Canon EOS 2000D (ne sont plus boîtiers de référence) — Je ne sais pas.

### 4.2 À la prise de vue (zébrures)

Nikon Z 6 — « g6: Highlight Display », `https://onlinemanual.nikonimglib.com/z7_z6/en/09_menu_guide_05_g06.html`, fichier `z6-09_menu_guide_05_g06.html`. Le réglage est dans le groupe « g: Movie » des réglages personnalisés.
- « Choose whether shading is used to indicate highlights (bright areas of the frame) and select the level of brightness needed to trigger the highlight display. »
- « Display pattern: To enable the highlight display, select Pattern 1 or Pattern 2. »
- « Highlight display threshold: Choose the brightness needed to trigger the movie highlight display. The lower the value, the greater the range of brightnesses that will be shown as highlights. If 255 is selected, the highlight display will show only areas that are potentially overexposed. »
- « If both the highlight display and peaking highlights are enabled, only peaking highlights will be displayed in manual focus mode. To view the highlight display, select Off for Custom Setting d10 (Peaking highlights) > Peaking level. » (seconde phrase de la note ajoutée le 30 novembre 2026)
- Par défaut (`z6-09_menu_guide_01.html`) : « g6 / Highlight display / Display pattern : Off / Highlight display threshold : 248 ».
- Illustration (`z6-img-z7_g6_highlight_display.png`) : des hachures obliques sur la zone claire, deux motifs. Précisé le 30 novembre 2026 (`https://onlinemanual.nikonimglib.com/z7_z6/en/img/z7_g6_highlight_display.png`) : deux vues d'un voilier sur un écran du mode vidéo (« 1080 » et la durée restante, lus sur l'image), les hachures montant vers la droite sous la légende « Pattern 1 », descendant vers la droite sous « Pattern 2 ».
- En français (`z6-fr-09_menu_guide_05_g06.html`, `https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_05_g06.html`) : « g6 : Affichage des hautes lumières » ; « Choisissez si des hachures sont utilisées pour indiquer les hautes lumières (zones claires de la vue) et sélectionnez la plage des luminosités affichées comme hautes lumières. » ; « Modèle 1 », « Modèle 2 », « Seuil affichage hautes lumières ».
- En mode photo : le manuel ne documente aucun affichage des hautes lumières à la prise de vue. « Highlight display » figure dans la liste du menu i du mode vidéo (« g1: Customize i Menu », `z6-09_menu_guide_05_g01.html` : « Choose the options displayed in the i menu for movie mode. ») et pas dans celle du mode photo (« f1: Customize i Menu », `z6-09_menu_guide_05_f01.html` : « Choose the options displayed in the i menu for photo mode. »). Le mot « zebra » n'apparaît dans aucune des 249 pages. La liste complète des valeurs du seuil n'est pas donnée (seules 248 et 255 sont citées). Recherche refaite le 30 novembre 2026 dans les 249 pages, en anglais et en français, sur le texte principal de chaque page (listes de navigation retirées) : « zebra » et « zébr » n'y sont pas ; « Highlight display » n'apparaît que sur quatre pages (g6, g1, la liste des réglages personnalisés, « Defaults ») ; il n'est ni dans le menu i du mode photo (f1) ni parmi les rôles des commandes (f2, g2).

Sony A7 III (n'est plus boîtier de référence) — « Zebra Setting », `https://helpguide.sony.net/ilc/1720/v1/en/contents/TP0001667679.html`, fichier `a7iii-zebra-TP0001667679.html` (PDF page 185).
- Chemin : « MENU → (Camera Settings2) → [Zebra Setting] → desired setting ».
- « Sets a zebra pattern, which appears over part of an image if the brightness level of that part meets the IRE level that you have set. »
- Deux éléments : « Zebra Display: Sets whether to display the zebra pattern. » ; « Zebra Level: Adjusts the brightness level of the zebra pattern. »
- « To check the overexposure, set a minimum value for the brightness level. The zebra pattern will appear over areas with a brightness level equal to or higher than the value you set. »
- « The zebra pattern is not displayed on devices connected via HDMI. »
- La page ne liste pas les valeurs de « Zebra Level » et ne dit pas si le motif s'affiche en photo comme en vidéo. Le guide ne définit pas l'échelle IRE.
- En français (`a7iii-fr-zebra-TP0001667947.html`) : « Régl. zebra », « Affichage zebra », « Niveau zebra ».

Sony A6000 — « Zebra », `https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000508219.html`, fichier `a6000-zebra-TP0000508219.html` ; en français « Rayons diagon. » (`https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000227056.html`, ajout du 30 novembre 2026).
- « The zebra pattern will appear over the part of an image if the brightness level exceeds the IRE that you set. Use this zebra pattern as a guide to adjust the brightness. » (seconde phrase ajoutée le 30 novembre 2026) ; ajout du même jour, chemin MENU → (Custom Settings) → [Zebra]. En français : « Le motif zébré apparaît sur la portion d’une image si le niveau de luminosité dépasse l’IRE que vous avez défini. »
- Valeurs : « Off (default setting): Does not display the zebra pattern. » ; « 70/75/80/85/90/95/100/100+: Adjusts the brightness level. » (corrigé le 30 novembre 2026 : la page n'a pas d'espace avant les deux-points). En français : « OFF (réglage par défaut) : » « N'affiche pas le motif zébré. »
- Ajout du 30 novembre 2026 : « The zebra pattern is not displayed during HDMI connection. » La page ne dit pas si le motif s'affiche en photo comme en vidéo ; le sommaire (`…/contents/contentslist01.html`) la range sous « Adjusting the exposure », sans la mention « (movie) » ou « (still image) » que portent d'autres rubriques (« AF drive speed (movie) », « AEL w/ shutter (still image) »). Elle n'a pas d'illustration du motif. Dans les 306 pages, « IRE » n'apparaît que sur celle-ci, sans définition.

Canon EOS R50 (ajout du 30 novembre 2026 ; pages lues ce jour-là) — « Zebra Settings », `https://cam.start.canon/en/C011/manual/html/UG-05_Shooting-2_0140.html`, dans le chapitre « Movie Recording » ; en français « Réglages des zébrures ».
- « To help you adjust exposure before or during movie recording, you can display a striped pattern over or around image areas of a specified brightness. »
- [Shooting : Zebra settings] → [Zebra] → [On] ; [Zebra pattern] : « [Zebra 1]: Displays left-slanting stripes around areas of the specified brightness. » ; « [Zebra 2]: Displays right-slanting stripes over areas that exceed the specified brightness. » ; « [Zebra 1+2]: Displays both [Zebra 1] and [Zebra 2]. » ; « [Zebra 1] display takes precedence where [Zebra 1] and [Zebra 2] display areas overlap. » ; puis « Zebra 1 level », « Zebra 2 level ».
- « The maximum brightness value does not reach 100% when HDR-PQ is set. Note that the maximum brightness value varies depending on [ (icône « Shooting ») : Highlight tone priority] and [ (icône « Shooting ») : Picture Style] settings. »
- Le manuel ne liste pas les niveaux et ne donne pas de réglage par défaut. Illustrations (`screens/UG-05_s2230.png` à `UG-05_s2260.png`) : « Zebra » sur « Off » dans la capture ; « Zebra 1 level » à « 70 ±5% » ; « Zebra 2 level » à « 100 % ».
- En mode photo : rien. « Zebra settings » est dans les menus de l'enregistrement vidéo (« Tab Menus: Movie Recording », `UG-05_Shooting-2_0020.html`, « Shooting 5 », « (6) Zebra settings ») et pas dans ceux de la prise de photos (« Tab Menus: Still Photo Shooting », `UG-05_Shooting-1_0020.html`) ; dans « Custom Function Setting Items » (`UG-10_Custom_0030.html`, réglage « C.Fn2 Customize buttons »), la fonction « Zebra » porte le renvoi 4 : « 4: Cannot be assigned as a function available in still photo shooting. » « zebra » n'apparaît que sur 4 des 233 pages, toutes du chapitre vidéo ou de cette table.
- En français : [Prise de vue : Réglages zébrures], [Zébrures], [Act.], [Motifs zébrés] ; « [Zébrures 1] : affiche des rayures inclinées à gauche autour des zones de la luminosité spécifiée. » ; « [Zébrures 2] : affiche des rayures inclinées à droite sur les zones qui dépassent la luminosité spécifiée. » ; « Niveau Zébrures 1 », « Niveau Zébrures 2 » ; renvoi 4 : « 4 : Ne peut pas être attribué comme fonction disponible lors de la prise de photos. »

Nikon D5600, Canon EOS RP, Canon EOS 2000D (ne sont plus boîtiers de référence) — Je ne sais pas.

### 4.3 Alerte des zones sous-exposées

Sous-section ajoutée le 30 novembre 2026 ; pages lues ce jour-là.

Aucun des trois boîtiers de référence ne documente d'alerte des zones sous-exposées, ni à la prise de vue ni à la lecture. Recherches en texte intégral dans les 249 pages du manuel du Z 6, les 306 du guide de l'A6000 et les 233 du manuel de l'EOS R50, en anglais (« underexpos », « overexpos », « blink », « shadow », « too dark ») et en français (« sous-expos », « surexpos », « clignot »). Leurs manuels n'avertissent que sur l'exposition de toute l'image :
- Nikon Z 6 : « The exposure indicators show whether the photograph would be under- or over-exposed at current settings. […] If the limits of the exposure metering system are exceeded, the displays will flash. » (« The Mode Dial », `https://onlinemanual.nikonimglib.com/z7_z6/en/06_shooting_controls_01.html`) ; « Subject too dark; photo will be underexposed. », avec « (Exposure indicators and shutter speed or aperture display flash) » (« Indicators and Error Messages », `…/z7_z6/en/13_troubleshooting_02.html`). L'affichage g6 du mode vidéo ne marque que les zones claires (« highlights (bright areas of the frame) ») ; à la lecture, la page « Highlights » ne marque que les « areas that may be overexposed » (4.1).
- Sony A6000 : « If proper exposure cannot be obtained after setup, the aperture value on the shooting screen blinks. » (« Shutter Priority », `https://helpguide.sony.net/gbmig/45349331/v1/en/contents/TP0000508172.html`) ; « If proper exposure cannot be obtained after setup, the shutter speed on the shooting screen blinks. » (« Aperture Priority », `…/contents/TP0000518202.html`) ; « When the amount of ambient light exceeds the metering range of the Metered Manual, the Metered Manual indicator flashes. » (« Manual Exposure », `…/contents/TP0000522862.html`) ; « The aperture value and/or shutter speed and/or metering indicator flashes. » « The subject is too bright or too dark to shoot using the current aperture value and/or shutter speed settings. Readjust the settings. » (`…/contents/TP0000518291.html`). Ses zébrures ne marquent que les zones qui dépassent un niveau (4.2). À la lecture, le guide ne documente aucune alerte : « blink » n'apparaît que sur trois pages, toutes de la prise de vue (« Shutter Priority », « Aperture Priority », « Manual Exposure »), « overexpos » et « underexpos » sur aucune ; en français, « clignot » n'est sur aucune page de la lecture.
- Canon EOS R50 : « If the “30"” shutter speed and the lowest aperture value blink, it indicates underexposure. » (« P: Program AE », `https://cam.start.canon/en/C011/manual/html/UG-03_CustomShooting_0020.html`) ; « If the lowest aperture value blinks, it indicates underexposure. » (« Tv: Shutter-Priority AE », `…/UG-03_CustomShooting_0030.html`) ; « If the “30"” shutter speed blinks, it indicates underexposure. » (« Av: Aperture-Priority AE », `…/UG-03_CustomShooting_0040.html`). Ses zébrures sont du mode vidéo (4.2) ; « alert » n'apparaît dans aucune page. À la lecture, le manuel explique comment lire l'histogramme : « If there are too many pixels on the left, detail in shadows will be lost, and if there are too many pixels on the right, detail in highlights will be lost. » (« Customizing Playback Information Display », `…/UG-07_Playback_0270.html`) ; ce n'est pas une alerte sur l'image.
- Parmi les boîtiers de ce dossier, l'A7 III, qui n'est plus boîtier de référence, en documente une, à la lecture : « overexposed/underexposed warning » (4.1).

## 5. Horizon virtuel

### 5.1 Nikon Z 6

Source — « Camera Controls », section « The DISP Button » (`z6-02_getting_to_know_the_camera_02.html`).
- « Virtual horizon » est l'un des affichages du bouton DISP, en mode photo comme en mode vidéo ; en français « Horizon virtuel » (`z6-fr-02_getting_to_know_the_camera_02.html`).
- Aucune note ne l'exclut du viseur (la note « Not displayed in the viewfinder. » porte sur deux autres affichages).
- Le manuel ne décrit pas l'indicateur : ni ce qu'il mesure (roulis, tangage), ni ses couleurs, ni sa précision. Recherche en texte intégral : « horizon » n'apparaît que dans cette liste ; « roll » et « pitch » n'apparaissent pas pour cet affichage.
- Illustration (`z6-img-z7_MT_LV_TR_Vhorizon.png`) : un cercle gradué au centre de l'image, traversé par un trait horizontal.

### 5.2 Sony A7 III

Source — « DISP Button (Monitor/Finder) » (`a7iii-disp-button-TP0001653118.html`).
- Nom : « Level » ; en français « Niveau ». La liste des icônes l'appelle « Digital level gauge » (`a7iii-icones-TP0001667671.html`).
- « Indicates whether the product is level in both the front-back (A) and horizontal (B) directions. When the product is level in either direction, the indicator turns to green. »
- « If you tilt the product forward or backward by a large degree, the level error will be great. »
- « The product may have a margin of error of almost ±1° even when the inclination is corrected by the level. »
- Illustration (`a7iii-img-p_disp_level.png`) : repère central (A) et deux repères latéraux (B).
- Écart entre les versions : la page française (`a7iii-fr-disp-button-TP0001662879.html`) dit « Lorsque le produit est de niveau dans les deux directions, l'indicateur devient vert. », là où l'anglais dit « in either direction ». Je ne sais pas laquelle décrit l'appareil.
- Affichage : dans les suites du bouton DISP, à l'écran et dans le viseur (voir 2.2).

### 5.3 Sony A6000

Les pages « DISP Button (Finder) », « DISP Button (Monitor) » et « Switching the screen display (Shooting) » ne listent aucun affichage « Level » ; la liste des rubriques (`a6000-contentslist01.html`) non plus. Le guide ne documente donc pas de niveau électronique pour ce boîtier ; je n'affirme pas davantage.

### 5.4 Nikon D5600, Canon EOS RP, Canon EOS 2000D

Je ne sais pas.

## 6. Canon : deux manuels voisins (ni l'EOS RP ni l'EOS 2000D)

Ces pages donnent le vocabulaire de Canon sur deux autres boîtiers. Elles ne prouvent rien pour l'EOS RP ni pour l'EOS 2000D.

Canon EOS R6 (hybride), Canon, « Product Manual », `https://cam.start.canon/en/C004/manual/html/` (« © CANON INC. 2024 ») :
- « Shooting Information Display », `…/UG-03_Shooting-1_0360.html`, fichier `canon-r6-shooting-info-display-UG-03_Shooting-1_0360.html` : « A grid can be displayed on the screen and viewfinder. » (réglage « Grid display » sous « Shooting info. disp. ») ; capture d'écran du manuel (`canon-r6-img-UG-03_s1730-grid-options.png`) : « Off », « 3x3 », « 6x4 », « 3x3+diag ». Histogramme de prise de vue : « You can select the content and display size of the histogram. », contenu « Brightness » ou « RGB », taille « Large » ou « Small » (réglage « Histogram disp »).
- « Displaying the Highlight Alert », `…/UG-05_Playback_0280.html`, fichier `canon-r6-highlight-alert-UG-05_Playback_0280.html` : « You can specify blinking display of overexposed highlights on the playback screen. » (réglage « Highlight alert », « Enable »).
- « Customizing Playback Information Display », `…/UG-05_Playback_0270.html`, fichier `canon-r6-playback-info-UG-05_Playback_0270.html` : « Brightness display (for checking the general exposure level and overall gradation) and RGB display (for checking saturation and gradation of red, green, and blue) are available. »

Canon EOS 850D (reflex), Canon, « Product Manual », `https://cam.start.canon/en/C002/manual/html/` (« © CANON INC. 2020 ») :
- « Grid Display When Shooting », `…/UG-09_Set-up_0200.html`, fichier `canon-850d-grid-display-UG-09_Set-up_0200.html` : réglage « Grid when shooting », en visée écran ; « Off », « 3x3 », « 6x4 », « 3x3+diag » ; « Displays grid lines in a 3x3 pattern to help you level the camera vertically and horizontally. »
- « Viewfinder Display », `…/UG-09_Set-up_0180.html`, fichier `canon-850d-viewfinder-display-UG-09_Set-up_0180.html` : niveau électronique et grille dans le viseur optique ; « Only horizontal tilt can be checked. (Forward/backward tilt is not displayed.) »
- « Histogram », `…/UG-07_Playback_0280.html`, fichier `canon-850d-histogram-UG-07_Playback_0280.html` : « The brightness histogram shows the exposure level distribution and overall brightness. The RGB histogram is for checking the color saturation and gradation. »

## 7. Ce qui n'est pas sourcé

1. Canon EOS RP et Canon EOS 2000D (ne sont plus boîtiers de référence) : rien, sur aucun des cinq points. Manuels introuvables sur les hôtes autorisés.
2. Nikon D5600 (n'est plus boîtier de référence) : rien d'autre que l'affichage « Framing grid » de la visée écran (page Digitutor). Pas d'histogramme, pas de hautes lumières, pas d'horizon virtuel, pas de grille du viseur optique.
3. Nikon Z 6, grille : le tracé (nombre de lignes, tiers ou non). Le manuel ne dit que « a grid ».
4. Nikon Z 6, histogramme de prise de vue : ce qu'il représente (luminance ou couches). Le manuel ne le dit pas ; l'illustration, en niveaux de gris, montre un seul histogramme et ne peut pas départager (précisé le 30 novembre 2026, 2.1).
5. Nikon Z 6, lecture : la définition de « Histogram (RGB channel) » ; les pages cochées par défaut dans « Playback display options » ; le clignotement de la page « Highlights » ; le seuil de cette page.
6. Nikon Z 6, prise de vue en mode photo : aucun affichage des hautes lumières n'est documenté. Les valeurs possibles du seuil du mode vidéo, hors 248 et 255.
7. Nikon Z 6, horizon virtuel : ce que l'indicateur mesure, ses couleurs, sa précision.
8. Sony A7 III (n'est plus boîtier de référence) : le nombre de cases de « Square Grid » et le tracé des diagonales ; le réglage par défaut de « Grid Line » ; les valeurs de « Zebra Level » ; le seuil du clignotement en lecture ; lequel des deux textes (anglais, français) décrit le passage au vert du niveau.
9. Sony A6000 : le contenu de l'histogramme de lecture ; une alerte clignotante en lecture (le guide n'en documente aucune, 4.3) ; les affichages absents par défaut du bouton DISP. Ajout du 30 novembre 2026 : ce que devient l'histogramme de prise de vue avec « Live View Display » sur « Setting Effect OFF » ; si les zébrures s'affichent en photo comme en vidéo (la page ne le dit pas, ne l'exclut pas).
10. Pour tous les boîtiers : le calcul de l'histogramme (formule de la luminance, nombre de colonnes, échelle verticale, image de départ) ; la correspondance entre l'échelle IRE de Sony et une valeur de pixel ; le fait, jamais écrit dans les pages lues, que la grille n'est pas enregistrée dans la photo. Ajout du 30 novembre 2026 : pour les trois boîtiers de référence, ni le calcul de l'histogramme de prise de vue ni l'image sur laquelle il est calculé ne sont décrits ; seul le guide de l'A7 III dit qu'il porte sur l'image affichée (2.2).
11. Canon EOS R50 (ajout du 30 novembre 2026) : sur quelle image l'histogramme de prise de vue est calculé, et s'il est tracé comme ceux de la lecture, seuls définis ; les réglages par défaut de « Histogram disp » (contenu, taille), de « Display simulation » et des écrans d'informations de la touche INFO ; aucun affichage des hautes lumières en photo (zébrures en vidéo seulement) ; les niveaux possibles des zébrures et leur unité (le texte dit « 100% » une fois ; les captures montrent « 70 ±5% » et « 100 % »).
12. Les trois boîtiers de référence (ajout du 30 novembre 2026) : aucune alerte des zones sous-exposées, ni à la prise de vue ni à la lecture (4.3).

## 8. Proposition pour TutoPhoto

À trancher par Julien. Chaque ligne dit ce qui est fidèle à un manuel et ce qui serait un choix de TutoPhoto.

### 8.1 Grilles (CMP-02)

- Réglage par boîtier, avec le nom du constructeur :
  - Nikon Z 6 : « d9: Framing grid display » / « d9 : Affichage du quadrillage », deux valeurs, activé ou désactivé, désactivé par défaut. Sourcé.
  - Sony A7 III et A6000 : « Grid Line » / « Quadrillage », quatre valeurs : « Rule of 3rds Grid » / « Grille règle des tiers », « Square Grid » / « Grille carrée », « Diag. + Square Grid » / « Diag. + Grille carrée », « Off » / « OFF » ; « Off » par défaut sur l'A6000 (non donné pour l'A7 III). Sourcé. Les noms français viennent du guide de l'A7 III ; je n'ai pas lu le guide français de l'A6000. Ajout du 30 novembre 2026 : ce guide français existe (section 0) ; ses noms de la grille ne sont pas relevés ici.
- Tracés :
  - « Rule of 3rds Grid » : deux lignes verticales et deux lignes horizontales aux tiers. Fidèle au texte de Sony (« grid lines that divide the image into thirds »).
  - Grille du Z 6, « Square Grid », diagonales : tracé non sourcé. Deux voies : ne pas les proposer tant que le tracé n'est pas relevé sur un boîtier ou une capture officielle ; ou les tracer et dire dans l'interface « tracé de TutoPhoto, le manuel ne le décrit pas ». Indice, pour un autre boîtier Nikon : l'illustration Digitutor du D5600 montre trois lignes dans chaque sens.
- Conséquence pour CMP-02 : sur le boîtier par défaut (Z 6), aucune grille des tiers n'est sourcée. Si la notion a besoin des tiers, une « grille des tiers de TutoPhoto » serait une aide pédagogique à présenter comme telle, pas comme une fonction du Z 6.
- À dire à l'utilisateur : la grille est une aide de cadrage (« for reference when framing shots ») ; qu'elle n'apparaît pas sur la photo est un comportement de TutoPhoto que les pages lues n'écrivent pas.
- EOS RP, D5600, EOS 2000D : pas de grille sourcée. Le panneau peut afficher « non documenté pour ce boîtier ».

### 8.2 Histogramme en prise de vue (MES-06)

Réécrit le 30 novembre 2026 pour les trois boîtiers de référence, d'après 2.1, 2.3 et 2.5. Le 11 novembre, l'accès proposé était le bouton DISP du Z 6, de l'A7 III et de l'A6000, et la proposition de masquer l'histogramme ne portait que sur le Z 6, quand l'aperçu général est coupé.

- Accès fidèle, par boîtier de référence :
  - Z 6, mode photo : bouton DISP, « Indicators on » → « Simplified display » → « Histogram » → « Virtual horizon » → « Information display » (pas dans le viseur) → « Flash info » (avec un flash optionnel, pas dans le viseur) ; en français « Indicateurs activés », « Affichage simplifié », « Histogramme », « Horizon virtuel », « Affichage des informations », « Infos des flashes ».
  - A6000 : bouton DISP, affichages proposés « Graphic Display », « Display All Info. », « No Disp. Info. », « Histogram », « For viewfinder » (pas dans le viseur) ; certains ne sont pas proposés par défaut, sans que le guide dise lesquels : la suite par défaut n'est pas sourcée. En français « Aff. graphique », « Afficher ttes infos », « Pas d'info affich », « Histogramme », « Pour le viseur ».
  - EOS R50 : touche INFO, qui fait défiler des écrans d'informations que l'on choisit et compose ; l'histogramme est l'un de leurs éléments, « (23) Histogram (Brightness/RGB) » ; le manuel ne dit pas quels écrans le montrent par défaut. TutoPhoto peut reprendre un histogramme que l'on montre ou cache par la touche, pas une suite d'écrans sourcée.
  - A7 III (n'est plus boîtier de référence), pour mémoire : viseur « Level » → « No Disp. Info. » → « Histogram » ; écran « Display All Info. » → « No Disp. Info. » → « Histogram » → « Level » → « For viewfinder » (2.2).
- Contenu : un histogramme de luminance pour l'A6000 (« Displays the luminance distribution graphically. ») ; « Brightness » ou « RGB », en « Large » ou « Small », pour l'EOS R50, sans valeur par défaut sourcée ; non précisé pour le Z 6, dont l'illustration est en niveaux de gris.
- Calcul : le guide de l'A7 III écrit qu'il porte sur l'image affichée (« It is information about image displayed on the screen. ») ; ni le guide de l'A6000, ni les manuels du Z 6 et de l'EOS R50 ne disent sur quelle image il est calculé. Le calcul sur l'image du viseur est un choix de TutoPhoto, appuyé sur cette phrase de Sony pour un autre boîtier (principe noté dans `docs/camera-physique.md`).
- Lien avec l'aperçu de l'exposition : sur le Z 6, pas d'histogramme quand d8 est sur « Off » ; sur l'EOS R50, « No histogram is displayed when [ (icône « Shooting ») : Display simulation] () is set to [Disable] or [Exposure only during (icône) DOF]. » ; sur l'A6000, le guide ne dit pas ce que devient l'histogramme quand « Live View Display » est sur « Setting Effect OFF ». Proposition : avec le Z 6 et l'EOS R50, masquer l'histogramme quand l'aperçu de la luminosité est coupé (l'interrupteur général « Aperçu des réglages » ou l'interrupteur « Luminosité (exposition) » de TutoPhoto, qui commandent ensemble la luminosité du viseur : `app/src/ui/panel/state.ts`, `previewShows`) ; avec l'A6000, le laisser, et dire que son guide ne précise pas ce cas.
- Place : en bas à droite du cadre pour le Z 6 et l'A6000, en haut, dans la moitié droite, pour l'EOS R50, d'après leurs illustrations ; le guide de l'A7 III prévient que « The displayed contents and their position are just a guideline, and may differ from the actual display. »
- À dire comme non simulé ou choisi : la formule de la luminance, le nombre de colonnes et l'échelle sont des choix de TutoPhoto, à expliquer ; Nikon prévient lui-même que « Camera histograms are intended as a guide only ». L'aperçu de TutoPhoto n'a pas de courbe de tons, celui d'un boîtier applique ses réglages d'image (« Picture Controls », « Creative Style », « Picture Style ») : les deux histogrammes ne peuvent pas coïncider. Non simulés, d'après le manuel de l'EOS R50 : l'histogramme mal affiché par faible ou forte lumière, l'icône et l'histogramme en gris quand la simulation ne se fait pas, une source très lumineuse affichée en noir à l'écran.

### 8.3 Histogramme à la lecture (MES-06)

- Z 6 : des pages d'information que l'on fait défiler (haut, bas ou DISP). À reprendre : « Overview data » (vignette, un histogramme, réglages), « RGB histogram » (vignette et quatre histogrammes : « RGB channel », rouge, vert, bleu), « Highlights », « Exposure data », « None (image only) ». Un réglage « Playback display options » choisit les pages affichées.
- Z 6, loupe : quand la photo est agrandie, l'histogramme ne porte que sur la partie visible. TutoPhoto a déjà une loupe sur l'écran de revue : comportement à reprendre.
- Sony : « Display Info. » → « Histogram » → « No Disp. Info. » ; l'affichage « Histogram » montre la vignette et quatre histogrammes « Luminance/R/G/B ». Le même réglage s'applique à l'affichage qui suit la prise (« Auto Review »).
- Textes pour la fiche MES-06, sourcés : axe horizontal, la luminosité ; axe vertical, le nombre de pixels ; image sombre, courbe à gauche ; image claire, courbe à droite ; la correction d'exposition déplace la courbe ; un pic à une extrémité signale une zone surexposée ou sous-exposée (Sony).
- Non sourcé : la définition du premier histogramme du Z 6 (« RGB channel »). L'afficher sous ce nom sans l'appeler « luminance », ou dire le calcul retenu.

### 8.4 Hautes lumières (MES-07)

- Lecture, Z 6 : une page « Highlights » / « Hautes lumières » qui marque les « areas that may be overexposed ». Clignotement non écrit dans le manuel du Z 6 ; écrit pour Sony (« will blink »), pour les zones surexposées et sous-exposées. Proposition : clignotement avec les boîtiers Sony ; avec le Z 6, marquer les zones et dire que le manuel ne précise pas l'animation, ou attendre un relevé sur un boîtier.
- Seuil à la lecture : non sourcé. Seule valeur écrite par Nikon, pour l'affichage vidéo : à 255, « only areas that are potentially overexposed ». Proposition : une zone est signalée quand un pixel atteint le maximum (255 sur 8 bits) dans l'image finale ; le dire comme choix de TutoPhoto, appuyé sur cette phrase.
- Prise de vue (réécrit le 30 novembre 2026, d'après 4.2 et 4.3) :
  - Z 6 : rien en mode photo dans le manuel (recherche refaite le 30 novembre 2026). Ne pas proposer de zébrures avec le Z 6 en photo, et le dire (« le Z 6 ne documente cet affichage qu'en vidéo : g6, Highlight display, motifs 1 et 2, seuil 248 par défaut »).
  - EOS R50 : rien en mode photo ; ses zébrures (« Zebra settings », « Zebra 1 », « Zebra 2 », 4.2) aident à régler l'exposition « before or during movie recording » et ne peuvent pas être attribuées à une touche en photo. Ne pas en proposer avec l'EOS R50 en photo, et le dire de même (« l'EOS R50 ne documente les zébrures qu'en vidéo »).
  - A6000 : « Zebra » (« Rayons diagon. » en français), valeurs « Off », 70, 75, 80, 85, 90, 95, 100, 100+ ; « Off » par défaut. Sourcé ; la page ne dit pas si le motif s'affiche en photo comme en vidéo, et le sommaire la range parmi les réglages de l'exposition, sans mention « (movie) ».
  - A7 III (n'est plus boîtier de référence) : « Zebra Setting », « Zebra Display » et « Zebra Level » ; valeurs non listées.
  - Non sourcé : la conversion d'un niveau IRE en valeur de pixel. Sans elle, des zébrures réglables ne seraient pas fidèles ; à sourcer avant de produire.
  - Alerte des zones sous-exposées : aucun des trois boîtiers de référence ne la documente (4.3). Ne pas la présenter comme une fonction d'un boîtier.

### 8.5 Horizon virtuel (CMP-04)

- Z 6 : affichage « Virtual horizon » / « Horizon virtuel » du bouton DISP, sans description. A7 III : « Level » / « Niveau », deux directions (avant-arrière, horizontale), indicateur vert quand l'appareil est de niveau, marge d'erreur de près de ±1°. A6000 : pas de niveau documenté.
- Dans TutoPhoto, la caméra est une `UniversalCamera` (`app/src/scene.ts`) sans roulis : l'indicateur horizontal serait toujours de niveau. Proposition : ne pas l'ajouter tant que le roulis n'existe pas (CMP-04 demande « Rotation du cadre et niveau ») ; le jour où il existe, reprendre le modèle de Sony, seul décrit, et ne pas afficher de valeur plus fine que ±1°.

### 8.6 Ordre proposé

1. Grilles : Sony d'abord (tiers sourcés), Z 6 en activé ou désactivé une fois le tracé tranché.
2. Histogramme de prise de vue : bouton DISP (Z 6, A6000), touche INFO (EOS R50), masqué avec le Z 6 et l'EOS R50 quand l'aperçu de la luminosité est coupé. Les pages de lecture sont faites (version 0.3.57). (Réécrit le 30 novembre 2026.)
3. Page « Highlights » à la lecture ; clignotement pour Sony.
4. Zébrures : avec l'A6000 seulement, après avoir sourcé l'échelle IRE ; aucune avec le Z 6 et l'EOS R50, dont les manuels ne les documentent qu'en vidéo. Alerte des zones sous-exposées : aucune source pour les trois boîtiers de référence (4.3). Horizon virtuel : après avoir ajouté le roulis. (Réécrit le 30 novembre 2026 ; le 11 novembre : « Zébrures et horizon virtuel : après avoir sourcé l'échelle IRE et ajouté le roulis. »)

## 9. Pages enregistrées

Toutes sous `pages/viseur-aides/`.

- Nikon Z 6 (anglais) : `z6-index.html`, `z6-02_getting_to_know_the_camera_02.html`, `z6-08_more_about_playback_01.html`, `z6-08_more_about_playback_02.html`, `z6-09_menu_guide_01.html`, `z6-09_menu_guide_02.html`, `z6-09_menu_guide_02_03.html`, `z6-09_menu_guide_02_04.html`, `z6-09_menu_guide_04.html`, `z6-09_menu_guide_05.html`, `z6-09_menu_guide_05_d08.html`, `z6-09_menu_guide_05_d09.html`, `z6-09_menu_guide_05_d10.html`, `z6-09_menu_guide_05_f01.html`, `z6-09_menu_guide_05_f02.html`, `z6-09_menu_guide_05_f03.html`, `z6-09_menu_guide_05_g01.html`, `z6-09_menu_guide_05_g02.html`, `z6-09_menu_guide_05_g06.html`, `z6-09_menu_guide_06.html`, `z6-09_menu_guide_06_12.html`, `z6-13_troubleshooting_01.html`, `z6-14_technical_notes_01.html`, `z6-14_technical_notes_06.html`, `z6-15_changes_made_via_firmware_updates_00.html` à `_02.html`, `z6-04_basic_photography_and_playback_01.html`, `z6-04_basic_photography_and_playback_03.html`, `z6-07_the_i_button_02.html`, `z6-digitutor-index.html` ; dossier `z6-manuel-complet/` (249 pages).
- Nikon Z 6 (français) : `z6-fr-02_getting_to_know_the_camera_02.html`, `z6-fr-08_more_about_playback_02.html`, `z6-fr-09_menu_guide_02_03.html`, `z6-fr-09_menu_guide_05_d09.html`, `z6-fr-09_menu_guide_05_g06.html`.
- Nikon Z 6 (illustrations du manuel, `https://onlinemanual.nikonimglib.com/z7_z6/en/img/…`) : `z6-img-z7_MT_LV_TR_ExpPre_Hist.png`, `z6-img-z7_MT_LV_TR_Vhorizon.png`, `z6-img-z7_g6_highlight_display.png`, `z6-img-z7_photo_information01_eu.png`, `z6-img-z7_MTR_PB_Info2_Add.png`, `z6-img-z7_MTR_PB_Info7_Add_EU.png`, `z6-img-z7_MTR_PB_Info9_Add.png`.
- Sony A7 III : `a7iii-index.html`, `a7iii-print.pdf`, `a7iii-grid-line-TP0001653165.html`, `a7iii-switching-display-TP0001653116.html`, `a7iii-disp-button-TP0001653118.html`, `a7iii-zebra-TP0001667679.html`, `a7iii-icones-TP0001667671.html`, `a7iii-auto-review-TP0001629729.html`, `a7iii-live-view-display-TP0001629730.html` ; français : `a7iii-fr-index.html`, `a7iii-fr-grid-line-TP0001663039.html`, `a7iii-fr-switching-display-TP0001662878.html`, `a7iii-fr-disp-button-TP0001662879.html`, `a7iii-fr-zebra-TP0001667947.html` ; illustrations (`https://helpguide.sony.net/ilc/1720/v1/en/contents/image/…`) : `a7iii-img-p_disp_monitor_2.png`, `a7iii-img-p_disp_finder_2.png`, `a7iii-img-p_disp_playback_2.png`, `a7iii-img-p_disp_level.png`, `a7iii-img-p_histogram.png`, `a7iii-img-p_iconlist_cx62000_04.png`, `a7iii-img-p_iconlist_cx62000_05.png`.
- Sony A6000 : `a6000-index.html`, `a6000-contentslist01.html`, `a6000-contentslist02.html`, `a6000-grid-line-TP0000518347.html`, `a6000-switching-display-shooting-TP0000518212.html`, `a6000-disp-button-finder-TP0000518214.html`, `a6000-disp-button-monitor-TP0000518215.html`, `a6000-zebra-TP0000508219.html`, `a6000-switching-display-playback-TP0000508292.html`, `a6000-icones-TP0000522399.html`.
- Nikon D5600 : `nikon-dc-d5600.html`, `d5600-digitutor-index.html`, `d5600-digitutor-framing-grid-liveview.html`, `d5600-digitutor-img-framing_grid-04.jpg`, `d5600-digitutor-setup2.html`.
- Canon : `canon-start.html`, `canon-top_common.js`, `canon-top_init.js`, `canon-uk-eos-rp-refus.html` ; EOS R6 : `canon-r6-index.html`, `canon-r6-shooting-info-display-UG-03_Shooting-1_0360.html`, `canon-r6-img-UG-03_s1730-grid-options.png`, `canon-r6-highlight-alert-UG-05_Playback_0280.html`, `canon-r6-playback-info-UG-05_Playback_0270.html`, `canon-r6-information-display-UG-09_Reference_0090.html` ; EOS 850D : `canon-850d-index.html`, `canon-850d-grid-display-UG-09_Set-up_0200.html`, `canon-850d-viewfinder-display-UG-09_Set-up_0180.html`, `canon-850d-histogram-UG-07_Playback_0280.html`.

Ajout du 30 novembre 2026 — pages lues ce jour-là, gardées hors du dépôt (les manuels ne sont pas sous licence libre), sans les noms de fichiers du 11 novembre :
- Par la relecture de la section 2, d'après son compte rendu : Nikon Z 6, les 249 pages du manuel anglais (`https://onlinemanual.nikonimglib.com/z7_z6/en/`) et les 249 du manuel français (`/fr/`), illustrations `z7_MT_LV_TR_ExpPre_Hist.png`, `z7_MT_LV_movie_ExpPre_Hist.png`, `z7_MT_LV_TR.png`, `z7_g6_highlight_display.png` ; Sony A6000, les 306 pages du guide anglais et les 306 du « Manuel d'aide » français (`https://helpguide.sony.net/mig/Z001924A11/FR/`), avec leurs sommaires, illustrations `p_switch_disp_01.png` à `p_switch_disp_04.png`, `p_switch_disp_06.png`, `s_histogram01.png`, `p_iconlist_cx77500_01_ml.png`, `p_iconlist_cx77500_02.png` ; Sony A7 III, TP0001653116 et TP0001653118 (anglais), TP0001662878 et TP0001662879 (français), `print.pdf` (pages 49 à 52), illustrations `p_disp_monitor_2.png`, `p_disp_finder_2.png`, `p_histogram.png` ; Canon EOS R50, les 233 pages du manuel anglais (`https://cam.start.canon/en/C011/manual/html/`) et les 233 du manuel français (`/fr/`), illustrations de `screens/` : `UG-05_s1350.png`, `UG-05_s1360.png`, `UG-05_s1390.png` à `UG-05_s1460.png`, `UG-05_s1530.png` à `UG-05_s1550.png`, `UG-05_s2230.png` à `UG-05_s2260.png`, `UG-11_s0020_M.svg`, `UG-11_s0030_M.svg`, `icon_exp-sim.svg` ; Nikon D5600, la page Digitutor de 1.4.
- Par la contre-vérification, rechargées dans un dossier neuf : les mêmes manuels en entier (Z 6, 249 pages par langue ; A6000, les 306 pages de chaque langue, avec leurs sommaires et leurs pages de rubriques ; EOS R50, 233 pages par langue et `js/contents.json`) ; pour l'A7 III, TP0001653116, TP0001653118, TP0001662878, TP0001662879, TP0001667679 (« Zebra Setting »), l'accueil du guide anglais et `print.pdf` (682 pages) ; la page Digitutor du D5600 ; `https://helpguide.sony.net/gbmig/45349331/v1/fr/`, en 404. Illustrations : Z 6, `z7_MT_LV_TR.png`, `z7_MT_LV_TR_NoInfo.png`, `z7_MT_LV_TR_ExpPre_Hist.png`, `z7_MT_LV_TR_Vhorizon.png`, `z7_MT_LV_Movie.png`, `z7_MT_LV_movie_NoInfo.png`, `z7_MT_LV_movie_ExpPre_Hist.png`, `z7_MT_LV_Movie_Vhorizon.png`, `z7_g6_highlight_display.png` ; A7 III, `p_disp_monitor_2.png`, `p_disp_finder_2.png`, `p_histogram.png` ; A6000, `p_switch_disp_01.png` à `p_switch_disp_04.png`, `p_switch_disp_06.png` ; EOS R50, `UG-05_s1350.png`, `UG-05_s1360.png`, `UG-05_s1390.png` à `UG-05_s1460.png`, `UG-05_s1530.png` à `UG-05_s1550.png`, `UG-05_s2220.png` à `UG-05_s2260.png`, `UG-11_s0020_M.svg`, `UG-11_s0030_M.svg`, `icon_exp-sim.svg`, `icon_exp-sim-during.svg`.

Recherches (extraits de recherche, pages non ouvertes sauf celles citées plus haut) : WebSearch a servi à trouver l'adresse du guide de l'A6000 et de la page Digitutor du D5600. Un extrait a cité une fiche technique du D5600 sur `org.imaging.nikon.com` (« histogram display, highlights ») : hôte non autorisé, page non ouverte, non retenue.
