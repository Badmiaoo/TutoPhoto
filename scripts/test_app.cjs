#!/usr/bin/env node
// Routine de test du site construit, sur ordinateur et sur mobile (demande de Julien du 9 novembre 2026).
//
// Usage : node scripts/test_app.cjs [--dist app/dist] [--profils ordinateur,android,iphone,webgl1]
//                                   [--photo] [--sorties dossier] [--pages] [--etapes id,id]
//                                   [--echec-injecte id] [--navigateurs N]
// Prérequis : Playwright (licence Apache-2.0) et son Chromium, installés hors du dépôt ; le site construit
// (cd app && npm run build).
//
// Limites : Chromium seul, avec un rendu logiciel (SwiftShader). Les profils mobiles émulent la taille et la
// densité de l'écran et l'identification du navigateur (Babylon.js change de comportement sur iPhone et iPad), et
// déclarent un écran tactile. Depuis la version 0.4.19 (constat INT-13 de l'audit), ils touchent l'écran pour les
// gestes du viseur, de la carte, de la photo et du déclencheur : un toucher par page.touchscreen.tap, ou par
// locator.tap pour le déclencheur ; un glissé et un appui tenu par des événements tactiles du protocole de Chromium
// (Input.dispatchTouchEvent) ; et, sur le profil iphone, la fermeture d'une fenêtre par un toucher sur le fond
// (checkPhoneLayout, depuis la version 0.4.10). Les autres boutons, les fenêtres et les molettes sont cliqués à la
// souris, comme sur les profils d'ordinateur, qui font tous leurs gestes à la souris (gestures, plus bas). Ils
// n'émulent ni le processeur graphique ni le moteur Safari : un vrai téléphone reste nécessaire. Dans la liste des
// contrôles ci-dessous et dans leurs noms, « toucher » nomme le geste de l'application (toucher le viseur, la carte,
// la photo) : au doigt sur les profils de téléphone, à la souris sur ceux d'ordinateur ; qu'un élément ne reçoive pas
// les touchers, la routine le vérifie par l'élément qui se trouve sous le point visé, lu avec
// document.elementFromPoint (relecture de la version 0.3.64), et, pour le calque des zones écrêtées, par la valeur
// calculée de pointer-events (version 0.4.19).
//
// Étapes (Sujet 49 du plan de corrections, version 0.4.19 ; refonte 3 du rapport d'architecture, constat ARC-05 de
// l'audit) : chaque profil joue ses contrôles en étapes nommées (STEPS, dans runProfile), chacune dans son propre try ;
// une exception n'arrête que son étape, et le bilan la nomme. Les étapes du simulateur partent des réglages de départ,
// remis par un seul appel au magasin de réglages par l'accès de la routine (« ?routine » dans l'adresse,
// app/src/routineAccess.ts), avec les écarts que chacune demande, et de l'appareil à sa place et à son orientation de
// départ ; après une exception, ou si la page n'est pas prête (calcul en cours, écran de revue ou fenêtre ouverts),
// l'étape suivante la recharge d'abord, mémoire des réglages et du défi effacée. Les contrôles d'une étape sont écrits
// dès sa fin, sous une ligne qui donne son nom, son issue et sa durée ; le bilan de chaque profil suit, puis le nombre
// d'échecs. Les étapes d'un profil se jouent dans plusieurs navigateurs à la fois (issue #334), réparties d'après
// leurs durées connues (STEP_SECONDS) ; chaque navigateur qui a une étape du simulateur le charge, et un bilan unique
// reprend ensuite les étapes dans l'ordre de STEPS. Une étape prévue et pas jouée est un échec. --navigateurs N
// choisit leur nombre : quatre par défaut (moins sur une machine qui a moins de cœurs), un avec --etapes ou --pages,
// pour rejouer une suite d'étapes dans une même page. Un seul aussi par défaut sur GitHub (GITHUB_ACTIONS), où quatre
// faisaient échouer des contrôles qui réussissent avec un seul. Autres options : --pages ne joue que les pages, liens internes une fois puis, pour chaque profil, l'étape « pages »
// (accueil, fiches NET-01, SIT-05 et LUM-02, activité LUM-02) et les erreurs des pages (constat CHX-07 de l'audit, voie B ; la CI le
// lance sur les profils ordinateur et iphone, seul quand une pull request ne touche que content/ ou data/) ;
// --etapes id,id ne joue que ces étapes (et le chargement du simulateur, si l'une en a besoin) ; --echec-injecte id
// lève une exception au début de cette étape, pour voir qu'elle seule s'arrête ; --echec-injecte navigateur tue le
// navigateur (SIGKILL) juste avant la fermeture du contexte du profil (défaut relevé à la version 0.3.64 : la routine
// sortait alors sur une exception, sans écrire les contrôles du profil) ; le profil suivant en relance un. Il tue
// tous les navigateurs de la routine : il se joue avec un seul.
//
// Contrôles des pages statiques (version 0.3.46), une fois : chaque lien interne de chaque page HTML du site
// construit mène à un fichier qui existe, et chaque ancre à un seul élément de la page visée (version 0.3.73).
//
// Contrôles, pour chaque profil :
// - l'accueil s'affiche en français, sans bouton de langue ni défilement horizontal ; ouvert avec « ?lang=en »,
//   paramètre retiré en version 0.3.60, il reste en français, comme le simulateur ;
//   « Télécharger les ressources du simulateur » remplit sa barre et donne un bilan sans échec (version 0.3.51) ;
// - the fiche NET-01 shows without horizontal scroll, its title without its code and the code under it, with
//   « pas encore relue » as long as data/relecture.yaml does not list it, and its button leads to the simulator; on a
//   phone, « Jouer le défi » (SIT-05) is on screen as soon as the fiche opens;
// - aucune page construite ne garde une espace ordinaire avant « : », « ; », « ? », « ! » ni dans des guillemets
//   (issue #296) ;
// - le simulateur (simulateur/) a un lien vers l'accueil et son propre titre, « Simulateur · TutoPhoto » (INT-19,
//   version 0.3.73) ;
// - accessibilité, lue dans les attributs de la page et non dans l'arbre d'accessibilité (Sujet 38, version 0.4.7 ;
//   constats INT-08, INT-15 et INT-16 de l'audit) : le viseur a tabindex 0, à sa place dans l'ordre de tabulation ;
//   chacune des quatre valeurs de molette est nommée par le nom de sa molette ; le « + » de l'ouverture dit « fermer »,
//   celui de la vitesse « pose plus courte » ; les noms des boutons de l'indicateur et de la mise au point commencent
//   par leur texte, et le premier n'est plus une zone vivante ; la zone vivante du message de la scène est le seul
//   message (#status-message), sans le compteur du chargement ;
// - sans WebGL (getContext rend null pour webgl et webgl2, dans un contexte à part) : le message du simulateur est
//   lisible, c'est-à-dire affiché dans la fenêtre, avec son texte et la version du site, rendu par
//   document.elementFromPoint en son centre, et aucun autre élément de main n'est affiché (le voile du cadre, qui ne
//   prend pas les touchers, le couvrait sans que elementFromPoint le voie) ; le canevas est masqué (constat COD-11 de
//   l'audit, version 0.3.70), le bouton « Défis » de l'en-tête aussi, et la page n'a aucune erreur ; le message dit quoi
//   faire, mot pour mot, et tient en entier dans la fenêtre d'un petit téléphone, droit (320 × 568, 360 × 512) et à
//   l'horizontale (750 × 340, 568 × 320) (issue #290) ;
// - affichage de diagnostic et capacités de rendu en flottants (constats ARC-06 et ARC-13 de l'audit, version 0.3.88),
//   dans deux contextes à part : témoin, capacités du navigateur telles quelles, simulateur ouvert avec
//   « ?diagnostic=densite-complete » et scène chargée : l'affichage donne la version du site, WebGL 2 (WebGL 1 sur le
//   profil webgl1), un débit d'images, la durée d'une image côté processeur, la ligne du processeur graphique, les deux
//   capacités exigées à « oui », la ligne des textures (de 200 à 600 Mio demandés, et la limite du processeur
//   graphique, version 0.4.15) et un viseur à la
//   densité de l'écran, et aucun problème n'est affiché ; extension
//   masquée (getExtension rend null pour EXT_color_buffer_float en WebGL 2, pour OES_texture_float et
//   OES_texture_half_float en WebGL 1, comme les essais de la contre-vérification d'ARC-13), simulateur ouvert avec
//   « ?diagnostic » : le message le dit, avec la mise au point, l'aperçu de la profondeur de champ et la version du
//   site, le déclencheur est grisé, et, réactivé par la routine, un appui ne lance aucun calcul, n'ouvre pas l'écran de
//   revue et le regrise ; l'affichage donne les deux capacités à « non » et le viseur à la densité plafonnée à 2 ;
//   aucune erreur de la page dans les deux contextes, ni de la console dans le témoin ;
// - démarrage arrêté (version 0.4.4, demande de Julien du 22 novembre 2026), dans cinq contextes à part : contexte
//   WebGL perdu dès la création, puis le même restauré, puis perdu au premier createBuffer, les fonctions de création
//   de WebGL rendant null sur un contexte perdu, comme le code de WebKit des branches safari-7618 à safari-7624 (le
//   scénario qui reproduit l'écran de l'iPhone de la capture) ; et une exception sans perte du contexte ; et, depuis la
//   version 0.4.15 (demande de Julien du 23 novembre 2026), le contexte perdu pendant le chargement de la scène, au
//   premier envoi d'une image (texImage2D), puis restauré, avec l'affichage de diagnostic ; dans chaque cas, le message
//   du démarrage arrêté, avec la version du site et « Recharger », lisible et inchangé 2 s plus tard, aucun message des
//   capacités de rendu en flottants, le canevas, le panneau du boîtier et le bouton « Défis » masqués, la ligne des
//   problèmes vide ou avec l'exception rattrapée (pendant le chargement : seulement les exceptions « Unable to
//   create … » de Babylon.js), et aucune erreur non rattrapée (pendant le chargement : aucune autre que celles-là) ;
//   pendant le chargement, le message est suivi de la progression du chargement figée à l'arrêt, et l'affichage de
//   diagnostic reste affiché, sous la ligne des problèmes, avec la ligne « Textures relevées avant la perte du
//   contexte WebGL » et une ligne des textures inchangée, restauration comprise ; pour l'exception sans perte,
//   l'affichage de diagnostic reste affiché sans cette ligne ;
// - manifest of the scene cut (issue #293), in a context of its own, desktop profile only: the loading progress still
//   gives the Mio received and their total, and the credits window the whole list, with the two links of each element;
// - file not received (issues #289 and #292), desktop profile only, one context for each file cut, a model's and the
//   background photo: the message names the thing in French, without any path, with « Recharger », and the console keeps
//   the path; without the background photo, the viewfinder and a photo show a plain grey, not Babylon.js's checkerboard;
//   at the sizes of a phone, the message leaves the folded triangle of the balance indicator reachable, and an unfolded
//   block comes in front of it (issue #291);
// - textures allégées (version 0.4.15), dans un contexte à part : ouvert avec « ?diagnostic=textures-legeres », le
//   simulateur charge sa scène, l'affichage de diagnostic dit les textures allégées, de 30 à 150 Mio demandés (de
//   200 à 600 Mio dans le témoin de l'affichage de diagnostic) et la limite du processeur graphique remise après le
//   chargement, sans problème ni erreur ;
// - mise en page sur téléphone (Sujet 42, version 0.4.10 ; constats INT-04, INT-12, INT-03, INT-11, INT-17, INT-20 et
//   INT-14 de l'audit), profil iphone seulement, dans un contexte à part : le simulateur chargé téléphone tenu à
//   l'horizontale (iPhone 14 émulé, 750 × 340 px) a son panneau à droite du viseur, un cadre d'au moins 60 % de la
//   hauteur de la fenêtre, la vue de dessus et l'indicateur d'équilibre repliés et le bouton « Vue de dessus » dans le
//   viseur ; à cette taille, puis à 390 × 664, 412 × 839, 600 × 960 et 320 × 664 px, dix gestes qui changent les textes
//   de l'en-tête et du panneau (mode et zone de mise au point, modes de déclenchement, boîtier, mode d'exposition et
//   correction, défi, libellés du déclencheur pendant une rafale et un compte à rebours, aperçu coupé, loupe à 100 %),
//   puis le retour aux réglages de départ, ne déplacent ni le viseur, ni le cadre (même sens, même grand côté à 1,5 px
//   près), ni le déclencheur ; aucun libellé n'est coupé, les pastilles restent dans le viseur et hors du bloc « Vue de dessus », la
//   page ne défile pas en largeur ; après un toucher du viseur, l'indication « verrouillée à » est entière et hors de ce
//   bloc ; l'indicateur d'équilibre déplié et « Limites et lecture » ouvert, le bouton « Vue de dessus » et le triangle
//   reçoivent le toucher et le texte défile jusqu'au bout, et, à 360 × 512 px, l'indicateur replié
//   garde son triangle entier (issue #286) ; un toucher de « Vue de dessus » déplie la vue et replie l'indicateur, un
//   toucher du triangle fait l'inverse, et le bouton reste touchable dans les deux cas (issue #378) ; tenu droit, le viseur fait au moins 35 % de la hauteur de la fenêtre ; à
//   320 × 664 px, les fenêtres « Mise au point », « Aperçu », « Exposition » et « Boîtier simulé » montrent « Fermer » sans défiler, se
//   rouvrent en haut, se ferment par un toucher sur le fond (écran tactile émulé) et pas par un appui de souris commencé
//   dedans et relâché sur lui ; à
//   l'horizontale et à 320 × 664 px, l'écran de revue couvre tout l'écran, la photo y fait au moins 90 % de la largeur
//   du cadre, et « Revenir au viseur » et « Enregistrer la photo » sont visibles sans le faire défiler ; à
//   320 × 568 px (iPhone SE émulé), la vue de dessus dépliée reste dans le viseur, et un toucher de son bouton, que
//   l'en-tête ne couvre pas, la replie (issue #285) ;
//   at 527 × 1035 px, a phone with a small display size setting (issue #452): a header without subtitle, two columns
//   of dials, and the review screen over the whole window, the photo as wide as it;
//   sur un petit téléphone tenu à l'horizontale (568 × 320 et 640 × 360 px), les mêmes dix gestes, le cadre horizontal,
//   le viseur plus large que le panneau et le déclencheur entier à l'écran (issue #287) ;
//   à chacune des sept tailles où ces gestes sont joués, la bande « Calcul de la photo… » tient dans la fenêtre et ne couvre
//   rien du viseur (issue #272), lue au départ d'un vrai calcul à 750 × 340 et 320 × 664 px, affichée à la main aux
//   cinq autres ; le même contrôle est fait sur la première photo de chaque profil ; avant le calcul, la bande n'est
//   pas affichée ;
// - la fiche SIT-05 a un bouton « Jouer le défi » (simulateur/?defi=SIT-05), et le simulateur ouvert à l'adresse
//   simulateur?defi=SIT-06, sans la barre finale, ajoute la barre, montre la progression du chargement et a le
//   défi SIT-06 choisi ; tout fichier compté par la progression est chargé par la scène (version 0.3.55) ; le
//   paramètre ?defi= est retiré de l'adresse une fois mémorisé, et après « Aucun défi » puis un rechargement, le
//   bouton dit « Défis » (constat COD-03, version 0.3.72) ; à ce rechargement, en AF-S et en zone automatique gardées,
//   aucun sujet n'est choisi avant le toucher : la pastille ne dit que la distance, le repère est blanc au centre du
//   cadre (issue #277) ;
// - mémoire des réglages (magasin de réglages, constat ARC-02, version 0.4.9) : des réglages mémorisés, changés dans
//   les fenêtres avant ce chargement pour le défi SIT-06 (mode A, correction +0,7 IL, ISO auto coupé,
//   plafond ISO 1600, vitesse minimale 1/60 s, rafale à faible vitesse, retardateur de 2 s, One-Shot, « Élargir zone AF : autour »,
//   détection des animaux, bruit et profondeur de champ du viseur coupés, grille des tiers, histogrammes à l'écran de
//   revue), sont écrits dans tutophoto.boitier, tutophoto.apercu et tutophoto.revue avec les champs d'avant le magasin,
//   sans la marque depuis la version 1.0.125 (un seul boîtier) ni la cadence de Continu L depuis la version 1.0.126, dans le même ordre, puis relus au chargement (fenêtres, boutons du boîtier, de la mise au point et du
//   déclenchement, bouton « Infos ») ; pendant le chargement, rien n'est écrit dans ces trois clés (écritures comptées
//   par un script posé avant lui) ;
// - no group a line could split (issue #298) in the simulator's texts, with --photo on the review screen and after a challenge,
//   and under the names of the three brands: a number and its unit, a camera name, a mode and its letters;
// - l'activité LUM-02 (activites/LUM-02/) : la fiche y mène ; l'exemple « Grande fenêtre » (120 cm à 200 cm) donne une
//   pénombre de 120 × 50 / 200 = 30 cm ; la bonne réponse à la première question est saluée ; pas de défilement horizontal ;
//   source à 150 cm et à 20 cm : pénombre de 30 × 70 / 20 + 150 × 50 / 20 = 480 cm de haut, dite « au-delà du mur
//   dessiné », sans « ombre pleine au centre » dans la légende ; « source », « objet » et « mur » écrits dans le dessin,
//   sans se chevaucher (constats FMA-10 et INT-02, version 0.3.74) ; le calcul de ces valeurs est aussi essayé sans
//   navigateur, par app/tests/lum02Model.test.ts (constat INT-14, version 0.3.87) : la routine lit ce que la page écrit ;
// - avec --photo : les notions « À revoir » du bulletin et le bouton « Fiche » de la fenêtre « Défis » ouvrent la
//   fiche par-dessus le simulateur, et un lien de la fiche vers une autre fiche reste dans la fenêtre ;
// - la scène se charge (le message de chargement disparaît) et aucun problème ne s'affiche à l'écran ; sans
//   « ?diagnostic » dans l'adresse, la page n'a pas d'affichage de diagnostic (version 0.3.88) ;
// - le rendu est à la densité de l'écran plafonnée à 2 (pixels CSS × min(densité, 2), version 0.3.53) et le cadre a les
//   proportions du capteur ;
// - à ISO 6400, le bruit du viseur varie d'une image à l'autre ; aperçu coupé, il disparaît ;
// - au 135 mm à f/1.4, la profondeur de champ du viseur floute le fond ; coupée, le fond redevient net ; les deux
//   mesures se font appareil déplacé de 6 m vers la gauche par la vue de dessus, là où aucun personnage n'entre
//   dans la zone mesurée, puis l'appareil est ramené au départ (version 0.3.59) ;
// - avec --photo, au même endroit (135 mm, f/1.4, mise au point verrouillée sur le sol), une photo à grand flou : le
//   diamètre du flou du bas de la zone de la mesure du viseur (de 15 à 35 % de la largeur, de 10 à 20 % de la hauteur ;
//   cette zone va de 2 à 20 %), ajusté entre elle et une photo de référence à f/22 prise juste avant, vaut de 85 à
//   115 % du flou attendu au fond, même quand le plafond de 5 s arrête le calcul (constat PHY-21 de l'audit, version 0.4.8 : avant,
//   une photo arrêtée après k rendus sur M avait un flou réduit de √(k / M)) ;
// - la loupe passe à 50 %, puis à 100 %, et l'indique ; centrée sur le fond, à ISO 6400, elle montre du bruit ; à
//   50 %, le bruit du vert vaut moins de 85 % de celui du rouge (k compté par pixel CSS : environ 71 %) ; à densité
//   2 (entière), ce bruit est tiré par pixel CSS : mesuré par pixel CSS, il vaut au moins 85 % de celui d'un pixel
//   calculé, aux deux crans (constat PHY-07 de l'audit, version 0.3.78 ; tiré par pixel calculé, il en valait 52 %) ;
// - grilles de cadrage (CMP-02, version 0.3.56) : aucune ligne par défaut ; « Tiers », choisi dans la fenêtre
//   « Aperçu », trace quatre lignes à 1/3 et 2/3 du cadre, « Seize cases » six lignes à 1/4, 1/2 et 3/4, à 1 pixel
//   près ; « Vingt-quatre cases » a six cases sur le grand côté du cadre et quatre sur le petit ; « Tiers et
//   diagonales » ajoute deux diagonales qui couvrent tout le cadre ; le choix est écrit dans tutophoto.apercu ;
//   les lignes ne reçoivent pas les touchers ; la grille est masquée quand la loupe est à 100 % et revient quand
//   elle est coupée ; « Aucune », choisie de nouveau, retire les lignes, et ce choix est écrit lui aussi ; les
//   positions des lignes sont aussi essayées sans navigateur, par app/tests/viewfinder.test.ts (constat INT-14,
//   version 0.3.87) : la routine mesure les lignes dessinées dans le cadre ;
// - le viseur garde au moins 35 % de la hauteur de la fenêtre (iPhone : 41 % avant l'indicateur d'équilibre) ;
// - gestes (constat INT-13 de l'audit, version 0.4.19) : le premier toucher du viseur de l'étape « bruit » arrive à
//   la page en pointerdown de type « touch » sur les profils de téléphone, « mouse » sur ceux d'ordinateur ;
// - indicateur d'équilibre : zone nette et bruit excellent aux réglages par défaut ; au même point du sol,
//   immobile, le rapport signal/bruit à ISO 6400 tombe sous 40 % de celui à ISO 100 (environ 17 % attendus :
//   6 IL de sensibilité en plus, 0,87 IL d'exposition en plus, bruit photonique) ; traînée du chien évaluée ;
// - exposition (BOI-07, BOI-08, MES-04, MES-10) : M et ISO auto (ISO 100) par défaut, comme le Z 6 ; en A à
//   ISO 6400, la vitesse qu'il faudrait dépasse 1/4000 s : elle reste à 1/4000 s et clignote, sa molette, en
//   automatique, grisée ; à ISO 100, la vitesse suit l'ouverture (1/100 s à f/8, 1/400 s à f/4) ; en S à 1/4000 s et
//   ISO 100, l'ouverture qu'il faudrait dépasse f/1.4 : elle reste à f/1.4 et clignote ; avec l'ISO auto, ISO 125, et
//   elle ne clignote plus ; en M, à f/8 et 1/100 s, avec l'ISO auto et une correction de +1 IL, ISO 200, et
//   l'indicateur montre −0,2 IL ;
// - vue de dessus (NET-01, NET-06), en AF-C, zone automatique et détection des yeux : la carte montre des sujets
//   dans la zone nette ; l'appareil reculé de 4 m en touchant la carte mesure de 3,5 à 4,5 m de plus, et « Retour
//   au départ » le ramène, à 0,3 m près ; tourné puis déplacé, il y retrouve aussi sa direction (issue #274) ;
// - « Tout remettre au départ » (issue #274), dans la fenêtre « Boîtier simulé », après un exercice qui a changé les
//   molettes, l'exposition, le déclenchement, la zone AF, l'aperçu, la grille, le trépied, la loupe, le défi, la place et la
//   direction, et verrouillé la mise au point : tout revient, la mémoire du navigateur comprise, sauf les noms choisis ;
//   touché pendant le compte du retardateur, il l'arrête, sans photo, et dans le défi SIT-28 rend le panneau et les
//   gestes (issue #446) ;
// - vue de dessus, groupe (issue #283) : au 70 mm et à f/1.4, le point sur Sophia, le cercle de Fabienne est vert et
//   celui de Percy blanc, et aucun cercle du groupe n'en couvre un autre ; à f/8, les quatre sont verts ;
// - avec --photo : la photo se calcule et n'est pas noire, sa légende commence par le mode et les réglages
//   (« M · f/8 · 1/4000 s · ISO 6400 · 50 mm »), le bulletin qui la suit donne l'exposition et la zone nette, et le
//   bruit au point visé mesuré sur la photo, dont la valeur se relit sur les pixels de la photo, aux bornes de
//   noiseOnPhoto (plus bas ; Sujet 50, version 0.4.20), et la loupe de l'écran de revue fonctionne ; la photo et la
//   loupe affichées gardent les valeurs calculées, sans perte à l'encodage, et « Enregistrer la photo » donne cette
//   image, en PNG (issue #302) ; après « Photo entière », une seconde loupe sur la même photo montre le
//   point touché (COD-14, version 0.3.62) ; une loupe suivie de « Revenir au viseur » pendant son calcul, écran de
//   revue défilé en bas et bouton cliqué en son centre, est jetée, l'écran de revue reste fermé (COD-08 ; B1 de la
//   relecture du Sujet 11) ; une photo en échec (canvas.toBlob mis en échec par la routine) après une bonne photo est
//   dite sans l'image, « Touche la photo… » ni « Enregistrer la photo » d'avant (B10 de la relecture de la version
//   0.3.70 ; version 0.3.71 pour les deux) ;
// - avec --photo, histogrammes et hautes lumières de l'écran de revue (MES-06, MES-07, version 0.3.57) : par défaut,
//   ni histogramme ni clignotement ; « Infos » une fois : quatre histogrammes (luminance, rouge, vert, bleu), la
//   somme des colonnes de chacun égale au nombre de pixels de la photo (le calcul des histogrammes est aussi essayé
//   sans navigateur, par app/tests/histogram.test.ts, version 0.3.86 : la routine lit les colonnes que l'écran de revue
//   a reçues), et la phrase des zones écrêtées visible en son centre, pas sous la barre collée en bas de l'écran de revue
//   (version 0.4.10) ; photo surexposée de 3,2 IL : elle s'ouvre en
//   haut de l'écran de revue, sans défilement gardé de la photo d'avant (INT-17, version 0.3.59), part écrêtée
//   supérieure à 0 dans le texte, puis « Infos » encore une fois : zones écrêtées posées sur la photo, sans prendre
//   les touchers (pointer-events calculé à none, version 0.4.19), et la phrase visible ; avec « réduire les animations », émulé, le calque des zones n'a aucune animation et le texte dit
//   « sans clignoter » ; réglage rendu, il clignote de nouveau (version 0.3.62) ; photo sous-exposée de 3,2 IL :
//   aucune zone, plus de la moitié des pixels de luminance dans la moitié gauche ; alerte des zones sous-exposées
//   (version 1.0.135) : avec les histogrammes, aux réglages de départ, la part des pixels au noir complet écrite avec
//   sa source, à +3,2 IL les zones écrêtées en noir sur la photo, à f/22 et ISO 100 (−8,5 IL) des zones blanches et une
//   part non nulle, sans animation sous « réduire les animations » émulé ; retour à « photo seule » et aux
//   réglages de départ ;
// - avec --photo, défis, en AF-C, zone automatique et détection des yeux : à f/8, le défi SIT-05 (photo de groupe)
//   est réussi (exposition comprise, à +0,2 IL, et photo sans bougé, sur trépied : version 1.4.0), et la ligne « bruit » de son bulletin, mesurée à l'œil visé, se relit sur la photo (Sujet 50, version
//   0.4.20) ; à f/22, le défi SIT-01 est à reprendre, le fond restant net et la photo à −2,8 IL, et le bulletin renvoie
//   à NET-01 et à MES-09 ;
// - avec --photo, rafale (BOI-12) : en rafale à faible vitesse, 3 vues par seconde, déclencheur tenu jusqu'à deux vues au
//   moins, espacées de 1/3 s sur l'horloge de la scène, que l'écran de revue fait défiler ; indicateur d'équilibre
//   coupé, en AF-C, zone automatique et détection des yeux, chacune des deux premières vues a sa ligne « bruit »,
//   mesurée à l'œil de son instant, que l'animation de Sophia déplace : la légende de chacune nomme l'œil, les deux
//   points visés diffèrent, la valeur de chacune se relit sur sa photo, et les deux valeurs diffèrent (Sujet 50,
//   version 0.4.20) ;
// - avec --photo, focus au clavier (issue #308) : pendant le compte du retardateur, le focus mis sur un autre bouton du
//   panneau, puis sur la case « Sur trépied », que le calcul grise, et, dans le défi SIT-28, laissé sur « Déclencher »,
//   grisé dès le compte, est sur « Revenir au viseur » à l'ouverture de l'écran de revue, et non sur la page ; de même
//   quand la fenêtre « Aperçu », ouverte pendant le compte, est fermée pendant le calcul (issue #366) ; témoin, un bouton
//   de l'en-tête, jamais grisé, le garde, sauf si l'écran de revue le couvre ;
// - with --photo, review screen during a self-timer countdown (issue #294), desktop profile only: « Photo entière », « Vue
//   suivante » and « Vue précédente » do not bring « Touche la photo… » back while the touch is ignored; the touch starts
//   no computation, the photo of the self-timer is taken, and the sentence is back with it;
// - mise au point (MAP-04, MAP-05, MAP-09) : AF-S et point sélectif par défaut, comme le Z 6, lus juste après le
//   chargement, avant tout réglage de la mise au point (constat INT-05 de l'audit, version 0.3.64) ; depuis AF-C en
//   zone automatique, AF-S et point sélectif par la fenêtre « Mise au point » (étape « AF-S, zone L et AF-C ») ; en zone
//   automatique, un œil est détecté dans le groupe ; détection coupée, l'appareil prend le
//   sujet le plus proche ; en détection des animaux, l'œil du chien est détecté quand il passe (au plus 30 s), puis,
//   l'appareil tourné vers la partie de sa course qu'aucun personnage ne cache, il n'est pas lâché à découvert
//   (FMA-23, version 0.3.66 ; une perte tolérée en 60 s) ;
//   the dog's eye held in AF-S, then the area mode changed without a touch: the balance indicator no longer names the dog,
//   and going back to the automatic area shows the same target and the same distance again (issue #311) ;
//   en AF-S, toucher le bas du cadre verrouille la distance ; au même endroit, la zone large (L)
//   retient un sujet plus proche (le sol en bas du cadre) ; la distance ne bouge plus quand on relève
//   l'appareil par des glissés de 150 px répétés (vingt au plus), jusqu'à un tangage de 0,55 rad vers le haut au
//   moins, lu par l'accès de la routine une fois l'élan éteint (et, avec --photo, la photo
//   la garde) ; repassé en AF-C, la distance suit la zone, et le contrôle dit l'inclinaison de l'appareil et ce que
//   vise la zone, le fond à 500 m ou ce qui est plus près (version 0.4.19 : l'inclinaison n'était pas lue) ;
// - sujet touché (MAP-07, issue #284), en AF-C et zone automatique : sans toucher, le visage du promeneur prend la mise
//   au point ; un toucher sans visage détecté garde l'endroit touché pendant que le promeneur repasse ; un autre sujet
//   à détecter l'oublie, et « Retour au départ » aussi ;
// - avec --photo, pendant le calcul de cette photo, pointeur enfoncé et déplacé sur le viseur, bouton tenu jusqu'après
//   l'ouverture de l'écran de revue : l'orientation de l'appareil, lue sur la vue de dessus, n'a pas changé à la
//   reprise (COD-01, version 0.3.63) ; après la rafale, un glissé de 120 px sur le viseur tourne de nouveau
//   l'appareil, de 0,15 à 0,40 rad au doigt comme à la souris (issue #310) : ses commandes sont rattachées après le calcul
//   (relecture de la version 0.3.63) ;
// - collimateurs (MAP-06), en AF-C et point sélectif : un toucher en haut à droite du cadre (à 99 % de sa largeur et
//   1 % de sa hauteur) ramène le point dans la zone couverte par l'autofocus, au plus près du point touché, et cette
//   zone mesure 90 % × 100 % du cadre avec le Canon EOS R50, seul boîtier depuis la version 1.0.125, grand et petit
//   côtés échangés en cadre vertical ; elle passe à 100 % × 100 % en zone automatique, où un toucher en haut à droite reste où il est touché, et revient
//   à 90 % × 100 % en point sélectif, le point ramené dedans (version 0.3.80) ;
// - repère après une rotation (issue #299), en AF-S et zone automatique, un point verrouillé loin du centre : fenêtre
//   tournée, le repère garde sa place par rapport au centre du cadre, en grands côtés du cadre, à 2 px près, et la
//   pastille tient dans le viseur ; dans la loupe, il est au milieu ; de 50 à 70 mm, il s'éloigne du centre de 1,4 fois ; en bout d'échelle, il est masqué ;
// - repère après un recadrage (issue #282), mêmes réglages : appareil tourné au doigt ou à la souris, le repère est à la
//   place calculée d'après le lacet, le tangage et la focale, à 2 px près, pastille inchangée ; masqué une fois sorti du
//   cadre, puis de nouveau à sa place au retour ; l'œil du chien tenu en AF-S, puis l'appareil tourné hors de sa course,
//   la ligne de la vitesse ne le nomme plus pendant 10 s ;
// - with --photo, light of the 3D objects (issue #316): on a tripod in M at f/8, ISO 100 and 50 mm, the scene clock at
//   15.5 s, less than 0.3 % of the photo is clipped at 1/100 s, and from 1.2 to 2.3 % at 1/50 s;
// - en fin de profil (constat INT-06 de l'audit, version 0.3.64) : aucun problème affiché à la fin du parcours, la
//   ligne de diagnostic étant relue avant le rechargement du simulateur pour le défi SIT-06, qui l'efface, et après
//   lui, et avant chaque rechargement de la page entre deux étapes (version 0.4.19) ; et aucune erreur de la page ni
//   de la console sur toutes les pages ouvertes par le profil (aucune n'est admise), contrôle compté aussi quand le
//   simulateur ne se charge pas ou que la routine s'arrête sur une exception.

"use strict";
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");

let playwright;
try {
  playwright = require("playwright");
} catch {
  // Version à installer : celle de la CI, lue dans son workflow, qui est aussi celle de la machine de Claude (constat
  // CHX-08 de l'audit, version 0.3.64). Node.js ne cherche pas seul les modules installés par « npm install -g » :
  // la CI donne le dossier de Playwright par NODE_PATH. La ligne est lue sous ses trois écritures YAML (guillemets
  // doubles, simples, ou aucun) ; si elle ne l'est pas (workflow absent, routine copiée hors du dépôt, autre
  // écriture), le message le dit, sans commande : « npm install -g playwright@X.Y.Z » échoue, npm lisant « X.Y.Z »
  // comme une étiquette (relecture de la version 0.3.64).
  const workflow = path.join(__dirname, "..", ".github", "workflows", "routine.yml");
  const line = /^\s*PLAYWRIGHT_VERSION:[ \t]*(["']?)(\d+\.\d+\.\d+)\1[ \t]*(#.*)?\r?$/m;
  const version = fs.existsSync(workflow) ? line.exec(fs.readFileSync(workflow, "utf8"))?.[2] : undefined;
  console.error(
    version
      ? `Playwright est introuvable. Installe la version ${version}, celle de la CI (PLAYWRIGHT_VERSION dans ` +
          ".github/workflows/routine.yml), avec son Chromium, puis donne son dossier à Node.js par NODE_PATH :\n" +
          `  npm install -g playwright@${version} && playwright install chromium\n` +
          '  NODE_PATH="$(npm root -g)" node scripts/test_app.cjs\n' +
          "La CI ajoute --with-deps à « playwright install », qui installe aussi les bibliothèques du système " +
          "dont le navigateur a besoin."
      : "Playwright est introuvable, et sa version n'a pas pu être lue dans .github/workflows/routine.yml " +
          "(PLAYWRIGHT_VERSION : fichier absent, ou ligne écrite autrement). Installe la version écrite dans ce " +
          "fichier du dépôt, celle de la CI, avec son Chromium, puis donne son dossier à Node.js par NODE_PATH.",
  );
  process.exit(2);
}
const { chromium, devices } = playwright;

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const dist = path.resolve(option("--dist", path.join(__dirname, "..", "app", "dist")));
const profileNames = option("--profils", "ordinateur,android,iphone,webgl1").split(",");
const withPhoto = args.includes("--photo");
// Étapes choisies (--etapes, ou --pages pour l'étape « pages » seule) ; null : toutes. Étape où lever une exception
// (--echec-injecte), pour essayer la routine elle-même.
const onlyPages = args.includes("--pages");
const chosenSteps = onlyPages ? new Set(["pages"]) : option("--etapes", null) ? new Set(option("--etapes", "").split(",")) : null;
const injected = option("--echec-injecte", null);
// Navigateurs à la fois (--navigateurs). --echec-injecte navigateur les tue tous : un seul par défaut avec lui, et
// refusé avec plusieurs. Un seul par défaut sur GitHub aussi (en-tête de ce fichier).
const onGithub = process.env.GITHUB_ACTIONS === "true";
const countAt = args.indexOf("--navigateurs");
const askedCount = countAt >= 0 ? args[countAt + 1] : undefined;
if (countAt >= 0 && !/^[1-9]\d*$/.test(askedCount ?? "")) {
  console.error(`--navigateurs : il faut un entier d'au moins 1 (reçu : ${askedCount ?? "rien"}).`);
  process.exit(2);
}
const browserCount =
  countAt >= 0 ? Number(askedCount) : onGithub || chosenSteps !== null || injected === "navigateur" ? 1 : Math.min(4, os.availableParallelism());
if (injected === "navigateur" && browserCount > 1) {
  console.error("--echec-injecte navigateur tue tous les navigateurs de la routine : ne le joue qu'avec --navigateurs 1.");
  process.exit(2);
}
const outDir = option("--sorties", null);
if (outDir) fs.mkdirSync(outDir, { recursive: true });

const PROFILES = {
  ordinateur: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  android: { ...devices["Pixel 7"] },
  iphone: { ...devices["iPhone 14"] },
  // Ordinateur sans WebGL 2, comme certains appareils anciens.
  webgl1: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, noWebgl2: true },
};

// Erreurs admises par le contrôle « aucune erreur de la page ni de la console » (INT-06 de l'audit, version 0.3.64) :
// des expressions régulières, essayées sur le texte relevé (« page : … » ou « console : … »). La liste est partie de
// zéro. Une erreur n'y entre qu'avec sa cause établie, sans rapport avec un défaut, sa raison écrite ici et le choix
// noté dans git show e3ed4f6:docs/propositions.md.
//
// - « échec injecté par la routine » : erreur levée par la routine elle-même, dans canvas.toBlob, pour le contrôle
//   « photo en échec après une bonne photo » (version 0.3.71) ; le simulateur la journalise comme toute erreur du
//   calcul qui n'est pas un refus (app/src/ui/shutter.ts, report). Choix noté dans git show e3ed4f6:docs/propositions.md, section 5,
//   « Écran de revue, loupe et retardateur (Sujet 11) ».
const ADMITTED_ERRORS = [/échec injecté par la routine/];

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".hdr": "application/octet-stream", ".txt": "text/plain", ".md": "text/markdown" };

function serve(root) {
  // Le dossier servi, en chemin absolu, terminé par le séparateur : sans lui, un dossier voisin dont le nom commence
  // pareil passerait le contrôle.
  const base = path.resolve(root) + path.sep;
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    // Le chemin demandé est résolu sous le dossier, ce qui retire ses « .. », puis refusé s'il n'y est plus. Un chemin
    // qui finit par « / » vise l'index du dossier : la racine, résolue seule, perdrait son séparateur et serait refusée.
    // Un seul test `startsWith` sur un chemin résolu : c'est la forme que CodeQL sait lire (js/path-injection).
    const requested = path.resolve(base, "." + path.sep + url, url.endsWith("/") ? "index.html" : "");
    if (!requested.startsWith(base)) return res.writeHead(403).end();
    // Un dossier demandé sans barre finale est servi par son index. Le chemin vérifié n'est pas réaffecté : après une
    // réaffectation, CodeQL ne sait plus qu'il l'a été, et signale les accès qui suivent.
    const served =
      fs.existsSync(requested) && fs.statSync(requested).isDirectory() ? path.join(requested, "index.html") : requested;
    if (!fs.existsSync(served)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": TYPES[path.extname(served)] ?? "application/octet-stream" });
    fs.createReadStream(served).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

/** Écart type de la différence entre deux captures, ÷ √2, sur le haut du cadre (fond immobile), par canal. */
async function frameNoise(page) {
  return page.evaluate(async () => {
    const canvas = document.getElementById("scene");
    const grab = () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const copy = document.createElement("canvas");
        copy.width = canvas.width;
        copy.height = canvas.height;
        const g = copy.getContext("2d");
        g.drawImage(canvas, 0, 0);
        resolve(g.getImageData(0, 0, copy.width, Math.floor(copy.height / 4)).data);
      })));
    const a = await grab();
    await new Promise((r) => setTimeout(r, 300));
    const b = await grab();
    const sums = [0, 0, 0];
    const squares = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < a.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const d = a[i + c] - b[i + c];
        sums[c] += d;
        squares[c] += d * d;
      }
      n++;
    }
    return sums.map((s, c) => Math.sqrt(Math.max(0, squares[c] / n - (s / n) ** 2)) / Math.SQRT2);
  });
}

/**
 * Bruit de la loupe du viseur (constat PHY-07 de l'audit, version 0.3.78), par canal : écart type de la différence entre
 * deux captures, ÷ √2, sur une zone du cadre (de 20 à 80 % de sa largeur et de sa hauteur ; l'appelant centre la loupe
 * sur un point du fond immobile), par pixel calculé et par pixel CSS. Le bruit par pixel CSS est celui de la moyenne
 * des densité × densité pixels calculés d'un pixel CSS, en blocs alignés sur la grille des tirages du shader, dont
 * l'origine est en bas à gauche du canevas (gl_FragCoord). Tiré par pixel CSS, le bruit est le même pour les pixels
 * calculés d'un bloc : les deux mesures se valent. Tiré par pixel calculé, à densité 2, le bruit par pixel CSS vaut la
 * moitié du bruit par pixel calculé. Trois paires de captures, variances moyennées. La mesure par pixel CSS ne vaut
 * qu'à une densité entière (integer) : à 1,5, les cellules du shader ont 1 ou 2 pixels calculés de côté, et des blocs
 * de 2 × 2 ne les suivent pas (relecture de la version 0.3.78).
 */
async function loupeNoise(page) {
  return page.evaluate(async () => {
    const canvas = document.getElementById("scene");
    const box = canvas.getBoundingClientRect();
    const frame = document.getElementById("frame").getBoundingClientRect();
    const sx = canvas.width / box.width;
    const sy = canvas.height / box.height;
    const d = Math.max(1, Math.round(sx));
    // x0 multiple de d ; y0 tel que les d lignes d'un bloc (de haut en bas) soient celles d'une cellule du shader :
    // la ligne i a pour ligne du shader H − 1 − i, et une cellule groupe les lignes du shader d·m à d·m + d − 1.
    let x0 = Math.round((frame.left - box.left + 0.2 * frame.width) * sx);
    let y0 = Math.round((frame.top - box.top + 0.2 * frame.height) * sy);
    x0 -= x0 % d;
    while ((canvas.height - 1 - y0) % d !== d - 1) y0++;
    let w = Math.round(0.6 * frame.width * sx);
    let h = Math.round(0.6 * frame.height * sy);
    w -= w % d;
    h -= h % d;
    const grab = () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const copy = document.createElement("canvas");
        copy.width = canvas.width;
        copy.height = canvas.height;
        const g = copy.getContext("2d");
        g.drawImage(canvas, 0, 0);
        resolve(g.getImageData(x0, y0, w, h).data);
      })));
    const px = [0, 0, 0];
    const css = [0, 0, 0];
    const PAIRS = 3;
    for (let p = 0; p < PAIRS; p++) {
      const a = await grab();
      await new Promise((r) => setTimeout(r, 300));
      const b = await grab();
      for (let c = 0; c < 3; c++) {
        let s = 0, s2 = 0, n = 0, bs = 0, bs2 = 0, nb = 0;
        for (let by = 0; by < h; by += d) {
          for (let bx = 0; bx < w; bx += d) {
            let block = 0;
            for (let yy = 0; yy < d; yy++) {
              for (let xx = 0; xx < d; xx++) {
                const i = ((by + yy) * w + bx + xx) * 4 + c;
                const diff = (a[i] - b[i]) / Math.SQRT2;
                s += diff;
                s2 += diff * diff;
                n++;
                block += diff;
              }
            }
            block /= d * d;
            bs += block;
            bs2 += block * block;
            nb++;
          }
        }
        px[c] += Math.max(0, s2 / n - (s / n) ** 2) / PAIRS;
        css[c] += Math.max(0, bs2 / nb - (bs / nb) ** 2) / PAIRS;
      }
    }
    const integer = Math.abs(sx - d) < 0.01 && Math.abs(sy - d) < 0.01;
    return { density: d, integer, px: px.map(Math.sqrt), css: css.map(Math.sqrt), zone: `${w}×${h}` };
  });
}

/**
 * Netteté d'une zone du cadre : moyenne de la valeur absolue du laplacien, en niveaux de gris. Zone en haut à
 * gauche du cadre (de 15 à 35 % de sa largeur, de 2 à 20 % de sa hauteur). Au 135 mm, appareil au point de
 * départ, cette zone ne montre pas que le fond (mesuré le 15 novembre 2026 sur le profil ordinateur, fenêtre de
 * 1280 × 800) : la tête de Sophia, qui bouge, y entre par la droite pendant une partie de son animation, et le
 * promeneur la traverse. L'appelant déplace donc l'appareil là où la zone ne montre que le fond (contrôle
 * « profondeur de champ du viseur »).
 */
async function sharpness(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const canvas = document.getElementById("scene");
        const frame = document.getElementById("frame").getBoundingClientRect();
        const box = canvas.getBoundingClientRect();
        const sx = canvas.width / box.width;
        const sy = canvas.height / box.height;
        const x0 = Math.round((frame.left - box.left + 0.15 * frame.width) * sx);
        const y0 = Math.round((frame.top - box.top + 0.02 * frame.height) * sy);
        const w = Math.round(0.2 * frame.width * sx);
        const h = Math.round(0.18 * frame.height * sy);
        const copy = document.createElement("canvas");
        copy.width = canvas.width;
        copy.height = canvas.height;
        const g = copy.getContext("2d");
        g.drawImage(canvas, 0, 0);
        const d = g.getImageData(x0, y0, w, h).data;
        const grey = (x, y) => { const i = (y * w + x) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; };
        let sum = 0;
        let n = 0;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            sum += Math.abs(4 * grey(x, y) - grey(x - 1, y) - grey(x + 1, y) - grey(x, y - 1) - grey(x, y + 1));
            n++;
          }
        }
        resolve(sum / n);
      }))),
  );
}

/**
 * Diamètre du flou d'une zone d'une photo, en pixels de la photo (Sujet 39, version 0.4.8 ; constat PHY-21 de l'audit) :
 * celui du disque uniforme qui, appliqué à une photo de référence de la même vue, approche le mieux la photo floue sur
 * la zone, au sens des moindres carrés, avec un gain et un décalage libres ; méthode de la contre-vérification du
 * constat, qui ajustait un disque sur une photo de référence à f/22. Chaque région est la zone et une marge de `margin`
 * pixels de chaque côté, en lumière linéaire : moyenne des trois couches, chacune à la puissance 2,2, la photo étant
 * écrite à la puissance 1/2,2 (app/src/camera/photo.ts). Le disque est appliqué ligne par ligne : demi-largeur
 * √(r² − dy²), le dernier pixel de chaque côté compté pour sa part. Diamètres essayés : de 2 à 2 × margin, de 2 en 2,
 * puis au demi-pixel près autour du meilleur, et sommet de la parabole des trois meilleurs.
 */
function blurDiameter(reference, photo, margin) {
  const width = reference.width;
  const height = reference.height;
  const zoneWidth = width - 2 * margin;
  const zoneHeight = height - 2 * margin;
  const prefix = new Float64Array(height * (width + 1));
  for (let y = 0; y < height; y++) {
    let sum = 0;
    for (let x = 0; x < width; x++) {
      sum += reference.luma[y * width + x];
      prefix[y * (width + 1) + x + 1] = sum;
    }
  }
  const row = (y, from, to) => prefix[y * (width + 1) + to + 1] - prefix[y * (width + 1) + from];
  const error = (diameter) => {
    const r = diameter / 2;
    const lines = [];
    let weight = 0;
    for (let dy = -Math.floor(r); dy <= Math.floor(r); dy++) {
      const half = Math.sqrt(r * r - dy * dy);
      const full = Math.floor(half);
      lines.push({ dy, full, part: half - full });
      weight += 2 * full + 1 + 2 * (half - full);
    }
    let n = 0;
    let sb = 0;
    let st = 0;
    let sbb = 0;
    let sbt = 0;
    let stt = 0;
    for (let y = margin; y < margin + zoneHeight; y++) {
      for (let x = margin; x < margin + zoneWidth; x++) {
        let b = 0;
        for (const { dy, full, part } of lines) {
          const yy = y + dy;
          b += row(yy, x - full, x + full) + part * (reference.luma[yy * width + x - full - 1] + reference.luma[yy * width + x + full + 1]);
        }
        b /= weight;
        const t = photo.luma[y * width + x];
        n++;
        sb += b;
        st += t;
        sbb += b * b;
        sbt += b * t;
        stt += t * t;
      }
    }
    // Moindres carrés de t ≈ gain × b + décalage : résidu = variance de t − covariance² / variance de b.
    const vb = sbb / n - (sb / n) ** 2;
    const vt = stt / n - (st / n) ** 2;
    const cbt = sbt / n - (sb / n) * (st / n);
    return vt - (cbt * cbt) / vb;
  };
  let best = 2;
  let bestError = Infinity;
  for (let d = 2; d <= 2 * margin; d += 2) {
    const e = error(d);
    if (e < bestError) {
      bestError = e;
      best = d;
    }
  }
  const tried = [];
  for (let d = Math.max(1, best - 2); d <= Math.min(2 * margin, best + 2); d += 0.5) tried.push([d, error(d)]);
  tried.sort((a, b) => a[1] - b[1]);
  const [[d0, e0]] = tried;
  const left = tried.find(([d]) => Math.abs(d - (d0 - 0.5)) < 1e-9);
  const right = tried.find(([d]) => Math.abs(d - (d0 + 0.5)) < 1e-9);
  if (!left || !right) return d0;
  const curvature = left[1] - 2 * e0 + right[1];
  return curvature > 0 ? d0 + (0.25 * (left[1] - right[1])) / curvature : d0;
}

/** Pages HTML du site construit. */
function htmlPages(root) {
  return fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => path.join(entry.parentPath, entry.name));
}

/**
 * Liens internes des pages HTML du site construit : fichier visé présent, ancre portée par un seul élément de la
 * page visée (un identifiant en double fait viser le premier, peut-être masqué : INT-01, Sujet 13).
 */
function checkLinks(root) {
  const pages = htmlPages(root);
  const broken = [];
  let links = 0;
  for (const file of pages) {
    const html = fs.readFileSync(file, "utf8");
    for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const target = m[1];
      if (/^(https?:|mailto:|data:)/.test(target) || target.startsWith("/src/")) continue;
      links++;
      const [pathAndQuery, anchor] = target.split("#");
      const rel = pathAndQuery.split("?")[0];
      let dest = rel === "" ? file : path.resolve(path.dirname(file), rel);
      if (fs.existsSync(dest) && fs.statSync(dest).isDirectory()) dest = path.join(dest, "index.html");
      const where = `${path.relative(root, file)} → ${target}`;
      if (!fs.existsSync(dest)) broken.push(where);
      else if (anchor) {
        const escaped = anchor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const count = (fs.readFileSync(dest, "utf8").match(new RegExp(`\\sid="${escaped}"`, "g")) ?? []).length;
        if (count !== 1) broken.push(`${where} (ancre ${count === 0 ? "absente" : `portée par ${count} éléments`})`);
      }
    }
  }
  return [{
    label: "liens internes des pages",
    ok: broken.length === 0 && links > 0,
    detail: broken.length ? `${broken.length} cassé(s) : ${broken.slice(0, 5).join(" ; ")}` : `${pages.length} pages, ${links} liens`,
  }];
}

/**
 * Ordinary spaces before « : », « ; », « ? », « ! » or inside guillemets, in the text and the attributes read of each built
 * page (issue #296), and between a number and its unit in its text, links and code left out (issue #448): a line could
 * start with the punctuation or with the unit.
 */
async function checkSpaces(page, base, check) {
  const urls = htmlPages(dist).map((file) => path.relative(dist, file).split(path.sep).join("/"));
  await page.goto(`${base}/`);
  const read = await page.evaluate(async (list) => {
    const left = [];
    const units = [];
    // Written apart from the conversion (app/src/frenchSpaces.ts), on purpose, as in checkGroups.
    const unit = /\d (?:[mc\u00b5\u03bc]?m|px|m?s|(?:d['’])?IL|Mio|vps|%)(?![\p{L}\p{N}'’])/gu;
    let kept = 0;
    let pages = 0;
    for (const url of list) {
      const response = await fetch(url);
      if (!response.ok) continue;
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      pages++;
      doc.querySelectorAll("script, style").forEach((node) => node.remove());
      const texts = [doc.documentElement.textContent];
      for (const name of ["content", "aria-label", "title", "alt"]) {
        doc.querySelectorAll(`[${name}]`).forEach((node) => texts.push(node.getAttribute(name)));
      }
      for (const text of texts) {
        for (const m of text.matchAll(/\s[:;?!»]|«\s/g)) {
          if (!/[\u00a0\u202f]/.test(m[0])) left.push(`${url} « ${text.slice(Math.max(0, m.index - 20), m.index + 10).trim()} »`);
        }
      }
      doc.querySelectorAll("a, code").forEach((node) => node.replaceWith("\u2026"));
      const body = doc.body.textContent;
      for (const m of body.matchAll(unit)) units.push(`${url} « ${body.slice(Math.max(0, m.index - 20), m.index + 10).trim()} »`);
      kept += (body.match(/\d\u00a0(?:mm|m|s|IL|%)/g) ?? []).length;
    }
    return { pages, count: left.length, first: left.slice(0, 5), units: units.length, firstUnits: units.slice(0, 5), kept };
  }, urls);
  check(
    "espaces de la ponctuation, toutes les pages",
    read.pages === urls.length && read.pages > 0 && read.count === 0,
    `${read.pages} page(s) lue(s) sur ${urls.length}, ${read.count} espace(s) ordinaire(s)${read.count ? ` : ${read.first.join(" ; ")}` : ""}`,
  );
  check(
    "un nombre et son unité, toutes les pages, hors liens et code (issue #448)",
    read.pages === urls.length && read.kept > 0 && read.units === 0,
    `${read.units} espace(s) ordinaire(s), ${read.kept} insécable(s)${read.units ? ` : ${read.firstUnits.join(" ; ")}` : ""}`,
  );
}

/** Fiche relue dans data/relecture.yaml (même forme de ligne que app/scripts/build-pages.mjs). */
function isReviewed(id) {
  const text = fs.readFileSync(path.join(__dirname, "..", "data", "relecture.yaml"), "utf8");
  return new RegExp(`^  - \\{fiche: ${id}, date: `, "m").test(text);
}

/** Accueil et fiche, avant le simulateur. */
async function checkPages(page, base, name, check) {
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await checkSpaces(page, base, check);
  // Lecture de l'accueil : langue de la page, fiches listées, premier titre de porte, restes d'un choix de langue.
  const readHome = () =>
    page.evaluate(() => ({
      lang: document.documentElement.lang,
      items: document.querySelectorAll("main li a[href^='fiches/']").length,
      door: document.querySelector("main h2")?.textContent ?? "",
      switches: document.querySelectorAll(".lang-switch, [data-lang-block], [data-lang], [hreflang]").length,
    }));
  await page.goto(`${base}/`);
  const home = await readHome();
  const homeOverflow = await overflow();
  check(
    "accueil en français, sans bouton de langue",
    home.lang === "fr" && home.items > 0 && home.door === "Je suis en situation" && home.switches === 0 && homeOverflow <= 0,
    `langue ${home.lang}, ${home.items} fiches listées, « ${home.door} », ${home.switches} élément(s) de choix de langue, débordement ${homeOverflow} px`,
  );
  // Le paramètre ?lang= est retiré (version 0.3.60) : une adresse qui le porte encore ouvre l'accueil en français.
  await page.goto(`${base}/?lang=en`);
  const homeEn = await readHome();
  check(
    "accueil ouvert avec ?lang=en : en français",
    homeEn.lang === "fr" && homeEn.items === home.items && homeEn.door === "Je suis en situation",
    `langue ${homeEn.lang}, ${homeEn.items} fiches listées, « ${homeEn.door} »`,
  );
  // Bouton « Télécharger les ressources du simulateur » (version 0.3.51) : barre à 100 %, bilan sans échec.
  await page.click("[data-prefetch]");
  const prefetch = await page
    .waitForFunction(() => /Téléchargé|échec/.test(document.querySelector(".prefetch-status")?.textContent ?? ""), null, { timeout: 120000 })
    .then(() =>
      page.evaluate(() => {
        const block = document.querySelector("main");
        return { text: block.querySelector(".prefetch-status").textContent, value: block.querySelector(".prefetch progress").value, errors: block.querySelectorAll(".prefetch-errors li").length };
      }),
    )
    .catch(() => ({ text: "", value: 0, errors: -1 }));
  check(
    "accueil : téléchargement des ressources du simulateur",
    /^Téléchargé\u00a0: \d+,\d\u00a0Mio en .*, débit moyen \d+,\d Mbit\/s\./.test(prefetch.text) && prefetch.value === 100 && prefetch.errors === 0,
    `${prefetch.text.slice(0, 90)} ; barre ${Math.round(prefetch.value)} % ; ${prefetch.errors} échec(s)`,
  );
  if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-accueil.png`), fullPage: true });
  await page.goto(`${base}/fiches/NET-01.html`);
  const fiche = await page.evaluate(() => ({
    title: document.querySelector("h1")?.textContent ?? "",
    ref: document.querySelector(".ref")?.textContent ?? "",
    banner: document.querySelectorAll(".banner").length,
    sections: [...document.querySelectorAll("h2")].map((h) => h.textContent).join(", "),
    simulator: document.querySelector(".actions a")?.getAttribute("href") ?? "",
  }));
  const ficheOverflow = await overflow();
  const reviewed = isReviewed("NET-01");
  check(
    "fiche NET-01 en français",
    fiche.title === "Profondeur de champ" &&
      fiche.ref === (reviewed ? "NET-01" : "NET-01 · pas encore relue") &&
      fiche.banner === (reviewed ? 0 : 1) &&
      fiche.simulator === "../simulateur/" &&
      ficheOverflow <= 0,
    `« ${fiche.title} », « ${fiche.ref} » ; bandeau de relecture : ${fiche.banner ? "oui" : "non"} ; sections : ${fiche.sections} ; débordement ${ficheOverflow} px`,
  );
  if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-fiche.png`), fullPage: true });
  await page.goto(`${base}/fiches/SIT-05.html`);
  const play = await page.evaluate(() => {
    const a = document.querySelector(".actions a");
    return { text: a?.textContent ?? "", href: a?.getAttribute("href") ?? "" };
  });
  check("fiche SIT-05 : bouton « Jouer le défi »", play.text === "Jouer le défi" && play.href === "../simulateur/?defi=SIT-05", `« ${play.text} » → ${play.href}`);
  // Same width limit as the fiche's style sheet (scripts/build-pages.mjs): under it the action stays at the bottom.
  const phone = await page.evaluate(() => {
    if (!matchMedia("(max-width: 599px)").matches) return null;
    const box = document.querySelector(".actions a").getBoundingClientRect();
    return { top: Math.round(box.top), bottom: Math.round(box.bottom), height: innerHeight, scroll: scrollY };
  });
  if (phone)
    check(
      "fiche SIT-05 sur un téléphone : « Jouer le défi » à l'écran dès l'ouverture",
      phone.scroll === 0 && phone.top >= 0 && phone.bottom <= phone.height,
      `bouton de ${phone.top} à ${phone.bottom} px, écran de ${phone.height} px, défilement ${phone.scroll} px`,
    );
  // Activité LUM-02 (version 0.3.50).
  await page.goto(`${base}/fiches/LUM-02.html`);
  const toActivity = await page.evaluate(() => document.querySelector(".actions a")?.getAttribute("href") ?? "");
  await page.goto(`${base}/activites/LUM-02/`);
  await page.click('[data-preset="window"]');
  const penumbra = await page.evaluate(() => document.getElementById("act-penumbra").textContent);
  await page.click('[data-question="0"][data-answer="0"]');
  const feedback = await page.evaluate(() => document.querySelector(".act-feedback")?.className ?? "");
  const activityOverflow = await overflow();
  check(
    "activité LUM-02 : pénombre et question",
    toActivity === "../activites/LUM-02/" && /30,0 cm/.test(penumbra) && /passed/.test(feedback) && activityOverflow <= 0,
    `fiche → ${toActivity} ; ${penumbra} ; réponse : ${feedback} ; débordement ${activityOverflow} px`,
  );
  // Pénombre hors du mur dessiné et légende sans ombre pleine (FMA-10) ; noms dans le dessin (INT-02).
  const beyond = await page.evaluate(() => {
    const size = document.getElementById("act-size");
    const distance = document.getElementById("act-distance");
    size.value = "150";
    distance.value = "20";
    size.dispatchEvent(new Event("input"));
    const boxes = [...document.querySelectorAll(".act-label")].map((node) => ({ text: node.textContent, box: node.getBoundingClientRect() }));
    const overlap = boxes.some((a, i) => boxes.slice(i + 1).some((b) => a.box.left < b.box.right && b.box.left < a.box.right && a.box.top < b.box.bottom && b.box.top < a.box.bottom));
    return {
      penumbra: document.getElementById("act-penumbra").textContent,
      legend: document.getElementById("act-legend").textContent,
      labels: boxes.map((b) => b.text).join(", "),
      overlap,
    };
  });
  check(
    "activité LUM-02 : pénombre hors du mur, légende, noms du dessin",
    /480,0 cm/.test(beyond.penumbra) && /au-delà du mur dessiné/.test(beyond.penumbra) && !/ombre pleine au centre/.test(beyond.legend) && beyond.labels === "source, objet, mur" && !beyond.overlap,
    `${beyond.penumbra} ; ${beyond.legend} ; noms : ${beyond.labels}${beyond.overlap ? " (chevauchés)" : ""}`,
  );
  if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-activite-LUM-02.png`), fullPage: true });
}

/**
 * Simulateur sans WebGL (constat COD-11 de l'audit, version 0.3.70), dans un contexte à part, aux dimensions du
 * profil : le message doit être lisible, pas seulement présent.
 */
async function checkNoWebgl(browser, contextOptions, base, check) {
  const context = await browser.newContext(contextOptions);
  try {
    await context.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, attributes) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
        return original.call(this, type, attributes);
      };
    });
    const page = await context.newPage();
    // Erreurs de ce contexte, relevées à part du contexte principal (relecture du Sujet 10).
    const errors = [];
    page.on("pageerror", (error) => errors.push(`page : ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console : ${message.text()}`);
    });
    await page.goto(`${base}/simulateur/`);
    await page.waitForFunction(() => !document.getElementById("no-webgl").hidden, null, { timeout: 30000 });
    const r = await page.evaluate(() => {
      const message = document.getElementById("no-webgl");
      const canvas = document.getElementById("scene");
      const box = message.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      // Opacité du message, produit de celles de ses ancêtres : elementFromPoint voit un élément transparent
      // (relecture de la version 0.4.19 : le contrôle réussissait sur une construction au message en opacity: 0).
      let opacity = 1;
      for (let e = message; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
      const shown = [...document.querySelector("main").children]
        .filter((e) => e !== message && getComputedStyle(e).display !== "none")
        .map((e) => e.id || e.className);
      return {
        text: message.textContent,
        top: Math.round(box.top),
        bottom: Math.round(box.bottom),
        height: innerHeight,
        hit: hit !== null && message.contains(hit),
        opacity,
        shown,
        canvas: getComputedStyle(canvas).display,
        challenges: getComputedStyle(document.getElementById("challenge-button")).display,
      };
    });
    check(
      "sans WebGL : message lisible, qui dit quoi faire, rectangle de la scène masqué",
      /^Ce navigateur ne permet pas d'afficher la scène 3D \(WebGL indisponible\)\. Mets-le à jour, puis redémarre-le\. Si rien ne change, essaie un autre navigateur\. Sur un ordinateur, vérifie aussi que l'accélération matérielle est activée dans les paramètres du navigateur, et mets à jour le pilote de la carte graphique\. Version du site\u00a0: \d+\.\d+\.\d+\.$/.test(r.text) &&
        r.top >= 0 &&
        r.bottom <= r.height &&
        r.hit &&
        r.opacity === 1 &&
        r.shown.length === 0 &&
        r.canvas === "none" &&
        r.challenges === "none" &&
        errors.length === 0,
      `« ${r.text} » ; de ${r.top} à ${r.bottom} px sur ${r.height} ; rendu en son centre : ${r.hit ? "oui" : "non"} ; opacité ${r.opacity} ; autres éléments affichés : ${r.shown.join(", ") || "aucun"} ; canevas : ${r.canvas} ; bouton « Défis » : ${r.challenges} ; erreurs : ${errors.join(" | ") || "aucune"}`,
    );
    // Small phones, upright then sideways (issue #290): the whole message must show without scrolling. No scene is
    // loaded here, so every profile can play the four sizes.
    const sizes = [];
    for (const [width, height] of [[320, 568], [360, 512], [750, 340], [568, 320]]) {
      await page.setViewportSize({ width, height });
      sizes.push(
        await page.evaluate(() => {
          const message = document.getElementById("no-webgl");
          const box = message.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          const top = Math.round(box.top);
          const bottom = Math.round(box.bottom);
          const header = Math.round(document.querySelector(".bar").getBoundingClientRect().bottom);
          return {
            ok: top >= header && bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth && hit !== null && message.contains(hit),
            text: `${innerWidth} × ${innerHeight} : de ${top} à ${bottom} px, en-tête jusqu'à ${header}`,
          };
        }),
      );
    }
    check(
      "sans WebGL : message entier dans la fenêtre d'un petit téléphone, droit et à l'horizontale",
      sizes.every((size) => size.ok),
      sizes.map((size) => `${size.text}${size.ok ? "" : " (NON)"}`).join(" ; "),
    );
  } finally {
    await context.close();
  }
}

/** Phones held upright then sideways; at 915 × 412 the message covered a part of the triangle only. */
const FAILURE_SIZES = [[390, 664], [320, 568], [360, 512], [750, 340], [568, 320], [915, 412]];

/**
 * In the page: what the failure message covers. A button is clicked only where it is at its centre, as a finger would.
 * `room` is false where the viewfinder (87 px high at 360 × 512) holds no unfolded block.
 */
function failureLayout(room) {
  const $ = (id) => document.getElementById(id);
  const faults = [];
  const reached = (node, spots) => {
    const r = node.getBoundingClientRect();
    return spots.every((x) => spots.every((y) => node.contains(document.elementFromPoint(r.x + r.width * x, r.y + r.height * y))));
  };
  const touch = (id) => {
    if (!reached($(id), [0.5])) return faults.push(`${id} recouvert`);
    $(id).click();
  };
  const expect = (label, balance, topView) => {
    const state = ["balance", "top-view"].map((id) => !$(id).classList.contains("collapsed"));
    if (state[0] !== balance || state[1] !== topView) faults.push(`${label} : indicateur ${state[0] ? "déplié" : "replié"}, vue de dessus ${state[1] ? "dépliée" : "repliée"}`);
  };
  const reload = document.querySelector("#status button");
  if (!reached($("balance-toggle"), [0.1, 0.5, 0.9])) faults.push("triangle recouvert");
  if (!reached(reload, [0.5])) faults.push("« Recharger » hors d'atteinte");
  // Lower than 200 px, one more line, from a wider font or a longer name, is enough to make it scroll.
  if (document.querySelector("main").clientHeight > 200 && $("status").scrollHeight > $("status").clientHeight + 1) faults.push("message à faire défiler");
  if (!room) return faults;
  const opaque = (id) => {
    if (!/^rgb\(/.test(getComputedStyle($(id)).backgroundColor)) faults.push(`${id} déplié : le message se lit au travers`);
  };
  touch("balance-toggle");
  expect("triangle touché", true, false);
  opaque("balance");
  for (const id of ["balance-title", "balance-noise"]) {
    $(id).scrollIntoView({ block: "nearest" });
    if (!reached($(id), [0.5])) faults.push(`${id} recouvert, indicateur déplié`);
  }
  $("balance").scrollTop = 0;
  touch("balance-toggle");
  expect("triangle touché deux fois", false, false);
  // Unfolded by the code: at 320 × 568 the message, as before, covers this button while both blocks are folded.
  $("top-view-toggle").click();
  opaque("top-view");
  if (!reached($("top-view-toggle"), [0.1, 0.5, 0.9])) faults.push("« Vue de dessus » dépliée, son bouton recouvert");
  touch("top-view-toggle");
  expect("« Vue de dessus » touchée deux fois", false, false);
  return faults;
}

/**
 * Longest wait for the load event of a page that starts the simulator, in ms. Software rendering delays that event: on a
 * slow machine it came after 21 s for one simulator, and after 38 s for the two that checkMissingFile loads at once, past
 * the 30 s that Playwright allows by default (issue #413).
 */
const LOAD_TIMEOUT_MS = 300000;

/**
 * Manifest of the scene cut (issue #293), in a context of its own: the loading progress and the credits window do not
 * depend on the network. One file of the scene is held without an answer, so that the loading is still in progress
 * when the text is read, whatever the speed of the machine.
 */
async function checkMissingManifest(browser, contextOptions, base, check) {
  const context = await browser.newContext(contextOptions);
  try {
    // Read outside the page, whose own requests for it are cut below.
    const manifest = await (await context.request.get(`${base}/scenes/parc/scene.json`)).json();
    const loaded = manifest.assets.filter((asset) => !asset.on_demand).flatMap((asset) => asset.files);
    const bytes = loaded.filter((file) => !file.path.endsWith(".txt")).reduce((sum, file) => sum + file.bytes, 0);
    const total = Math.round(bytes / 2 ** 20);
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(LOAD_TIMEOUT_MS);
    await page.route("**/scenes/parc/scene.json", (route) => route.abort());
    await page.route("**/dennis_posed_004/scene.bin", () => undefined);
    await page.goto(`${base}/simulateur/`);
    const progress = `^\\s*\\d+ / ${total}\\sMio reçus · \\d+\\ss`;
    await page
      .waitForFunction((pattern) => new RegExp(pattern).test(document.getElementById("status-detail").textContent), progress, { timeout: 60000 })
      .catch(() => undefined);
    const detail = await page.evaluate(() => document.getElementById("status-detail").textContent);
    check(
      "manifeste de la scène non reçu : la progression du chargement donne les Mio reçus et leur total",
      new RegExp(progress).test(detail),
      `« ${detail} » ; total attendu : ${total} Mio`,
    );
    await openSetting(page, "credits");
    const items = await page.evaluate(() =>
      [...document.querySelectorAll("#credits-list > li")].map((item) => [...item.querySelectorAll("a")].map((a) => `${a.textContent} ${a.getAttribute("href")}`)),
    );
    const complete =
      items.length === manifest.assets.length &&
      manifest.assets.every((asset, i) => items[i].length === 2 && items[i][0] === `${asset.title} ${asset.source}` && items[i][1].endsWith(` ${asset.license_url}`));
    check(
      "manifeste de la scène non reçu : la fenêtre « Crédits » donne chaque élément, son œuvre et sa licence",
      complete,
      `${items.length} ligne(s) pour ${manifest.assets.length} élément(s) ; liens par ligne : ${items.map((links) => links.length).join(", ")}`,
    );
  } finally {
    await context.close();
  }
}

/** Unfolds the balance indicator while the scene loads; false when it stays folded, or when the failure came first. */
async function unfoldWhileLoading(page) {
  return page
    .waitForFunction(
      () => {
        const balance = document.getElementById("balance");
        if (balance.classList.contains("collapsed") && document.getElementById("balance-title").textContent) document.getElementById("balance-toggle").click();
        return !balance.classList.contains("collapsed") && document.querySelector("#status button") === null;
      },
      null,
      { timeout: 60000 },
    )
    .then(() => true, () => false);
}

/**
 * The failure message on a phone (issue #291): it folded the indicator unfolded before; then, at each size of
 * FAILURE_SIZES, it is off the folded triangle, and the indicator, then the top view, unfold in front of it.
 */
async function checkPhoneMessage(page, check, unfolded) {
  const folded = await page.evaluate(() => ["balance", "top-view"].every((id) => document.getElementById(id).classList.contains("collapsed")));
  check(
    "fichier non reçu, petit écran : l'indicateur d'équilibre, déplié pendant le chargement, se replie à l'arrivée du message (issue #291)",
    unfolded && folded,
    `${unfolded ? "déplié" : "jamais déplié"} avant la coupure, ${folded ? "replié" : "déplié"} après`,
  );
  const faults = [];
  for (const [width, height] of FAILURE_SIZES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    const found = await page.evaluate(failureLayout, height > 520 || width > 520);
    faults.push(...found.map((fault) => `${width} × ${height} : ${fault}`));
  }
  check(
    "fichier non reçu, petit écran : le message laisse le triangle de l'indicateur d'équilibre et « Recharger » touchables ; l'indicateur puis la vue de dessus se déplient devant lui, et se replient (issue #291)",
    faults.length === 0,
    faults.length ? faults.slice(0, 8).join(" ; ") : `${FAILURE_SIZES.length} tailles sans défaut`,
  );
}

/**
 * One file of the scene cut, each in a context of its own: the message names the thing in French, never the path, which
 * stays in the console (issue #289). Without the background photo (issue #292), the top of the frame, where nothing but
 * the background shows at the start, is a plain grey in the viewfinder and in a photo. The page without a model opens at
 * the size of a phone, and its file is cut once the balance indicator is unfolded, for checkPhoneMessage (issue #291).
 */
async function checkMissingFile(browser, contextOptions, base, check) {
  const cases = [
    { file: "dennis_posed_004/scene.bin", name: "Dennis", phone: true },
    { file: "autumn_hockey/autumn_hockey.jpg", name: "le fond photo", backdrop: true },
  ];
  await Promise.all(
    cases.map(async ({ file, name, backdrop, phone }) => {
      const context = await browser.newContext(phone ? { ...contextOptions, viewport: { width: 390, height: 664 } } : contextOptions);
      try {
        const page = await context.newPage();
        const logged = [];
        page.on("console", (message) => {
          if (message.type() === "error") logged.push(message.text());
        });
        let cut;
        const ready = new Promise((resolve) => (cut = resolve));
        await page.route(`**/${file}`, async (route) => {
          await ready;
          await route.abort();
        });
        if (!phone) cut(); // the page's load event waits for the background photo: held, it would never come
        // Two scenes load at once: past the 30 s Playwright allows by default on a slow machine.
        await page.goto(`${base}/simulateur/`, { timeout: LOAD_TIMEOUT_MS });
        const unfolded = phone && (await unfoldWhileLoading(page));
        cut();
        await page
          .waitForFunction(() => document.querySelector("#status button") !== null, null, { timeout: 300000 })
          .catch(() => undefined);
        const text = await page.evaluate(() => document.getElementById("status").textContent);
        const inConsole = logged.some((line) => line.includes(`${file}\u00a0:`));
        const expected = `Un fichier de la scène n'a pas été reçu (élément concerné\u00a0: ${name}). Le viseur peut être incomplet, et les photos échouer. Vérifie ta connexion. Version du site\u00a0: `;
        check(
          `fichier non reçu (${name}) : le message nomme l'élément en français, sans chemin, avec « Recharger » ; le chemin est dans la console`,
          text.startsWith(expected) && /^\d+\.\d+\.\d+\. Recharger$/.test(text.slice(expected.length)) && inConsole,
          `« ${text} » ; chemin dans la console : ${inConsole ? "oui" : "non"}`,
        );
        if (backdrop) await checkPlainBackdrop(page, check);
        if (phone) await checkPhoneMessage(page, check, unfolded);
      } finally {
        await context.close();
      }
    }),
  );
}

/**
 * Mean colour of 8 × 2 cells at the top of the frame (5 to 95 % of its width, 2 to 12 % of its height), in the
 * viewfinder then in a photo. Expected: 18 % grey in linear light (PLAIN_BACKDROP, app/src/scene.ts) at the −1/6 EV of
 * the starting settings, 255 × (0.18 × 2^(−1/6))^(1/2.2) ≈ 111, within 5.
 */
async function checkPlainBackdrop(page, check) {
  const cells = (fromPhoto) =>
    page.evaluate(
      (fromPhoto) =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => {
          const source = document.getElementById(fromPhoto ? "review-image" : "scene");
          const copy = document.createElement("canvas");
          copy.width = fromPhoto ? source.naturalWidth : source.width;
          copy.height = fromPhoto ? source.naturalHeight : source.height;
          const g = copy.getContext("2d");
          g.drawImage(source, 0, 0);
          let area = { left: 0, top: 0, width: copy.width, height: copy.height };
          if (!fromPhoto) {
            const frame = document.getElementById("frame").getBoundingClientRect();
            const box = source.getBoundingClientRect();
            const sx = copy.width / box.width;
            const sy = copy.height / box.height;
            area = { left: (frame.left - box.left) * sx, top: (frame.top - box.top) * sy, width: frame.width * sx, height: frame.height * sy };
          }
          const w = Math.floor((0.9 * area.width) / 8);
          const h = Math.floor((0.1 * area.height) / 2);
          const means = [];
          for (let row = 0; row < 2; row++) {
            for (let column = 0; column < 8; column++) {
              const x = Math.round(area.left + 0.05 * area.width + column * w);
              const y = Math.round(area.top + 0.02 * area.height + row * h);
              const d = g.getImageData(x, y, w, h).data;
              const sums = [0, 0, 0];
              for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) sums[c] += d[i + c];
              means.push(sums.map((v) => Math.round((4 * v) / d.length)));
            }
          }
          resolve(means);
        }))),
      fromPhoto,
    );
  const plain = (means) => means.every((mean) => mean.every((v) => Math.abs(v - 111) <= 5));
  const tell = (means) => [...new Set(means.map((mean) => mean.join(", ")))].join(" | ");
  await page.waitForLoadState("networkidle", { timeout: 300000 });
  let means = await cells(false);
  for (const end = Date.now() + 30000; !plain(means) && Date.now() < end; means = await cells(false)) await page.waitForTimeout(1000);
  check("fond photo non reçu : le viseur montre un gris uni, sans damier", plain(means), `R, V, B des 16 cases : ${tell(means)}`);
  await page.evaluate(() => document.getElementById("shutter-button").click());
  const taken = await page
    .waitForFunction(
      () => !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-image").complete && document.getElementById("review-image").naturalWidth > 0,
      null,
      { timeout: 600000 },
    )
    .then(() => true, () => false);
  const photo = taken ? await cells(true) : [];
  check("fond photo non reçu : la photo se prend, sur le même gris uni", taken && plain(photo), taken ? `R, V, B des 16 cases : ${tell(photo)}` : "aucune photo");
}

/**
 * Démarrage arrêté (version 0.4.4, demande de Julien du 22 novembre 2026), dans cinq contextes à part, aux dimensions
 * du profil (WebGL 1 sur le profil webgl1). Dans les trois premiers, la page perd le contexte WebGL du canevas de la
 * scène et fait rendre null aux fonctions de création de WebGL (createBuffer, createTexture…) tant qu'il est perdu,
 * comme le code de WebKit des branches safari-7618 à safari-7624 (Chromium rend un objet marqué perdu, comme la branche
 * safari-7625 et le brouillon de la spécification de WebGL) : c'est le scénario qui reproduit l'écran de l'iPhone de la
 * capture envoyée par Julien (docs/outillage.md, « Contexte perdu au démarrage »). Perdu dès la création : avant
 * que getContext rende le contexte ; puis restauré : même cas, puis la page restaure le contexte (restoreContext),
 * comme WebKit essaie de le faire quand l'événement de la perte a été annulé, ce que fait Babylon.js, et le contrôle
 * exige l'événement webglcontextrestored ; perdu au premier createBuffer : la création du premier tampon perd le
 * contexte et rend null, comme quand le processeur graphique ne crée pas le tampon. Quatrième contexte : une exception
 * sans perte du contexte, le constructeur de ResizeObserver levant une erreur injectée. Cinquième contexte (version
 * 0.4.15, demande de Julien du 23 novembre 2026 : sur l'iPhone de la capture, le contexte se perdait aussi pendant le
 * chargement, et Babylon.js levait « Unable to create texture ») : la page perd le contexte au premier envoi d'une
 * image (texImage2D dont la source n'est pas un tableau d'octets), après son chargement, donc pendant le chargement de
 * la scène et après la fin de startSimulator ; mêmes fonctions de création rendant null ; affichage de diagnostic
 * ouvert ; puis la page restaure le contexte, comme dans le deuxième cas. Dans chaque cas : le message du démarrage
 * arrêté (celui du contexte perdu dès l'ouverture dans les trois premiers, le message général dans le quatrième, celui
 * du contexte perdu pendant le chargement dans le cinquième, suivi de la progression du chargement figée à l'arrêt,
 * « Chargement à ce moment : … »), avec la version du site et « Recharger », lisible (dans
 * la fenêtre, rendu en son centre, comme le bouton) et inchangé 2 s plus tard (restauration comprise) ; aucun message
 * des capacités de rendu en flottants ; le canevas, le panneau du boîtier et le bouton « Défis » masqués ; la ligne
 * des problèmes vide, ou qui donne l'exception rattrapée (premier createBuffer, exception injectée) ; aucune erreur non
 * rattrapée de la page. Pendant le chargement, le chargement continue après l'arrêt et ses textures ne peuvent pas être
 * créées tant que le contexte est perdu : la ligne des problèmes peut donner, et changer pour donner, les exceptions
 * « Unable to create … » de Babylon.js, seules erreurs non rattrapées admises ; l'affichage de diagnostic reste
 * affiché, sous la ligne des problèmes, et sa ligne des textures garde le relevé d'avant la perte (« Textures relevées
 * avant la perte du contexte WebGL »), la même à l'arrêt et 2 s plus tard, le contexte restauré. Le quatrième contexte
 * s'ouvre aussi avec l'affichage de diagnostic : il reste affiché, sans ligne de perte. Passé 60 s de chargement, la progression figée
 * nomme aussi les fichiers en attente. main.ts écrit aussi l'exception rattrapée dans la console : la console n'est
 * pas contrôlée.
 */
async function checkLostAtStart(browser, contextOptions, base, check, webgl1) {
  const cases = [
    { mode: "creation", label: "contexte WebGL perdu dès la création" },
    { mode: "restore", label: "contexte WebGL perdu dès la création, puis restauré" },
    { mode: "buffer", label: "contexte WebGL perdu au premier createBuffer" },
    { mode: "exception", label: "exception sans perte du contexte (ResizeObserver)" },
    { mode: "loading", label: "contexte WebGL perdu pendant le chargement de la scène, puis restauré" },
  ];
  for (const { mode, label } of cases) {
    const context = await browser.newContext(contextOptions);
    try {
      await context.addInitScript(
        ({ webgl1, mode }) => {
          if (mode === "exception") {
            window.ResizeObserver = class {
              constructor() {
                throw new Error("échec injecté par la routine (ResizeObserver)");
              }
            };
          }
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, attributes) {
            if (webgl1 && type === "webgl2") return null;
            const gl = original.call(this, type, attributes);
            if (mode === "exception" || !gl || this.id !== "scene" || !["webgl", "webgl2", "experimental-webgl"].includes(type)) return gl;
            const lose = gl.getExtension("WEBGL_lose_context");
            window.__routineLoseContext = lose;
            this.addEventListener("webglcontextrestored", () => {
              window.__routineRestored = true;
            });
            for (const name of ["createBuffer", "createTexture", "createFramebuffer", "createRenderbuffer", "createProgram", "createShader", "createVertexArray", "createQuery"]) {
              if (typeof gl[name] !== "function") continue;
              const create = gl[name].bind(gl);
              gl[name] = (...args) => {
                if (mode === "buffer" && name === "createBuffer" && !gl.isContextLost()) lose.loseContext();
                return gl.isContextLost() ? null : create(...args);
              };
            }
            if (mode === "loading") {
              const upload = gl.texImage2D.bind(gl);
              let lost = false;
              gl.texImage2D = (...args) => {
                const source = args[args.length - 1];
                if (!lost && source !== null && typeof source === "object" && !ArrayBuffer.isView(source)) {
                  lost = true;
                  lose.loseContext();
                }
                return upload(...args);
              };
            }
            if (mode !== "buffer" && mode !== "loading") lose.loseContext();
            return gl;
          };
        },
        { webgl1, mode },
      );
      const page = await context.newPage();
      page.setDefaultNavigationTimeout(LOAD_TIMEOUT_MS);
      const errors = [];
      page.on("pageerror", (error) => errors.push(`page : ${error.message}`));
      // Avec l'affichage de diagnostic pour l'exception sans perte (contrôle final de la version 0.4.15, F1) et pour la
      // perte pendant le chargement : il reste affiché à l'arrêt.
      await page.goto(`${base}/simulateur/${mode === "loading" || mode === "exception" ? "?diagnostic" : ""}`);
      const shown = await page
        .waitForFunction(() => document.body.classList.contains("start-failed"), null, { timeout: 60000 })
        .then(() => true)
        .catch(() => false);
      const read = () =>
        page.evaluate(() => {
          const status = document.getElementById("status");
          const box = status.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          const button = status.querySelector("button");
          const b = button?.getBoundingClientRect();
          const line = document.getElementById("diagnostic");
          return {
            text: status.hidden ? "" : status.textContent,
            reload: [...status.querySelectorAll("button")].map((e) => e.textContent).join(", "),
            top: Math.round(box.top),
            bottom: Math.round(box.bottom),
            height: innerHeight,
            hit: hit !== null && status.contains(hit),
            reloadHit: Boolean(b) && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === button && b.bottom <= innerHeight,
            problem: line.hidden ? "" : line.textContent,
            canvas: getComputedStyle(document.getElementById("scene")).display,
            panel: getComputedStyle(document.getElementById("camera-panel")).display,
            challenges: getComputedStyle(document.getElementById("challenge-button")).display,
            diagnosticText: document.querySelector(".diagnostic-view")?.textContent ?? "",
            // Affichage de diagnostic : affiché, et sous la ligne des problèmes (ou sous le message, sans problème).
            diagnosticView: (() => {
              const view = document.querySelector(".diagnostic-view");
              if (!view) return "absent";
              if (getComputedStyle(view).display === "none") return "masqué";
              const above = (line.hidden ? status : line).getBoundingClientRect().bottom;
              return view.getBoundingClientRect().top >= above - 1 ? "affiché, sous la ligne des problèmes" : "affiché, sur la ligne des problèmes";
            })(),
          };
        });
      const first = await read();
      let restored = "";
      if (mode === "restore" || mode === "loading") {
        restored = await page.evaluate(() => {
          const lose = window.__routineLoseContext;
          if (!lose) return "extension absente";
          lose.restoreContext();
          return "restauration demandée";
        });
      }
      await page.waitForTimeout(2000);
      const r = await read();
      // Restauration constatée par l'événement webglcontextrestored, que la page écoute à part de Babylon.js (contrôle
      // final de la version 0.4.4 : sans cela, le cas resterait vert si la restauration n'avait plus lieu).
      if ((mode === "restore" || mode === "loading") && restored === "restauration demandée") {
        const done = await page.evaluate(() => window.__routineRestored === true);
        restored = done ? "contexte restauré" : "restauration demandée, pas constatée";
      }
      const expected =
        mode === "exception"
          ? "Le simulateur n'a pas pu démarrer. Recharge la page."
          : mode === "loading"
            ? "Le simulateur n'a pas pu démarrer\u00a0: le navigateur a perdu l'affichage 3D (contexte WebGL) pendant le chargement de la scène. Recharge la page."
            : "Le simulateur n'a pas pu démarrer\u00a0: le navigateur a perdu l'affichage 3D (contexte WebGL) dès l'ouverture de la page. Recharge la page.";
      // Exceptions de Babylon.js quand une fonction de création rend null (« Unable to create texture », « … vertex
      // buffer », « … VAO », « … webGL texture »…), seules admises pendant le chargement, dans la ligne des problèmes
      // et comme erreurs de la page.
      const creationFailure = /^(Erreur\u00a0: (Uncaught )?Error: Unable to create [A-Za-z ]+ · )+Version du site\u00a0: \d+\.\d+\.\d+$/;
      const problemOk =
        mode === "buffer"
          ? /^Erreur\u00a0: Error: Unable to create vertex buffer · Version du site\u00a0: \d+\.\d+\.\d+$/.test(r.problem)
          : mode === "exception"
            ? /^Erreur\u00a0: Error: échec injecté par la routine \(ResizeObserver\) · Version du site\u00a0: \d+\.\d+\.\d+$/.test(r.problem)
            : mode === "loading"
              ? r.problem === "" || creationFailure.test(r.problem)
              : r.problem === "";
      // Ligne des textures de l'affichage de diagnostic : figée par une perte du contexte (la même à l'arrêt et 2 s
      // plus tard, restauration comprise ; relecture R5, contrôle final F5), pas par une exception sans perte (F1).
      const texturesLine = (text) => (/^Textures\u00a0: \d+, environ \d+\u00a0Mio demandés.*$/m.exec(text) ?? [""])[0];
      const unexpected = mode === "loading" ? errors.filter((e) => !/^page : Unable to create [A-Za-z ]+$/.test(e)) : errors;
      check(
        `démarrage arrêté, ${label} (WebGL ${webgl1 ? 1 : 2}) : message lisible avec la version et « Recharger », inchangé 2 s plus tard, sans message des flottants, canevas et panneau du boîtier masqués, ${mode === "loading" ? "affichage de diagnostic sous la ligne des problèmes, textures relevées avant la perte et figées, aucune erreur non rattrapée autre que « Unable to create … »" : mode === "exception" ? "affichage de diagnostic sous la ligne des problèmes, sans ligne de perte, aucune erreur non rattrapée" : "aucune erreur non rattrapée"}`,
        shown &&
          r.text.startsWith(expected) &&
          (mode === "loading"
            ? /Version du site\u00a0: \d+\.\d+\.\d+\. Chargement à ce moment\u00a0: .*\d+\u00a0s(\.| · en attente\u00a0: .+[.…]) Recharger$/
            : /Version du site\u00a0: \d+\.\d+\.\d+\. Recharger$/
          ).test(r.text) &&
          r.reload === "Recharger" &&
          r.reloadHit &&
          r.text === first.text &&
          (mode === "loading" || r.problem === first.problem) &&
          r.top >= 0 &&
          r.bottom <= r.height &&
          r.hit &&
          problemOk &&
          r.canvas === "none" &&
          r.panel === "none" &&
          r.challenges === "none" &&
          (mode !== "restore" || restored === "contexte restauré") &&
          (mode !== "loading" ||
            (restored === "contexte restauré" &&
              r.diagnosticView === "affiché, sous la ligne des problèmes" &&
              /^Textures relevées avant la perte du contexte WebGL, à la dernière réécriture qui la précède$/m.test(r.diagnosticText) &&
              texturesLine(r.diagnosticText) !== "" &&
              texturesLine(r.diagnosticText) === texturesLine(first.diagnosticText))) &&
          (mode !== "exception" ||
            (r.diagnosticView === "affiché, sous la ligne des problèmes" &&
              texturesLine(r.diagnosticText) !== "" &&
              !/avant la perte du contexte/.test(r.diagnosticText))) &&
          unexpected.length === 0,
        `${shown ? "" : "démarrage non arrêté ; "}${restored ? `${restored} ; ` : ""}« ${r.text} »${r.text === first.text ? "" : ` (2 s avant : « ${first.text} »)`} ; de ${r.top} à ${r.bottom} px sur ${r.height} ; rendu en son centre : ${r.hit ? "oui" : "non"} ; « Recharger » rendu en son centre : ${r.reloadHit ? "oui" : "non"} ; problème : ${r.problem || "aucun"}${r.problem === first.problem ? "" : ` (2 s avant : ${first.problem || "aucun"})`} ; canevas : ${r.canvas} ; panneau : ${r.panel} ; bouton « Défis » : ${r.challenges}${mode === "loading" || mode === "exception" ? ` ; affichage de diagnostic : ${r.diagnosticView} ; ${texturesLine(r.diagnosticText) || "ligne des textures absente"}${texturesLine(r.diagnosticText) === texturesLine(first.diagnosticText) ? "" : ` (à l'arrêt : ${texturesLine(first.diagnosticText) || "absente"})`}${/avant la perte du contexte/.test(r.diagnosticText) ? " ; ligne du relevé d'avant la perte" : " ; pas de ligne du relevé d'avant la perte"}` : ""} ; erreurs : ${errors.join(" | ") || "aucune"}`,
      );
    } finally {
      await context.close();
    }
  }
}

/**
 * Textures allégées (version 0.4.15, demande de Julien du 23 novembre 2026), dans un contexte à part, aux dimensions du
 * profil (WebGL 1 sur le profil webgl1) : le simulateur ouvert avec « ?diagnostic=textures-legeres » charge sa scène,
 * et l'affichage de diagnostic donne la ligne « Textures allégées pour cet essai », des textures qui demandent entre
 * 30 et 150 Mio (environ 105 Mio mesurés, contre environ 294 Mio sans le réglage : la photo de fond et les textures de
 * 2048 px réduites à 1024 px de côté au plus), la limite du processeur graphique, que main.ts abaisse à 1024 px pour
 * le chargement, remise ensuite (la ligne des textures ne dit plus « abaissée » : attendu jusqu'à 120 s), un débit du
 * viseur, aucun problème affiché et aucune erreur de la page ni de la console.
 */
async function checkLightTextures(browser, contextOptions, base, check, webgl1) {
  const context = await browser.newContext(contextOptions);
  try {
    if (webgl1) {
      await context.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, attributes) {
          return type === "webgl2" ? null : original.call(this, type, attributes);
        };
      });
    }
    const page = await context.newPage();
    page.setDefaultNavigationTimeout(LOAD_TIMEOUT_MS);
    const errors = [];
    page.on("pageerror", (error) => errors.push(`page : ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console : ${message.text().slice(0, 200)}`);
    });
    await page.goto(`${base}/simulateur/?diagnostic=textures-legeres`);
    const loaded = await page
      .waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 })
      .then(() => true)
      .catch(() => false);
    const view = await page
      .waitForFunction(
        () => {
          const text = document.getElementById("diagnostic-view")?.textContent ?? "";
          return /Images par seconde/.test(text) && !/abaissée/.test(text) ? text : null;
        },
        null,
        { timeout: 120000 },
      )
      .then((handle) => handle.jsonValue())
      .catch(() => "");
    const problem = await page.evaluate(() => {
      const line = document.getElementById("diagnostic");
      return line.hidden ? "" : line.textContent;
    });
    const textures = /^Textures\u00a0: (\d+), environ (\d+)\u00a0Mio demandés · limite du processeur graphique\u00a0: (\d+)\u00a0px de côté$/m.exec(view);
    const fps = /^Images par seconde\u00a0: (\d+,\d)$/m.exec(view);
    check(
      `textures allégées (?diagnostic=textures-legeres, WebGL ${webgl1 ? 1 : 2}) : scène chargée, ligne « Textures allégées », de 30 à 150 Mio demandés, limite du processeur graphique remise après le chargement, débit du viseur, aucun problème ni erreur`,
      loaded &&
        Boolean(textures) &&
        Number(textures[1]) >= 20 &&
        Number(textures[2]) >= 30 &&
        Number(textures[2]) <= 150 &&
        Number(textures[3]) > 1024 &&
        /^Textures allégées pour cet essai\u00a0: images réduites à 1024\u00a0px de côté au plus pendant le chargement$/m.test(view) &&
        Boolean(fps) &&
        Number(fps[1].replace(",", ".")) > 0 &&
        !problem &&
        errors.length === 0,
      `scène ${loaded ? "chargée" : "non chargée"} ; ${view.replace(/\n/g, " | ") || "affichage absent, ou limite du processeur graphique restée abaissée"} ; problème : ${problem || "aucun"} ; erreurs : ${errors.join(" | ") || "aucune"}`,
    );
  } finally {
    await context.close();
  }
}

/**
 * Affichage de diagnostic et capacités de rendu en flottants (constats ARC-06 et ARC-13 de l'audit, version 0.3.88),
 * dans deux contextes à part, aux dimensions du profil. Témoin, ouvert avec « ?diagnostic=densite-complete » et scène
 * chargée : l'affichage donne la version, WebGL, un débit, les durées, la ligne du processeur graphique, les deux
 * capacités exigées à « oui », la ligne des textures (au moins 20, de 200 à 600 Mio demandés, une limite du processeur
 * graphique d'au moins 1024 px, sans la ligne des textures allégées ; version 0.4.15) et un viseur à la densité de
 * l'écran ; aucun problème affiché, aucune erreur de la page ni de la console. Extension masquée, ouvert avec « ?diagnostic » : le message, avec la mise au point et l'aperçu ; le
 * déclencheur grisé, et, réactivé par la routine, un appui qui ne calcule rien et le regrise ; l'affichage donne les
 * deux capacités à « non » et la densité du viseur plafonnée à 2. Dans ce contexte, Babylon.js et le pilote écrivent
 * des avertissements sur les cibles de rendu incomplètes (« Render to float textures is not supported », « Framebuffer
 * is incomplete ») : la console n'y est pas contrôlée, seules les erreurs de la page le sont. La ligne du processeur
 * graphique est contrôlée dans sa forme (une durée, l'attente d'une mesure, ou « non mesurée » et sa raison), pas dans
 * sa valeur : selon la machine, Chromium expose ou non l'extension de mesure (docs/outillage.md, « Affichage de
 * diagnostic »). N'est pas essayée : une photo prise avec l'affichage ouvert.
 */
async function checkFloatRender(browser, contextOptions, base, check, webgl1) {
  const version = webgl1 ? 1 : 2;
  const mask = webgl1 ? ["OES_texture_float", "OES_texture_half_float"] : ["EXT_color_buffer_float"];
  // Densités écrites par l'affichage : deux décimales, virgule (app/src/diagnosticModel.ts, decimal).
  const decimal2 = (value) => value.toFixed(2).replace(".", ",");
  const screen = contextOptions.deviceScaleFactor ?? 1;
  for (const masked of [false, true]) {
    const context = await browser.newContext(contextOptions);
    try {
      await context.addInitScript(
        ({ webgl1, mask }) => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, attributes) {
            if (webgl1 && type === "webgl2") return null;
            const gl = original.call(this, type, attributes);
            if (gl && mask.length > 0 && (type === "webgl" || type === "webgl2" || type === "experimental-webgl")) {
              const getExtension = gl.getExtension.bind(gl);
              gl.getExtension = (extension) => (mask.includes(extension) ? null : getExtension(extension));
              const supported = gl.getSupportedExtensions.bind(gl);
              gl.getSupportedExtensions = () => (supported() ?? []).filter((extension) => !mask.includes(extension));
            }
            return gl;
          };
        },
        { webgl1, mask: masked ? mask : [] },
      );
      const page = await context.newPage();
      page.setDefaultNavigationTimeout(LOAD_TIMEOUT_MS);
      const errors = [];
      page.on("pageerror", (error) => errors.push(`page : ${error.message}`));
      page.on("console", (message) => {
        if (!masked && message.type() === "error") errors.push(`console : ${message.text().slice(0, 200)}`);
      });
      await page.goto(`${base}/simulateur/${masked ? "?diagnostic" : "?diagnostic=densite-complete"}`);
      // Témoin : scène chargée (le message de chargement disparaît), comme dans le contexte principal du profil.
      const loaded = masked
        ? true
        : await page
            .waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 })
            .then(() => true)
            .catch(() => false);
      // L'affichage réécrit ses lignes chaque seconde : le texte est lu dans l'écriture même qui a une ligne du débit
      // (relu à part, il pouvait avoir changé entre-temps ; relecture de la version 0.3.88, constat C6).
      const view = await page
        .waitForFunction(
          () => {
            const text = document.getElementById("diagnostic-view")?.textContent ?? "";
            return /Images par seconde/.test(text) ? text : null;
          },
          null,
          { timeout: 120000 },
        )
        .then((handle) => handle.jsonValue())
        .catch(() => "");
      const problem = await page.evaluate(() => {
        const line = document.getElementById("diagnostic");
        return line.hidden ? "" : line.textContent;
      });
      const lines = view.split("\n");
      const caps = lines.find((line) => line.startsWith("Rendu en flottants")) ?? "";
      const fps = /^Images par seconde\u00a0: (\d+,\d)$/m.exec(view);
      const density = /^Densité\u00a0: écran (\d+,\d\d), viseur (\d+,\d\d) · image de (\d+) × (\d+)\u00a0px$/m.exec(view);
      const viewfinder = masked ? Math.min(2, screen) : screen;
      const densityOk =
        Boolean(density) && density[1] === decimal2(screen) && density[2] === decimal2(viewfinder) && Number(density[3]) > 0 && Number(density[4]) > 0;
      const densityText = density ? density[0] : "ligne des densités absente";
      // Ligne des textures (version 0.4.15) : la scène chargée en demande environ 294 Mio, d'après l'estimation de
      // l'affichage comme d'après les appels à WebGL relevés à part (docs/outillage.md, « Contexte perdu pendant
      // le chargement » et « Affichage de diagnostic ») ; bornes larges, pour une scène dont une texture changerait.
      const textures = /^Textures\u00a0: (\d+), environ (\d+)\u00a0Mio demandés · limite du processeur graphique\u00a0: (\d+)\u00a0px de côté$/m.exec(view);
      const texturesOk = Boolean(textures) && Number(textures[1]) >= 20 && Number(textures[2]) >= 200 && Number(textures[2]) <= 600 && Number(textures[3]) >= 1024;
      if (!masked) {
        check(
          `affichage de diagnostic (?diagnostic=densite-complete), témoin, scène chargée : version, WebGL ${version}, débit, durées, capacités exigées à « oui », textures (de 200 à 600 Mio demandés), viseur à la densité de l'écran (${decimal2(screen)}), aucun problème`,
          loaded &&
            /^Diagnostic \(moyennes sur 1\u00a0s\) · Version du site\u00a0: \d+\.\d+\.\d+$/.test(lines[0]) &&
            (lines[1] ?? "").startsWith(`WebGL ${version} · `) &&
            Boolean(fps) &&
            Number(fps[1].replace(",", ".")) > 0 &&
            /^Durée d'une image, processeur\u00a0: \d+,\d\u00a0ms \(textures de rendu\u00a0: \d+,\d\u00a0ms\)$/m.test(view) &&
            /^Durée d'une image, processeur graphique\u00a0: (\d+,\d\u00a0ms|en attente d'une mesure|non mesurée \(.+\))$/m.test(view) &&
            caps.includes("textureFloatRender oui, textureHalfFloatRender oui") &&
            densityOk &&
            texturesOk &&
            !/Textures allégées/.test(view) &&
            !problem &&
            errors.length === 0,
          `scène ${loaded ? "chargée" : "non chargée"} ; ${view.replace(/\n/g, " | ") || "affichage absent"} ; problème : ${problem || "aucun"} ; erreurs : ${errors.join(" | ") || "aucune"}`,
        );
        continue;
      }
      // Déclencheur grisé dès le départ ; réactivé par la routine, un appui (clic sans pointeur, comme au clavier) ne
      // lance aucun calcul, n'ouvre pas l'écran de revue et le regrise (ui/shutter.ts, refusedForCapabilities).
      const greyed = await page.evaluate(() => document.getElementById("shutter-button").disabled);
      await page.evaluate(() => {
        const button = document.getElementById("shutter-button");
        button.disabled = false;
        button.click();
      });
      await page.waitForTimeout(1500);
      const after = await page.evaluate(() => ({
        review: !document.getElementById("review").hidden,
        progress: !document.getElementById("progress").hidden,
        greyed: document.getElementById("shutter-button").disabled,
      }));
      check(
        `rendu en flottants absent (${mask.join(" et ")} ${mask.length > 1 ? "masquées" : "masquée"}, WebGL ${version}) : message affiché, déclencheur grisé, appui sans calcul, capacités à « non », densité du viseur plafonnée (${decimal2(Math.min(2, screen))})`,
        Boolean(fps) &&
          problem.startsWith("Photo impossible sur cet appareil\u00a0: ") &&
          problem.includes("textureFloatRender, textureHalfFloatRender\u00a0: non") &&
          problem.includes("le bouton «\u00a0Déclencher\u00a0» est désactivé.") &&
          problem.includes("floute tout le cadre, autant que sa partie la plus floue.") &&
          /Version du site\u00a0: \d+\.\d+\.\d+$/.test(problem) &&
          greyed &&
          !after.review &&
          !after.progress &&
          after.greyed &&
          caps.includes("textureFloatRender non, textureHalfFloatRender non") &&
          densityOk &&
          errors.length === 0,
        `problème : « ${problem} » ; déclencheur ${greyed ? "grisé" : "actif"} au départ ; après l'appui forcé : écran de revue ${after.review ? "ouvert" : "fermé"}, calcul ${after.progress ? "en cours" : "non"}, déclencheur ${after.greyed ? "grisé" : "actif"} ; ${caps || "ligne des capacités absente"} ; ${densityText} ; erreurs : ${errors.join(" | ") || "aucune"}`,
      );
    } finally {
      await context.close();
    }
  }
}

/**
 * Groups a line could split in the simulator's texts, shown or hidden, closed windows included (issue #298): a number and
 * its unit, « ISO 100 », a camera name, a mode and its letters, with an ordinary space. Left out: the fiche, the titles of
 * the credits, which are their authors', and the options of the lists, which never wrap.
 */
async function checkGroups(page, check, when) {
  const read = await page.evaluate(() => {
    const group = /[\d}] (?:[mcµ]?m|px|m?s|(?:d['’])?IL|Mio|vps|%)(?![\p{L}\p{N}'’])|ISO \d|EOS R?\d|Z 6|A7 III|(?:[Mm]odes?|[Ee]n|Zone|Continu) (?:[A-Z]|Av|Tv|Lo|Mid|Hi)(?![\p{L}\p{N}'’])/u;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const left = [];
    let texts = 0;
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim() || node.parentElement.closest("script, style, option, #fiche-body, #credits-dialog a")) continue;
      texts++;
      const found = group.exec(node.data);
      if (found) left.push(node.data.slice(Math.max(0, found.index - 20), found.index + 20).trim());
    }
    return { texts, left };
  });
  check(
    `groupes insécables, ${when} : aucun nombre séparable de son unité, aucun nom de boîtier ni de mode séparable (issue #298)`,
    read.texts > 100 && read.left.length === 0,
    `${read.texts} textes lus, ${read.left.length} séparable(s)${read.left.length ? ` : ${read.left.slice(0, 8).join(" | ")}` : ""}`,
  );
}

// Mise en page sur téléphone (Sujet 42, version 0.4.10 ; constats INT-04, INT-12, INT-03, INT-11, INT-17, INT-20 et
// INT-14 de l'audit). Un contexte à part, ouvert par le profil iphone : le simulateur chargé téléphone tenu à
// l'horizontale (iPhone 14 émulé, 750 × 340 px), puis la même page à 568 × 320 (iPhone SE émulé) et 640 × 360 px, encore
// à l'horizontale, à 390 × 664 px (tenu droit), 412 × 839 px (taille du Pixel 7 émulé), 600 × 960 px et 320 × 664 px. À chacune de ces tailles, des gestes qui changent les textes de
// l'en-tête et du panneau, puis leur retour : le viseur, le cadre et le déclencheur ne doivent pas bouger, aucun
// libellé ne doit être coupé, aucun bouton du panneau n'en couvre un autre, les pastilles doivent rester dans le viseur et hors du bloc « Vue de dessus ». Puis les
// fenêtres, l'écran de revue et, à 320 × 568 px, le bouton « Vue de dessus ».
// Le chargement à l'horizontale vérifie aussi ce qu'un téléphone tenu ainsi montre au départ ; la page tournée ensuite
// garde la vue de dessus et l'indicateur d'équilibre comme ils étaient, comme un vrai téléphone qu'on tourne.
const LAYOUT_STEPS = [
  ["AF-C", () => document.querySelector('input[name="focusMode"][value="continuous"]').click()],
  ["zone automatique", () => document.querySelector('input[name="areaMode"][value="auto"]').click()],
  ["rafale rapide +", () => document.querySelector('input[name="release"][value="chx"]').click()],
  ["retardateur", () => document.querySelector('input[name="release"][value="timer"]').click()],
  [
    "mode A avec une correction",
    () => {
      document.querySelector('input[name="exposureMode"][value="A"]').click();
      const select = document.querySelector('select[name="compensation"]');
      select.value = [...select.options].find((o) => /−/.test(o.textContent)).value;
      select.dispatchEvent(new Event("change"));
    },
  ],
  // The challenge whose name on the header's button is the widest, "Défi distance" (issue #295).
  ["défi SIT-V2-02", () => document.querySelector('input[name="challenge"][value="SIT-V2-02"]').click()],
  // Libellés du déclencheur pendant une rafale et un compte à rebours, posés à la main : au plus 20 vues par rafale
  // (MAX_BURST, ui/shutter.ts) et 10 s de retardateur (TIMER_DELAYS, camera/settings.ts ; 20 s jusqu'à la version 1.0.125).
  ["libellé d'une rafale", () => (document.getElementById("shutter-button").textContent = "Rafale\u00a0: 20 vues")],
  ["libellé d'un compte à rebours", () => (document.getElementById("shutter-button").textContent = "Retardateur\u00a0: 10\u00a0s")],
  [
    "aperçu coupé",
    () => {
      document.getElementById("shutter-button").textContent = "Déclencher";
      const all = document.querySelector('#preview-dialog input[value="all"]');
      if (all.checked) all.click();
    },
  ],
  // La loupe passe à 100 % (« Loupe 100 % ») ; le bouton parcourt 50 %, 100 %, puis rien.
  [
    "loupe à 100 %",
    () => {
      const loupe = document.getElementById("loupe-button");
      for (let i = 0; i < 3 && !/100/.test(loupe.textContent); i++) loupe.click();
    },
  ],
  [
    "réglages de départ",
    () => {
      const loupe = document.getElementById("loupe-button");
      for (let i = 0; i < 3 && /\d/.test(loupe.textContent); i++) loupe.click();
      const all = document.querySelector('#preview-dialog input[value="all"]');
      if (!all.checked) all.click();
      document.querySelector('input[name="challenge"][value="none"]').click();
      const select = document.querySelector('select[name="compensation"]');
      select.value = "0";
      select.dispatchEvent(new Event("change"));
      document.querySelector('input[name="exposureMode"][value="M"]').click();
      document.querySelector('input[name="release"][value="single"]').click();
      document.querySelector('input[name="areaMode"][value="point"]').click();
      document.querySelector('input[name="focusMode"][value="single"]').click();
    },
  ],
];

/** Relevé de la mise en page : viseur, cadre, déclencheur, libellés coupés, pastilles, défilement horizontal. */
function layoutState() {
  const box = (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
  };
  const main = box(document.querySelector("main"));
  const shutter = box(document.getElementById("shutter-button"));
  const top = box(document.getElementById("top-view"));
  const meets = (a, b) => Math.min(a.right, b.right) - Math.max(a.x, b.x) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y) > 0.5;
  const faults = [];
  for (const e of document.querySelectorAll("#camera-panel button, .bar a, .bar button")) {
    if (e.offsetParent && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) faults.push(`libellé coupé : « ${e.textContent} »`);
  }
  // Two buttons of the panel one over the other: a dial wider than its column (issue #287).
  const buttons = [...document.querySelectorAll("#camera-panel button")].map((e) => ({ name: e.getAttribute("aria-label") || e.textContent, ...box(e) }));
  buttons.forEach((a, i) => {
    for (const b of buttons.slice(i + 1)) if (meets(a, b)) faults.push(`boutons l'un sur l'autre : « ${a.name} » et « ${b.name} »`);
  });
  for (const id of ["preview-badge", "af-badge", "loupe-badge"]) {
    const e = document.getElementById(id);
    if (e.hidden) continue;
    const b = box(e);
    if (b.x < main.x - 0.5 || b.right > main.right + 0.5 || b.y < main.y - 0.5 || b.bottom > main.bottom + 0.5) faults.push(`${id} hors du viseur`);
    if (id !== "preview-badge" && meets(b, top)) faults.push(`${id} sous la vue de dessus`);
  }
  if (document.documentElement.scrollWidth > innerWidth) faults.push(`défilement horizontal (${document.documentElement.scrollWidth} px)`);
  const inside = shutter.y >= 0 && shutter.bottom <= innerHeight && shutter.x >= 0 && shutter.right <= innerWidth;
  if (!inside) faults.push("déclencheur hors de l'écran");
  const frame = box(document.getElementById("frame"));
  return { main: main.h, mainW: main.w, frame: `${Math.round(frame.w)} × ${Math.round(frame.h)}`, frameW: frame.w, frameH: frame.h, shutter: `${shutter.x.toFixed(1)},${shutter.y.toFixed(1)},${shutter.w.toFixed(1)}×${shutter.h.toFixed(1)}`, faults };
}

/**
 * Boxes of the « Calcul de la photo… » band and of what it must leave visible (issue #272), read in the page: kept in
 * window.routineBand. With `wait`, read when the band next appears, at the start of a real computation, whatever its
 * length; otherwise at once, the band shown by hand and hidden again (its place depends on the style sheet only).
 */
function readBand(wait) {
  const band = document.getElementById("progress");
  const read = () => {
    const b = band.getBoundingClientRect();
    const covered = (e) => {
      const r = e.getBoundingClientRect();
      const w = Math.min(b.right, r.right) - Math.max(b.left, r.left);
      const h = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
      return w > 0.5 && h > 0.5 ? Math.round(h) : 0;
    };
    window.routineBand = {
      size: `${Math.round(b.width)} × ${Math.round(b.height)}`,
      place: `${Math.round(b.left)}, ${Math.round(b.top)}`,
      drawn: b.width > 0 && b.height > 0,
      inWindow: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight,
      viewfinder: covered(document.querySelector("main")),
      readout: covered(document.getElementById("af-badge")),
      marker: covered(document.getElementById("focus-marker")),
    };
  };
  window.routineBand = null;
  // Nothing is computed yet: a style that sets `display` could leave the band on screen in spite of `hidden`. Read now,
  // the review screen closed: open, the rules of the band are others.
  window.routineBandIdle = getComputedStyle(band).display;
  if (!wait) {
    band.hidden = false;
    read();
    band.hidden = true;
    return;
  }
  const observer = new MutationObserver(() => {
    if (band.hidden) return;
    observer.disconnect();
    read();
  });
  observer.observe(band, { attributes: true, attributeFilter: ["hidden"] });
}

/** The band is whole in the window and off the viewfinder, so off the focus readout and the focus marker, and not drawn before (issue #272). */
async function checkBand(page, check, label) {
  const [b, idle] = await page.evaluate(() => [window.routineBand, window.routineBandIdle]);
  check(
    `${label}bande « Calcul de la photo… » entière dans la fenêtre et hors du viseur, absente hors d'un calcul (issue #272)`,
    Boolean(b) && b.drawn && b.inWindow && b.viewfinder === 0 && idle === "none",
    b ? `${idle === "none" ? "absente" : `affichée (${idle})`} avant le calcul ; bande de ${b.size} px en (${b.place}), ${b.inWindow ? "dans la fenêtre" : "hors de la fenêtre"} ; px de haut couverts : viseur ${b.viewfinder}, indicateur de mise au point ${b.readout}, repère ${b.marker}` : "bande jamais affichée",
  );
}

async function checkPhoneLayout(browser, base, check) {
  const context = await browser.newContext({ ...devices["iPhone 14 landscape"] });
  const page = await context.newPage();
  page.setDefaultTimeout(300000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(`page : ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console : ${message.text()}`);
  });
  const cycle = async (label) => {
    const states = [{ step: "chargé", ...(await page.evaluate(layoutState)) }];
    for (const [step, act] of LAYOUT_STEPS) {
      await page.evaluate(act);
      await page.waitForTimeout(400);
      states.push({ step, ...(await page.evaluate(layoutState)) });
    }
    const changes = (key) => states.filter((s, i) => i > 0 && s[key] !== states[i - 1][key]).map((s) => `${s.step} : ${s[key]}`);
    const mains = states.map((s) => s.main);
    // Le cadre suit les proportions du capteur, qui ne changent plus depuis la version 1.0.125 (un seul boîtier). On
    // vérifie qu'il garde son sens et son grand côté, à 1,5 px près.
    const shapes = new Set(states.map((s) => (s.frameW >= s.frameH ? "horizontal" : "vertical")));
    const longs = states.map((s) => Math.max(s.frameW, s.frameH));
    const frameMoved = shapes.size > 1 || Math.max(...longs) - Math.min(...longs) > 1.5;
    const moved = Math.max(...mains) - Math.min(...mains) > 0.5 || frameMoved || changes("shutter").length > 0;
    check(
      `${label} : viseur, cadre et déclencheur immobiles quand les textes changent (INT-04, INT-12)`,
      !moved,
      `viseur de ${Math.min(...mains).toFixed(1)} à ${Math.max(...mains).toFixed(1)} px de haut ; cadre ${[...shapes].join(" puis ")}, ${states[0].frame}${frameMoved ? `, puis ${changes("frame").join(", ")}` : ""} ; déclencheur ${changes("shutter").length ? `déplacé (${changes("shutter").join(", ")})` : "immobile"} ; ${states.length - 1} étapes`,
    );
    const faults = states.flatMap((s) => s.faults.map((f) => `${s.step} : ${f}`));
    check(
      `${label} : libellés entiers, pastilles dans le viseur et hors de la vue de dessus, déclencheur à l'écran (INT-11)`,
      faults.length === 0,
      faults.length ? [...new Set(faults)].slice(0, 8).join(" ; ") : `${states.length} relevés sans défaut`,
    );
    return states[0];
  };
  // Indication de mise au point après un toucher du viseur, puis indicateur d'équilibre déplié, « Limites et lecture »
  // ouvert et défilé jusqu'en bas (issue #286).
  const overlays = async (label) => {
    const target = await page.evaluate(() => {
      const f = document.getElementById("frame").getBoundingClientRect();
      return { x: f.x + f.width / 2, y: f.y + f.height / 2 };
    });
    await page.touchscreen.tap(target.x, target.y);
    const locked = await page
      .waitForFunction(() => /verrouillée à \d+,\d\sm$/.test(document.getElementById("af-badge").textContent), null, { timeout: 60000 })
      .then(() => true)
      .catch(() => false);
    const badge = await page.evaluate(() => {
      const e = document.getElementById("af-badge");
      const b = e.getBoundingClientRect();
      const m = document.querySelector("main").getBoundingClientRect();
      const t = document.getElementById("top-view").getBoundingClientRect();
      const inside = b.left >= m.left && b.right <= m.right && b.top >= m.top && b.bottom <= m.bottom;
      const whole = e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1;
      return { text: e.textContent, inside, whole, clear: b.right <= t.left || b.bottom <= t.top };
    });
    check(
      `${label} : après un toucher du viseur, « verrouillée à » en entier, hors du bloc « Vue de dessus » (issue #286)`,
      locked && badge.inside && badge.whole && badge.clear,
      `« ${badge.text} », ${badge.inside ? "dans le" : "hors du"} viseur, ${badge.whole ? "entière" : "coupée"}, ${badge.clear ? "à côté" : "sous"} du bloc`,
    );
    await page.evaluate(() => {
      const balance = document.getElementById("balance");
      if (balance.classList.contains("collapsed")) document.getElementById("balance-toggle").click();
      balance.querySelector("details").open = true;
    });
    await page.waitForTimeout(200);
    const open = await page.evaluate(() => {
      const balance = document.getElementById("balance");
      const hit = (id) => {
        const r = document.getElementById(id).getBoundingClientRect();
        return [0.1, 0.5, 0.9].every((k) => document.elementFromPoint(r.x + r.width / 2, r.y + r.height * k)?.closest(`#${id}`));
      };
      const top = hit("top-view-toggle");
      balance.scrollTop = balance.scrollHeight;
      const end = document.getElementById("balance-note").getBoundingClientRect().bottom <= balance.getBoundingClientRect().bottom + 0.5;
      return { top, end, fold: hit("balance-toggle"), height: balance.clientHeight, content: balance.scrollHeight };
    });
    check(
      `${label} : « Limites et lecture » ouvert, « Vue de dessus » reçoit le toucher, le texte défile jusqu'au bout, le triangle reste touchable (issue #286)`,
      open.top && open.end && open.fold,
      `indicateur de ${open.height} px pour ${open.content} px de contenu ; « Vue de dessus » ${open.top ? "touchable" : "recouvert"} ; fin du texte ${open.end ? "visible" : "cachée"} ; triangle ${open.fold ? "touchable" : "hors d'atteinte"}`,
    );
    // Un bloc déplié replie l'autre (issue #378) : de l'indicateur déplié à la vue de dessus, puis retour, par des
    // touchers au centre des boutons, faits seulement si le bouton est au point visé.
    await page.evaluate(() => (document.querySelector("#balance details").open = false));
    const swaps = [];
    for (const id of ["top-view-toggle", "balance-toggle"]) {
      const at = await page.evaluate((id) => {
        const r = document.getElementById(id).getBoundingClientRect();
        const x = r.x + r.width / 2;
        const y = r.y + r.height / 2;
        return { x, y, reached: Boolean(document.elementFromPoint(x, y)?.closest(`#${id}`)) };
      }, id);
      if (at.reached) await page.touchscreen.tap(at.x, at.y);
      await page.waitForTimeout(200);
      const after = await page.evaluate(() => {
        const unfolded = (id) => !document.getElementById(id).classList.contains("collapsed");
        const r = document.getElementById("top-view-toggle").getBoundingClientRect();
        const button = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return { topView: unfolded("top-view"), balance: unfolded("balance"), button: button?.id === "top-view-toggle" };
      });
      swaps.push({ id, reached: at.reached, ...after });
    }
    check(
      `${label} : déplier la vue de dessus replie l'indicateur d'équilibre, et inversement ; « Vue de dessus » reçoit le toucher dans les deux cas (issue #378)`,
      swaps.every((s) => s.reached && s.button && s.topView === (s.id === "top-view-toggle") && s.balance === (s.id === "balance-toggle")),
      swaps.map((s) => `toucher de ${s.id} ${s.reached ? "reçu" : "non reçu"} : vue de dessus ${s.topView ? "dépliée" : "repliée"}, indicateur ${s.balance ? "déplié" : "replié"}, « Vue de dessus » ${s.button ? "touchable" : "recouvert"}`).join(" ; "),
    );
    await page.evaluate(() => {
      for (const id of ["top-view", "balance"]) {
        if (!document.getElementById(id).classList.contains("collapsed")) document.getElementById(`${id}-toggle`).click();
      }
    });
  };
  // `fullWidth`: the photo must take the whole width of the window, beyond that of the viewfinder frame.
  const review = async (label, fullWidth = false) => {
    const before = await page.evaluate(layoutState);
    await page.evaluate(readBand, true);
    await page.evaluate(() => document.getElementById("shutter-button").click());
    await page.waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-image").complete, null, { timeout: 300000 });
    await page.waitForTimeout(400);
    await checkBand(page, check, `${label} : `);
    const r = await page.evaluate(() => {
      const box = (id) => document.getElementById(id).getBoundingClientRect();
      const visible = (b) => b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth;
      const review = box("review");
      const image = box("review-image");
      return { windowWidth: innerWidth, width: image.width, height: image.height, covers: review.top <= 0.5 && review.bottom >= innerHeight - 0.5 && review.left <= 0.5 && review.right >= innerWidth - 0.5, back: visible(box("review-back")), save: visible(box("review-save")) };
    });
    check(
      `${label} : écran de revue sur tout l'écran, photo ${fullWidth ? "sur toute la largeur de la fenêtre" : "d'au moins 90 % de la largeur du cadre"}, « Revenir au viseur » et « Enregistrer la photo » visibles (INT-17)`,
      r.covers && r.width >= (fullWidth ? r.windowWidth - 1 : 0.9 * before.frameW) && r.back && r.save,
      `photo de ${Math.round(r.width)} × ${Math.round(r.height)} px, cadre du viseur de ${before.frame} px ; ${r.covers ? "tout l'écran" : "pas tout l'écran"} ; « Revenir au viseur » ${r.back ? "visible" : "hors de l'écran"}, « Enregistrer la photo » ${r.save ? "visible" : "hors de l'écran"}`,
    );
    await page.evaluate(() => document.getElementById("review-back").click());
    await page.waitForFunction(() => document.getElementById("review").hidden, null, { timeout: 60000 });
  };
  try {
    await page.goto(`${base}/simulateur/`);
    const loaded = await page
      .waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 })
      .then(() => true)
      .catch(() => false);
    check("à l'horizontale (750 × 340) : chargement", loaded);
    if (!loaded) return;
    await page.waitForTimeout(800);
    const start = await page.evaluate(() => {
      const box = (id) => document.getElementById(id).getBoundingClientRect();
      const main = document.querySelector("main").getBoundingClientRect();
      const toggle = box("top-view-toggle");
      return {
        topCollapsed: document.getElementById("top-view").classList.contains("collapsed"),
        balanceCollapsed: document.getElementById("balance").classList.contains("collapsed"),
        toggleInside: toggle.top >= main.top && toggle.bottom <= main.bottom && toggle.left >= main.left && toggle.right <= main.right,
        panelBeside: box("camera-panel").left >= main.right - 0.5,
        frameH: box("frame").height,
        vh: innerHeight,
      };
    });
    check(
      "à l'horizontale (750 × 340) : panneau à droite du viseur, cadre d'au moins 60 % de la hauteur de la fenêtre, vue de dessus et indicateur d'équilibre repliés, bouton « Vue de dessus » dans le viseur (INT-03)",
      start.panelBeside && start.frameH >= 0.6 * start.vh && start.topCollapsed && start.balanceCollapsed && start.toggleInside,
      `panneau ${start.panelBeside ? "à droite" : "pas à droite"} ; cadre de ${Math.round(start.frameH)} px de haut pour ${start.vh} ; vue de dessus ${start.topCollapsed ? "repliée" : "dépliée"}, indicateur ${start.balanceCollapsed ? "replié" : "déplié"} ; bouton ${start.toggleInside ? "dans le viseur" : "hors du viseur"}`,
    );
    await cycle("à l'horizontale (750 × 340)");
    await overlays("à l'horizontale (750 × 340)");
    await review("à l'horizontale (750 × 340)");
    // Small phones held sideways (issue #287): the panel took more than half of the width, the frame was vertical and, at
    // 320 px of height, the shutter button was cut (cycle() reads that it is whole on the screen).
    for (const [width, height] of [[568, 320], [640, 360]]) {
      const label = `à l'horizontale (${width} × ${height})`;
      await page.setViewportSize({ width, height });
      await framePlaced(page);
      await page.waitForTimeout(400);
      const first = await cycle(label);
      check(`${label} : cadre horizontal, viseur plus large que le panneau (issue #287)`, first.frameW > first.frameH && first.mainW > width / 2, `cadre de ${first.frame} px, viseur de ${Math.round(first.mainW)} px de large sur ${width}`);
      await page.evaluate(readBand, false);
      await checkBand(page, check, `${label} : `);
    }
    for (const [width, height, label] of [[390, 664, "droit (390 × 664)"], [412, 839, "droit (412 × 839)"], [600, 960, "droit (600 × 960)"], [320, 664, "droit (320 × 664)"]]) {
      await page.setViewportSize({ width, height });
      await framePlaced(page);
      await page.waitForTimeout(400);
      const first = await cycle(label);
      check(`${label} : viseur assez grand (INT-04)`, first.main >= 0.35 * height, `${first.main.toFixed(1)} px de haut, fenêtre de ${height} px`);
      // At 320 px, review() reads it below, on a real computation.
      if (width !== 320) {
        await page.evaluate(readBand, false);
        await checkBand(page, check, `${label} : `);
      }
      await overlays(label);
    }
    // Fenêtres (INT-20), à 320 × 664 px : « Fermer » visible sans faire défiler ; rouverte, la fenêtre est en haut ;
    // un toucher sur le fond la ferme, un doigt posé dedans et levé sur le fond ne la ferme pas.
    const dialogs = [];
    for (const [setting, id, close] of [["focus", "af-dialog", "af-close"], ["preview", "preview-dialog", "preview-close"], ["exposure", "exposure-dialog", "exposure-close"], ["body", "body-dialog", "body-close"]]) {
      await openSetting(page, setting, "script");
      await page.waitForTimeout(200);
      const shown = await page.evaluate(({ id, close }) => {
        const d = document.getElementById(id);
        const db = d.getBoundingClientRect();
        const cb = document.getElementById(close).getBoundingClientRect();
        return { open: d.open, taller: d.scrollHeight > d.clientHeight + 1, closeVisible: cb.top >= db.top && cb.bottom <= db.bottom && cb.bottom <= innerHeight };
      }, { id, close });
      await page.evaluate((id) => {
        const d = document.getElementById(id);
        d.scrollTop = d.scrollHeight;
      }, id);
      await page.evaluate((c) => document.getElementById(c).click(), close);
      await page.waitForTimeout(150);
      await openSetting(page, setting, "script");
      await page.waitForTimeout(150);
      const reopened = await page.evaluate((id) => document.getElementById(id).scrollTop, id);
      // Un toucher de l'écran tactile émulé, en haut à gauche, sur le fond.
      await page.touchscreen.tap(3, 3);
      await page.waitForTimeout(150);
      const closedByBackdrop = await page.evaluate((id) => !document.getElementById(id).open, id);
      if (!closedByBackdrop) await page.keyboard.press("Escape");
      await openSetting(page, setting, "script");
      await page.waitForTimeout(150);
      const inside = await page.evaluate((id) => {
        const b = document.querySelector(`#${id} h2`).getBoundingClientRect();
        return { x: b.left + 5, y: b.top + 5 };
      }, id);
      await page.mouse.move(inside.x, inside.y);
      await page.mouse.down();
      await page.mouse.move(3, 3);
      await page.mouse.up();
      await page.waitForTimeout(150);
      const keptOpen = await page.evaluate((id) => document.getElementById(id).open, id);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(100);
      dialogs.push({ id, ...shown, reopened, closedByBackdrop, keptOpen });
    }
    const bad = dialogs.filter((d) => !d.open || !d.closeVisible || d.reopened !== 0 || !d.closedByBackdrop || !d.keptOpen);
    check(
      "droit (320 × 664) : fenêtres « Mise au point », « Aperçu », « Exposition » et « Boîtier simulé » : « Fermer » visible sans faire défiler, rouvertes en haut, fermées par un toucher sur le fond, pas par un appui de souris commencé dedans et relâché sur lui (INT-20)",
      bad.length === 0 && dialogs.some((d) => d.taller),
      dialogs.map((d) => `${d.id} : ${d.taller ? "plus haute que l'écran" : "tient dans l'écran"}, « Fermer » ${d.closeVisible ? "visible" : "caché"}, rouverte à ${Math.round(d.reopened)} px, ${d.closedByBackdrop ? "fermée" : "pas fermée"} par un toucher sur le fond, ${d.keptOpen ? "ouverte" : "fermée"} après un appui relâché sur le fond`).join(" ; "),
    );
    await review("droit (320 × 664)");
    // A phone with a small display size setting is wider than 520 px (a Pixel 8 Pro: about 527 px), where it had the
    // header and the review screen of a tablet (issue #452).
    await page.setViewportSize({ width: 527, height: 1035 });
    await framePlaced(page);
    const wide = await page.evaluate(() => ({
      subtitle: getComputedStyle(document.querySelector(".subtitle")).display,
      header: document.getElementById("header").getBoundingClientRect().height,
      dials: getComputedStyle(document.querySelector(".dials")).gridTemplateColumns.split(" ").length,
    }));
    check(
      "droit (527 × 1035) : en-tête sans sous-titre et molettes sur deux colonnes, comme sur un téléphone (issue #452)",
      wide.subtitle === "none" && wide.dials === 2,
      `en-tête de ${Math.round(wide.header)} px de haut, sous-titre ${wide.subtitle === "none" ? "masqué" : "affiché"}, molettes sur ${wide.dials} colonnes`,
    );
    await review("droit (527 × 1035)", true);
    // Vue de dessus dépliée à 320 × 568 px (iPhone SE émulé, issue #285) : son bouton passait sous l'en-tête, qui prenait
    // les touchers. Le toucher n'est fait que si le bouton est au point visé : il suivrait sinon un lien de l'en-tête.
    await page.setViewportSize({ width: 320, height: 568 });
    await framePlaced(page);
    await page.evaluate(() => {
      if (document.getElementById("top-view").classList.contains("collapsed")) document.getElementById("top-view-toggle").click();
    });
    await page.waitForTimeout(400);
    const small = await page.evaluate(() => {
      const main = document.querySelector("main").getBoundingClientRect();
      const top = document.getElementById("top-view").getBoundingClientRect();
      const toggle = document.getElementById("top-view-toggle");
      const b = toggle.getBoundingClientRect();
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      return {
        x,
        y,
        unfolded: toggle.getAttribute("aria-expanded") === "true",
        topInside: top.top >= main.top - 0.5 && top.bottom <= main.bottom + 0.5,
        toggleInside: b.top >= main.top && b.bottom <= main.bottom,
        reached: document.elementFromPoint(x, y) === toggle,
        gap: b.top - document.getElementById("header").getBoundingClientRect().bottom,
        main: main.height,
      };
    });
    if (small.reached) await page.touchscreen.tap(small.x, small.y);
    await page.waitForTimeout(150);
    const folded = await page.evaluate(() => document.getElementById("top-view").classList.contains("collapsed"));
    check(
      "droit (320 × 568) : vue de dessus dépliée dans le viseur, son bouton sous l'en-tête et repliée par un toucher (issue #285)",
      small.unfolded && small.topInside && small.toggleInside && small.reached && folded,
      `viseur de ${Math.round(small.main)} px de haut ; vue de dessus ${small.unfolded ? "dépliée" : "repliée"}, ${small.topInside ? "dans le viseur" : "hors du viseur"} ; bouton à ${Math.round(small.gap)} px du bas de l'en-tête, ${small.reached ? "au point visé" : "recouvert"} ; vue ${folded ? "repliée" : "restée dépliée"} après le toucher`,
    );
    // Viseur très bas (87 px de haut) : la hauteur maximale de l'indicateur garde un plancher (relecture de l'issue #286).
    await page.setViewportSize({ width: 360, height: 512 });
    await page.waitForTimeout(400);
    const low = await page.evaluate(() => {
      const balance = document.getElementById("balance");
      const b = balance.getBoundingClientRect();
      const t = document.getElementById("balance-toggle").getBoundingClientRect();
      const m = document.querySelector("main").getBoundingClientRect();
      const touch = [0.1, 0.5, 0.9].every((k) => document.elementFromPoint(t.x + t.width / 2, t.y + t.height * k)?.closest("#balance-toggle"));
      return { collapsed: balance.classList.contains("collapsed"), whole: t.top >= b.top && t.bottom <= b.bottom + 0.5 && b.bottom <= m.bottom, touch, main: m.height, height: b.height };
    });
    check(
      "droit (360 × 512) : indicateur d'équilibre replié, triangle entier et touchable dans un viseur très bas (issue #286)",
      low.collapsed && low.whole && low.touch,
      `viseur de ${Math.round(low.main)} px de haut, indicateur ${low.collapsed ? "replié" : "déplié"} de ${Math.round(low.height)} px, triangle ${low.whole ? "entier" : "coupé"}, ${low.touch ? "touchable" : "hors d'atteinte"}`,
    );
  } catch (error) {
    check("mise en page sur téléphone : déroulement", false, String(error).split("\n").slice(0, 8).join(" ⏎ "));
  } finally {
    check("mise en page sur téléphone : aucune erreur de la page ni de la console", errors.length === 0, errors.length ? errors.slice(0, 5).join(" | ") : "aucune");
    await context.close();
  }
}

// Turning a dial and opening a setting go through these helpers: a change of the controls of the
// simulator is then made here rather than in each step.
const SETTING_BUTTONS = {
  exposure: "meter-value",
  body: "body-button",
  preview: "preview-button",
  focus: "af-button",
  release: "release-button",
  challenges: "challenge-button",
  credits: "credits",
};
const dialButton = (dial, step) => `[data-dial="${dial}"][data-step="${step}"]`;

// `by`: "pointer" is a real click, "touch" a tap, "script" calls click() in the page, all the times in one turn.
async function activate(page, selector, times, by) {
  if (by === "script") {
    await page.evaluate(([s, k]) => { for (let i = 0; i < k; i++) document.querySelector(s).click(); }, [selector, times]);
    return;
  }
  for (let i = 0; i < times; i++) await (by === "touch" ? page.locator(selector).tap() : page.click(selector));
}
// `notches` is signed: positive on the + side.
const turnDial = (page, dial, notches, by = "pointer") => activate(page, dialButton(dial, Math.sign(notches)), Math.abs(notches), by);
const openSetting = (page, setting, by = "pointer") => activate(page, `#${SETTING_BUTTONS[setting]}`, 1, by);

/** Attend que le cadre du viseur soit replacé après un changement de taille de la fenêtre. */
async function framePlaced(page) {
  // Le cadre n'est replacé qu'au rendu suivant (ResizeObserver, puis le moteur, puis le panneau), qui prend plus d'une
  // demi-seconde dans la CI : on attend qu'il remplisse la zone du viseur sur un de ses côtés (relecture de la
  // version 0.4.10, R7).
  await page.waitForFunction(
    () => {
      const m = document.querySelector("main").getBoundingClientRect();
      const f = document.getElementById("frame").getBoundingClientRect();
      // Le cadre d'avant peut remplir la nouvelle zone sur un côté et la dépasser sur l'autre : il doit aussi y tenir
      // (contrôle final de la version 0.4.10, F7).
      // Until the panel redraws it, the frame of the former size stays in percentages of the new area and can pass the
      // test of the sides, without the sensor's 3:2 (issue #457).
      const threeByTwo = Math.abs(Math.max(f.width, f.height) / Math.min(f.width, f.height) - 1.5) < 0.02;
      return threeByTwo && (Math.abs(f.width - m.width) < 1 || Math.abs(f.height - m.height) < 1) && f.width <= m.width + 1 && f.height <= m.height + 1;
    },
    null,
    { timeout: 60000 },
  );
}

/**
 * Gestes du viseur, de la carte, de la photo et du déclencheur (constat INT-13 de l'audit, version 0.4.19) : au doigt
 * sur les profils de téléphone, qui déclarent un écran tactile (hasTouch des profils de Playwright), à la souris sur
 * les profils d'ordinateur. Toucher un point : page.touchscreen.tap ; toucher un élément : locator.tap, qui attend
 * l'élément comme page.click ; poser le doigt, le glisser, le lever : Input.dispatchTouchEvent du protocole de Chromium
 * (touchStart, touchMove, touchEnd), par une session ouverte au premier geste. La page reçoit alors des pointerdown de
 * type « touch » (essai de la contre-vérification d'INT-13, profil iPhone 14, 14 novembre 2026 ; contrôle « gestes »,
 * étape « bruit »). Un glissé tourne l'appareil autant au doigt qu'à la souris (issue #310, app/src/cameraInputs.ts) :
 * 1/4000 rad par pixel, que l'inertie de Babylon.js (0,9) porte à dix fois plus, soit 0,30 rad pour 120 px à une
 * cadence d'images régulière. Une image plus longue que celles qui la suivent, ou l'inverse, change ce total
 * (cameraMovement.js) : dans la CI, à la souris, 0,20 à 0,29 rad pour 120 px (étape « AF-S, zone L et AF-C »). Les
 * contrôles qui amènent l'appareil à une orientation répètent leurs glissés jusqu'à elle (suivi du chien, inclinaison
 * de l'étape « AF-S, zone L et AF-C ») ; celui d'après la rafale n'en fait qu'un (contrôle final de la version 0.4.19,
 * C1).
 */
function gestures(page, context, touch) {
  let session = null;
  let pressed = false;
  const send = async (type, x, y) => {
    session ??= await context.newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  };
  return {
    touch,
    tap: (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)),
    tapElement: (selector) => (touch ? page.locator(selector).tap() : page.click(selector)),
    down: async (x, y) => {
      if (touch) {
        await send("touchStart", x, y);
        pressed = true;
      } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
      }
    },
    move: (x, y) => (touch ? send("touchMove", x, y) : page.mouse.move(x, y)),
    up: async () => {
      if (!touch) return page.mouse.up();
      pressed = false;
      return send("touchEnd");
    },
    /** Relâche ce qui peut rester enfoncé après une exception : le bouton de la souris, le doigt. */
    release: async () => {
      await page.mouse.up().catch(() => undefined);
      if (pressed) {
        pressed = false;
        await send("touchEnd").catch(() => undefined);
      }
    },
  };
}

/** Durée lisible : « 42 s », « 3 min 05 s ». */
function duration(ms) {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
}

/**
 * Un profil de la routine, en étapes indépendantes (Sujet 49 du plan de corrections, version 0.4.19 ; en-tête de ce
 * fichier, « Étapes »). `say` écrit une ligne, `report` un contrôle ; les deux écrivent au fil des étapes, pour que
 * la CI garde ce qui est fait même si le job s'arrête avant la fin.
 */
// Durée de chaque étape, en secondes, relevée sur ordinateur (issue #334). Elle ne sert qu'à répartir les étapes
// entre les navigateurs ; une étape absente compte pour UNKNOWN_STEP_SECONDS.
const STEP_SECONDS = {
  photo: 410,
  "portrait-distance": 410,
  "modes-exposition": 313,
  "profondeur-de-champ": 312,
  "focus-clavier": 261,
  defis: 217,
  bruit: 147,
  collimateurs: 136,
  bouge: 134,
  "mise-en-page": 132,
  "suivi-chien": 113,
  detection: 109,
  "sujet-touche": 45,
  "vue-de-dessus": 87,
  rafale: 81,
  autoportrait: 78,
  memoire: 77,
  af: 76,
  grilles: 58,
  depart: 77,
  loupe: 40,
  "vue-de-dessus-groupe": 40,
  "retardateur-revue": 39,
  flottants: 36,
  "repere-rotation": 31,
  "repere-recadrage": 60,
  "demarrage-arrete": 31,
  chargement: 30,
  "textures-legeres": 17,
  defauts: 6,
  pages: 1,
  "sans-webgl": 1,
};
const UNKNOWN_STEP_SECONDS = 60;

/**
 * Les étapes d'un profil réparties entre `count` navigateurs : de la plus longue à la plus courte, chacune au groupe
 * le moins chargé, au premier à égalité ; chaque groupe garde l'ordre de STEPS. Le chargement du simulateur, mis à
 * part, revient à chaque groupe qui a une étape du simulateur. La répartition ne dépend que de la liste des étapes : un
 * échec se rejoue à l'identique.
 */
function shareSteps(played, count) {
  const weight = (step) => STEP_SECONDS[step.id] ?? UNKNOWN_STEP_SECONDS;
  const loading = played.find((step) => step.id === "chargement");
  const groups = Array.from({ length: count }, () => ({ seconds: 0, steps: [] }));
  for (const step of played.filter((s) => s !== loading).sort((a, b) => weight(b) - weight(a))) {
    const group = groups.reduce((least, g) => (g.seconds < least.seconds ? g : least));
    group.steps.push(step);
    group.seconds += weight(step);
  }
  // Le chargement demandé sans autre étape du simulateur.
  if (loading && !groups.some((g) => g.steps.some((s) => s.simulator))) groups[0].steps.push(loading);
  return groups.map(({ steps }) => played.filter((s) => steps.includes(s) || (s === loading && steps.some((o) => o.simulator))));
}

/** Joue la part d'un navigateur dans un profil ; rend les étapes prévues pour le profil et celles qu'il a jouées. */
async function runProfile(browser, name, base, say, report, share) {
  const profile = PROFILES[name];
  if (!profile) throw new Error(`Profil inconnu : ${name}`);
  const { noWebgl2, ...contextOptions } = profile;
  const context = await browser.newContext(contextOptions);
  // Le rendu logiciel ne permet pas de lire le canevas WebGL sans conserver le tampon de dessin.
  await context.addInitScript((noWebgl2) => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attributes) {
      if (noWebgl2 && type === "webgl2") return null;
      if (type === "webgl2" || type === "webgl") attributes = { ...(attributes || {}), preserveDrawingBuffer: true };
      return original.call(this, type, attributes);
    };
  }, Boolean(noWebgl2));
  const page = await context.newPage();
  // En rendu logiciel, une image avec profondeur de champ peut prendre plusieurs secondes.
  page.setDefaultTimeout(300000);
  // Erreurs des pages (exceptions non rattrapées, promesses rejetées sans traitement), avec l'adresse de la page, et
  // messages d'erreur de la console (dont les fichiers qui ne se chargent pas, avec leur adresse), pour le contrôle
  // « aucune erreur de la page ni de la console » de la fin du profil (INT-06 de l'audit, version 0.3.64). Les
  // écouteurs sont posés sur le contexte, avant l'accueil : ils entendent toutes ses pages. Le profil ouvre les
  // siennes dans cet onglet (accueil, fiches, activité LUM-02, simulateur ; les fiches ouvertes par-dessus le
  // simulateur sont chargées dans sa page) ; une fenêtre ouverte à part, par un lien « target="_blank" » ou par
  // window.open, serait entendue aussi, ce qu'un écouteur de la page ne fait pas (relecture de la version 0.3.64).
  const errors = [];
  context.on("weberror", (e) => {
    const where = e.page()?.url().replace(base, "") ?? "";
    errors.push(`page : ${e.error().message.slice(0, 200)}${where ? ` (${where})` : ""}`);
  });
  context.on("console", (m) => {
    if (m.type() !== "error") return;
    const url = m.location().url;
    errors.push(`console : ${m.text().slice(0, 200)}${url ? ` (${url.replace(base, "")})` : ""}`);
  });
  const checks = [];
  const check = (label, ok, detail = "") => checks.push({ label, ok, detail });
  const started = Date.now();
  // Gestes du viseur, de la carte, de la photo et du déclencheur : au doigt sur les profils de téléphone (gestures).
  const g = gestures(page, context, Boolean(contextOptions.hasTouch));

  // Outils des étapes du simulateur, communs à plusieurs d'entre elles.
  // Ligne de diagnostic (app/src/main.ts) : erreurs JavaScript, bruit ou profondeur de champ du viseur
  // indisponibles, rendu en flottants absent, scène affichée avant d'être prête ; vide et masquée sans problème. Lue
  // à la fin de l'étape « chargement du simulateur », puis avant chaque rechargement de la page et à la fin du parcours
  // (« aucun problème affiché à la fin du parcours », étape « mémoire des réglages et défi de l'adresse »).
  const diagnosticText = () =>
    page.evaluate(() => {
      const d = document.getElementById("diagnostic");
      return d && !d.hidden ? d.textContent : "";
    });
  // Ligne de l'indicateur d'équilibre qui correspond au motif ; null au bout de 30 s.
  const balanceLine = (id, pattern) =>
    page
      .waitForFunction(
        ([lineId, source]) => {
          const text = document.getElementById(lineId).textContent;
          return new RegExp(source).test(text) ? text : null;
        },
        [id, pattern.source],
        { timeout: 30000 },
      )
      .then((handle) => handle.jsonValue())
      .catch(() => null);
  // Fenêtre « Exposition », état d'une molette, texte de l'indicateur d'exposition.
  const setExposure = async ({ mode, autoIso, compensation }) => {
    await openSetting(page, "exposure");
    if (mode) await page.check(`#exposure-dialog input[name="exposureMode"][value="${mode}"]`);
    if (autoIso === true) await page.check('#exposure-dialog input[name="autoIso"]');
    if (autoIso === false) await page.uncheck('#exposure-dialog input[name="autoIso"]');
    if (compensation !== undefined) await page.selectOption('#exposure-dialog select[name="compensation"]', String(compensation));
    await page.click("#exposure-close");
  };
  const dialState = (dial) =>
    page.evaluate((d) => {
      const box = document.querySelector(`[data-box="${d}"]`);
      const out = box.querySelector("output");
      return {
        name: box.querySelector(".dial-name").textContent,
        value: out.textContent,
        flashing: out.classList.contains("flashing"),
        disabled: box.querySelector("button[data-step]").disabled,
      };
    }, dial);
  const meterText = () => page.evaluate(() => document.getElementById("meter-value").textContent);
  // Distance de l'indicateur de mise au point, en mètres (vue de dessus).
  const badgeMetres = async () => {
    const m = /(\d+[,.]\d)\sm$/.exec(await page.evaluate(() => document.getElementById("af-badge").textContent));
    return m ? Number(m[1].replace(",", ".")) : NaN;
  };
  // Attend que la distance affichée en AF-C vérifie la condition (le rendu logiciel peut être lent) ; au plus 30 s.
  // « group » : le groupe, à moins de 9 m ; « farther » : plus de v + 3 m ; « back » : à 0,3 m près de v.
  const waitMetres = (kind, arg) =>
    page
      .waitForFunction(
        ([mode, value]) => {
          const m = /^Servo · Zone complète · .* (\d+[,.]\d)\sm$/.exec(document.getElementById("af-badge").textContent);
          if (!m) return false;
          const d = Number(m[1].replace(",", "."));
          return mode === "group" ? d < 9 : mode === "farther" ? d > value + 3 : Math.abs(d - value) < 0.3;
        },
        [kind, arg],
        { timeout: 30000 },
      )
      .catch(() => undefined);
  // Rapport signal/bruit de la ligne « bruit » de l'indicateur d'équilibre.
  const snrOf = (text) => {
    const m = /signal\/bruit (\d+):1/.exec(text ?? "");
    return m ? Number(m[1]) : NaN;
  };
  // Ligne « bruit » du bulletin de la vue affichée, mesurée sur sa photo (Sujet 50 du plan de corrections, constat
  // ARC-10, version 0.4.20) : son texte, la valeur du vert avant le bruit et le point visé où la photo l'a mesurée
  // (attributs data-valeur et data-point, app/src/ui/challenges.ts), et la même valeur relue sur les pixels de la photo
  // affichée, une fois l'image décodée, bruit compris : moyenne en lumière linéaire (puissance 2,2, la photo
  // étant encodée en puissance 1/2,2) du vert du même carré de 5 × 5 pixels, centré sur le pixel qui contient le point
  // (app/src/camera/optics.ts, sampleSquare, qui compte les lignes à partir du bas), et si le vert d'un de ses pixels est
  // saturé ou presque (250 ou plus sur 255).
  // Comparaison (noiseOnPhoto) : la valeur relue rapportée à celle du bulletin, de 0,8 à 1,25 pour une valeur de 0,01 ou
  // plus (essais, CI et contrôle final de la version 0.4.20 : de 0,93 à 1,07 sur des valeurs de 0,03 à 0,84), de 2/3 à
  // 3/2 en deçà, où la quantification sur 8 bits pèse plus, et le JPEG que lisaient ces essais aussi (un PNG depuis l'issue #302 ; de 0,85 à 1,16 sur des valeurs de 0,0013 à
  // 0,0046). Sur un carré en partie saturé, la photo borne ses pixels à 1 et sa moyenne passe sous la valeur d'avant le
  // bruit : seule la borne haute vaut (de 0,94 à 1,00 sur des valeurs de 0,73 à 0,98, CI du dernier commit de la version
  // 0.4.20 comprise) ; une valeur écrêtée (1 et au-delà) demande une moyenne relue de plus de 0,5. Ce que la comparaison
  // voit : une mesure prise sur une autre image ou un autre carré (hors du centre, un retournement des lignes ; au centre
  // exact du cadre, il ne déplace le carré que d'une ligne au plus : d'aucune sur 999 lignes, d'une sur 1500, cadre
  // vertical) ; sans la division par le nombre de rendus (facteur de 16 au moins), là où la photo est sous 0,5 au point
  // visé, la valeur, multipliée par ce nombre, sortant des bornes ou passant écrêtée sans que la moyenne relue dépasse
  // 0,5 (de 0,06 à 0,26 à l'œil visé des étapes « défis » et « rafale », dans ces essais ; au centre de l'étape « photo
  // et écran de revue », souvent clair, pas toujours) ; pour une valeur de 0,01 ou plus, sans l'exposition (facteur de
  // 1,41 à +0,5 IL, l'exposition des trois étapes).
  const noiseLine = /^Bruit au point visé, sur la photo\u00a0: ((excellent|acceptable|insuffisant) \(signal\/bruit \d+:1, approximation\)|hautes lumières écrêtées, pas de rapport signal\/bruit)$/;
  const bulletinNoise = () =>
    page.evaluate(async () => {
      const line = [...document.querySelectorAll("#review-bulletin li")].find((li) => li.textContent.startsWith("Bruit au point visé"));
      const value = line?.dataset.valeur === undefined ? NaN : Number(line.dataset.valeur);
      const [x, y] = (line?.dataset.point ?? "").split(",").map(Number);
      const img = document.getElementById("review-image");
      // Juste après un changement de src, l'image peut ne pas être encore décodée, et drawImage ne dessine rien
      // (relecture de la version 0.4.20, R4).
      await img.decode().catch(() => undefined);
      let photoValue = NaN;
      let saturated = false;
      if (img.naturalWidth && Number.isFinite(x) && Number.isFinite(y)) {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const side = 5;
        const half = 2;
        const clamp = (v, max) => Math.min(Math.max(0, max), Math.max(0, v));
        const column = clamp(Math.floor(x * w), w - 1);
        const row = clamp(Math.floor(y * h), h - 1);
        const left = clamp(column - half, w - side);
        const fromBottom = clamp(h - 1 - row - half, h - side);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const g2 = canvas.getContext("2d");
        g2.drawImage(img, 0, 0);
        const data = g2.getImageData(left, h - side - fromBottom, side, side).data;
        let sum = 0;
        for (let i = 1; i < data.length; i += 4) {
          sum += (data[i] / 255) ** 2.2;
          if (data[i] >= 250) saturated = true;
        }
        photoValue = sum / (side * side);
      }
      return { text: line?.textContent ?? "", value, point: line?.dataset.point ?? "", photoValue, saturated };
    });
  const noiseOnPhoto = (n) => {
    if (!Number.isFinite(n.value) || !Number.isFinite(n.photoValue)) return false;
    if (n.value >= 1) return n.photoValue > 0.5;
    const ratio = n.photoValue / n.value;
    const [low, high] = n.value >= 0.01 ? [0.8, 1.25] : [2 / 3, 1.5];
    return ratio < high && (n.saturated || ratio > low);
  };
  const noiseDetail = (n) =>
    `${n.text || "aucune ligne « bruit »"} ; vert avant le bruit ${Number.isFinite(n.value) ? n.value.toFixed(5) : "-"} au point ${n.point || "-"}, ` +
    `${Number.isFinite(n.photoValue) ? n.photoValue.toFixed(5) : "-"} relu sur la photo (rapport ${(n.photoValue / n.value).toFixed(2)}${n.saturated ? ", carré en partie saturé" : ""})`;
  // Clics répétés sur un bouton ; profondeur de champ du viseur, par la fenêtre « Aperçu ».
  const clicks = async (selector, n) => { for (let i = 0; i < n; i++) await page.click(selector); };
  const setDof = async (on) => {
    await openSetting(page, "preview");
    if (on) await page.check('#preview-dialog input[value="depthOfField"]');
    else await page.uncheck('#preview-dialog input[value="depthOfField"]');
    await page.click("#preview-close");
  };
  // Position de l'appareil, lue sur la vue de dessus : le centre du triangle qui le représente (ui/topView.ts),
  // en mètres, x vers la droite et y = −z ; la vue de dessus doit être dépliée pour que ce triangle suive l'appareil.
  const cameraAt = (x, z = null) =>
    page.waitForFunction(
      ([targetX, targetZ]) => {
        const points = document.querySelector("#top-view-map .top-camera polygon")?.getAttribute("points");
        if (!points) return false;
        const corners = points.split(" ").map((point) => point.split(",").map(Number));
        const centre = (k) => corners.reduce((sum, corner) => sum + corner[k], 0) / corners.length;
        return Math.abs(centre(0) - targetX) < 0.05 && (targetZ === null || Math.abs(-centre(1) - targetZ) < 0.05);
      },
      [x, z],
      { timeout: 30000 },
    );
  // Grilles de cadrage (CMP-02, version 0.3.56), choisies dans la fenêtre « Aperçu » (étape « grilles de cadrage »).
  // Lignes visibles du cadre :
  // position du milieu de chaque ligne, en fraction du cadre, et plus grand écart en pixels aux positions
  // attendues (k / n de la largeur pour les verticales, k / m de la hauteur pour les horizontales).
  const gridState = (across, down = across) =>
    page.evaluate(([partsAcross, partsDown]) => {
      const frame = document.getElementById("frame").getBoundingClientRect();
      const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
      const lines = [...document.querySelectorAll("#frame-grid .grid-line")].filter(visible);
      const middle = (el, vertical) => {
        const r = el.getBoundingClientRect();
        return vertical ? r.left + r.width / 2 - frame.left : r.top + r.height / 2 - frame.top;
      };
      const vertical = lines.filter((el) => el.classList.contains("vertical")).map((el) => middle(el, true)).sort((a, b) => a - b);
      const horizontal = lines.filter((el) => el.classList.contains("horizontal")).map((el) => middle(el, false)).sort((a, b) => a - b);
      const worst = (found, size, parts) => Math.max(0, ...found.map((v, k) => Math.abs(v - ((k + 1) * size) / parts)));
      // Diagonales : deux traits clairs, dans un dessin qui couvre tout le cadre.
      const diagonals = [...document.querySelectorAll("#frame-grid .grid-diagonal.light")].filter(visible);
      const drawing = document.querySelector("#frame-grid .grid-diagonals")?.getBoundingClientRect();
      const spread = drawing ? Math.max(Math.abs(drawing.left - frame.left), Math.abs(drawing.top - frame.top), Math.abs(drawing.width - frame.width), Math.abs(drawing.height - frame.height)) : NaN;
      // Les lignes ne reçoivent pas les touchers : au croisement des deux premières, l'élément touché n'est ni une
      // ligne ni le cadre.
      const hit = vertical.length && horizontal.length ? document.elementFromPoint(frame.left + vertical[0], frame.top + horizontal[0]) : null;
      let saved = null;
      try {
        saved = JSON.parse(localStorage.getItem("tutophoto.apercu") ?? "null")?.grid ?? null;
      } catch {
        saved = "illisible";
      }
      return {
        vertical: vertical.length,
        horizontal: horizontal.length,
        error: Math.max(worst(vertical, frame.width, partsAcross), worst(horizontal, frame.height, partsDown)),
        diagonals: diagonals.length,
        spread,
        tall: frame.height > frame.width,
        at: `${vertical.map((v) => ((100 * v) / frame.width).toFixed(1)).join(" / ")} % × ${horizontal.map((v) => ((100 * v) / frame.height).toFixed(1)).join(" / ")} %`,
        caught: Boolean(hit && hit.closest("#frame")),
        checked: document.querySelector('#preview-dialog input[name="grid"]:checked')?.value ?? "",
        saved,
      };
    }, [across, down]);
  const setGrid = async (kind) => {
    await openSetting(page, "preview");
    await page.check(`#preview-dialog input[name="grid"][value="${kind}"]`);
    await page.click("#preview-close");
  };
  // Mise au point : texte de l'indicateur, distance qu'il donne, fenêtre « Mise au point », attente d'un texte.
  const afText = () => page.evaluate(() => document.getElementById("af-badge").textContent);
  const lockedMetres = (text) => {
    const m = /(\d+[,.]\d)\sm/.exec(text);
    return m ? Number(m[1].replace(",", ".")) : NaN;
  };
  const setAf = async (mode, area, detection) => {
    await openSetting(page, "focus");
    await page.check(`#af-dialog input[name="focusMode"][value="${mode}"]`);
    await page.check(`#af-dialog input[name="areaMode"][value="${area}"]`);
    if (detection) await page.check(`#af-dialog input[name="detection"][value="${detection}"]`);
    await page.click("#af-close");
  };
  // Attend que l'indicateur corresponde au motif et renvoie ce texte-là ; null au bout du délai.
  const waitBadge = (pattern, timeout) =>
    page
      .waitForFunction(
        (source) => {
          const text = document.getElementById("af-badge").textContent;
          return new RegExp(source).test(text) ? text : null;
        },
        pattern.source,
        { timeout },
      )
      .then((handle) => handle.jsonValue())
      .catch(() => null);
  // From AF Servo in the automatic area, the badge of the subject whose eye or face is then held in One-Shot; null if it
  // never held. The dog crosses the frame quickly: One-Shot is chosen in the page as soon as the badge names it. Readings
  // under way can still end after that, hence the wait, the two equal texts and the new tries.
  const holdDetected = async () => {
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => document.querySelector('#af-dialog input[name="focusMode"][value="continuous"]').click());
      await page
        .waitForFunction(
          () => {
            if (!/^Servo · Zone complète · (œil|visage) · /.test(document.getElementById("af-badge").textContent)) return false;
            document.querySelector('#af-dialog input[name="focusMode"][value="single"]').click();
            return true;
          },
          null,
          { timeout: 30000 },
        )
        .catch(() => undefined);
      await page.waitForTimeout(1500);
      const text = await afText();
      await page.waitForTimeout(1000);
      if (/^One-Shot · Zone complète · (œil|visage) · /.test(text) && (await afText()) === text) return text;
    }
    return null;
  };
  // Orientation de l'appareil, lue sur la vue de dessus (triangle de l'appareil, ui/topView.ts) : pour les deux
  // contrôles du viseur et du calcul d'une photo (COD-01, version 0.3.63), étapes « AF-S, zone L et AF-C » et
  // « rafale ».
  const yaw = () =>
    page.evaluate(() => {
      const points = document.querySelector("#top-view-map .top-camera polygon")?.getAttribute("points");
      if (!points) return NaN;
      const [nose, left, right] = points.split(" ").map((point) => point.split(",").map(Number));
      return Math.atan2(nose[0] - (left[0] + right[0]) / 2, -(nose[1] - (left[1] + right[1]) / 2));
    });
  // Orientation de l'appareil lue par l'accès de la routine : lacet, tangage (positif vers le bas) et rotation de la
  // dernière image ; puis la même, une fois l'élan éteint (l'inertie de Babylon.js l'éteint en une seconde environ) :
  // rotation nulle et deux lectures égales, à 250 ms d'écart, 10 s au plus.
  const pose = () => page.evaluate(() => window.__tutophotoRoutine.pose());
  const settledPose = async () => {
    let previous = null;
    let current = await pose();
    for (let i = 0; i < 40 && (current.turning > 0 || !previous || previous.yaw !== current.yaw || previous.pitch !== current.pitch); i++) {
      await page.waitForTimeout(250);
      previous = current;
      current = await pose();
    }
    return current;
  };
  // Tourne l'appareil par des glissés de 120 px vers la droite et vers le bas depuis le centre du viseur, dix au plus,
  // jusqu'à 0,1 rad de lacet et 0,02 rad de tangage au moins ; rend l'orientation, l'élan éteint.
  const turnAway = async () => {
    const from = await settledPose();
    const box = await page.locator("#frame").boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    let turned = from;
    for (let n = 0; n < 10 && !(Math.abs(turned.yaw - from.yaw) > 0.1 && Math.abs(turned.pitch - from.pitch) > 0.02); n++) {
      await g.down(cx, cy);
      for (let i = 1; i <= 10; i++) await g.move(cx + 12 * i, cy + 6 * i);
      await g.up();
      turned = await settledPose();
    }
    return turned;
  };
  // Même orientation, à 0,001 rad près.
  const samePose = (a, b) => Math.abs(a.yaw - b.yaw) < 0.001 && Math.abs(a.pitch - b.pitch) < 0.001;
  const poseText = (p) => `lacet ${p.yaw.toFixed(3)}, tangage ${p.pitch.toFixed(3)}`;
  // Réglages mémorisés, choix des fenêtres et textes des boutons (étapes « tout remettre au départ » et « mémoire »).
  const memoryState = () =>
    page.evaluate(() => ({
      storage: Object.fromEntries(["tutophoto.boitier", "tutophoto.apercu", "tutophoto.revue"].map((key) => [key, localStorage.getItem(key)])),
      inputs: [
        ...document.querySelectorAll(
          "#exposure-dialog input, #exposure-dialog select, #release-dialog input, #release-dialog select, #af-dialog input, #body-dialog input, #preview-dialog input",
        ),
      ]
        .map((e) => `${e.name}=${e.type === "radio" || e.type === "checkbox" ? (e.checked ? e.value : "") : e.value}`)
        .filter((text) => !text.endsWith("="))
        .join(" "),
      buttons: ["body-button", "af-button", "release-button", "review-info"].map((id) => document.getElementById(id)?.textContent ?? "").join(" | "),
    }));
  // État de la page, pour le contrôle du déroulement d'une étape arrêtée par une exception : dans la CI, il n'y a ni
  // écran ni capture ; le message garde le journal d'appel de Playwright (ce qu'il attendait de l'élément) et cet état,
  // lu en 10 secondes au plus au cas où la page ne répondrait plus.
  const pageState = async () => {
    const state = await Promise.race([
      page.evaluate(() => ({
        address: location.pathname + location.search,
        open: [...document.querySelectorAll("dialog[open]")].map((d) => d.id).join(", ") || "aucune",
        meter: document.getElementById("meter-value")?.textContent ?? "",
        status: document.getElementById("status")?.hidden ? "" : (document.getElementById("status")?.textContent ?? ""),
        problem: document.getElementById("diagnostic")?.hidden ? "" : (document.getElementById("diagnostic")?.textContent ?? ""),
      })),
      new Promise((resolve) => setTimeout(() => resolve(null), 10000)),
    ]).catch(() => null);
    return state
      ? `page ${state.address} ; fenêtres ouvertes : ${state.open} ; posemètre : « ${state.meter} »${state.status ? ` ; message : « ${state.status} »` : ""}${state.problem ? ` ; problème affiché : « ${state.problem} »` : ""}`
      : "la page ne répond plus";
  };

  // État du simulateur entre les étapes : scène chargée ou non ; page neuve, aucune étape jouée depuis son chargement ;
  // page à recharger, une étape s'étant arrêtée sur une exception ; réglages de départ, lus dans l'accès de la routine ;
  // problèmes affichés par la page avant chaque rechargement, que le rechargement efface (« aucun problème affiché à
  // la fin du parcours ») ; étapes après lesquelles la page a été rechargée.
  const sim = { loaded: false, fresh: false, dirty: false, initial: null, problems: [], reloads: [] };
  // Rechargement de départ : la ligne des problèmes relevée, le bouton de la souris relâché et le doigt levé,
  // « réduire les animations » rendu, la mémoire des réglages et du défi effacée, puis le simulateur rechargé avec
  // l'accès de la routine.
  const reload = async (after) => {
    const seen = await diagnosticText().catch(() => "");
    if (seen) sim.problems.push(`avant le rechargement d'après l'étape « ${after} » : « ${seen} »`);
    sim.reloads.push(after);
    await g.release();
    await page.emulateMedia({ reducedMotion: null }).catch(() => undefined);
    await page
      .evaluate(() => ["tutophoto.boitier", "tutophoto.apercu", "tutophoto.revue", "tutophoto.defi"].forEach((key) => localStorage.removeItem(key)))
      .catch(() => undefined);
    await page.goto(`${base}/simulateur/?routine`);
    sim.loaded = await page
      .waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 })
      .then(() => true)
      .catch(() => false);
    sim.fresh = true;
    sim.dirty = false;
    if (!sim.loaded) throw new Error(`rechargement de départ : la scène ne s'est pas chargée en 300 s`);
    sim.initial ??= await page.evaluate(() => window.__tutophotoRoutine?.initial() ?? null);
  };
  // Départ d'une étape du simulateur : la page est rechargée si elle n'est pas prête (exception de l'étape d'avant,
  // accès de la routine absent, calcul en cours, écran de revue ou fenêtre encore ouverts) ou si l'étape demande une
  // page neuve ; sinon, les réglages de départ, avec les écarts de l'étape (start), et l'appareil sont remis par un
  // seul appel à l'accès de la routine.
  const prepare = async (step, previous) => {
    const ready =
      !sim.dirty &&
      sim.initial !== null &&
      (await page
        .evaluate(
          () =>
            typeof window.__tutophotoRoutine === "object" &&
            document.getElementById("status").hidden &&
            document.getElementById("progress").hidden &&
            document.getElementById("review").hidden &&
            document.querySelector("dialog[open]") === null,
        )
        .catch(() => false));
    if (!ready || (step.fresh && !sim.fresh)) await reload(previous);
    // La page neuve sert à une seule étape (relecture de la version 0.4.19, R9).
    const fresh = step.fresh;
    sim.fresh = false;
    if (fresh) return;
    // Sur trépied par défaut (version 1.1.0) : les contrôles des photos ne dépendent pas d'un tirage du bougé de la
    // main ; l'étape « bouge » remet l'appareil à main levée, graine posée.
    await page.evaluate(
      (changes) => {
        window.__tutophotoRoutine.shakeSeed(null);
        window.__tutophotoRoutine.reset(changes);
      },
      { tripod: true, ...(step.start ? step.start(sim.initial) : {}) },
    );
    // La vue de dessus se redessine toutes les 250 ms (ui/topView.ts) et l'autofocus mesure à son rythme.
    await page.waitForTimeout(500);
  };

  // Réglages de l'étape « vue-de-dessus-groupe » : 70 mm, f/1.4, l'autofocus sur les yeux.
  const groupAtF14 = { autoIso: false, focalIndex: 5, aperture: 0, focusMode: "continuous", areaMode: "auto", detection: "faceEye", previewDepthOfField: false };

  // Les étapes, dans l'ordre du parcours d'une seule traite des versions 0.3.46 à 0.4.18 : « simulator » pour celles
  // qui jouent dans le simulateur, « fresh » pour celle qui lit l'état d'une page neuve, « photo » pour celles qui
  // demandent --photo, « only » pour les profils qui la jouent ; start donne les écarts aux réglages de départ (s0, ceux
  // de l'accès de la routine), les molettes en crans : depuis le départ (f/8, 1/100 s, ISO 100, 50 mm), 18 crans d'ISO
  // donnent ISO 6400 et 16 crans de vitesse 1/4000 s, l'état que le parcours d'une seule traite avait de l'étape
  // « modes d'exposition » à la fin, avec la profondeur de champ du viseur coupée, qui ralentit chaque image en rendu
  // logiciel.
  const STEPS = [
    { id: "pages", name: "pages", run: () => checkPages(page, base, name, check) },
    { id: "sans-webgl", name: "sans WebGL", run: () => checkNoWebgl(browser, contextOptions, base, check) },
    { id: "manifeste-manquant", name: "manifeste de la scène non reçu", only: ["ordinateur"], run: () => checkMissingManifest(browser, contextOptions, base, check) },
    { id: "flottants", name: "rendu en flottants", run: () => checkFloatRender(browser, contextOptions, base, check, Boolean(noWebgl2)) },
    { id: "demarrage-arrete", name: "démarrage arrêté", run: () => checkLostAtStart(browser, contextOptions, base, check, Boolean(noWebgl2)) },
    { id: "fichier-manquant", name: "fichier non reçu", only: ["ordinateur"], run: () => checkMissingFile(browser, contextOptions, base, check) },
    { id: "textures-legeres", name: "textures allégées", run: () => checkLightTextures(browser, contextOptions, base, check, Boolean(noWebgl2)) },
    // Mise en page sur téléphone, dans un contexte à part (Sujet 42, version 0.4.10) : profil iphone seulement, pour ne
    // charger la scène qu'une fois de plus.
    { id: "mise-en-page", name: "mise en page sur téléphone", only: ["iphone"], run: () => checkPhoneLayout(browser, base, check) },
    {
      id: "chargement",
      name: "chargement du simulateur",
      simulator: true,
      run: async () => {
        // Le simulateur est ouvert avec « ?lang=en », paramètre retiré en version 0.3.60 : il doit s'ouvrir en français,
        // sans bouton de langue. Toute la suite de la routine lit des textes français sur cette page. « ?routine » y
        // ajoute l'accès de la routine (app/src/routineAccess.ts), qui remet les réglages de départ au début des étapes.
        await page.goto(`${base}/simulateur/?lang=en&routine`);
        const french = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          subtitle: document.getElementById("subtitle")?.textContent ?? "",
          button: document.getElementById("lang") ? 1 : 0,
          saved: localStorage.getItem("tutophoto.lang"),
        }));
        check(
          "simulateur ouvert avec ?lang=en : en français, sans bouton de langue",
          french.lang === "fr" && french.subtitle.startsWith("Simulateur photo") && french.button === 0 && french.saved === null,
          `langue ${french.lang}, « ${french.subtitle} », ${french.button} bouton de langue, clé tutophoto.lang : ${french.saved}`,
        );
        const loaded = await page
          .waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 })
          .then(() => true)
          .catch(() => false);
        check("chargement", loaded, `${Math.round((Date.now() - started) / 1000)} s`);
        const home = await page.evaluate(() => ({ text: document.getElementById("home")?.textContent ?? "", href: document.getElementById("home")?.getAttribute("href") ?? "" }));
        check("simulateur : lien vers l'accueil", home.text === "Accueil" && home.href === "../", `« ${home.text} » → ${home.href}`);
        // Titre propre au simulateur, distinct de celui de l'accueil dans l'historique et les onglets (INT-19, Sujet 13).
        const simTitle = await page.title();
        check("simulateur : titre de la page", simTitle === "Simulateur · TutoPhoto", `« ${simTitle} »`);
        const diagnostic = await diagnosticText();
        check("aucun problème affiché", !diagnostic, diagnostic);
        // Affichage de diagnostic (version 0.3.88) : créé seulement avec « ?diagnostic » dans l'adresse.
        const diagnosticView = await page.evaluate(() => document.getElementById("diagnostic-view") !== null);
        check("sans ?diagnostic : pas d'affichage de diagnostic", !diagnosticView, diagnosticView ? "affichage présent" : "absent");
        sim.loaded = loaded;
        sim.fresh = true;
        sim.dirty = false;
        if (loaded) sim.initial = await page.evaluate(() => window.__tutophotoRoutine?.initial() ?? null);
        check("accès de la routine (?routine)", !loaded || sim.initial !== null, sim.initial ? "réglages de départ lus" : loaded ? "absent : window.__tutophotoRoutine" : "scène non chargée");
      },
    },
    {
      id: "defauts",
      name: "réglages par défaut",
      simulator: true,
      fresh: true,
      run: async () => {
        // Accessibilité (Sujet 38, version 0.4.7 ; constats INT-08, INT-15 et INT-16 de l'audit), lue dans les attributs.
        const a11y = await page.evaluate(([apertureUp, shutterUp]) => {
          const named = (id) => {
            const e = document.getElementById(id);
            return { text: e?.textContent ?? "", label: e?.getAttribute("aria-label") ?? "", live: e?.hasAttribute("aria-live") ?? true };
          };
          return {
            tabIndex: document.getElementById("scene").getAttribute("tabindex"),
            outputs: [...document.querySelectorAll(".dial output")].map((o) => document.getElementById(o.getAttribute("aria-labelledby") ?? "")?.textContent ?? ""),
            aperture: document.querySelector(apertureUp)?.getAttribute("aria-label") ?? "",
            shutter: document.querySelector(shutterUp)?.getAttribute("aria-label") ?? "",
            meter: named("meter-value"),
            af: named("af-button"),
            statusRole: document.getElementById("status").getAttribute("role"),
            messageRole: document.getElementById("status-message")?.getAttribute("role") ?? "",
          };
        }, [dialButton("aperture", 1), dialButton("shutter", 1)]);
        check(
          "accessibilité : viseur à sa place dans la tabulation, valeurs et boutons nommés",
          a11y.tabIndex === "0" &&
            a11y.outputs.length === 4 &&
            a11y.outputs.every((n) => n !== "") &&
            /fermer/.test(a11y.aperture) &&
            /pose plus courte/.test(a11y.shutter) &&
            a11y.meter.text !== "" &&
            a11y.meter.label.startsWith(a11y.meter.text) &&
            !a11y.meter.live &&
            a11y.af.text !== "" &&
            a11y.af.label.startsWith(a11y.af.text) &&
            a11y.statusRole === null &&
            a11y.messageRole === "status",
          `tabindex ${a11y.tabIndex} ; valeurs nommées : ${a11y.outputs.join(", ")} ; « ${a11y.aperture} » ; « ${a11y.shutter} » ; « ${a11y.meter.label} » ; « ${a11y.af.label} »`,
        );
        // Mise au point par défaut (MAP-04, MAP-05) : AF-S et point sélectif, comme le Z 6 (app/src/camera/settings.ts,
        // [nikon-z6-defaults]). Lue avant que la routine ne règle quoi que ce soit en mise au point (INT-05 de l'audit,
        // version 0.3.64), sur une page neuve : « mise au point : retour à AF-S et point sélectif », dans l'étape « AF-S,
        // zone L et AF-C », relit un réglage que la routine vient de faire dans la fenêtre « Mise au point ».
        const afDefault = await page.evaluate(() => document.getElementById("af-badge").textContent);
        check("mise au point : One-Shot et 1 collimateur par défaut (réglages de départ du Z 6)", /^One-Shot · 1 collimateur · /.test(afDefault), afDefault);

        // Le rendu est à la densité de l'écran, plafonnée à 2 (version 0.3.53 : pixels calculés = pixels CSS ×
        // min(densité, 2)), et le cadre a les proportions du capteur (Canon EOS R50 : 22,3 / 14,9).
        await page.waitForTimeout(500);
        const geometry = await page.evaluate(() => {
          const c = document.getElementById("scene");
          const f = document.getElementById("frame").getBoundingClientRect();
          return { rw: c.width, rh: c.height, cw: c.clientWidth, ch: c.clientHeight, dpr: window.devicePixelRatio, ratio: Math.max(f.width, f.height) / Math.min(f.width, f.height) };
        });
        check(
          "rendu à la densité de l'écran",
          Math.abs(geometry.rw - geometry.cw * Math.min(geometry.dpr, 2)) <= 2 && Math.abs(geometry.rh - geometry.ch * Math.min(geometry.dpr, 2)) <= 2,
          `${geometry.rw}×${geometry.rh} rendu, ${geometry.cw}×${geometry.ch} affiché, densité ${geometry.dpr}, plafond 2`,
        );
        check("cadre aux proportions du capteur", Math.abs(geometry.ratio - 22.3 / 14.9) < 0.02, `rapport ${geometry.ratio.toFixed(3)}, attendu ${(22.3 / 14.9).toFixed(3)}`);

        const viewfinder = await page.evaluate(() => ({ h: document.getElementById("scene").clientHeight, vh: window.innerHeight }));
        check("viseur assez grand", viewfinder.h >= 0.35 * viewfinder.vh, `${viewfinder.h} px de haut, fenêtre de ${viewfinder.vh} px`);

        // Indicateur d'équilibre, réglages par défaut (50 mm, f/8, 1/100 s, ISO 100).
        const noiseDefault = (await balanceLine("balance-noise", /bruit /)) ?? (await page.evaluate(() => document.getElementById("balance-noise").textContent));
        const dofDefault = await page.evaluate(() => document.getElementById("balance-dof").textContent);
        check(
          "indicateur d'équilibre aux réglages par défaut",
          /zone nette\u00a0: \d+,\d\u00a0m – (\d+,\d\u00a0m|∞)/.test(dofDefault) && /ISO\u00a0100 · bruit excellent/.test(noiseDefault),
          `${dofDefault} | ${noiseDefault}`,
        );
        // Exposition (BOI-07, BOI-08, MES-04, MES-10) : M et ISO auto par défaut, comme le Z 6. Les étapes suivantes
        // partent sans ISO auto (start) : elles règlent l'ISO à la main.
        const isoDefault = await dialState("iso");
        const meterDefault = await meterText();
        check("exposition par défaut : M et ISO auto (Z 6)", /^M · /.test(meterDefault) && isoDefault.name === "ISO auto" && isoDefault.value === "100", `${meterDefault} ; ${isoDefault.name} ${isoDefault.value}`);
      },
    },
    {
      id: "vue-de-dessus",
      name: "vue de dessus",
      simulator: true,
      start: () => ({ autoIso: false }),
      run: async () => {
        // Vue de dessus (NET-01) et appareil déplaçable (NET-06). AF-C, zone automatique : l'œil de Sophia vers 6,6 m
        // (le point central, au bord de Sophia une fois l'appareil reculé, tombait parfois à côté d'elle sur le profil
        // Android). Reculé de 4 m en touchant la carte (x = 0, z = −4), l'appareil mesure environ 4 m de plus ;
        // « Retour au départ » le ramène. Carte : x de −8 à 8 m, z de 15 m (en haut) à −7 m (en bas).
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (topCollapsed) await page.click("#top-view-toggle");
        await openSetting(page, "focus");
        await page.check('#af-dialog input[name="focusMode"][value="continuous"]');
        await page.check('#af-dialog input[name="areaMode"][value="auto"]');
        await page.check('#af-dialog input[name="detection"][value="faceEye"]');
        await page.click("#af-close");
        await waitMetres("group", 0);
        const fromStart = await badgeMetres();
        const sharpCount = await page.evaluate(() => document.querySelectorAll("#top-view-map .top-things .sharp").length);
        const map = await page.locator("#top-view-map").boundingBox();
        await g.tap(map.x + ((0 + 8) / 16) * map.width, map.y + ((4 + 15) / 22) * map.height);
        await waitMetres("farther", fromStart);
        const fromBack = await badgeMetres();
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-vue-de-dessus.png`), timeout: 120000 });
        await page.click("#top-view-reset");
        await waitMetres("back", fromStart);
        const fromReset = await badgeMetres();
        check(
          "vue de dessus : appareil reculé de 4 m, puis ramené",
          sharpCount > 0 && fromBack - fromStart > 3.5 && fromBack - fromStart < 4.5 && Math.abs(fromReset - fromStart) < 0.3,
          `${fromStart} m au départ, ${fromBack} m reculé, ${fromReset} m ramené ; ${sharpCount} sujets dans la zone nette`,
        );
        // « Retour au départ » remet aussi la direction (issue #274) : avant, l'appareil tourné restait tourné.
        const poseStart = await settledPose();
        const poseTurned = await turnAway();
        // Au-delà de la zone permise : l'appareil va à son coin. La carte est mesurée de nouveau : la note qui la suit a
        // changé de hauteur.
        const corner = await page.locator("#top-view-map").boundingBox();
        await g.tap(corner.x + ((7 + 8) / 16) * corner.width, corner.y + ((6.6 + 15) / 22) * corner.height);
        await cameraAt(6, -6);
        await page.click("#top-view-reset");
        await cameraAt(0, 0);
        const poseBack = await settledPose();
        check(
          "vue de dessus : « Retour au départ » remet la place et la direction de l'appareil",
          !samePose(poseTurned, poseStart) && samePose(poseBack, poseStart),
          `au départ : ${poseText(poseStart)} ; tourné : ${poseText(poseTurned)} ; après « Retour au départ » : ${poseText(poseBack)}`,
        );
        await openSetting(page, "focus");
        await page.check('#af-dialog input[name="focusMode"][value="single"]');
        await page.check('#af-dialog input[name="areaMode"][value="point"]');
        await page.click("#af-close");
        if (topCollapsed) await page.click("#top-view-toggle");
      },
    },
    {
      id: "vue-de-dessus-groupe",
      name: "vue de dessus, groupe",
      simulator: true,
      // Un cercle par personne du groupe (issue #283). Au 70 mm et à f/1.4, le point sur Sophia, la zone nette va de 6,3 à
      // 6,8 m environ : Fabienne y est, Percy, qu'elle porte, et Dennis sont juste devant (content/situations/SIT-05.md).
      // Leur cercle commun restait blanc, comme si Fabienne était floue. Défi SIT-V2-02 : Sophia y tient la pose, à
      // 6,57 m. À f/8, tout le groupe est net ; l'ouverture y va par un seul réglage du magasin, 15 clics de molette étant
      // lents en rendu logiciel.
      start: () => groupAtF14,
      run: async () => {
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (topCollapsed) await page.click("#top-view-toggle");
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="SIT-V2-02"]');
        await page.click("#challenge-close");
        // Cercles du groupe, de gauche à droite, une fois l'état attendu dessiné (la carte se redessine toutes les 250 ms).
        const group = async (expected) => {
          const read = () => {
            const ids = ["dennis", "sophia", "fabienne", "percy"];
            return [...document.querySelectorAll("#top-view-map .top-things .person")]
              .filter((e) => ids.includes(e.dataset.id))
              .sort((a, b) => Number(a.getAttribute("cx")) - Number(b.getAttribute("cx")))
              .map((e) => `${e.dataset.id} ${e.classList.contains("sharp") ? "vert" : "blanc"}`)
              .join(", ");
          };
          await page.waitForFunction(`(${read})() === ${JSON.stringify(expected)}`, null, { timeout: 30000 }).catch(() => undefined);
          return page.evaluate(read);
        };
        await page
          .waitForFunction(() => /^Servo · Zone complète · œil · 6,6\sm$/.test(document.getElementById("af-badge").textContent.trim()), null, { timeout: 30000 })
          .catch(() => undefined);
        const openExpected = "dennis blanc, sophia vert, fabienne vert, percy blanc";
        const open = await group(openExpected);
        const badge = await page.evaluate(() => document.getElementById("af-badge").textContent.trim());
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-vue-de-dessus-groupe.png`), timeout: 120000 });
        // Deux cercles superposés se liraient comme une seule personne : l'écart des centres vaut au moins la somme des rayons.
        const overlaps = await page.evaluate(() => {
          const circles = [...document.querySelectorAll("#top-view-map .top-things .person")].filter((e) => ["dennis", "sophia", "fabienne", "percy"].includes(e.dataset.id));
          const at = (e, name) => Number(e.getAttribute(name));
          return circles.flatMap((a, i) =>
            circles
              .slice(i + 1)
              .filter((b) => Math.hypot(at(a, "cx") - at(b, "cx"), at(a, "cy") - at(b, "cy")) < at(a, "r") + at(b, "r") - 0.001)
              .map((b) => `${a.dataset.id} et ${b.dataset.id}`),
          );
        });
        await page.evaluate((changes) => window.__tutophotoRoutine.reset(changes), { tripod: true, ...groupAtF14, aperture: 15 });
        const closedExpected = "dennis vert, sophia vert, fabienne vert, percy vert";
        const closed = await group(closedExpected);
        check(
          "vue de dessus : un cercle par personne du groupe, Fabienne nette et Percy non à f/1.4, tous nets à f/8",
          open === openExpected && closed === closedExpected && overlaps.length === 0,
          `f/1.4 : ${open} (${badge}) ; f/8 : ${closed} ; superposés : ${overlaps.join(", ") || "aucun"}`,
        );
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="none"]');
        await page.click("#challenge-close");
        if (topCollapsed) await page.click("#top-view-toggle");
      },
    },
    {
      id: "profondeur-de-champ",
      name: "profondeur de champ",
      simulator: true,
      // The viewfinder's noise counts as sharpness, blurred or not: with it, the measure reached its threshold on the Android
      // profile (0.80 to 0.82 against 1.34 to 1.38); without it, 0.41 against 0.84.
      start: () => ({ autoIso: false, previewNoise: false }),
      run: async () => {
        // Point de mise au point verrouillé sur le sol, en bas du cadre, comme avant cette mesure dans le parcours d'une
        // seule traite : la mesure du viseur et la photo à grand flou se font avec lui.
        const groundBox = await page.locator("#frame").boundingBox();
        await g.tap(groundBox.x + groundBox.width / 2, groundBox.y + 0.95 * groundBox.height);
        await page.waitForTimeout(2000);
        // Profondeur de champ : 135 mm, f/1.4, vitesse ajustée pour rester près de l'exposition correcte. Les
        // réglages se font effet coupé, puis l'effet reste coupé : en rendu logiciel, il ralentit chaque image ; les étapes
        // suivantes partent sans lui (start).
        await setDof(false);
        await turnDial(page, "focal", 4);
        await turnDial(page, "aperture", -15);
        await turnDial(page, "shutter", 14);
        // Les deux mesures doivent comparer le même fond. Appareil au point de départ, ce n'était pas toujours le cas :
        // la tête de Sophia (animée, presque dans le plan de netteté) et le promeneur (à 12,5 m, x de −5 à 5 m) passent
        // dans la zone mesurée, et l'horloge de la scène avance entre les deux mesures. Selon l'instant, le contrôle
        // échouait avec l'effet en place (« 1.40 avec, 2.34 sans », profil ordinateur, CI du 15 novembre 2026) et
        // pouvait réussir sans effet. Appareil déplacé à x = −6 m (bord de la zone permise, même orientation), le cadre
        // du 135 mm couvre à 12,5 m, en paysage, x de −7,7 à −4,3 m, et la zone mesurée x de −7,2 à −6,5 m (cadre
        // vertical : plus étroit) : aucun personnage n'y va. Le critère n'a pas changé.
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (topCollapsed) await page.click("#top-view-toggle");
        // Toucher à x = −7 m, z = 0 : l'application ramène l'appareil au bord de la zone permise, x = −6 m.
        const dofMap = await page.locator("#top-view-map").boundingBox();
        await g.tap(dofMap.x + ((-7 + 8) / 16) * dofMap.width, dofMap.y + ((0 + 15) / 22) * dofMap.height);
        await cameraAt(-6);
        await setDof(true);
        await page.waitForTimeout(1500);
        const blurred = await sharpness(page);
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-profondeur-de-champ.png`), timeout: 120000 });
        await setDof(false);
        await page.waitForTimeout(800);
        const sharp = await sharpness(page);
        check("profondeur de champ du viseur", blurred < 0.6 * sharp, `netteté du fond ${blurred.toFixed(2)} avec, ${sharp.toFixed(2)} sans`);
        // Photo à grand flou (constat PHY-21 de l'audit, Sujet 39, version 0.4.8) : au même endroit, au 135 mm à f/1.4, le
        // fond de la photo doit avoir le flou de l'ouverture, même quand le plafond de 5 s arrête le calcul, ce qu'il fait
        // d'ordinaire en rendu logiciel (« 97/256 rendus, calculée en 47,2 s » dans l'essai de la contre-vérification du
        // constat). Avant la version 0.4.8, les rendus allaient du centre du disque d'ouverture vers son bord, et une photo
        // arrêtée après k rendus sur M avait un flou réduit de √(k / M). Mesure : photo de référence à f/22 (8 crans
        // d'ouverture et 8 crans de vitesse plus loin, même exposition), puis photo à f/1.4 ; diamètre du flou du bas de la
        // zone de la mesure du viseur, plus bas (de 15 à 35 % de la largeur, de 10 à 20 % de la hauteur ; cette zone va de 2
        // à 20 %), ajusté entre les deux (blurDiameter) ; diamètre attendu au fond, la sphère du fond étant à 500 m
        // (DOME_RADIUS, app/src/scene.ts) : c = A × f × (D − S) / (D × (S − f)),
        // A = f / N [wikipedia-circle-of-confusion], N = √2 (apertureValue, app/src/camera/exposure.ts), S la distance de
        // mise au point de la légende (verrouillée par le toucher du sol, plus haut), ramené à la photo de 1500 px de grand
        // côté (PHOTO_LONG_SIDE, app/src/camera/optics.ts) pour les 22,3 mm de l'EOS R50 (app/src/camera/bodies.ts). Seuil : de
        // 85 à 115 %. Essai de cette séquence pour la version 0.4.8 (CHANGELOG.md), photo arrêtée de force après 64, 97 ou
        // 256 rendus, mise au point à 5,8 m : de 98,6 à 99,2 % du flou attendu ; avec l'ancien ordre, 49,9 % à 64 rendus
        // et 60,7 % à 97.
        if (withPhoto) {
          const margin = 80;
          const shootRegion = async () => {
            await page.evaluate(() => document.getElementById("shutter-button").click());
            await page.waitForFunction(
              () => !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-image").complete && document.getElementById("review-image").naturalWidth > 0,
              null,
              { timeout: 600000 },
            );
            const region = await page.evaluate((m) => {
              const img = document.getElementById("review-image");
              const width = img.naturalWidth;
              const height = img.naturalHeight;
              const canvas = document.createElement("canvas");
              canvas.width = width;
              canvas.height = height;
              const g = canvas.getContext("2d");
              g.drawImage(img, 0, 0);
              const w = Math.round(0.2 * width) + 2 * m;
              const h = Math.round(0.1 * height) + 2 * m;
              const d = g.getImageData(Math.round(0.15 * width) - m, Math.round(0.1 * height) - m, w, h).data;
              const luma = new Array(w * h);
              for (let i = 0; i < w * h; i++) luma[i] = ((d[4 * i] / 255) ** 2.2 + (d[4 * i + 1] / 255) ** 2.2 + (d[4 * i + 2] / 255) ** 2.2) / 3;
              return { width: w, height: h, luma, size: `${width}×${height}`, caption: document.getElementById("review-caption").textContent };
            }, margin);
            await page.evaluate(() => document.getElementById("review-back").click());
            await page.waitForFunction(() => document.getElementById("review").hidden, null, { timeout: 60000 });
            return region;
          };
          await turnDial(page, "aperture", 24, "script");
          await turnDial(page, "shutter", -24, "script");
          const reference = await shootRegion();
          await turnDial(page, "aperture", -24, "script");
          await turnDial(page, "shutter", 24, "script");
          const wide = await shootRegion();
          const focusMatch = /(?:mise au point|verrouillée) à (\d+,\d)\u00a0m/.exec(wide.caption);
          const focusM = focusMatch ? Number(focusMatch[1].replace(",", ".")) : NaN;
          const f = 135;
          const expected = ((((f / Math.SQRT2) * f * (500 - focusM)) / (500 * (focusM * 1000 - f))) * 1500) / 22.3;
          const measured = blurDiameter(reference, wide, margin);
          const ratio = measured / expected;
          const renders = /(\d+(?:\/\d+)?) rendus, calculée en ([\d,]+)\u00a0s/.exec(wide.caption);
          check(
            "photo à grand flou : flou du fond gardé (135 mm, f/1.4)",
            /^M · f\/1.4 · /.test(wide.caption) && /^M · f\/22 · /.test(reference.caption) && focusM > 0 && ratio >= 0.85 && ratio <= 1.15,
            `${wide.size}, ${renders ? `${renders[1]} rendus en ${renders[2]} s` : wide.caption} ; flou du fond ${measured.toFixed(1)} px pour ${expected.toFixed(1)} px attendus (${(100 * ratio).toFixed(0)} %, mise au point à ${focusM} m) ; référence : ${reference.caption.split(" · ").slice(0, 2).join(" · ")}`,
          );
        }
        // Retour au point de départ, vue de dessus repliée comme elle l'était ; les molettes, l'étape suivante les remet.
        await page.click("#top-view-reset");
        await cameraAt(0, 0);
        if (topCollapsed) await page.click("#top-view-toggle");
      },
    },
    {
      id: "bruit",
      name: "bruit du viseur et de l'indicateur",
      simulator: true,
      // Au 18 mm depuis la version 1.0.125 : le capteur APS-C du boîtier unique cadre plus serré que celui du Z 6, et au
      // 50 mm la tête de Sophia, animée, et celle du promeneur entraient dans le quart haut du viseur, que frameNoise
      // compare d'une image à l'autre (« aperçu coupé : pas de bruit » à 1,65, essai de la version 1.0.125).
      start: (s0) => ({ autoIso: false, focalIndex: s0.focalIndex - 4 }),
      run: async () => {
        // Point de mise au point sur le sol, immobile, en bas du cadre, pour comparer le bruit à deux ISO.
        // Le premier toucher du viseur dit aussi comment la page le reçoit : en pointerdown de type « touch » sur les
        // profils de téléphone, « mouse » sur ceux d'ordinateur (constat INT-13 de l'audit, version 0.4.19).
        await page.evaluate(() => {
          window.routinePointerType = null;
          document.getElementById("scene").addEventListener("pointerdown", (e) => (window.routinePointerType = e.pointerType), { once: true });
        });
        const groundBox = await page.locator("#frame").boundingBox();
        await g.tap(groundBox.x + groundBox.width / 2, groundBox.y + 0.95 * groundBox.height);
        await page.waitForTimeout(2000);
        const groundLow = await page.evaluate(() => document.getElementById("balance-noise").textContent);
        const pointerType = await page.evaluate(() => window.routinePointerType);
        const expectedPointer = g.touch ? "touch" : "mouse";
        check(`gestes : un toucher du viseur reçu en pointerdown de type « ${expectedPointer} » (INT-13)`, pointerType === expectedPointer, `reçu : ${pointerType ?? "aucun pointerdown"}`);
        // Comme dans le parcours d'une seule traite, où la mesure à ISO 6400 suivait l'étape « profondeur de champ » :
        // l'aperçu de la profondeur de champ coupé.
        await setDof(false);
        await turnDial(page, "iso", 18);
        await turnDial(page, "shutter", 16);
        await page.waitForTimeout(800);
        const noisy = await frameNoise(page);
        check("bruit du viseur à ISO 6400", Math.max(...noisy) > 0.3, noisy.map((v) => v.toFixed(2)).join(" / "));
        const noiseHigh = (await balanceLine("balance-noise", /ISO\u00a06400 · bruit /)) ?? (await page.evaluate(() => document.getElementById("balance-noise").textContent));
        const snrRatio = snrOf(noiseHigh) / snrOf(groundLow);
        check(
          "indicateur : bruit au même point du sol, ISO 6400 contre ISO 100",
          /ISO\u00a0100 · bruit excellent/.test(groundLow) && snrRatio < 0.4,
          `${groundLow} → ${noiseHigh} (rapport ${snrRatio.toFixed(2)})`,
        );
        await g.tap(groundBox.x + groundBox.width / 2, groundBox.y + groundBox.height / 2);
        await openSetting(page, "preview");
        await page.uncheck('#preview-dialog input[value="all"]');
        await page.click("#preview-close");
        await page.waitForTimeout(500);
        const quiet = await frameNoise(page);
        check("aperçu coupé : pas de bruit", Math.max(...quiet) < 0.05, quiet.map((v) => v.toFixed(2)).join(" / "));
        await openSetting(page, "preview");
        await page.check('#preview-dialog input[value="all"]');
        await page.click("#preview-close");
      },
    },
    {
      id: "modes-exposition",
      name: "modes d'exposition",
      simulator: true,
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16 }),
      run: async () => {
        // Modes d'exposition, réglages de départ f/8, 1/4000 s, ISO 6400 sans ISO auto. Scène à 12,5 IL : en indices
        // d'échelle (tiers d'IL), ouverture + vitesse − ISO = 49,5 − correction (camera/exposureModes.ts).
        // A à ISO 6400 : vitesse 49,5 − 15 + 18 = 52,5, au-delà de 1/4000 s : elle clignote (trop de lumière).
        await setExposure({ mode: "A" });
        const aBright = await dialState("shutter");
        check(
          "mode Av : vitesse au-delà de 1/4000 s, qui clignote",
          aBright.value === "1/4000\u00a0s" && aBright.flashing && aBright.disabled && /\(auto\)/.test(aBright.name),
          `${aBright.name} ${aBright.value}${aBright.flashing ? ", clignote" : ""}${aBright.disabled ? ", molette grisée" : ""}`,
        );
        // ISO 100 puis f/4 : vitesse 34,5 → 1/100 s, puis 40,5 → 1/400 s (à égalité, le cran qui assombrit).
        await turnDial(page, "iso", -18);
        const a8 = await dialState("shutter");
        await turnDial(page, "aperture", -6);
        const a4 = await dialState("shutter");
        check("mode Av : la vitesse suit l'ouverture", a8.value === "1/100\u00a0s" && a4.value === "1/400\u00a0s" && !a4.flashing, `f/8 : ${a8.value} ; f/4 : ${a4.value}`);
        await turnDial(page, "aperture", 6);
        // S à 1/4000 s, ISO 100 : ouverture −1,5, plus grande que f/1.4 : elle clignote (pas assez de lumière). Avec
        // l'ISO auto, ISO 125 et f/1.4.
        await setExposure({ mode: "S" });
        const sDark = await dialState("aperture");
        await setExposure({ autoIso: true });
        const sAuto = await dialState("aperture");
        const sIso = await dialState("iso");
        check(
          "mode Tv : ouverture à f/1.4 qui clignote, puis ISO auto",
          sDark.value === "f/1.4" && sDark.flashing && !sAuto.flashing && sIso.name === "ISO auto" && sIso.value === "125",
          `${sDark.value}${sDark.flashing ? " clignote" : ""} ; ISO auto : ${sAuto.value}, ${sIso.name} ${sIso.value}`,
        );
        // M, 1/100 s, ISO auto, correction +1 IL : ISO 15 + 35 − 46,5 = 3,5 → ISO 200 ; l'indicateur montre l'écart à
        // l'exposition visée, −0,2 IL.
        await turnDial(page, "shutter", -16);
        await setExposure({ mode: "M", compensation: 3 });
        const mIso = await dialState("iso");
        const mMeter = await meterText();
        check(
          "mode M : ISO auto avec correction d'exposition",
          mIso.value === "200" && /^M · −0,2\u00a0IL · corr\. \+1,0$/.test(mMeter),
          `${mIso.name} ${mIso.value} ; ${mMeter}`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-exposition.png`), timeout: 120000 });
      },
    },
    {
      id: "grilles",
      name: "grilles de cadrage",
      simulator: true,
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16 }),
      run: async () => {
        const gridDefault = await gridState(3);
        check(
          "grille de cadrage : aucune par défaut",
          gridDefault.vertical + gridDefault.horizontal === 0 && gridDefault.checked === "none",
          `${gridDefault.vertical + gridDefault.horizontal} ligne(s) visible(s) ; bouton coché : ${gridDefault.checked}`,
        );
        await setGrid("thirds");
        const thirds = await gridState(3);
        check(
          "grille « Tiers » : quatre lignes à 1/3 et 2/3 du cadre",
          thirds.vertical === 2 && thirds.horizontal === 2 && thirds.error <= 1 && !thirds.caught && thirds.saved === "thirds",
          `${thirds.vertical} + ${thirds.horizontal} lignes à ${thirds.at} ; écart ${thirds.error.toFixed(2)} px ; toucher ${thirds.caught ? "pris par la grille" : "laissé au viseur"} ; tutophoto.apercu : ${thirds.saved}`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-grille-tiers.png`), timeout: 120000 });
        // « Vingt-quatre cases » : six cases sur le grand côté du cadre, quatre sur le petit (cadre vertical sur le profil
        // Android). « Tiers et diagonales » : les tiers, et deux diagonales d'un coin du cadre à l'autre.
        await setGrid("twentyFour");
        const tall = thirds.tall;
        const twentyFour = await gridState(tall ? 4 : 6, tall ? 6 : 4);
        check(
          "grille « Vingt-quatre cases » : six cases sur le grand côté, quatre sur le petit",
          twentyFour.vertical === (tall ? 3 : 5) && twentyFour.horizontal === (tall ? 5 : 3) && twentyFour.error <= 1 && twentyFour.diagonals === 0 && twentyFour.saved === "twentyFour",
          `cadre ${tall ? "vertical" : "horizontal"} ; ${twentyFour.vertical} + ${twentyFour.horizontal} lignes à ${twentyFour.at} ; écart ${twentyFour.error.toFixed(2)} px`,
        );
        await setGrid("thirdsDiagonals");
        const withDiagonals = await gridState(3);
        check(
          "grille « Tiers et diagonales » : tiers et deux diagonales sur tout le cadre",
          withDiagonals.vertical === 2 && withDiagonals.horizontal === 2 && withDiagonals.error <= 1 && withDiagonals.diagonals === 2 && withDiagonals.spread <= 1 && !withDiagonals.caught && withDiagonals.saved === "thirdsDiagonals",
          `${withDiagonals.vertical} + ${withDiagonals.horizontal} lignes, ${withDiagonals.diagonals} diagonale(s) ; dessin à ${Number.isFinite(withDiagonals.spread) ? withDiagonals.spread.toFixed(2) : "?"} px du cadre ; toucher ${withDiagonals.caught ? "pris par la grille" : "laissé au viseur"}`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-grille-diagonales.png`), timeout: 120000 });
        await setGrid("sixteen");
        const sixteen = await gridState(4);
        check(
          "grille « Seize cases » : six lignes à 1/4, 1/2 et 3/4 du cadre",
          sixteen.vertical === 3 && sixteen.horizontal === 3 && sixteen.error <= 1 && !sixteen.caught && sixteen.saved === "sixteen",
          `${sixteen.vertical} + ${sixteen.horizontal} lignes à ${sixteen.at} ; écart ${sixteen.error.toFixed(2)} px ; tutophoto.apercu : ${sixteen.saved}`,
        );
      },
    },
    {
      id: "loupe",
      name: "loupe du viseur",
      simulator: true,
      // La grille « Seize cases », que la loupe à 100 % doit masquer, comme à la fin de l'étape « grilles de cadrage ».
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16, grid: "sixteen" }),
      run: async () => {
        // Loupe du viseur et son bruit (constat PHY-07 de l'audit, version 0.3.78), à ISO 6400 (M, f/8, 1/4000 s, sans ISO
        // auto). Le point de mise au point est d'abord posé en haut du cadre, au milieu, sur le fond : la loupe se centre
        // sur lui, et la zone mesurée ne montre que le fond, immobile. À densité 2, le bruit doit être tiré par pixel CSS :
        // mesuré par pixel CSS, il vaut alors celui d'un pixel calculé ; tiré par pixel calculé, il en valait la moitié
        // (0,52 fois, mesuré le 20 novembre 2026 : docs/camera-physique.md, « Loupe »). À densité 1, pixels CSS et pixels
        // calculés se confondent : ce rapport n'est pas contrôlé. À toute densité, la loupe doit montrer du bruit, et le
        // rapport du vert au rouge à 50 % dit si k est compté par pixel CSS. Le point est ramené au centre une fois la
        // loupe coupée.
        const loupeFrame = await page.locator("#frame").boundingBox();
        // Premier point, en haut du cadre, où le clic arrive au viseur (sur un téléphone, une aide du viseur peut couvrir
        // le haut du cadre ; document.elementFromPoint donne l'élément qui recevrait le clic).
        const loupeTarget = await page.evaluate((box) => {
          const canvas = document.getElementById("scene");
          for (const [u, v] of [[0.5, 0.15], [0.5, 0.25], [0.65, 0.15], [0.35, 0.15]]) {
            if (document.elementFromPoint(box.x + u * box.width, box.y + v * box.height) === canvas) return { u, v };
          }
          return null;
        }, loupeFrame);
        if (loupeTarget) await g.tap(loupeFrame.x + loupeTarget.u * loupeFrame.width, loupeFrame.y + loupeTarget.v * loupeFrame.height);
        await page.waitForTimeout(1500);
        await page.click("#loupe-button");
        const loupeHalf = await page.evaluate(() => document.getElementById("loupe-badge").textContent);
        await page.waitForTimeout(1500);
        const noiseHalf = await loupeNoise(page);
        await page.click("#loupe-button");
        const loupe = await page.evaluate(() => document.getElementById("loupe-badge").textContent);
        check("loupe du viseur à 100 %", /100/.test(loupe), loupe);
        await page.waitForTimeout(1500);
        const noiseFull = await loupeNoise(page);
        const cssShare = (m) => m.css.map((v, c) => v / Math.max(1e-6, m.px[c]));
        const loupeNoiseText = (label, m) =>
          `${label} : ${m.px.map((v) => v.toFixed(2)).join(" / ")} par pixel calculé, ${m.css.map((v) => v.toFixed(2)).join(" / ")} par pixel CSS`;
        // k compté par pixel CSS : à 50 %, un pixel CSS compte environ 4 photosites, dont 2 verts et 1 rouge ; le bruit du
        // vert vaut environ 1 / √2 = 71 % de celui du rouge (mesuré de 71 à 74 %, Sujet 18). Avec k compté par pixel
        // calculé à densité 2, les deux couleurs auraient le bruit d'un photosite (rapport de 1,05 mesuré avec le code
        // d'avant) : ce rapport garde le compte de k, que le rapport entre pixels CSS et pixels calculés ne voit pas
        // (relecture de la version 0.3.78).
        const greenToRed = noiseHalf.css[1] / Math.max(1e-6, noiseHalf.css[0]);
        const densityOk = noiseFull.density === 1 || !noiseFull.integer || [...cssShare(noiseHalf), ...cssShare(noiseFull)].every((r) => r > 0.85);
        check(
          `loupe du viseur : bruit tiré par pixel CSS, k compté par pixel CSS (densité ${noiseFull.density}${noiseFull.integer ? "" : ", non entière"})`,
          loupeTarget !== null && /50/.test(loupeHalf) && noiseFull.px.every((v) => v > 1) && greenToRed < 0.85 && densityOk,
          `${loupeTarget ? `point posé à ${Math.round(100 * loupeTarget.u)} % et ${Math.round(100 * loupeTarget.v)} % du cadre` : "aucun point du haut du cadre ne reçoit le clic"} ; ${loupeNoiseText(loupeHalf, noiseHalf)} ; ${loupeNoiseText(loupe, noiseFull)} ; vert / rouge à 50 % : ${greenToRed.toFixed(2)} ; zone de ${noiseFull.zone} pixels calculés${noiseFull.integer ? "" : " ; densité non entière : rapport entre pixels CSS et pixels calculés non contrôlé"}`,
        );
        const gridMagnified = await gridState(4);
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-loupe.png`), timeout: 120000 });
        await page.click("#loupe-button");
        await g.tap(loupeFrame.x + loupeFrame.width / 2, loupeFrame.y + loupeFrame.height / 2);
        await page.waitForTimeout(500);
        const gridBack = await gridState(4);
        check(
          "grille masquée par la loupe à 100 %, revenue ensuite",
          gridMagnified.vertical + gridMagnified.horizontal === 0 && gridBack.vertical === 3 && gridBack.horizontal === 3 && gridBack.error <= 1,
          `loupe à 100 % : ${gridMagnified.vertical + gridMagnified.horizontal} ligne(s) visible(s) ; loupe coupée : ${gridBack.vertical + gridBack.horizontal}`,
        );
        // Retour à « Aucune », écrit dans la mémoire du navigateur.
        await setGrid("none");
        const gridOff = await gridState(3);
        check("grille de cadrage : retour à « Aucune »", gridOff.vertical + gridOff.horizontal === 0 && gridOff.saved === "none", `${gridOff.vertical + gridOff.horizontal} ligne(s) visible(s) ; tutophoto.apercu : ${gridOff.saved}`);
      },
    },
    {
      id: "photo",
      name: "photo et écran de revue",
      simulator: true,
      photo: true,
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16 }),
      run: async () => {
        // Point de mise au point verrouillé au centre du cadre, comme avant cette photo dans le parcours d'une seule
        // traite (fin de l'étape « loupe du viseur »).
        const centreBox = await page.locator("#frame").boundingBox();
        await g.tap(centreBox.x + centreBox.width / 2, centreBox.y + centreBox.height / 2);
        await page.waitForTimeout(500);
        await page.evaluate(readBand, true);
        await g.tapElement("#shutter-button");
        await page.waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("review-image").complete, null, { timeout: 300000 });
        await checkBand(page, check, "photo : ");
        const photo = await page.evaluate(() => {
          const img = document.getElementById("review-image");
          if (!img.naturalWidth) return { mean: 0, caption: document.getElementById("review-caption").textContent };
          const c = document.createElement("canvas");
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const g = c.getContext("2d");
          g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data;
          let s = 0;
          for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3;
          return { mean: s / (d.length / 4), size: `${c.width}×${c.height}`, caption: document.getElementById("review-caption").textContent };
        });
        check("photo calculée, pas noire", photo.mean > 5, `${photo.size ?? "-"}, niveau moyen ${photo.mean.toFixed(1)} ; ${photo.caption}`);
        check("légende : mode et réglages retenus", /^M · f\/8 · 1\/4000\u00a0s · ISO\u00a06400 · 50\u00a0mm · /.test(photo.caption), photo.caption.slice(0, 60));
        const bulletinText = await page.evaluate(() => document.getElementById("review-bulletin").innerText);
        check("bulletin sous la photo", /Exposition\u00a0: /.test(bulletinText) && /Zone nette\u00a0: /.test(bulletinText), bulletinText.split("\n").slice(0, 3).join(" | "));
        await checkGroups(page, check, "écran de revue");
        // Ligne « bruit » mesurée sur la photo (Sujet 50 du plan de corrections, constat ARC-10, version 0.4.20), au point
        // visé, le point de mise au point au centre du cadre : sa valeur relue sur les pixels de la photo (bulletinNoise).
        const photoNoise = await bulletinNoise();
        check(
          "bulletin : bruit au point visé mesuré sur la photo, sa valeur relue sur les pixels de la photo",
          noiseLine.test(photoNoise.text) && noiseOnPhoto(photoNoise),
          noiseDetail(photoNoise),
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-photo.png`), timeout: 120000 });

        // Histogrammes et hautes lumières de l'écran de revue (MES-06, MES-07 ; version 0.3.57). Le bouton « Infos »
        // fait défiler : photo seule (par défaut), histogrammes, hautes lumières. État lu dans la page :
        // - histogrammes visibles, avec les nombres de pixels de leurs colonnes (attribut data-columns) ;
        // - texte de la part écrêtée (« … : 3,2 % de l'image », avec une espace insécable devant « % », ou « Aucun
        //   pixel à la valeur maximale ») ;
        // - calque des zones écrêtées : affiché ou non (il clignote : sa visibilité ne compte pas), pixels opaques,
        //   écart en pixels entre son rectangle et celui de la photo, et élément touché au centre de la photo.
        const reviewInfo = () =>
          page.evaluate(() => {
            const shown = (el) => !el.hidden && el.getClientRects().length > 0;
            const img = document.getElementById("review-image");
            const pixels = img.naturalWidth * img.naturalHeight;
            const histograms = [...document.querySelectorAll("#review-histograms svg[data-channel]")].filter(shown).map((svg) => {
              const columns = (svg.dataset.columns ?? "").split(",").map(Number);
              const sum = (list) => list.reduce((a, b) => a + b, 0);
              return { channel: svg.dataset.channel, count: columns.length, total: sum(columns), left: sum(columns.slice(0, 128)) };
            });
            const clipping = document.getElementById("review-clipping");
            const text = shown(clipping) ? clipping.textContent : "";
            // La phrase, visible en son centre et pas sous la barre collée en bas de l'écran de revue (relecture de la
            // version 0.4.10, R2) ; null quand elle n'est pas affichée.
            let textVisible = null;
            if (shown(clipping)) {
              const c = clipping.getBoundingClientRect();
              textVisible = clipping.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2));
            }
            const m = /: (\d+,\d)\s% de l'image/.exec(text);
            const overlay = document.getElementById("review-highlights");
            // pointer-events calculé : le calque ne doit prendre aucun toucher, quelle que soit la phase de son
            // clignotement (version 0.4.19 ; elementFromPoint ne voit pas un élément caché par visibility, comme le
            // clignotement l'était avant la version 0.3.62).
            const zones = { shown: shown(overlay), opaque: 0, black: 0, white: 0, gap: NaN, events: getComputedStyle(overlay).pointerEvents, animation: getComputedStyle(overlay).animationName };
            if (zones.shown) {
              const data = overlay.getContext("2d").getImageData(0, 0, overlay.width, overlay.height).data;
              for (let i = 3; i < data.length; i += 4) {
                if (data[i] !== 255) continue;
                zones.opaque++;
                if (data[i - 3] === 0) zones.black++;
                else if (data[i - 3] === 255) zones.white++;
              }
              const a = overlay.getBoundingClientRect();
              const b = img.getBoundingClientRect();
              zones.gap = Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.right - b.right), Math.abs(a.bottom - b.bottom));
            }
            const box = img.getBoundingClientRect();
            let saved = null;
            try {
              saved = JSON.parse(localStorage.getItem("tutophoto.revue") ?? "null")?.display ?? null;
            } catch {
              saved = "illisible";
            }
            // Alerte des zones sous-exposées (version 1.0.135) : part des pixels au noir complet, avec les histogrammes.
            const crushedEl = document.getElementById("review-crushed");
            const crushedText = shown(crushedEl) ? crushedEl.textContent : "";
            const cm = /: (\d+,\d|moins de 0,1)\s% de l'image/.exec(crushedText);
            const crushed = {
              text: crushedText,
              share: cm ? (cm[1].startsWith("moins") ? 0.05 : Number(cm[1].replace(",", "."))) : /^Aucun pixel au noir complet/.test(crushedText) ? 0 : NaN,
              source: /guide du Sony A7\sIII.*EOS\sR50.*approximation/.test(crushedText),
              // Visible en son centre, pas sous la barre collée en bas de l'écran de revue ; null quand il est masqué.
              visible: shown(crushedEl)
                ? (() => {
                    const c = crushedEl.getBoundingClientRect();
                    return crushedEl.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2));
                  })()
                : null,
            };
            return {
              button: document.getElementById("review-info").textContent,
              pixels,
              crushed,
              histograms,
              text,
              textVisible,
              share: m ? Number(m[1].replace(",", ".")) : /^Aucun pixel à la valeur maximale/.test(text) ? 0 : NaN,
              zones,
              touched: document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.id ?? "",
              exposure: /Exposition\u00a0: (\S+\u00a0IL)/.exec(document.getElementById("review-bulletin").innerText)?.[1] ?? "",
              saved,
            };
          });
        // Encodage de l'image affichée (issue #302) : ses pixels, relus une fois décodés, comptés par valeur pour le
        // rouge, le vert et le bleu, contre les histogrammes que la page a mesurés avant l'encodage (data-columns ;
        // histogrammes affichés). Une compression avec perte change les valeurs, et adoucit le bruit : l'écart, en
        // nombre de pixels qui ne sont pas dans leur colonne, n'est alors pas nul.
        const encodingGap = () =>
          page.evaluate(async () => {
            const img = document.getElementById("review-image");
            await img.decode().catch(() => undefined);
            if (!img.naturalWidth) return { gaps: [], size: "aucune image" };
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const g2 = canvas.getContext("2d");
            g2.drawImage(img, 0, 0);
            const data = g2.getImageData(0, 0, canvas.width, canvas.height).data;
            const gaps = ["red", "green", "blue"].map((channel, c) => {
              const measured = (document.querySelector(`#review-histograms svg[data-channel="${channel}"]`)?.dataset.columns ?? "").split(",").map(Number);
              if (measured.length !== 256) return NaN;
              const counts = new Array(256).fill(0);
              for (let i = c; i < data.length; i += 4) counts[data[i]]++;
              return counts.reduce((sum, n, i) => sum + Math.abs(n - measured[i]), 0) / 2;
            });
            return { gaps, size: `${canvas.width}×${canvas.height}` };
          });
        const checkEncoding = async (label) => {
          const { gaps, size } = await encodingGap();
          check(
            `${label} : l'image affichée garde les valeurs calculées, bruit compris (issue #302)`,
            gaps.length === 3 && gaps.every((v) => v === 0),
            `${size} ; pixels hors de leur colonne : rouge ${gaps[0]}, vert ${gaps[1]}, bleu ${gaps[2]}`,
          );
        };
        const infoDefault = await reviewInfo();
        check(
          "revue : ni histogramme ni clignotement par défaut",
          infoDefault.button === "Infos\u00a0: photo seule" && infoDefault.histograms.length === 0 && !infoDefault.zones.shown && infoDefault.text === "" && infoDefault.saved === null,
          `bouton « ${infoDefault.button} » ; ${infoDefault.histograms.length} histogramme(s) ; zones écrêtées ${infoDefault.zones.shown ? "affichées" : "masquées"} ; tutophoto.revue : ${infoDefault.saved}`,
        );
        await page.click("#review-info");
        const infoHistograms = await reviewInfo();
        check(
          "revue, « Infos » une fois : quatre histogrammes, somme des colonnes égale au nombre de pixels",
          infoHistograms.button === "Infos\u00a0: histogrammes" &&
            infoHistograms.histograms.map((h) => h.channel).join() === "luminance,red,green,blue" &&
            infoHistograms.histograms.every((h) => h.count === 256 && h.total === infoHistograms.pixels) &&
            infoHistograms.pixels > 0 &&
            infoHistograms.saved === "histograms" &&
            infoHistograms.textVisible === true,
          `${infoHistograms.histograms.map((h) => `${h.channel} ${h.total}`).join(", ")} ; photo de ${infoHistograms.pixels} pixels ; ${infoHistograms.text} ; phrase ${infoHistograms.textVisible ? "visible" : "cachée"} ; tutophoto.revue : ${infoHistograms.saved}`,
        );
        await checkEncoding("photo de l'écran de revue");
        // Fichier de « Enregistrer la photo » (issue #302, choix de Julien du 27 décembre 2026) : l'image affichée, en PNG.
        const saved = await page.evaluate(async () => {
          const link = document.getElementById("review-save");
          const blob = await (await fetch(link.href)).blob();
          return { name: link.download, type: blob.type, same: link.href === document.getElementById("review-image").src };
        });
        check(
          "« Enregistrer la photo » donne l'image affichée, en PNG, sous le nom tutophoto.png (issue #302)",
          saved.name === "tutophoto.png" && saved.type === "image/png" && saved.same,
          `${saved.name}, ${saved.type}, ${saved.same ? "image affichée" : "autre image"}`,
        );
        // Alerte des zones sous-exposées (version 1.0.135) : aux réglages de départ (+0,5 IL à ISO 6400), la part des
        // pixels au noir complet est écrite, avec la source et l'approximation ; les zones blanches du calque, s'il y en
        // a, correspondent à cette part (un pixel aussi écrêté est en noir, d'où l'écart permis).
        const startWhite = (100 * infoHistograms.zones.white) / infoHistograms.pixels;
        check(
          "revue, histogrammes : part des pixels au noir complet écrite, avec sa source",
          Number.isFinite(infoHistograms.crushed.share) && infoHistograms.crushed.source && infoHistograms.crushed.visible === true &&
            (infoHistograms.crushed.share === 0 ? infoHistograms.zones.white === 0 : infoHistograms.zones.shown && Math.abs(startWhite - infoHistograms.crushed.share) < 0.06 + (100 * infoHistograms.zones.black) / infoHistograms.pixels),
          `exposition ${infoHistograms.exposure} ; ${infoHistograms.crushed.text} ; texte ${infoHistograms.crushed.visible ? "visible" : "caché"} ; ${infoHistograms.zones.white} pixels en blanc sur le calque, soit ${startWhite.toFixed(2)} %`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-revue-histogrammes.png`), timeout: 120000 });
        // Retour à « photo seule » (par « hautes lumières ») : la loupe de l'écran de revue est contrôlée comme avant.
        await page.click("#review-info");
        await page.click("#review-info");
        const box = await page.locator("#review-image").boundingBox();
        await g.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForFunction(() => document.getElementById("progress").hidden && !document.getElementById("review-whole").hidden, null, { timeout: 300000 });
        const caption = await page.evaluate(() => document.getElementById("review-caption").textContent);
        check("loupe de l'écran de revue", /100/.test(caption), caption);
        // Ses histogrammes portent sur la fenêtre affichée : affichés le temps du contrôle, puis « photo seule ».
        await page.click("#review-info");
        await checkEncoding("loupe de l'écran de revue");
        await page.click("#review-info");
        await page.click("#review-info");
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-revue-loupe.png`), timeout: 120000 });

        // Deux loupes séparées par « Photo entière », sur la même photo (constat COD-14 de l'audit, version 0.3.62).
        // La première loupe, ci-dessus, est au centre. Après « Photo entière », la photo est touchée à 50 % de sa
        // largeur et à 20 % de sa hauteur : la seconde loupe doit montrer cet endroit. Avant la correction, le toucher
        // était lu comme une position dans la fenêtre de la première loupe, et la seconde loupe montrait un voisin du
        // centre : pour ce point, le centre remonté de trois dixièmes de la hauteur de la fenêtre. Mesure, sur une
        // seule photo (les sujets bougent d'une photo à l'autre ; la loupe rejoue l'instant de la photo) : la fenêtre
        // de la loupe et une zone de la photo entière sont réduites à 12 × 4 cases, et l'écart est la moyenne, sur les
        // cases, de la différence de luminance en valeur absolue (niveaux de 0 à 255). L'écart est pris avec la zone
        // touchée, puis avec la zone du centre. La place d'une zone dans la photo entière vient de la taille de l'image
        // complète du Canon EOS R50 (24,2 millions de pixels, capteur de 22,3 × 14,9 mm : sensorPixels,
        // app/src/camera/bodies.ts) et de celle de la fenêtre, qui est à 100 % ; calcul de magnify
        // (app/src/ui/shutter.ts). Cette taille est écrite ici en dur. Avec un autre boîtier par défaut, la zone serait
        // fausse et le contrôle réussirait encore : la relecture de la version 0.3.62 l'a mesuré, hors de la routine,
        // avec la taille du Canon EOS RP, boîtier retiré depuis (version 0.3.80) : 3 % en étendue, 2,5 niveaux sur
        // ordinateur à ce point. C'est un changement du centrage de la fenêtre qui le fait échouer. La photo entière est relue à l'adresse du lien
        // « Enregistrer ». Le contrôle demande un écart avec la zone touchée inférieur à 10 niveaux, et inférieur à
        // l'écart avec la zone du centre.
        //
        // Le point touché est dans le haut de la photo, sur les arbres et les troncs. Le premier état du contrôle
        // touchait à 85 % et 80 %, sur le sol de feuilles mortes, sans motif à l'échelle des cases. La relecture de la
        // version 0.3.62 y a mesuré deux faiblesses, hors de la routine : sur les profils ordinateur et webgl1 (fenêtre
        // de 1256 × 466), une loupe ouverte ailleurs sur le sol, à plusieurs fenêtres du point touché, restait sous 10
        // niveaux (de 7,7 à 8,9) ; et sans la correction, l'écart avec la zone touchée restait inférieur à l'écart avec
        // celle du centre sur trois profils sur quatre, où seul le seuil de 10 détectait le défaut. À 50 % et 20 %,
        // même relecture, hors de la routine : avec la correction, 0,4 niveau (ordinateur, Pixel 7 émulé) et 0,7
        // (iPhone 14 émulé, police de la CI) ; sans elle, 77 niveaux avec la zone touchée contre 33 avec celle du
        // centre (ordinateur) et 86 contre 22 (Pixel 7 émulé) ; une image unie, au niveau moyen de la loupe, est à 14
        // niveaux au moins. Dans la routine, le 17 novembre 2026, avec la correction : 0,4 niveau avec la zone touchée
        // contre 51,8 avec celle du centre (ordinateur), 0,7 contre 112,9 (iphone, police de la CI).
        //
        // La zone touchée est placée d'après le point que la photo a reçu (décalage du clic dans l'image, divisé par sa
        // taille affichée : ce que lit magnify), et non d'après le point visé : le clic arrive à un pixel CSS entier, et
        // sur le profil iphone, avec la police de la CI (viseur de 238 px), la photo n'est affichée qu'en 178 × 118 px.
        // Un pixel CSS y vaut 34 pixels de l'image complète, soit 8,5 pixels de la photo entière, plus qu'une case
        // (7,5 × 6 pixels). Placé d'après le point visé, le premier état du contrôle échouait dans la CI sur ce profil,
        // correction en place (16 novembre 2026, toucher à 85 % et 80 % : 12,6 niveaux ; refait sur la machine de
        // Claude avec cette police : 12,9 d'après le point visé, 2,1 d'après le point reçu). Si le clic n'arrive pas à
        // la photo (aucun point reçu en 30 s), aucune loupe n'est demandée : le contrôle échoue en le disant, sans
        // attendre 300 s une loupe qui ne viendra pas.
        await page.click("#review-whole");
        await page.waitForFunction(() => document.getElementById("review-whole").hidden && document.getElementById("review-image").complete, null, { timeout: 300000 });
        const secondTouch = { u: 0.5, v: 0.2 };
        await page.evaluate(() => {
          const image = document.getElementById("review-image");
          window.routineSecondTouch = null;
          image.addEventListener(
            "click",
            (e) => (window.routineSecondTouch = { u: e.offsetX / image.clientWidth, v: e.offsetY / image.clientHeight, shown: `${image.clientWidth}×${image.clientHeight}` }),
            { capture: true, once: true },
          );
        });
        const wholeBox = await page.locator("#review-image").boundingBox();
        await g.tap(wholeBox.x + wholeBox.width * secondTouch.u, wholeBox.y + wholeBox.height * secondTouch.v);
        // Le clic est reçu par la photo avant que magnify commence : sans point reçu, « Photo entière » restera masqué.
        const secondArrived = await page.waitForFunction(() => window.routineSecondTouch !== null, null, { timeout: 30000 }).then(
          () => true,
          () => false,
        );
        if (secondArrived) {
          await page.waitForFunction(
            () => document.getElementById("progress").hidden && !document.getElementById("review-whole").hidden && document.getElementById("review-image").complete,
            null,
            { timeout: 300000 },
          );
        }
        const secondLoupe = !secondArrived ? null : await page.evaluate(async () => {
          const received = window.routineSecondTouch;
          const { u, v } = received;
          const COLUMNS = 12;
          const ROWS = 4;
          const load = (src) =>
            new Promise((resolve, reject) => {
              const image = new Image();
              image.onload = () => resolve(image);
              image.onerror = () => reject(new Error("image illisible"));
              image.src = src;
            });
          // Luminance moyenne (Rec. 709) de chaque case d'une zone de l'image, donnée en pixels de l'image.
          const cells = (image, x0, y0, width, height) => {
            const c = document.createElement("canvas");
            c.width = image.naturalWidth;
            c.height = image.naturalHeight;
            const g = c.getContext("2d");
            g.drawImage(image, 0, 0);
            const out = [];
            for (let row = 0; row < ROWS; row++) {
              for (let column = 0; column < COLUMNS; column++) {
                const xa = Math.min(c.width - 1, Math.round(x0 + (column * width) / COLUMNS));
                const xb = Math.min(c.width, Math.max(xa + 1, Math.round(x0 + ((column + 1) * width) / COLUMNS)));
                const ya = Math.min(c.height - 1, Math.round(y0 + (row * height) / ROWS));
                const yb = Math.min(c.height, Math.max(ya + 1, Math.round(y0 + ((row + 1) * height) / ROWS)));
                const d = g.getImageData(xa, ya, xb - xa, yb - ya).data;
                let sum = 0;
                for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
                out.push(sum / (d.length / 4));
              }
            }
            return out;
          };
          const gap = (a, b) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length;
          const loupe = await load(document.getElementById("review-image").src);
          const photo = await load(document.getElementById("review-save").href);
          const long = Math.sqrt((24.2e6 * 22.3) / 14.9);
          const portrait = photo.naturalHeight > photo.naturalWidth;
          const fullWidth = Math.round(portrait ? 24.2e6 / long : long);
          const fullHeight = Math.round(portrait ? long : 24.2e6 / long);
          const width = loupe.naturalWidth;
          const height = loupe.naturalHeight;
          // Fenêtre centrée sur le point, ramenée dans l'image complète, puis rapportée à la photo entière.
          const zone = (x, y) => {
            const left = Math.min(fullWidth - width, Math.max(0, Math.round(x * fullWidth - width / 2)));
            const top = Math.min(fullHeight - height, Math.max(0, Math.round(y * fullHeight - height / 2)));
            const sx = photo.naturalWidth / fullWidth;
            const sy = photo.naturalHeight / fullHeight;
            return cells(photo, left * sx, top * sy, width * sx, height * sy);
          };
          const shown = cells(loupe, 0, 0, width, height);
          return {
            touched: gap(shown, zone(u, v)),
            centre: gap(shown, zone(0.5, 0.5)),
            loupe: `${width}×${height}`,
            photo: `${photo.naturalWidth}×${photo.naturalHeight}`,
            shown: received.shown,
            u,
            v,
            caption: document.getElementById("review-caption").textContent,
          };
        });
        check(
          "revue : après « Photo entière », la seconde loupe montre le point touché",
          secondLoupe !== null && /100/.test(secondLoupe.caption) && secondLoupe.touched < 10 && secondLoupe.touched < secondLoupe.centre,
          `toucher à ${(100 * secondTouch.u).toFixed(0)} % et ${(100 * secondTouch.v).toFixed(0)} %` +
            (secondLoupe === null
              ? " : le clic n'est pas arrivé à la photo (aucun point reçu en 30 s), aucune loupe n'a été demandée"
              : `, reçu à ${(100 * secondLoupe.u).toFixed(1)} % et ${(100 * secondLoupe.v).toFixed(1)} % : écart de ${secondLoupe.touched.toFixed(1)} niveau(x) avec la zone touchée, de ${secondLoupe.centre.toFixed(1)} avec celle du centre ; fenêtre ${secondLoupe.loupe}, photo ${secondLoupe.photo}, affichée en ${secondLoupe.shown}`),
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-revue-loupe-2.png`), timeout: 120000 });

        // Loupe, puis « Revenir au viseur » pendant son calcul (constat COD-08 de l'audit, version 0.3.71) : la loupe doit
        // être jetée, l'écran de revue rester fermé. Avant la correction, il se rouvrait à la fin du calcul avec la
        // fenêtre de la loupe (essai du 20 novembre 2026, construction de origin/main, hors de la routine). À la tâche
        // suivante du toucher de la photo, calcul commencé, la routine fait défiler l'écran de revue en bas ; puis elle
        // clique « Revenir au viseur » à la souris, en son centre : écran défilé en bas, la bande « Calcul de la
        // loupe… » recouvrait le bouton et prenait le clic (constat B1 de la relecture du Sujet 11, version 0.3.71). Le
        // contrôle relève l'élément sous le centre du bouton, que le clic est arrivé au bouton pendant le calcul, et lit
        // l'écran de revue une seconde après la fin du calcul ; il donne le temps entre le clic et la fin du calcul.
        await page.waitForFunction(() => document.getElementById("progress").hidden && !document.getElementById("review").hidden);
        await page.evaluate(() => {
          window.routineBack = null;
          window.routineBackClick = null;
          window.routineProgressEnd = null;
          const progress = document.getElementById("progress");
          new MutationObserver((_, observer) => {
            if (progress.hidden && window.routineBackClick) {
              window.routineProgressEnd = performance.now();
              observer.disconnect();
            }
          }).observe(progress, { attributes: true, attributeFilter: ["hidden"] });
          document.getElementById("review-back").addEventListener(
            "click",
            () => (window.routineBackClick = { at: performance.now(), computing: !progress.hidden, label: document.getElementById("progress-label").textContent }),
            { once: true },
          );
          document.getElementById("review-image").addEventListener(
            "click",
            () =>
              setTimeout(() => {
                const review = document.getElementById("review");
                review.scrollTop = review.scrollHeight;
                window.routineBack = { computing: !progress.hidden };
              }, 0),
            { once: true },
          );
        });
        const backBox = await page.locator("#review-image").boundingBox();
        await g.tap(backBox.x + backBox.width / 2, backBox.y + backBox.height / 2);
        const backArrived = await page.waitForFunction(() => window.routineBack !== null, null, { timeout: 30000 }).then(
          () => true,
          () => false,
        );
        let backUnder = null;
        if (backArrived) {
          const button = await page.evaluate(() => {
            const b = document.getElementById("review-back").getBoundingClientRect();
            const x = b.left + b.width / 2;
            const y = b.top + b.height / 2;
            const under = document.elementFromPoint(x, y);
            return { x, y, under: under ? under.id || under.className || under.tagName : null };
          });
          backUnder = button.under;
          await page.mouse.click(button.x, button.y);
        }
        await page.waitForFunction(() => document.getElementById("progress").hidden);
        await page.waitForTimeout(1000);
        const back = await page.evaluate(() => ({
          ...(window.routineBack ?? {}),
          click: window.routineBackClick,
          ended: window.routineProgressEnd && window.routineBackClick ? (window.routineProgressEnd - window.routineBackClick.at) / 1000 : null,
          review: !document.getElementById("review").hidden,
          caption: document.getElementById("review-caption").textContent,
        }));
        check(
          "revue : loupe jetée après « Revenir au viseur » pendant son calcul, écran défilé en bas (COD-08, B1)",
          backArrived && back.computing === true && back.click?.computing === true && !back.review,
          !backArrived
            ? "le clic n'est pas arrivé à la photo en 30 s"
            : `sous le centre de « Revenir au viseur » : ${backUnder} ; clic ${back.click ? `arrivé au bouton, calcul ${back.click.computing ? `en cours (« ${back.click.label} »)` : "fini"}` : "pas arrivé au bouton"} ; écran de revue ${back.review ? `rouvert (« ${back.caption.slice(0, 60)} »)` : "resté fermé"}` +
              (back.ended !== null ? ` ; calcul fini ${back.ended.toFixed(1).replace(".", ",")} s après le clic` : ""),
        );

        // Photo en échec après une bonne photo (constat B10 de la relecture de la version 0.3.70, version 0.3.71) : le
        // message seul, sans l'image, « Touche la photo… » ni « Enregistrer la photo » de la photo d'avant, qui restaient
        // affichés. La photo d'avant est une vue seule : les boutons de la série, relevés aussi, ne peuvent pas être
        // affichés ici, et ce contrôle ne les vérifie pas (constat A1 de la relecture du Sujet 11). L'échec est provoqué par la routine : canvas.toBlob, dernière étape du calcul
        // (app/src/camera/photo.ts), lève une erreur au texte reconnaissable, admise dans ADMITTED_ERRORS ; toBlob est
        // rendu ensuite.
        if (await page.isVisible("#review")) await page.click("#review-back");
        await page.evaluate(() => {
          const original = HTMLCanvasElement.prototype.toBlob;
          window.routineRestoreBlob = () => (HTMLCanvasElement.prototype.toBlob = original);
          HTMLCanvasElement.prototype.toBlob = function () {
            throw new Error("échec injecté par la routine");
          };
        });
        await g.tapElement("#shutter-button");
        const failedShown = await page
          .waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden && /n'a pas pu/.test(document.getElementById("review-caption").textContent), null, { timeout: 300000 })
          .then(() => true, () => false);
        await page.evaluate(() => window.routineRestoreBlob());
        const failedView = await page.evaluate(() => {
          const shown = (id) => {
            const el = document.getElementById(id);
            return !el.hidden && el.getClientRects().length > 0;
          };
          return {
            caption: document.getElementById("review-caption").textContent,
            left: ["review-image", "review-save", "review-hint", "review-series", "review-whole"].filter(shown),
          };
        });
        check(
          "revue : photo en échec après une bonne photo, sans l'image ni « Enregistrer » d'avant (B10)",
          failedShown && /échec injecté par la routine/.test(failedView.caption) && /ne reconnaît pas la cause\u202f; réessaie/.test(failedView.caption) && failedView.left.length === 0,
          `« ${failedView.caption.slice(0, 90)} » ; encore affichés : ${failedView.left.join(", ") || "rien"}`,
        );
        await page.click("#review-back");

        // Photo surexposée, puis sous-exposée (MES-06, MES-07). Réglages de départ : M, f/8, 1/4000 s, ISO 6400, soit
        // +0,5 IL (12,5 − 12). Les crans valent un tiers d'IL et la scène est à un demi-tiers : 3 IL exactement
        // n'existe pas. Vitesse à 1/640 s (8 crans) : +0,5 + 8/3 = +3,2 IL. Puis 1/4000 s et ISO 500 (11 crans) :
        // +0,5 − 11/3 = −3,2 IL.
        const shoot = async () => {
          await g.tapElement("#shutter-button");
          await page.waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-image").complete, null, { timeout: 300000 });
        };
        await turnDial(page, "shutter", -8);
        await shoot();
        // La photo suivante s'ouvre en haut de l'écran de revue (constat INT-17 de l'audit, version 0.3.59). Sur le
        // profil iphone, avec la police de la CI (viseur de 238 px), « Infos » a fait défiler l'écran de revue de la
        // première photo de 36 px ; ce défilement était gardé, et la photo, sans hauteur tant qu'elle n'était pas
        // chargée, pouvait être poussée hors de l'écran par l'ancrage du défilement de Chromium : le contrôle « zones
        // écrêtées posées sur la photo », plus bas, lisait alors l'en-tête au centre de la photo (CI du 15 novembre
        // 2026). Sur les profils android et ordinateur, rien ne fait défiler l'écran de revue avant cette photo : ce
        // contrôle y réussit aussi sur le site d'avant la correction, il n'y distingue pas le défaut.
        const reopened = await page.evaluate(() => {
          const review = document.getElementById("review");
          return { scroll: review.scrollTop, top: document.getElementById("review-image").getBoundingClientRect().top - review.getBoundingClientRect().top };
        });
        check(
          "photo suivante : écran de revue ouvert en haut",
          reopened.scroll === 0 && reopened.top >= 0,
          `défilement ${reopened.scroll.toFixed(0)} px ; haut de la photo à ${reopened.top.toFixed(0)} px du haut de l'écran de revue`,
        );
        await page.click("#review-info");
        const over = await reviewInfo();
        check(
          "photo surexposée de 3,2 IL : part écrêtée supérieure à 0 dans le texte",
          over.exposure === "+3,2\u00a0IL" && over.share > 0 && over.histograms.length === 4 && over.histograms.every((h) => h.total === over.pixels),
          `exposition ${over.exposure} ; ${over.text}`,
        );
        check(
          "photo surexposée de 3,2 IL, histogrammes : zones écrêtées en noir sur la photo (version 1.0.135)",
          over.zones.shown && over.zones.black > 0 && Math.abs((100 * over.zones.black) / over.pixels - over.share) < 0.06 && over.zones.events === "none" && over.touched === "review-image",
          `${over.zones.black} pixels en noir, ${over.zones.white} en blanc ; ${over.crushed.text}`,
        );
        await page.click("#review-info");
        const overZones = await reviewInfo();
        const zoneShare = (100 * overZones.zones.opaque) / overZones.pixels;
        check(
          "« Infos » encore une fois : zones écrêtées posées sur la photo",
          overZones.button === "Infos\u00a0: hautes lumières" && overZones.zones.shown && overZones.zones.opaque > 0 && Math.abs(zoneShare - overZones.share) < 0.06 && overZones.zones.gap <= 1 && overZones.zones.events === "none" && overZones.touched === "review-image" && overZones.histograms.length === 0 && overZones.textVisible === true,
          `${overZones.zones.opaque} pixels en noir, soit ${zoneShare.toFixed(2)} % ; ${overZones.text} ; phrase ${overZones.textVisible ? "visible" : "cachée"} ; écart avec la photo ${overZones.zones.gap.toFixed(2)} px ; toucher au centre de la photo : ${overZones.touched} ; pointer-events du calque : ${overZones.zones.events}`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-revue-hautes-lumieres.png`), timeout: 120000 });
        // « Réduire les animations » (réglage du système, émulé par Playwright) : l'écran de revue écrit alors que les
        // zones sont en noir « sans clignoter », et le calque ne doit avoir aucune animation. Des versions 0.3.57 à
        // 0.3.61, la règle qui coupe l'animation était écrite avant celle du calque, qui l'emportait : les zones
        // clignotaient (relecture de la version 0.3.62). Le texte n'est écrit qu'au changement d'affichage : trois
        // touchers sur « Infos » ramènent à « hautes lumières » sous le réglage émulé. C'est l'état du calque qui est
        // lu, et non des captures d'écran : en rendu logiciel, deux captures à une seconde d'écart ne distinguent pas
        // le défaut de façon sûre. Le réglage est rendu ensuite, et le calque doit retrouver son animation ; le texte
        // reste celui du réglage émulé jusqu'à la photo suivante, qui le réécrit.
        const blinkState = () =>
          page.evaluate(() => {
            const overlay = document.getElementById("review-highlights");
            const style = getComputedStyle(overlay);
            const clipping = document.getElementById("review-clipping");
            return {
              asked: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
              shown: !overlay.hidden && overlay.getClientRects().length > 0,
              animation: style.animationName,
              running: overlay.getAnimations().length,
              opacity: style.opacity,
              button: document.getElementById("review-info").textContent,
              text: !clipping.hidden && clipping.getClientRects().length > 0 ? clipping.textContent : "",
            };
          });
        const blinking = await blinkState();
        await page.emulateMedia({ reducedMotion: "reduce" });
        await clicks("#review-info", 3);
        const still = await blinkState();
        await page.emulateMedia({ reducedMotion: null });
        const blinkingAgain = await blinkState();
        check(
          "« réduire les animations » : zones écrêtées en noir sans clignoter, comme l'écrit l'écran de revue",
          !blinking.asked && blinking.animation === "clignote" && blinking.running === 1 && /Ces zones clignotent en noir sur la photo\.$/.test(blinking.text) &&
            still.asked && still.shown && still.button === "Infos\u00a0: hautes lumières" && still.animation === "none" && still.running === 0 && still.opacity === "1" && /sans clignoter/.test(still.text) &&
            !blinkingAgain.asked && blinkingAgain.animation === "clignote" && blinkingAgain.running === 1,
          `sans le réglage : animation « ${blinking.animation} », ${blinking.running} en cours ; avec : « ${still.animation} », ${still.running} en cours, opacité ${still.opacity}, bouton « ${still.button} », « ${still.text.split(". ").pop()} » ; réglage rendu : « ${blinkingAgain.animation} », ${blinkingAgain.running} en cours`,
        );
        await page.click("#review-back");
        await turnDial(page, "shutter", 8);
        await turnDial(page, "iso", -11);
        // L'affichage « hautes lumières » est gardé pour la photo suivante : sans zone écrêtée, rien ne clignote.
        await shoot();
        const underZones = await reviewInfo();
        await page.click("#review-info");
        await page.click("#review-info");
        const under = await reviewInfo();
        const luminance = under.histograms.find((h) => h.channel === "luminance") ?? { left: 0, total: 0 };
        check(
          "photo sous-exposée de 3,2 IL : aucune zone écrêtée, luminance dans la moitié gauche",
          under.exposure === "−3,2\u00a0IL" && underZones.button === "Infos\u00a0: hautes lumières" && underZones.share === 0 && !underZones.zones.shown && under.share === 0 && luminance.left > under.pixels / 2 && luminance.total === under.pixels,
          `exposition ${under.exposure} ; hautes lumières : ${underZones.text} ; ${luminance.left} pixels sur ${under.pixels} dans la moitié gauche de la luminance ; ${under.crushed.text}`,
        );
        // Photo très sombre (version 1.0.135) : f/22 (9 crans) et ISO 100 (7 crans), soit −3,2 − 16/3 ≈ −8,5 IL. Avec
        // les histogrammes, des zones blanches et une part au noir complet non nulle ; avec « réduire les animations »
        // émulé, le calque reste affiché sans animation.
        await page.click("#review-back");
        await turnDial(page, "aperture", 9);
        await turnDial(page, "iso", -7);
        await shoot();
        const dark = await reviewInfo();
        const darkWhite = (100 * dark.zones.white) / dark.pixels;
        check(
          "photo très sombre, histogrammes : zones au noir complet en blanc sur la photo, part non nulle",
          dark.button === "Infos\u00a0: histogrammes" && dark.crushed.share > 0 && dark.crushed.source && dark.zones.shown && dark.zones.white > 0 &&
            Math.abs(darkWhite - dark.crushed.share) < 0.06 + (100 * dark.zones.black) / dark.pixels && dark.zones.animation === "clignote" && /clignotent en blanc/.test(dark.crushed.text) && dark.zones.events === "none",
          `exposition ${dark.exposure} ; ${dark.crushed.text} ; ${dark.zones.white} pixels en blanc, soit ${darkWhite.toFixed(2)} %`,
        );
        await page.emulateMedia({ reducedMotion: "reduce" });
        await clicks("#review-info", 3);
        const darkStill = await reviewInfo();
        await page.emulateMedia({ reducedMotion: null });
        check(
          "photo très sombre, « réduire les animations » : zones en blanc sans clignoter",
          darkStill.button === "Infos\u00a0: histogrammes" && darkStill.zones.shown && darkStill.zones.white > 0 && darkStill.zones.animation === "none" && /en blanc sur la photo, sans clignoter/.test(darkStill.crushed.text),
          `animation « ${darkStill.zones.animation} » ; ${darkStill.crushed.text.split(". ")[1] ?? ""}`,
        );
        // Retour à « photo seule », écrit dans la mémoire du navigateur ; les molettes, l'étape suivante les remet.
        await page.click("#review-info");
        await page.click("#review-info");
        const infoOff = await reviewInfo();
        check(
          "revue : retour à « photo seule »",
          infoOff.button === "Infos\u00a0: photo seule" && infoOff.histograms.length === 0 && !infoOff.zones.shown && infoOff.text === "" && infoOff.saved === "photo",
          `bouton « ${infoOff.button} » ; tutophoto.revue : ${infoOff.saved}`,
        );
        await page.click("#review-back");
      },
    },
    {
      // Bougé de la main (MVT-02 ; version 1.1.0 ; app/src/camera/shake.ts, docs/specifications/bouge-main.md) : à
      // main levée aux réglages de départ, la ligne du bulletin, la légende, et l'orientation du viseur rendue après la
      // photo ; au 200 mm à 1/8 s (f/22, ISO 100), le flou moyen de 23,3 px, « au-delà » et la fiche MVT-02, une photo
      // nettement moins nette que sur trépied, aux mêmes réglages, au même instant choisi de la scène et à la même mise au
      // point (issue #356) ; sur trépied, « aucun » ; dans ces trois cas, la ligne de la vitesse de l'indicateur
      // d'équilibre ; et, au 50 mm à 1/8 s, le critère « photo sans bougé » du défi SIT-01, manqué (version 1.4.0).
      id: "bouge",
      name: "bougé de la main",
      simulator: true,
      photo: true,
      start: () => ({ autoIso: false, previewDepthOfField: false, tripod: false }),
      run: async () => {
        const shootShake = async (suffix) => {
          await page.evaluate(() => document.getElementById("shutter-button").click());
          await page.waitForFunction(
            () => !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-image").complete && document.getElementById("review-image").naturalWidth > 0 && !document.getElementById("review-bulletin").hidden,
            null,
            { timeout: 600000 },
          );
          const shot = await page.evaluate(() => {
            const img = document.getElementById("review-image");
            const width = img.naturalWidth;
            const height = img.naturalHeight;
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const g = canvas.getContext("2d");
            g.drawImage(img, 0, 0);
            // Netteté : part des pixels de bord franc, dont l'écart de luminance au voisin de droite (x), ou à celui du dessous
            // (y), dépasse 24 niveaux, sur toute la photo, comptée par direction : un bougé étale les bords que son mouvement
            // traverse, pas ceux qui lui sont parallèles, et celui d'une pose courte file souvent dans une direction (le bruit
            // d'ISO 100 reste bien sous ce seuil).
            const w = width;
            const h = height;
            const d = g.getImageData(0, 0, w, h).data;
            const luma = (i) => (d[4 * i] + d[4 * i + 1] + d[4 * i + 2]) / 3;
            let edgesX = 0;
            let edgesY = 0;
            for (let y = 0; y < h - 1; y++)
              for (let x = 0; x < w - 1; x++) {
                const v = luma(y * w + x);
                if (Math.abs(luma(y * w + x + 1) - v) > 24) edgesX++;
                if (Math.abs(luma((y + 1) * w + x) - v) > 24) edgesY++;
              }
            const line = [...document.querySelectorAll("#review-bulletin li")].find((li) => li.textContent.startsWith("Flou de bougé"));
            return {
              edges: { x: edgesX / ((w - 1) * (h - 1)), y: edgesY / ((w - 1) * (h - 1)) },
              caption: document.getElementById("review-caption").textContent,
              line: line?.textContent ?? "",
              px: line?.dataset.px ?? "",
              fiche: line?.querySelector("[data-fiche]")?.dataset.fiche ?? "",
              ficheText: line?.querySelector("[data-fiche]")?.textContent ?? "",
              bulletin: [...document.querySelectorAll("#review-bulletin li")].map((li) => li.textContent),
            };
          });
          if (outDir) {
            const png = await page.evaluate(async () => {
              const blob = await (await fetch(document.getElementById("review-image").src)).blob();
              const bytes = new Uint8Array(await blob.arrayBuffer());
              let text = "";
              for (const b of bytes) text += String.fromCharCode(b);
              return btoa(text);
            });
            fs.writeFileSync(path.join(outDir, `${name}-bouge-${suffix}.png`), Buffer.from(png, "base64"));
          }
          await page.evaluate(() => document.getElementById("review-back").click());
          await page.waitForFunction(() => document.getElementById("review").hidden, null, { timeout: 60000 });
          return shot;
        };
        const hold = await page.evaluate(() => ({ checked: document.getElementById("top-view-tripod").checked, label: document.getElementById("top-view-tripod-label").textContent }));
        check("bougé : case « Sur trépied » décochée à main levée", !hold.checked && /Sur trépied/.test(hold.label), `${hold.label} : ${hold.checked ? "cochée" : "décochée"}`);
        // Expected shake in the balance indicator: words, and colour of the shutter vertex. The colour is read with no moving
        // subject under the marker, whose trail would count too.
        const expectedShake = async (label, pattern, status) => {
          const line = await balanceLine("balance-motion", new RegExp(`${pattern.source}sujet visé immobile$`));
          const vertex = await page.evaluate(() => document.getElementById("balance-shutter").getAttribute("class"));
          check(`indicateur : bougé attendu, ${label}`, line !== null && vertex === `balance-vertex ${status}`, `${line ?? (await page.evaluate(() => document.getElementById("balance-motion").textContent))} ; sommet : ${vertex}`);
        };
        await expectedShake("réglages de départ, sous le seuil de la norme", /^1\/100\u00a0s · bougé attendu au centre\u00a0: 0,7\u00a0px en moyenne, sous le seuil de la norme · /, "ok");
        await page.evaluate(() => window.__tutophotoRoutine.shakeSeed(20261212));
        const before = await pose();
        const start = await shootShake("depart");
        const after = await pose();
        check(
          "bougé, réglages de départ : ligne du bulletin et légende « à main levée »",
          /^Flou de bougé au point visé\u00a0: \d+,\d\u00a0px, (sous le|au-delà du) flou acceptable \(limite 1,2\u00a0px\)\u202f; en moyenne 0,\d\u00a0px au centre à ces réglages/.test(start.line) && / · à main levée · /.test(start.caption),
          `${start.line} ; ${start.caption.slice(0, 90)}`,
        );
        check(
          "bougé : orientation du viseur inchangée après la photo",
          Math.abs(after.yaw - before.yaw) < 1e-9 && Math.abs(after.pitch - before.pitch) < 1e-9,
          `lacet ${before.yaw} → ${after.yaw}, tangage ${before.pitch} → ${after.pitch}`,
        );
        // Critère « photo sans bougé » du défi SIT-01 (version 1.4.0), à f/22 et 1/8 s : au 50 mm, l'œil de Sophia est dans le
        // cadre sur tous les profils ; au 200 mm, le cadre horizontal le coupe, et le critère n'est pas écrit. Réussi sur
        // trépied : étape « défis ».
        const pickChallenge = async (id) => {
          await openSetting(page, "challenges");
          await page.check(`#challenge-dialog input[name="challenge"][value="${id}"]`);
          await page.click("#challenge-close");
        };
        await page.evaluate(() => window.__tutophotoRoutine.reset({ autoIso: false, previewDepthOfField: false, aperture: 24, shutter: 24, tripod: false }));
        await pickChallenge("SIT-01");
        await page.waitForTimeout(500);
        const judged = await shootShake("defi-SIT-01");
        await pickChallenge("none");
        const judgedPx = Number(
          /^Manqué\u00a0: photo sans bougé, flou de bougé sous le flou acceptable \((\d+,\d)\u00a0px\)$/.exec(judged.bulletin.find((line) => /photo sans bougé/.test(line)) ?? "")?.[1].replace(",", "."),
        );
        const judgedLines = judged.bulletin.filter((line) => /photo sans bougé|À revoir/.test(line)).join(" | ");
        check(
          "défi SIT-01 à main levée, 50 mm à 1/8 s : « photo sans bougé » manqué, avec le flou à l'œil de Sophia et la fiche MVT-02",
          judgedPx > 1.2 && /À revoir\u00a0: .*MVT-02 Flou de bougé/.test(judgedLines),
          judgedLines,
        );
        // 200 mm (indice 9), f/22 (indice 24), 1/8 s (indice 24) : environ −0,6 IL dans le parc.
        const long = { autoIso: false, previewDepthOfField: false, focalIndex: 9, aperture: 24, shutter: 24 };
        // Les deux photos au même instant de la scène : l'horloge de la scène avance de engine.getDeltaTime() (scene.ts),
        // tiré de performance.now, figé ici le temps des deux photos, comme dans scripts/compare_builds.cjs. Les
        // personnages bougent pendant la pose de 1/8 s de la même façon sur les deux photos ; seul le bougé les sépare.
        // L'instant est choisi (issue #356) : Sophia, qui remplit le cadre au 200 mm, bouge parfois si vite que la photo
        // sur trépied n'a presque plus de bord franc à comparer. Relevé le 25 décembre 2026 (profil ordinateur), de 0 à
        // 17,5 s de sa boucle de 20,4 s, tous les 0,5 s : le contrôle de netteté n'échoue qu'à 17 et 17,5 s ; à 12,5 s,
        // 0,419 et 0,285 % de bords francs sur trépied, rapports de 0,12 et 0,50.
        // La mise au point aussi : un passage par l'AF-C lève le verrou de la photo d'avant, resté parfois sur le fond
        // (26,7 m) ; la première photo fait alors le point sur Sophia (6,5 m), et la seconde garde sa distance.
        await page.evaluate((changes) => {
          window.__tutophotoRoutine.reset({ ...changes, focusMode: "continuous" });
          window.__tutophotoRoutine.reset(changes);
        }, { ...long, tripod: false });
        await page.waitForTimeout(500);
        await expectedShake("200 mm à 1/8 s, au-delà du flou acceptable", /^1\/8\u00a0s · bougé attendu au centre\u00a0: 23,3\u00a0px en moyenne, au-delà du flou acceptable · /, "bad");
        await page.evaluate((instant) => {
          const real = performance.now.bind(performance);
          const frozen = real();
          window.__realNow = real;
          performance.now = () => frozen;
          window.__tutophotoRoutine.sceneTime(instant);
        }, 12.5);
        await page.waitForTimeout(500);
        const hand = await shootShake("main-200");
        check(
          "bougé au 200 mm à 1/8 s : au-delà du flou acceptable, moyenne 23,3 px, la fiche MVT-02",
          /au-delà du flou acceptable/.test(hand.line) && /en moyenne 23,3\u00a0px au centre/.test(hand.line) && hand.fiche === "MVT-02" && hand.ficheText === "MVT-02 Flou de bougé" && Number(hand.px) > 1.2,
          `${hand.line} ; fiche ${hand.fiche || "aucune"}, lien « ${hand.ficheText} »`,
        );
        await page.evaluate(() => document.getElementById("top-view-tripod").click());
        const tripod = await shootShake("trepied-200").finally(() =>
          page.evaluate(() => {
            if (window.__realNow) performance.now = window.__realNow;
          }),
        );
        check(
          "bougé sur trépied : « aucun », légende « sur trépied »",
          /^Flou de bougé\u00a0: aucun, sur trépied/.test(tripod.line) && / · sur trépied · /.test(tripod.caption) && tripod.px === "0",
          `${tripod.line} ; ${tripod.caption.slice(0, 90)}`,
        );
        await expectedShake("sur trépied, sans jugement", /^1\/8\u00a0s · sur trépied · /, "neutral");
        const percent = (edges) => `${(100 * edges.x).toFixed(3)} et ${(100 * edges.y).toFixed(3)} %`;
        const focusedAt = (caption) => Number(/ (\d+,\d)\sm(?!\p{L})/u.exec(caption)?.[1].replace(",", "."));
        // Témoin du contrôle suivant : sans lui, un mauvais instant ou une mise au point sur le fond passerait pour un défaut
        // du bougé (issue #356). Au même relevé, mise au point sur Sophia : 0,419 % en x à 12,5 s, 0,004 % à 17,5 s.
        check(
          "bougé : au 200 mm à 1/8 s, la photo sur trépied est faite sur Sophia et assez nette pour la comparaison",
          tripod.edges.x > 0.002 && Math.abs(focusedAt(tripod.caption) - 6.5) <= 0.3 && focusedAt(hand.caption) === focusedAt(tripod.caption),
          `pixels de bord franc en x et en y : ${percent(tripod.edges)} ; mise au point à ${focusedAt(hand.caption)} m à main levée, ${focusedAt(tripod.caption)} m sur trépied`,
        );
        const ratios = [hand.edges.x / tripod.edges.x, hand.edges.y / tripod.edges.y];
        check(
          "bougé : au 200 mm à 1/8 s, au même instant de la scène, la photo à main levée est nettement moins nette que sur trépied",
          // Sans bougé, les deux photos ne diffèrent que par le bruit : un rapport proche de 1. Le seuil porte sur la direction
          // la plus étalée.
          Math.min(...ratios) < 0.7,
          `rapports en x et en y : ${ratios.map((r) => r.toFixed(2)).join(" et ")} ; pixels de bord franc : ${percent(hand.edges)} à main levée, ${percent(tripod.edges)} sur trépied`,
        );
      },
    },
    {
      // Light of the 3D objects (issue #316; app/src/scene.ts, OBJECT_LIGHT), read by the share of clipped pixels of the
      // same photo (tripod, M, f/8, ISO 100, 50 mm, scene clock at 15.5 s): too strong, it clips at 1/100 s; too weak,
      // it barely clips one stop above. Bounds set from measures on the four profiles, between those of OBJECT_LIGHT and
      // those of the intensities 0.7 and 0.35.
      id: "eclairage",
      name: "éclairage des objets",
      simulator: true,
      photo: true,
      run: async () => {
        // Through AF-C and back: releases the lock an earlier step may keep (issue #356).
        await page.evaluate(
          (changes) => {
            window.__tutophotoRoutine.reset({ ...changes, focusMode: "continuous" });
            window.__tutophotoRoutine.reset(changes);
          },
          { tripod: true, autoIso: false, previewNoise: false, previewDepthOfField: false, reviewDisplay: "highlights" },
        );
        const shoot = async () => {
          await g.tapElement("#shutter-button");
          await page.waitForFunction(
            () => !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-image").complete && document.getElementById("review-image").naturalWidth > 0 && !document.getElementById("review-bulletin").hidden,
            null,
            { timeout: 600000 },
          );
          const shot = await page.evaluate(() => {
            const image = document.getElementById("review-image");
            const layer = document.getElementById("review-highlights");
            // Hidden without a clipped pixel, the layer may keep an older drawing.
            let clipped = 0;
            if (!layer.hidden) {
              const data = layer.getContext("2d").getImageData(0, 0, layer.width, layer.height).data;
              for (let i = 3; i < data.length; i += 4) if (data[i] === 255) clipped++;
            }
            return { clipped, share: (100 * clipped) / (image.naturalWidth * image.naturalHeight), caption: document.getElementById("review-caption").textContent };
          });
          await page.click("#review-back");
          await page.waitForFunction(() => document.getElementById("review").hidden);
          return shot;
        };
        await page.evaluate(() => {
          const real = performance.now.bind(performance);
          const frozen = real();
          window.__realNow = real;
          performance.now = () => frozen;
          window.__tutophotoRoutine.sceneTime(15.5);
        });
        let normal;
        let brighter;
        try {
          await page.waitForTimeout(500);
          const box = await page.locator("#frame").boundingBox();
          await g.tap(box.x + box.width / 2, box.y + box.height / 2);
          await page.waitForFunction(() => document.getElementById("focus-marker").classList.contains("locked"), null, { timeout: 60000 });
          normal = await shoot();
          await turnDial(page, "shutter", -3);
          brighter = await shoot();
        } finally {
          await page.evaluate(() => {
            performance.now = window.__realNow;
          });
        }
        const taken = (shot, speed) => [/(^| )M · /, /f\/8 /, new RegExp(` ${speed}\u00a0s `), /ISO\u00a0100 /, / 50\u00a0mm /].every((part) => part.test(shot.caption));
        const detail = (shot) => `${shot.share.toFixed(4)} % (${shot.clipped} pixels) ; ${shot.caption}`;
        check("éclairage : au 1/100 s, moins de 0,3 % de la photo écrêtée", taken(normal, "1/100") && normal.share < 0.3, detail(normal));
        check("éclairage : au 1/50 s, de 1,2 à 2,3 % de la photo écrêtée", taken(brighter, "1/50") && brighter.share > 1.2 && brighter.share < 2.3, detail(brighter));
      },
    },
    {
      id: "defis",
      name: "défis",
      simulator: true,
      photo: true,
      // Au 35 mm depuis la version 1.0.125 : au 50 mm, le cadre vertical de l'APS-C (profil Android) ne fait que
      // 6,5 × 14,9 / 50 ≈ 1,9 m de large au groupe, et Dennis, à 1 m de l'axe, en sortait (« manqués : Dennis », CI
      // de la version 1.0.125) ; au 35 mm, 2,8 m.
      // ISO 5000 (s0.iso + 17) depuis la version 1.0.129, où les défis jugent l'exposition à 1/3 d'IL près : à f/8,
      // 1/4000 s et ISO 6400, la photo était à +0,5 IL (12,5 − 12,0) ; à ISO 5000, +0,2 IL (12,5 − 12,33), critère réussi.
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 17, shutter: s0.shutter + 16, focalIndex: s0.focalIndex - 1 }),
      run: async () => {
        // Défis (SIT-05, SIT-01), zone automatique avec détection des yeux : mise au point sur l'œil de Sophia, vers
        // 6,6 m. À f/8 et 35 mm, zone nette d'environ 3,7 m à 28 m (flou acceptable de l'APS-C, 0,0179 mm) : le groupe
        // y est (SIT-05 réussi). À f/22, la distance hyperfocale vaut 35² / (22 × 0,0179) ≈ 3,1 m : mise au point à
        // 6,6 m, la zone nette va jusqu'à l'infini et le fond photo est net (SIT-01 à reprendre), quel que soit le
        // cadrage (vertical sur le profil Android, où la poubelle sort du cadre).
        const challengeShot = async (id, during = null, first = null) => {
          await openSetting(page, "challenges");
          await page.check(`#challenge-dialog input[name="challenge"][value="${id}"]`);
          await page.click("#challenge-close");
          await g.tapElement("#shutter-button");
          await page.waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden && !document.getElementById("review-bulletin").hidden, null, { timeout: 300000 });
          // Ce qui doit être lu aussitôt l'écran de revue ouvert, avant la capture d'écran (le repère du viseur, que l'AF-C
          // déplace ensuite).
          if (first) await first();
          const text = await page.evaluate(() => document.getElementById("review-bulletin").innerText);
          if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-defi-${id}.png`), timeout: 120000 });
          if (during) await during();
          await page.click("#review-back");
          return text;
        };
        await openSetting(page, "focus");
        await page.check('#af-dialog input[name="focusMode"][value="continuous"]');
        await page.check('#af-dialog input[name="areaMode"][value="auto"]');
        await page.check('#af-dialog input[name="detection"][value="faceEye"]');
        await page.click("#af-close");
        await page
          .waitForFunction(() => /^Servo · Zone complète · œil · /.test(document.getElementById("af-badge").textContent), null, { timeout: 30000 })
          .catch(() => undefined);
        let groupNoise = null;
        let groupAim = null;
        const group = await challengeShot(
          "SIT-05",
          async () => {
            groupNoise = await bulletinNoise();
          },
          async () => {
            // Le repère du viseur, ramené au cadre (sans loupe), et la légende de la photo, qui nomme la cible.
            groupAim = await page.evaluate(() => {
              const marker = document.getElementById("focus-marker").getBoundingClientRect();
              const frame = document.getElementById("frame").getBoundingClientRect();
              return {
                caption: document.getElementById("review-caption").textContent,
                x: (marker.left + marker.width / 2 - frame.left) / frame.width,
                y: (marker.top + marker.height / 2 - frame.top) / frame.height,
              };
            });
          },
        );
        check(
          "défi SIT-05 sur trépied : groupe net, photo sans bougé, exposition à +0,2 IL, réussi",
          /Défi SIT-05 · Photo de groupe — réussi/.test(group) && /Réussi\u00a0: photo sans bougé, flou de bougé sous le flou acceptable/.test(group) && /Réussi\u00a0: exposition à 1\/3\u00a0d'IL près de l'exposition correcte \(seuil approché\) \(\+0,2\u00a0IL\)/.test(group),
          group.split("\n").filter((l) => /Défi|Réussi|Manqué/.test(l)).join(" | "),
        );
        await checkGroups(page, check, "bulletin d'un défi");
        // Zone automatique, détection des yeux : le point visé est l'œil sur lequel l'autofocus a fait le point, ramené
        // du canevas au cadre (app/src/ui/panel/view.ts, canvasToFrame, que garde app/src/ui/cameraPanel.ts) ; la photo
        // y mesure sa ligne « bruit » (Sujet 50, version 0.4.20), relue sur ses pixels. La légende doit nommer l'œil,
        // et le point être à 0,03 près du repère que le viseur montre, ramené au cadre par la page elle-même, lu
        // aussitôt l'écran de revue ouvert : l'AF-C suit Sophia pendant l'écran de revue, et le repère peut passer
        // ensuite à un autre œil ou à un autre visage (essai du contrôle final de la version 0.4.20, huit photos :
        // écart de 0,000 à 0,010 au premier relevé, de 0,8 à 1,0 s après l'ouverture, puis, sur quatre d'entre elles,
        // sauts de 0,05 à 0,13 après 4 à 11 s). Le contrôle distingue l'œil visé du centre du cadre (de 0,08 à 0,13
        // dans les essais de la version 0.4.20), pas une conversion du canevas au cadre oubliée, qui ne décalerait le
        // point, aux yeux visés de ces essais, que de 0,001 à 0,017 (calcul sur les cadres du viseur relevés par le
        // contrôle final, trois profils) : cette conversion, l'inverse de focusOnCanvas, n'est vérifiée que par la
        // lecture du code.
        const [aimX, aimY] = (groupNoise?.point ?? "").split(",").map(Number);
        const aimGap = groupAim ? Math.hypot(aimX - groupAim.x, aimY - groupAim.y) : NaN;
        check(
          "bulletin, zone automatique : bruit mesuré à l'œil visé, au repère du viseur, sa valeur relue sur la photo",
          groupNoise !== null && noiseLine.test(groupNoise.text) && noiseOnPhoto(groupNoise) && / · Zone complète · œil · /.test(groupAim?.caption ?? "") && aimGap < 0.03,
          `${groupNoise ? noiseDetail(groupNoise) : "bulletin non lu"} ; repère du viseur au point ${groupAim ? `${groupAim.x.toFixed(4)},${groupAim.y.toFixed(4)}` : "-"} (écart ${Number.isFinite(aimGap) ? aimGap.toFixed(4) : "-"}) ; légende : ${(groupAim?.caption ?? "").slice(0, 90)}`,
        );
        await turnDial(page, "aperture", 9);
        // Fiche ouverte depuis le bulletin, puis une autre fiche depuis un lien de la première (version 0.3.47).
        // The fiche is known by its code, on the line under its title.
        const ficheShown = (code) =>
          page
            .waitForFunction((c) => document.getElementById("fiche-dialog").open && (document.querySelector("#fiche-body .ref")?.textContent ?? "").startsWith(c), code, { timeout: 30000 })
            .then(() =>
              page.evaluate(() => ({
                ref: document.querySelector("#fiche-body .ref").textContent,
                title: document.getElementById("fiche-title").textContent,
                banner: document.querySelectorAll("#fiche-body .banner").length,
              })),
            )
            .catch(() => ({ ref: "", title: "", banner: 0 }));
        let fromBulletin = { ref: "", title: "", banner: 0 };
        let fromLink = { ref: "", title: "", banner: 0 };
        const portrait = await challengeShot("SIT-01", async () => {
          await page.click("#review-bulletin [data-fiche]");
          fromBulletin = await ficheShown("NET-01");
          await page.click('#fiche-body a[href="SIT-01.html"]');
          fromLink = await ficheShown("SIT-01");
          if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-fiche-fenetre.png`), timeout: 120000 });
          await page.click("#fiche-close");
        });
        check(
          "bulletin : fiche ouverte par-dessus le simulateur",
          fromBulletin.title === "Profondeur de champ" && fromBulletin.banner === (isReviewed("NET-01") ? 0 : 1) && fromLink.ref.startsWith("SIT-01"),
          `${fromBulletin.ref}, ${fromBulletin.title} (bandeau : ${fromBulletin.banner ? "oui" : "non"}) puis ${fromLink.ref}, ${fromLink.title}`,
        );
        await turnDial(page, "aperture", -9);
        check(
          "défi SIT-01 à f/22 : fond encore net, à reprendre",
          /Défi SIT-01 · .* — à reprendre/.test(portrait) &&
            /Manqué\u00a0: fond derrière Sophia hors de la zone nette\u00a0: encore net\u00a0: .*le fond photo/.test(portrait) &&
            /Manqué\u00a0: exposition à 1\/3\u00a0d'IL près de l'exposition correcte \(seuil approché\) \(−2,8\u00a0IL\)/.test(portrait) &&
            /À revoir\u00a0: NET-01.*MES-09 Posemètre en manuel/.test(portrait),
          portrait.split("\n").filter((l) => /Défi|Réussi|Manqué|À revoir/.test(l)).join(" | "),
        );
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="none"]');
        // Bouton « Fiche » de la fenêtre « Défis » : la fiche s'ouvre par-dessus, la fenêtre « Défis » reste derrière.
        await page.click('#challenge-dialog .fiche-open[data-fiche="SIT-05"]');
        const fromChallenges = await ficheShown("SIT-05");
        await page.click("#fiche-close");
        const challengesOpen = await page.evaluate(() => document.getElementById("challenge-dialog").open);
        check("défis : fiche de la situation", fromChallenges.ref.startsWith("SIT-05") && challengesOpen, `${fromChallenges.ref}, ${fromChallenges.title} ; fenêtre « Défis » encore ouverte : ${challengesOpen ? "oui" : "non"}`);
        await page.click("#challenge-close");
        await openSetting(page, "focus");
        await page.check('#af-dialog input[name="focusMode"][value="single"]');
        await page.check('#af-dialog input[name="areaMode"][value="point"]');
        await page.click("#af-close");
      },
    },
    {
      id: "portrait-distance",
      name: "défi SIT-V2-02",
      simulator: true,
      photo: true,
      // Défi SIT-V2-02 (version 1.0.130) : mode Av à f/4 avec l'ISO auto (exposition à −0,2 IL, critère réussi), AF Servo,
      // zone automatique, détection des yeux. Au 85 mm depuis le départ, Sophia, qui tient la pose, est à 6,57 m : sans
      // photo gardée, le bulletin donne une étape et la distance du 24 mm, 6,57 × 24 / 85 ≈ 1,85 m. Au 24 mm, « Avancer »
      // (10 cm par toucher, le long de la visée) amène l'appareil à cette distance à 5 cm près, dans la fenêtre des 10 %
      // (1,68 à 2,06 m) : le défi est réussi, et la ligne de comparaison dit « 3,5 fois plus près ». « Comparer » (version
      // 1.0.133) : absent sur la première photo ; sur la seconde, il montre la photo au 85 mm, sa légende et son bulletin,
      // puis revient.
      start: () => ({ exposureMode: "A", autoIso: true, aperture: 9, focalIndex: 6, focusMode: "continuous", areaMode: "auto", detection: "faceEye", previewDepthOfField: false }),
      run: async () => {
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (topCollapsed) await page.click("#top-view-toggle");
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="SIT-V2-02"]');
        await page.click("#challenge-close");
        const badgeDistance = () =>
          page.evaluate(() => {
            const m = /([\d,]+)\sm$/.exec((document.getElementById("af-badge").textContent ?? "").trim());
            return m ? Number(m[1].replace(",", ".")) : NaN;
          });
        await page
          .waitForFunction(() => /^Servo · Zone complète · œil · /.test(document.getElementById("af-badge").textContent), null, { timeout: 30000 })
          .catch(() => undefined);
        const shoot = async (suffix, before = async () => undefined) => {
          await g.tapElement("#shutter-button");
          await page.waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden && !document.getElementById("review-bulletin").hidden, null, { timeout: 300000 });
          const text = await page.evaluate(() => document.getElementById("review-bulletin").innerText);
          if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-defi-SIT-V2-02-${suffix}.png`), timeout: 120000 });
          await before();
          await page.click("#review-back");
          return text;
        };
        const reviewState = () =>
          page.evaluate(() => ({
            caption: document.getElementById("review-caption").textContent,
            bulletin: document.getElementById("review-bulletin").innerText,
            compare: document.getElementById("review-compare").getClientRects().length > 0,
            pressed: document.getElementById("review-compare").getAttribute("aria-pressed"),
          }));
        let alone = null;
        const first = await shoot("85mm", async () => (alone = await reviewState()));
        check("défi SIT-V2-02, première photo : pas de « Comparer »", alone && !alone.compare, alone ? `« Comparer » : ${alone.compare ? "visible" : "masqué"}` : "");
        const step = /Photo au 85\u00a0mm gardée, Sophia à ([\d,]+)\u00a0m\. Pour le même cadrage au 24\u00a0mm, place-toi à ([\d,]+)\u00a0m de son œil \(3,5 fois plus près\)/.exec(first);
        const d85 = step ? Number(step[1].replace(",", ".")) : NaN;
        const target = step ? Number(step[2].replace(",", ".")) : NaN;
        check(
          "défi SIT-V2-02, au 85 mm : étape 1 sur 2 et distance du 24 mm",
          /Défi SIT-V2-02 · Portrait\u00a0: choisir sa distance — étape 1 sur 2/.test(first) && d85 > 6.3 && d85 < 6.9 && Math.abs(target - (d85 * 24) / 85) < 0.011 && !/Réussi|Manqué/.test(first),
          first.split("\n").filter((l) => /Défi|Photo au|Réussi|Manqué/.test(l)).join(" | "),
        );
        await turnDial(page, "focal", -5);
        const steps = Number.isFinite(target) ? Math.round((d85 - target) / 0.1) : 0;
        await clicks("#top-view-forward", steps);
        await page
          .waitForFunction(() => /\b1,[6-9]\sm$/.test((document.getElementById("af-badge").textContent ?? "").trim()), null, { timeout: 30000 })
          .catch(() => undefined);
        const near = await badgeDistance();
        let compared = null;
        let back = null;
        const second = await shoot("24mm", async () => {
          await page.click("#review-compare");
          compared = await reviewState();
          if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-defi-SIT-V2-02-comparer.png`), timeout: 120000 });
          await page.click("#review-compare");
          back = await reviewState();
        });
        check(
          "défi SIT-V2-02, « Comparer » : la photo au 85 mm, puis celle au 24 mm",
          compared &&
            back &&
            /^Photo à comparer · .* · 85\u00a0mm · /.test(compared.caption) &&
            compared.pressed === "true" &&
            /étape 1 sur 2/.test(compared.bulletin) &&
            !/^Photo à comparer/.test(back.caption) &&
            / · 24\u00a0mm · /.test(back.caption) &&
            back.pressed === "false" &&
            /— réussi/.test(back.bulletin),
          compared && back ? `${compared.caption.slice(0, 60)}… | ${back.caption.slice(0, 40)}…` : "",
        );
        check(
          "défi SIT-V2-02, au 24 mm après « Avancer » : même taille, réussi",
          /Défi SIT-V2-02 · Portrait\u00a0: choisir sa distance — réussi/.test(second) &&
            /au 24\u00a0mm sur celle-ci\u00a0: 3,5 fois plus près\. Rapporté à elle, le fond photo est 3,5 fois plus petit\./.test(second) &&
            /Réussi\u00a0: visage de Sophia à la même taille sur les deux photos, à 10\u00a0% près \(écart de \d\u00a0%\)/.test(second) &&
            /Réussi\u00a0: œil de Sophia dans le cadre et dans la zone nette sur les deux photos/.test(second),
          `« Avancer » × ${steps}, pastille à ${near} m ; ${second.split("\n").filter((l) => /Défi|Sophia à|Réussi|Manqué/.test(l)).join(" | ")}`,
        );
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="none"]');
        await page.click("#challenge-close");
        await page.click("#top-view-reset");
        await turnDial(page, "focal", 5);
        await openSetting(page, "focus");
        await page.check('#af-dialog input[name="focusMode"][value="single"]');
        await page.check('#af-dialog input[name="areaMode"][value="point"]');
        await page.click("#af-close");
        if (topCollapsed) await page.click("#top-view-toggle");
      },
    },
    {
      id: "autoportrait",
      name: "défi SIT-28",
      simulator: true,
      photo: true,
      // Défi SIT-28 (version 1.0.131) : mode Av à f/2.8 avec l'ISO auto (exposition à −0,2 IL, critère réussi), 50 mm,
      // One-Shot, collimateur unique, retardateur de 2 s. L'appareil va en x = −3,4 m, z = 0 par la carte : ta place,
      // devant le banc (x = −3,4 m, z = 7,3 m), est droit devant, tes yeux vers 7,1 m. Un toucher du viseur au 72 % de
      // sa hauteur tombe sur le banc, derrière ta place, et verrouille la mise au point sur lui (7,8 m, son devant, dans
      // la routine locale du profil ordinateur) : à f/2.8 au 50 mm, la zone nette te garde net, et ta place est verte. Au
      // retardateur, le panneau est grisé pendant le compte ; la photo réussit le défi. Sans retardateur, tu n'es pas
      // sur la photo.
      start: () => ({ exposureMode: "A", autoIso: true, aperture: 6, focalIndex: 4, release: "timer", timerDelay: 2, focusMode: "single", areaMode: "point", previewDepthOfField: false }),
      run: async () => {
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (topCollapsed) await page.click("#top-view-toggle");
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="SIT-28"]');
        await page.click("#challenge-close");
        // Point de la carte (x, −z en mètres) sur l'écran par getScreenCTM, comme l'application : sur un téléphone, la
        // carte ne remplit pas sa boîte dans les deux sens, et des fractions de la boîte placeraient mal x = −3,4 m (la
        // CI de 39a6961, profil android : mise au point à 10,1 m, place grise).
        const mapPoint = await page.evaluate(() => {
          const p = new DOMPoint(-3.4, 0).matrixTransform(document.getElementById("top-view-map").getScreenCTM());
          return { x: p.x, y: p.y };
        });
        await g.tap(mapPoint.x, mapPoint.y);
        await page.waitForTimeout(1000);
        const frame = await page.locator("#frame").boundingBox();
        const readFocus = async () => {
          const badge = ((await page.textContent("#af-badge")) ?? "").trim();
          const locked = /verrouillée à (\d+,\d)\sm$/.exec(badge);
          const place = await page.evaluate(() => {
            const c = document.querySelector("#top-view-map .top-things .place");
            return c ? { x: Number(c.getAttribute("cx")), sharp: c.classList.contains("sharp") } : null;
          });
          return { badge, lockedAt: locked ? Number(locked[1].replace(",", ".")) : NaN, place };
        };
        // Le banc occupe environ 60 à 85 % de la hauteur du viseur : un toucher au 72 %, puis, s'il ne verrouille pas sur
        // lui, au 66 et au 78 %.
        let focus = null;
        for (const fraction of [0.72, 0.66, 0.78]) {
          await g.tap(frame.x + 0.5 * frame.width, frame.y + fraction * frame.height);
          await page
            .waitForFunction(() => /verrouillée à \d+,\d\sm$/.test((document.getElementById("af-badge").textContent ?? "").trim()), null, { timeout: 30000 })
            .catch(() => undefined);
          await page.waitForTimeout(600);
          focus = await readFocus();
          if (focus.lockedAt > 7.5 && focus.lockedAt < 10 && focus.place?.sharp) break;
        }
        const { badge, lockedAt, place } = focus;
        check(
          "défi SIT-28 : ta place sur la carte, verte avec la mise au point sur le banc",
          Boolean(place) && Math.abs(place.x + 3.4) < 0.01 && place.sharp && lockedAt > 7.5 && lockedAt < 10,
          `${badge} ; place ${place ? `en x = ${place.x}${place.sharp ? ", verte" : ", grise"}` : "absente"}`,
        );
        const shoot = async (suffix) => {
          await g.tapElement("#shutter-button");
          await page.waitForTimeout(300);
          const grey = await page.evaluate(() => document.querySelector("#camera-panel button").disabled);
          await page.waitForFunction(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden && !document.getElementById("review-bulletin").hidden, null, { timeout: 300000 });
          const text = await page.evaluate(() => document.getElementById("review-bulletin").innerText);
          if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-defi-SIT-28-${suffix}.png`), timeout: 120000 });
          await page.click("#review-back");
          return { text, grey };
        };
        const timer = await shoot("retardateur");
        const lines = (text) => text.split("\n").filter((l) => /Défi|Réussi|Manqué|trajet/.test(l)).join(" | ");
        check(
          "défi SIT-28 au retardateur : appareil laissé seul, toi net sur la photo, réussi",
          timer.grey &&
            /Défi SIT-28 · Autoportrait au retardateur — réussi/.test(timer.text) &&
            /Réussi\u00a0: tes yeux dans la zone nette \(toi à [67],\d\u00a0m, mise au point à \d,\d\u00a0m\)/.test(timer.text) &&
            /Ton trajet jusqu'à ta place n'est pas simulé/.test(timer.text),
          `panneau ${timer.grey ? "grisé" : "actif"} pendant le compte ; ${lines(timer.text)}`,
        );
        const enabled = await page.evaluate(() => !document.querySelector("#camera-panel button").disabled);
        await openSetting(page, "release");
        await page.check('#release-dialog input[name="release"][value="single"]');
        await page.click("#release-close");
        const single = await shoot("vue-par-vue");
        check(
          "défi SIT-28 sans retardateur : tu n'es pas sur la photo",
          enabled &&
            /Défi SIT-28 · Autoportrait au retardateur — à reprendre/.test(single.text) &&
            /Manqué\u00a0: photo prise au retardateur/.test(single.text) &&
            /tu n'es pas sur la photo/.test(single.text),
          `panneau ${enabled ? "actif" : "grisé"} après le calcul ; ${lines(single.text)}`,
        );
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="none"]');
        await page.click("#challenge-close");
        await page.click("#top-view-reset");
        // Point de mise au point ramené au centre, verrou levé par un passage en AF Servo, pour les étapes suivantes.
        await g.tap(frame.x + 0.5 * frame.width, frame.y + 0.5 * frame.height);
        await openSetting(page, "focus");
        await page.check('#af-dialog input[name="focusMode"][value="continuous"]');
        await page.check('#af-dialog input[name="focusMode"][value="single"]');
        await page.click("#af-close");
        if (topCollapsed) await page.click("#top-view-toggle");
      },
    },
    {
      id: "detection",
      name: "détection en zone automatique",
      simulator: true,
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16 }),
      run: async () => {
        // Zone automatique, vue de départ : le groupe est à environ 6,5 m.
        await setAf("continuous", "auto", "faceEye");
        const eyeText = (await waitBadge(/^Servo · Zone complète · œil · \d+,\d\sm$/, 30000)) ?? (await afText());
        const eyeAt = lockedMetres(eyeText);
        const amber = await page.evaluate(() => document.getElementById("focus-marker").classList.contains("detected"));
        check("zone automatique : œil détecté dans le groupe", /œil/.test(eyeText) && amber && eyeAt > 5.5 && eyeAt < 7.5, `${eyeText}${amber ? ", repère ambre" : ""}`);
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-zone-auto.png`), timeout: 120000 });
        await setAf("continuous", "auto", "off");
        const nearestText = (await waitBadge(/^Servo · Zone complète · sujet le plus proche · /, 30000)) ?? (await afText());
        check(
          "zone automatique sans détection : sujet le plus proche",
          /sujet le plus proche/.test(nearestText) && lockedMetres(nearestText) < eyeAt,
          `${nearestText} ; œil : ${eyeText}`,
        );
        await setAf("continuous", "auto", "animal");
        // Le chien court entre x = −5 et 5 m, à 9 m de l'appareil, de profil.
        const dogText = await waitBadge(/^Servo · Zone complète · (œil|visage) · /, 30000);
        const dogAt = dogText ? lockedMetres(dogText) : NaN;
        check("détection des animaux : œil ou visage du chien", Boolean(dogText) && dogAt > 8 && dogAt < 12, dogText ?? (await afText()));
        // À 1/4000 s, le chien (3,5 m/s à 9 m, 50 mm) laisse 50 × 3,5 × 0,00025 / 9 ≈ 0,005 mm, sous la limite,
        // soit 0,005 × 1500 / 22,3 ≈ 0,3 px sur la photo.
        const dogMotion = await balanceLine("balance-motion", /chien\u00a0: /);
        const dogPixels = /\((\d+(?:,\d)?)\u00a0px sur la photo\)/.exec(dogMotion ?? "");
        check(
          "indicateur : traînée du chien évaluée, en pixels",
          /1\/4000\u00a0s · sur trépied · chien\u00a0: net/.test(dogMotion ?? "") && Boolean(dogPixels) && Number(dogPixels[1].replace(",", ".")) < 1,
          dogMotion ?? "chien non visé",
        );
        // Issue #311.
        const held = await holdDetected();
        const named = await balanceLine("balance-motion", /chien\u00a0: /);
        await setAf("single", "point");
        const still = await balanceLine("balance-motion", /sujet visé immobile/);
        const motion = still ?? (await page.evaluate(() => document.getElementById("balance-motion").textContent));
        await setAf("single", "auto");
        const back = await afText();
        check(
          "indicateur : zone automatique quittée sans toucher en One-Shot, l'ancien sujet n'est plus visé (issue #311)",
          held !== null && named !== null && still !== null,
          `${held ?? "chien non gardé"} ; avant : ${named ?? "chien non nommé"} ; 1 collimateur : ${motion}`,
        );
        check(
          "One-Shot : retour en zone automatique sans toucher, même sujet et même distance",
          held !== null && back === held,
          `${held} → ${back}`,
        );
      },
    },
    {
      id: "sujet-touche",
      name: "sujet touché gardé",
      simulator: true,
      start: () => ({ autoIso: false, previewDepthOfField: false, focalIndex: 6, focusMode: "continuous", areaMode: "auto", detection: "faceEye" }),
      run: async () => {
        // Issue #284. Au 85 mm, l'appareil en (1,5 ; 3) : le promeneur (9,5 m) traverse le cadre, et son visage y est le
        // seul détecté. L'endroit touché est le sujet le plus proche, devant le promeneur sur les quatre profils (le dos
        // de Percy, une corbeille ou le sol) : sa distance ne doit pas changer pendant le passage.
        if (!(await page.locator("#top-view-map").isVisible())) await page.click("#top-view-toggle");
        const mapPoint = await page.evaluate(() => {
          const p = new DOMPoint(1.5, -3).matrixTransform(document.getElementById("top-view-map").getScreenCTM());
          return { x: p.x, y: p.y };
        });
        await g.tap(mapPoint.x, mapPoint.y);
        await page.waitForTimeout(1000);
        const sceneTime = (seconds) => page.evaluate((t) => window.__tutophotoRoutine.sceneTime(t), seconds);
        // Témoin : sans toucher, le visage du promeneur prend la mise au point.
        const t0 = Date.now();
        await sceneTime(4);
        const witness = await waitBadge(/^Servo · Zone complète · (œil|visage) · /, 30000);
        const waited = Math.max(3000, Date.now() - t0);
        const witnessAt = witness ? lockedMetres(witness) : NaN;
        check("sujet touché : sans toucher, le visage du promeneur est pris", witnessAt > 8.5 && witnessAt < 10.5, witness ?? (await afText()));
        // À 6,5 s, le promeneur est hors du cadre.
        await sceneTime(6.5);
        const before = await waitBadge(/sujet le plus proche · /, 30000);
        const frame = await page.locator("#frame").boundingBox();
        const marker = await page.locator("#focus-marker").boundingBox();
        // Sur un téléphone, la vue de dessus, même repliée, couvre une partie du bas du viseur : masquée pour le toucher.
        const showTopView = (show) => page.evaluate((visible) => (document.getElementById("top-view").style.visibility = visible ? "" : "hidden"), show);
        await showTopView(false);
        // Le sujet le plus proche touche souvent le bord du cadre, parfois sur un pixel de large : le repère, puis autour de
        // lui, puis le bord droit (une corbeille, en cadre couché) et le sol en bas, jusqu'à un endroit devant le promeneur.
        const inside = (value, start, length) => Math.min(start + length - 1, Math.max(start + 1, value));
        const centre = { x: marker.x + marker.width / 2, y: marker.y + marker.height / 2 };
        const spots = [[0, 0], [-4, 0], [0, -4], [4, 0], [0, 4]].map(([dx, dy]) => ({ x: centre.x + dx, y: centre.y + dy }));
        spots.push({ x: frame.x + frame.width, y: frame.y + 0.85 * frame.height }, { x: frame.x + 0.5 * frame.width, y: frame.y + frame.height });
        const tapSpot = (spot) => g.tap(inside(spot.x, frame.x, frame.width), inside(spot.y, frame.y, frame.height));
        let touched = null;
        let touchedAt = NaN;
        const same = (text) => /point touché · /.test(text) && Math.abs(lockedMetres(text) - touchedAt) < 0.35;
        for (const spot of spots) {
          await sceneTime(6.5);
          await tapSpot(spot);
          await waitBadge(/point touché · /, 30000);
          await page.waitForTimeout(1500);
          touched = await afText();
          touchedAt = /point touché · /.test(touched) ? lockedMetres(touched) : NaN;
          if (!(touchedAt < 9)) continue;
          // L'horloge avance : un toucher peut tomber sur ce qui bouge (le chien). L'endroit doit se lire à la même distance
          // à un autre instant, le promeneur toujours hors du cadre.
          await sceneTime(8);
          await page.waitForTimeout(1500);
          if (same(await afText())) break;
          touchedAt = NaN;
        }
        check(
          "sujet touché : un toucher sans visage garde le point touché",
          Boolean(before) && touchedAt < 9,
          `${before ?? "visage encore vu"} ; ${touched}`,
        );
        // Toutes les valeurs du bandeau pendant le même passage.
        await page.evaluate(() => {
          const badge = document.getElementById("af-badge");
          window.__badges = [badge.textContent];
          window.__badgeObserver = new MutationObserver(() => window.__badges.push(badge.textContent));
          window.__badgeObserver.observe(badge, { childList: true, characterData: true, subtree: true });
        });
        await sceneTime(4);
        await page.waitForTimeout(waited);
        const badges = [...new Set(await page.evaluate(() => {
          window.__badgeObserver.disconnect();
          return window.__badges;
        }))];
        const lost = badges.filter((text) => !same(text));
        check("sujet touché : un visage qui passe ailleurs ne prend pas la mise au point", lost.length === 0, (lost.length ? lost : badges).join(" ; "));
        // Un autre sujet à détecter oublie l'endroit touché : à 6,5 s, le promeneur hors du cadre, plus de « point touché ».
        await sceneTime(6.5);
        await setAf("continuous", "auto", "face");
        const forgotten = await waitBadge(/sujet le plus proche · /, 30000);
        check("sujet touché : un autre sujet à détecter oublie l'endroit touché", Boolean(forgotten), forgotten ?? (await afText()));
        await setAf("continuous", "auto", "faceEye");
        await showTopView(true);
        await page.click("#top-view-reset");
        const home = await waitBadge(/^Servo · Zone complète · œil · /, 30000);
        const homeAt = home ? lockedMetres(home) : NaN;
        check("sujet touché : « Retour au départ » ramène au visage du groupe", homeAt > 5.5 && homeAt < 7.5, home ?? (await afText()));
        // L'endroit touché d'où l'appareil est parti sort le plus souvent du cadre : l'oubli se voit depuis la place de départ,
        // avec « Aucun » (aucun visage détecté, ni l'œil du chien qui passe), sur un endroit touché qui reste dans le cadre.
        await setAf("continuous", "auto", "off");
        await sceneTime(6.5);
        await waitBadge(/sujet le plus proche · /, 30000);
        const startFrame = await page.locator("#frame").boundingBox();
        await showTopView(false);
        await g.tap(startFrame.x + startFrame.width / 2, startFrame.y + startFrame.height / 2);
        const kept = await waitBadge(/point touché · /, 30000);
        await showTopView(true);
        await page.click("#top-view-reset");
        const dropped = await waitBadge(/sujet le plus proche · /, 30000);
        check("sujet touché : « Retour au départ » oublie l'endroit touché", Boolean(kept) && Boolean(dropped), `${kept} ; ${dropped ?? (await afText())}`);
      },
    },
    {
      id: "suivi-chien",
      name: "suivi du chien (FMA-23)",
      simulator: true,
      // AF-C, zone automatique, détection des animaux.
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16, focusMode: "continuous", areaMode: "auto", detection: "animal" }),
      run: async () => {
        // Suivi du chien à découvert (FMA-23, version 0.3.66). L'appareil tourne vers la droite jusqu'à ce que le cadre
        // ne montre que la partie de la course du chien qu'aucun personnage ne cache : le bord gauche du cadre coupe
        // cette course (à 9 m, de x = −5 à 5 m, app/src/scene.ts) entre x = 1,9 et 3 m, puisque le groupe, à 6,5 m, ne
        // le cache qu'en deçà de x ≈ 1,45 m, et le bord droit la coupe au-delà de 5,9 m, pour que le chien fasse
        // demi-tour dans le cadre : ses yeux vont jusqu'à x ≈ 5,7 m, et leur sortie d'un instant compterait pour une
        // perte. Le lacet se déduit du champ que dessine la vue de dessus : il dépend du capteur, de la focale et du
        // sens du cadre, vertical sur le profil android. Un lacet fixe de 0,55 à 0,7 rad, calculé pour un capteur plein
        // format, avait cessé de convenir avec le capteur APS-C de la version 1.0.125 : le chien ne passait plus
        // qu'environ 0,6 s sur 5,7 dans le cadre vertical, et le contrôle échouait une fois sur deux (issue #276).
        // L'indicateur est noté à chaque changement, avec l'heure, pendant 60 s. Le chien y passe en séries de lectures
        // « œil » ou « visage », séparées par de longues séries « sujet le plus proche » quand il est hors du cadre (de
        // 4 à 4,6 s d'horloge de la scène, contre 1,1 à 1,7 s dans le cadre). Une perte du chien à découvert est une
        // série « sujet le plus proche » entre deux séries « œil » ou « visage », plus courte que la plus longue série
        // « œil » ou « visage » : à cadence constante, une sortie du cadre dure plus de trois fois plus longtemps.
        // Mesuré hors de la routine (serveur de développement, rendu logiciel, environ 3,3 images par seconde, même
        // lacet de 0,6 rad) : avant la correction, 13 pertes en 57 s d'horloge de la scène, et le chien détecté sur 46
        // des 86 images où son œil était à découvert et dans la zone couverte ; après, aucune perte en 60 s, 96 sur 96
        // (CHANGELOG.md, section 0.3.66). Le contrôle tolère une perte.
        // L'appareil est ramené ensuite à son lacet de départ.
        {
          const topClosed = !(await page.locator("#top-view-map").isVisible());
          if (topClosed) await page.click("#top-view-toggle");
          const readYaw = () =>
            page.evaluate(() => {
              const points = document.querySelector("#top-view-map .top-camera polygon")?.getAttribute("points");
              if (!points) return NaN;
              const [nose, left, right] = points.split(" ").map((point) => point.split(",").map(Number));
              return Math.atan2(nose[0] - (left[0] + right[0]) / 2, -(nose[1] - (left[1] + right[1]) / 2));
            });
          const box = await page.locator("#frame").boundingBox();
          // Glissés vers la droite (lacet croissant) ou vers la gauche, de longueur proportionnelle à l'écart qui reste
          // jusqu'au milieu de la fenêtre : 400 px par radian, au moins 8 px (au-delà du seuil d'un toucher, 6 px), au
          // plus 120 px : c'est l'inverse de ce qu'un glissé tourne, au doigt comme à la souris (0,30 rad au plus pour
          // 120 px, d'ordinaire : gestures, plus haut).
          const turnTo = async (low, high) => {
            let current = await readYaw();
            for (let i = 0; i < 30 && Number.isFinite(current) && !(current >= low && current <= high); i++) {
              const error = (low + high) / 2 - current;
              const length = Math.min(120, Math.max(8, Math.round(Math.abs(error) * 400)));
              const step = Math.sign(error);
              // Départ au centre du cadre, comme le glissé du contrôle d'après la rafale : sur le profil Android, un départ à
              // 60 px à droite du centre tombe sur la carte de la vue de dessus, dépliée pour lire le lacet, et le glissé ne
              // tourne pas l'appareil (CI du commit a3df28e ; vérifié hors de la routine sur un Pixel 7 émulé).
              const cx = box.x + box.width / 2;
              const cy = box.y + box.height / 2;
              await g.down(cx, cy);
              for (let k = 1; k <= 6; k++) await g.move(cx + (step * length * k) / 6, cy);
              await g.up();
              // La caméra tourne image par image (inertie, éteinte en une seconde environ) et la vue de dessus se
              // redessine toutes les 250 ms : relire toutes les 600 ms jusqu'à deux lectures égales.
              let previous = NaN;
              for (let k = 0; k < 20 && !(Math.abs(current - previous) < 1e-4); k++) {
                await page.waitForTimeout(600);
                previous = current;
                current = await readYaw();
              }
            }
            return current;
          };
          // Demi-angle du champ, en radians, lu sur le triangle de la vue de dessus : bord gauche, appareil, bord droit.
          const halfField = await page.evaluate(() => {
            const points = document.querySelector("#top-view-map .top-field polygon")?.getAttribute("points");
            if (!points) return NaN;
            const [left, eye, right] = points.split(" ").map((point) => point.split(",").map(Number));
            const angle = (edge) => Math.atan2(edge[0] - eye[0], -(edge[1] - eye[1]));
            return (angle(right) - angle(left)) / 2;
          });
          const dogDepth = 9;
          const toward = (x) => Math.atan(x / dogDepth);
          const yawLow = Math.max(toward(1.9) + halfField, toward(5.9) - halfField);
          const yawHigh = toward(3) + halfField;
          const yawStart = await readYaw();
          const yawDog = await turnTo(yawLow, yawHigh);
          await page.evaluate(() => {
            window.routineBadges = [];
            const badge = document.getElementById("af-badge");
            const note = () => window.routineBadges.push({ at: performance.now(), text: badge.textContent });
            note();
            window.routineBadgeObserver = new MutationObserver(note);
            window.routineBadgeObserver.observe(badge, { childList: true, characterData: true, subtree: true });
          });
          await page.waitForTimeout(60000);
          const badges = await page.evaluate(() => {
            window.routineBadgeObserver.disconnect();
            return window.routineBadges;
          });
          // Séries : [vu, durée en ms], la dernière, en cours, exclue.
          const runs = [];
          for (let i = 0; i + 1 < badges.length; i++) {
            const seen = /· (œil|visage) ·/.test(badges[i].text);
            const duration = badges[i + 1].at - badges[i].at;
            if (runs.length && runs[runs.length - 1][0] === seen) runs[runs.length - 1][1] += duration;
            else runs.push([seen, duration]);
          }
          const longestSeen = Math.max(0, ...runs.filter((r) => r[0]).map((r) => r[1]));
          const passes = runs.filter((r) => r[0]).length;
          const losses = runs.filter((r, i) => !r[0] && i > 0 && i + 1 < runs.length && r[1] < longestSeen).length;
          // Garde contre un faux vert : un chien vu un instant à l'entrée de chaque passage, puis perdu jusqu'à la sortie,
          // ne compte aucune perte. Dans le cadre pendant 1,1 à 1,7 s d'horloge sur un aller-retour de 5,7 s, il doit être
          // vu, dans la plus longue série, au moins 0,15 fois la plus longue série « perdu » (de 0,25 à 0,4 attendu).
          const longestLost = Math.max(0, ...runs.filter((r) => !r[0]).map((r) => r[1]));
          const yawBack = await turnTo(yawStart - 0.03, yawStart + 0.03);
          if (topClosed) await page.click("#top-view-toggle");
          check(
            "détection des animaux : le chien à découvert n'est pas lâché (FMA-23)",
            yawDog >= yawLow && yawDog <= yawHigh && passes >= 2 && losses <= 1 && longestSeen >= 0.15 * longestLost && Math.abs(yawBack - yawStart) <= 0.03,
            `lacet ${yawDog.toFixed(3)} rad (attendu de ${yawLow.toFixed(3)} à ${yawHigh.toFixed(3)}, demi-champ de ${halfField.toFixed(3)}) ; ${passes} série(s) « œil » ou « visage », la plus longue de ${(longestSeen / 1000).toFixed(1)} s (plus longue série « perdu » : ${(longestLost / 1000).toFixed(1)} s) ; ${losses} perte(s) à découvert ; séries : ${runs.map((r) => `${r[0] ? "vu" : "perdu"} ${(r[1] / 1000).toFixed(1)} s`).join(", ")} ; lacet ramené à ${yawBack.toFixed(3)} rad (départ ${yawStart.toFixed(3)})`,
          );
        }
      },
    },
    {
      id: "af",
      name: "AF-S, zone L et AF-C",
      simulator: true,
      // AF-C en zone automatique, d'où la fenêtre « Mise au point » remet AF-S et point sélectif, comme à la fin de
      // l'étape « suivi du chien » dans le parcours d'une seule traite.
      // Au 35 mm depuis la version 1.0.125 : au 50 mm, le capteur APS-C du boîtier unique coupe le groupe aux genoux, et le
      // bas du cadre tombait sur les jambes de Sophia, pas sur le sol (zone L à 6,5 m, point sélectif à 6,6 m, essai de
      // la version 1.0.125).
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16, focusMode: "continuous", areaMode: "auto", focalIndex: s0.focalIndex - 1 }),
      run: async () => {
        // Mise au point. Le bas du cadre montre le sol, proche ; relever l'appareil y amène le sol lointain ou le
        // fond. Les personnages bougent : en AF-C, on attend que la distance change, au plus 15 s.
        await setAf("single", "point");
        // AF-S et point sélectif sont le dernier réglage que la routine a fait dans la fenêtre « Mise au point » : ce
        // contrôle prouve que la fenêtre remet ce mode, pas le réglage de départ, contrôlé après le chargement (INT-05).
        const startText = await afText();
        check("mise au point : retour à One-Shot et 1 collimateur", /^One-Shot · 1 collimateur · /.test(startText), startText);
        const frameBox = await page.locator("#frame").boundingBox();
        const tapLow = async (previous) => {
          await g.tap(frameBox.x + frameBox.width / 2, frameBox.y + 0.92 * frameBox.height);
          await page
            .waitForFunction(
              (before) => {
                const text = document.getElementById("af-badge").textContent;
                return document.getElementById("focus-marker").classList.contains("locked") && text !== before;
              },
              previous,
              { timeout: 30000 },
            )
            .catch(() => undefined);
          return afText();
        };
        const pointText = await tapLow(startText);
        const pointAt = lockedMetres(pointText);
        check("One-Shot : toucher le viseur verrouille la distance", /^One-Shot · 1 collimateur · verrouillée à /.test(pointText), pointText);
        await setAf("single", "wideL");
        const lockedText = await tapLow(await afText());
        const lockedAt = lockedMetres(lockedText);
        check(
          "« Élargir zone AF : autour » : sujet le plus proche de la zone",
          /^One-Shot · Élargir autour · verrouillée à /.test(lockedText) && lockedAt < pointAt - 0.1,
          `${lockedText} ; point sélectif : ${pointText}`,
        );
        const cx = frameBox.x + frameBox.width / 2;
        const cy = frameBox.y + frameBox.height / 2;
        // Inclinaison de l'appareil, lue par l'accès de la routine avant les glissés et après chacun, son élan éteint
        // (version 0.4.19 : jusque-là non lue, l'inertie de Babylon.js la laissant varier, et la zone visait tantôt un
        // sujet, tantôt le fond). Glissés de 150 px vers le haut, comme avant, jusqu'à un tangage d'au moins 0,55 rad
        // vers le haut (butée à 0,7 rad, app/src/scene.ts), vingt au plus : depuis le départ (0,060 rad vers le bas),
        // deux ou trois suffisent d'ordinaire (0,375 rad chacun, moins dans la CI : gestures, plus haut).
        const pitchBefore = (await settledPose()).pitch;
        let tilt = { pitch: pitchBefore, turning: 0 };
        let tiltDrags = 0;
        while (tiltDrags < 20 && tilt.pitch > -0.55) {
          await g.down(cx, cy);
          for (let i = 1; i <= 10; i++) await g.move(cx, cy - 15 * i);
          await g.up();
          tiltDrags++;
          tilt = await settledPose();
        }
        await page.waitForTimeout(2500);
        const tiltedText = await afText();
        check(
          "AF-S : distance gardée en relevant l'appareil",
          tiltedText === lockedText && tilt.pitch <= -0.55,
          `${tiltedText} ; appareil relevé de ${pitchBefore.toFixed(3)} à ${tilt.pitch.toFixed(3)} rad (tangage, positif vers le bas) en ${tiltDrags} glissé(s) de 150 px${tilt.turning > 0 ? ", encore en mouvement après 10 s" : ""}`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-af-s.png`), timeout: 120000 });
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (withPhoto) {
          // Glissé sur le viseur pendant le calcul de cette photo (COD-01, version 0.3.63). Pendant le calcul, la caméra
          // n'a plus de commandes ; à la reprise, elles sont rattachées sans rien de ce que le geste a pu accumuler, et un
          // bouton resté enfoncé ne la tourne plus tant qu'il n'est pas relâché puis enfoncé de nouveau. Le pointeur est
          // enfoncé au centre du viseur une fois le calcul commencé, déplacé vers la gauche (2 px toutes les 100 ms, 100 px
          // au plus), puis, l'écran de revue ouvert, cinq fois de 8 px encore, bouton tenu, avant d'être relâché.
          // L'orientation de l'appareil est lue sur la vue de dessus, dépliée le temps du contrôle sur les petits écrans.
          // Avant la correction, la caméra, qui avait capturé le pointeur à l'appui, tournait avec ces derniers
          // déplacements, même sous l'écran de revue : le contrôle échoue sur ce site-là. Il réussit aussi quand les
          // commandes ne sont jamais rattachées après le calcul : le contrôle d'après la rafale, plus bas, le voit et le
          // nomme ; sur une copie sans le rattachement, « AF-C : la distance suit la zone » échoue aussi, sans nommer la
          // cause (l'appareil relevé plus haut ne tourne plus quand une photo a été prise avant lui sur la même page, dans
          // les étapes « photo et écran de revue » ou « défis »).
          // Il ne voit pas la surimpression dans la photo elle-même (rendus de la photo sans mise à jour de la caméra) :
          // il faudrait lire la caméra à chaque rendu, ce que le site construit n'expose pas.
          if (topCollapsed) await page.click("#top-view-toggle");
          const yawBefore = await yaw();
          await page.evaluate(() => {
            window.routinePress = null;
            document.getElementById("scene").addEventListener("pointerdown", () => (window.routinePress = !document.getElementById("progress").hidden), { once: true });
          });
          await g.tapElement("#shutter-button");
          await page.waitForFunction(() => !document.getElementById("progress").hidden, null, { polling: 20, timeout: 60000 });
          await g.down(cx, cy);
          const reviewOpen = () => page.evaluate(() => !document.getElementById("review").hidden && document.getElementById("progress").hidden);
          let dragged = 0;
          for (let i = 0; i < 3000 && !(await reviewOpen()); i++) {
            if (dragged < 100) {
              dragged += 2;
              await g.move(cx - dragged, cy);
            }
            await page.waitForTimeout(100);
          }
          const duringCompute = dragged;
          for (let i = 0; i < 5; i++) {
            dragged += 8;
            await g.move(cx - dragged, cy);
          }
          await g.up();
          const caption = await page.evaluate(() => document.getElementById("review-caption").textContent);
          const m = /One-Shot · Élargir autour · mise au point verrouillée à (\d+[,.]\d)\u00a0m/.exec(caption);
          check("AF-S : la photo garde la distance verrouillée", Boolean(m) && Number(m[1].replace(",", ".")) === lockedAt, caption);
          await page.click("#review-back");
          await page.waitForTimeout(1500);
          const yawAfter = await yaw();
          if (topCollapsed) await page.click("#top-view-toggle");
          const pressed = await page.evaluate(() => window.routinePress);
          check(
            "photo : glissé sur le viseur pendant le calcul, viseur inchangé à la reprise (COD-01)",
            pressed === true && Number.isFinite(yawBefore) && Math.abs(yawAfter - yawBefore) < 1e-4,
            `pointeur enfoncé sur le viseur ${pressed === true ? "pendant le calcul" : pressed === false ? "après le calcul" : "jamais (appui non reçu)"}, déplacé de ${duringCompute} px pendant le calcul et de ${dragged - duringCompute} px l'écran de revue ouvert ; orientation de l'appareil (vue de dessus) : ${yawBefore.toFixed(5)} rad avant, ${yawAfter.toFixed(5)} rad après, écart de ${(yawAfter - yawBefore).toFixed(5)} rad`,
          );
        }
        await setAf("continuous", "wideL");
        const followed = await page
          .waitForFunction(
            (locked) => {
              const text = document.getElementById("af-badge").textContent;
              const m = /^Servo · Élargir autour · (\d+[,.]\d)\sm/.exec(text);
              // Seuil de 0,2 m (deux pas d'affichage). Depuis la version 0.3.34, la zone large est rognée à la zone couverte
              // par l'autofocus : la distance verrouillée vaut 5,8 m au lieu de 5,4 m, et l'écart avec la mesure en AF-C
              // après avoir relevé l'appareil (6,2 à 6,5 m dans les routines) n'est plus que de 0,5 à 0,7 m.
              return Boolean(m) && Math.abs(Number(m[1].replace(",", ".")) - locked) > 0.2;
            },
            lockedAt,
            { timeout: 15000 },
          )
          .then(() => true)
          .catch(() => false);
        const afterText = await afText();
        const afterAt = lockedMetres(afterText);
        const aimed = afterAt >= 499.9 ? "le fond (sphère de la photo à 360°, à 500 m)" : Number.isFinite(afterAt) ? `ce qui est à ${afterText.split(" · ").pop()}` : "?";
        check("AF-C : la distance suit la zone", followed, `${afterText} ; avant : ${lockedText} ; appareil relevé à ${tilt.pitch.toFixed(3)} rad, la zone vise ${aimed}`);
      },
    },
    {
      id: "collimateurs",
      name: "collimateurs",
      simulator: true,
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16 }),
      run: async () => {
        // Collimateurs (MAP-06) : la couverture de l'AF du boîtier simulé, le Canon EOS R50 : « Positions
        // sélectionnables pour le collimateur AF », « Horizontal : environ 90 %, vertical : environ 100 % » (manuel en
        // français, « Caractéristiques techniques »). Un toucher dans le coin haut droit du cadre (l'indicateur
        // d'équilibre occupe le coin haut gauche), en (99 % ; 1 %), est ramené au bord de la zone couverte. En cadre
        // vertical (profil Android), grand et petit côtés du capteur sont échangés. Un seul boîtier depuis la version
        // 1.0.125 (le Nikon Z 6 et le Sony A6000 avaient 90 % × 90 %).
        await setAf("continuous", "point");
        // Le cadre est mesuré ici, pas repris de plus haut : sa taille peut changer avec le mode AF. Sur le profil
        // iPhone, avec une police plus large que celle de la machine de Claude (DejaVu Sans, celle de la CI), l'aide
        // de la mise au point prend une ligne de plus en AF-S et le viseur perd 16 pixels de haut (premier passage de
        // la routine dans la CI, 12 novembre 2026, reproduit ensuite avec cette police).
        await page.waitForTimeout(500);
        const checkBodyCoverage = async (label, long, short) => {
          const box = await page.locator("#frame").boundingBox();
          await g.tap(box.x + 0.99 * box.width, box.y + 0.01 * box.height);
          await page.waitForTimeout(500);
          const zone = await page.locator("#af-coverage").boundingBox();
          const mark = await page.locator("#focus-marker").boundingBox();
          const got = mark
            ? { x: (mark.x + mark.width / 2 - box.x) / box.width, y: (mark.y + mark.height / 2 - box.y) / box.height }
            : { x: NaN, y: NaN };
          const share = zone ? { x: zone.width / box.width, y: zone.height / box.height } : { x: NaN, y: NaN };
          const vertical = box.height > box.width;
          const w = vertical ? short : long;
          const h = vertical ? long : short;
          const expected = { x: Math.min(0.99, 1 - (1 - w) / 2), y: Math.max(0.01, (1 - h) / 2), w, h };
          check(
            label,
            Math.abs(got.x - expected.x) < 0.01 && Math.abs(got.y - expected.y) < 0.01 && Math.abs(share.x - expected.w) < 0.01 && Math.abs(share.y - expected.h) < 0.01,
            `cadre ${vertical ? "vertical" : "horizontal"} ; repère à ${(got.x * 100).toFixed(1)} % × ${(got.y * 100).toFixed(1)} % ; zone couverte ${(share.x * 100).toFixed(1)} % × ${(share.y * 100).toFixed(1)} %`,
          );
        };
        await checkBodyCoverage("collimateurs : point ramené dans la zone couverte du Canon EOS R50 (90 % × 100 %)", 0.9, 1);
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-collimateurs.png`), timeout: 120000 });
        // EOS R50 en zone automatique : « sélection automatique », « Horizontal : environ 100 %, vertical : environ
        // 100 % » (même page). La zone tracée suit le mode de zone : 100 % × 100 % en zone automatique, puis de nouveau
        // 90 % × 100 % en point sélectif, sans autre geste que le changement de mode (version 0.3.80). Le point la suit
        // aussi : en zone automatique sans détection, un toucher en (99 % ; 1 %) reste où il est touché (« point
        // touché ») ; revenu en point sélectif, il est ramené dans la zone, à 95 % × 1 % en cadre horizontal et 99 % × 5 %
        // en cadre vertical (relecture de la version 0.3.80, constat C2). La détection est ensuite remise à « faceEye »,
        // celle d'avant ce passage.
        const coverageShareNow = async () => {
          const box = await page.locator("#frame").boundingBox();
          const zone = await page.locator("#af-coverage").boundingBox();
          return {
            vertical: box.height > box.width,
            x: zone ? zone.width / box.width : NaN,
            y: zone ? zone.height / box.height : NaN,
          };
        };
        const markerShareNow = async () => {
          const box = await page.locator("#frame").boundingBox();
          const mark = await page.locator("#focus-marker").boundingBox();
          return mark
            ? { x: (mark.x + mark.width / 2 - box.x) / box.width, y: (mark.y + mark.height / 2 - box.y) / box.height }
            : { x: NaN, y: NaN };
        };
        await setAf("continuous", "auto", "off");
        await page.waitForTimeout(500);
        const autoShare = await coverageShareNow();
        check(
          "collimateurs : couverture du Canon EOS R50 en zone automatique (100 % × 100 %)",
          Math.abs(autoShare.x - 1) < 0.01 && Math.abs(autoShare.y - 1) < 0.01,
          `cadre ${autoShare.vertical ? "vertical" : "horizontal"} ; zone couverte ${(autoShare.x * 100).toFixed(1)} % × ${(autoShare.y * 100).toFixed(1)} %`,
        );
        const autoBox = await page.locator("#frame").boundingBox();
        await g.tap(autoBox.x + 0.99 * autoBox.width, autoBox.y + 0.01 * autoBox.height);
        const autoTouched = await waitBadge(/point touché/, 30000);
        await page.waitForTimeout(500);
        const autoMark = await markerShareNow();
        check(
          "collimateurs : Canon EOS R50 en zone automatique, toucher gardé à 99 % × 1 %",
          autoTouched !== null && Math.abs(autoMark.x - 0.99) < 0.01 && Math.abs(autoMark.y - 0.01) < 0.01,
          `${autoTouched ?? await afText()} ; repère à ${(autoMark.x * 100).toFixed(1)} % × ${(autoMark.y * 100).toFixed(1)} %`,
        );
        await setAf("continuous", "point");
        await page.waitForTimeout(500);
        const pointShare = await coverageShareNow();
        const pointMark = await markerShareNow();
        const pointW = pointShare.vertical ? 1 : 0.9;
        const pointH = pointShare.vertical ? 0.9 : 1;
        const pointBack = pointShare.vertical ? { x: 0.99, y: 0.05 } : { x: 0.95, y: 0.01 };
        check(
          "collimateurs : Canon EOS R50 revenu en point sélectif (90 % × 100 %), point ramené dans la zone",
          Math.abs(pointShare.x - pointW) < 0.01 && Math.abs(pointShare.y - pointH) < 0.01 && Math.abs(pointMark.x - pointBack.x) < 0.01 && Math.abs(pointMark.y - pointBack.y) < 0.01,
          `cadre ${pointShare.vertical ? "vertical" : "horizontal"} ; zone couverte ${(pointShare.x * 100).toFixed(1)} % × ${(pointShare.y * 100).toFixed(1)} % ; repère à ${(pointMark.x * 100).toFixed(1)} % × ${(pointMark.y * 100).toFixed(1)} %`,
        );
        await setAf("continuous", "auto", "faceEye");
        await setAf("continuous", "point");
        const centreBox = await page.locator("#frame").boundingBox();
        await g.tap(centreBox.x + centreBox.width / 2, centreBox.y + centreBox.height / 2);
      },
    },
    {
      id: "repere-rotation",
      name: "repère après une rotation",
      simulator: true,
      // Detection off: the target is the point touched, far from the centre, where a place kept in the canvas would show.
      start: () => ({ previewDepthOfField: false, focusMode: "single", areaMode: "auto", detection: "off" }),
      run: async () => {
        const upright = page.viewportSize();
        // Turned: a phone's sides swapped; on a computer, a window taller than wide, above the 700 px of a small screen.
        const turned = upright.width < 700 ? { width: upright.height, height: upright.width } : { width: 760, height: 1200 };
        // Place of the marker from the centre of the frame, in long sides of the frame: that of a direction, whatever the canvas.
        const read = () =>
          page.evaluate(() => {
            const f = document.getElementById("frame").getBoundingClientRect();
            const marker = document.getElementById("focus-marker");
            const m = marker.getBoundingClientRect();
            const b = document.getElementById("af-badge").getBoundingClientRect();
            const main = document.querySelector("main").getBoundingClientRect();
            const long = Math.max(f.width, f.height);
            return {
              tall: f.height > f.width,
              long,
              x: (m.x + m.width / 2 - f.x - f.width / 2) / long,
              y: (m.y + m.height / 2 - f.y - f.height / 2) / long,
              hidden: marker.hidden,
              text: document.getElementById("af-badge").textContent,
              badgeIn: b.width > 0 && b.left >= main.left - 1 && b.right <= main.right + 1 && b.top >= main.top - 1 && b.bottom <= main.bottom + 1,
            };
          });
        const same = (a, b, scale) => !b.hidden && Math.hypot(b.x - a.x * scale, b.y - a.y * scale) * b.long <= 2;
        const describe = (r) => `${r.tall ? "vertical" : "horizontal"}, repère ${r.hidden ? "masqué" : `à ${r.x.toFixed(4)} ; ${r.y.toFixed(4)}`}, « ${r.text} »`;
        const box = await page.locator("#frame").boundingBox();
        await g.tap(box.x + 0.8 * box.width, box.y + 0.25 * box.height);
        const locked = await waitBadge(/point touché · verrouillée à/, 30000);
        const before = await read();
        check("repère en AF-S : point touché verrouillé", locked !== null && !before.hidden, describe(before));
        let after;
        try {
          await page.setViewportSize(turned);
          await framePlaced(page);
          after = await read();
        } finally {
          await page.setViewportSize(upright);
          await framePlaced(page);
        }
        check(
          "repère en AF-S : toujours sur ce qui est mis au point après une rotation, distance gardée (issue #299)",
          // On the emulated iPhone the viewfinder is wider than tall both ways: the frame only changes size there.
          (after.tall !== before.tall || name === "iphone") && same(before, after, 1) && after.text === before.text,
          `avant : ${describe(before)} ; après : ${describe(after)}`,
        );
        check("rotation : pastille de mise au point entière dans le viseur", after.badgeIn, `fenêtre de ${turned.width} × ${turned.height}`);
        // Magnifier, centred on the point touched: the marker is in the middle. Then no magnifier again.
        const loupe = page.locator("#loupe-button");
        await loupe.click();
        await page.waitForTimeout(1000);
        const magnified = await read();
        check("repère en AF-S : au milieu de la loupe, centrée sur le point touché", !magnified.hidden && Math.hypot(magnified.x, magnified.y) * magnified.long <= 2, describe(magnified));
        for (let i = 0; i < 3 && (await loupe.getAttribute("aria-pressed")) === "true"; i++) await loupe.click();
        await turnDial(page, "focal", 1, g.touch ? "touch" : "pointer");
        await page.waitForTimeout(1000);
        const longer = await read();
        check("repère en AF-S : suit ce qui est mis au point de 50 à 70 mm", same(before, longer, 70 / 50), `50 mm : ${describe(before)} ; 70 mm : ${describe(longer)}`);
        // At 200 mm the point leaves the frame.
        for (let i = 0; i < 10; i++) await turnDial(page, "focal", 1, "script");
        await page.waitForTimeout(1000);
        const out = await read();
        check("repère en AF-S : masqué quand ce qui est mis au point sort du cadre", out.hidden, describe(out));
      },
    },
    {
      id: "repere-recadrage",
      name: "repère après un recadrage",
      simulator: true,
      // Detection off for the marker: the target is the point touched, which nothing moves. Then the dog's eye.
      start: () => ({ previewDepthOfField: false, focusMode: "single", areaMode: "auto", detection: "off" }),
      run: async () => {
        const frame = await page.locator("#frame").boundingBox();
        // Place of the marker from the centre of the frame, in long sides of the frame, and the text of the badge.
        const read = () =>
          page.evaluate(() => {
            const f = document.getElementById("frame").getBoundingClientRect();
            const marker = document.getElementById("focus-marker");
            const m = marker.getBoundingClientRect();
            const long = Math.max(f.width, f.height);
            return {
              long,
              x: (m.x + m.width / 2 - f.x - f.width / 2) / long,
              y: (m.y + m.height / 2 - f.y - f.height / 2) / long,
              hidden: marker.hidden,
              text: document.getElementById("af-badge").textContent,
            };
          });
        const describe = (r) => `repère ${r.hidden ? "masqué" : `à ${r.x.toFixed(4)} ; ${r.y.toFixed(4)}`}, « ${r.text} »`;
        // Long side of the sensor, as a tangent of the half field at 50 mm: 22.3 / 50 (APS-C, app/src/camera/bodies.ts).
        const LONG = 22.3 / 50;
        // Where a fixed point, seen at `from` with the camera turned as `was`, shows once it is turned as `now`: its
        // direction in the scene, yaw over pitch (Babylon.js, pitch positive downwards), then back in the new frame.
        const placeAt = (from, was, now) => {
          let [x, y, z] = [from.x * LONG, -from.y * LONG, 1];
          [y, z] = [y * Math.cos(was.pitch) - z * Math.sin(was.pitch), y * Math.sin(was.pitch) + z * Math.cos(was.pitch)];
          [x, z] = [x * Math.cos(was.yaw) + z * Math.sin(was.yaw), z * Math.cos(was.yaw) - x * Math.sin(was.yaw)];
          [x, z] = [x * Math.cos(now.yaw) - z * Math.sin(now.yaw), x * Math.sin(now.yaw) + z * Math.cos(now.yaw)];
          [y, z] = [y * Math.cos(now.pitch) + z * Math.sin(now.pitch), z * Math.cos(now.pitch) - y * Math.sin(now.pitch)];
          return { x: x / z / LONG, y: -y / z / LONG };
        };
        const onPlace = (r, place) => !r.hidden && Math.hypot(r.x - place.x, r.y - place.y) * r.long <= 2;
        const cx = frame.x + frame.width / 2;
        const cy = frame.y + frame.height / 2;
        const drag = async (dx) => {
          await g.down(cx, cy);
          for (let i = 1; i <= 10; i++) await g.move(cx + (dx * i) / 10, cy);
          await g.up();
          return settledPose();
        };
        // Drags until the yaw passes the test, ten at most; returns the settled orientation.
        const turnUntil = async (dx, done) => {
          let turned = await settledPose();
          for (let n = 0; n < 10 && !done(turned.yaw); n++) turned = await drag(dx);
          return turned;
        };

        await g.tap(frame.x + 0.5 * frame.width, frame.y + 0.25 * frame.height);
        const locked = await waitBadge(/point touché · verrouillée à/, 30000);
        const from = await settledPose();
        const before = await read();
        check("recadrage : point touché verrouillé en AF-S", locked !== null && !before.hidden, describe(before));

        const turned = await drag(40);
        const after = await read();
        const place = placeAt(before, from, turned);
        check(
          "recadrage : le repère reste à l'endroit mis au point, distance gardée (issue #282)",
          Math.abs(turned.yaw - from.yaw) > 0.03 && onPlace(after, place) && after.text === before.text,
          `${poseText(from)} puis ${poseText(turned)} ; attendu à ${place.x.toFixed(4)} ; ${place.y.toFixed(4)}, ${describe(after)}`,
        );

        const far = await turnUntil(120, (yaw) => yaw > from.yaw + 0.35);
        const out = await read();
        check("recadrage : repère masqué quand l'endroit mis au point sort du cadre", far.yaw > from.yaw + 0.35 && out.hidden, `${poseText(far)} ; ${describe(out)}`);
        // Back by shorter drags: past the start, the place would leave a portrait frame, whose half field is 0.15 rad across.
        const back = await turnUntil(-60, (yaw) => yaw < from.yaw + 0.1);
        const seen = await read();
        const again = placeAt(before, from, back);
        check(
          "recadrage : revenu dans le cadre, le repère est à l'endroit mis au point",
          onPlace(seen, again),
          `${poseText(back)} ; attendu à ${again.x.toFixed(4)} ; ${again.y.toFixed(4)}, ${describe(seen)}`,
        );

        // The dog held, then turned away from its whole run: it ends at 0.57 rad, plus 0.22 rad of half field.
        await setAf("continuous", "auto", "animal");
        const held = await holdDetected();
        const named = await balanceLine("balance-motion", /chien\u00a0: /);
        const away = await turnUntil(120, (yaw) => yaw > 0.85);
        const still = await balanceLine("balance-motion", /sujet visé immobile/);
        // 10 s, more than the dog's way there and back (5.7 s).
        const lines = [];
        for (let i = 0; i < 40; i++) {
          lines.push(await page.evaluate(() => document.getElementById("balance-motion").textContent));
          await page.waitForTimeout(250);
        }
        const dogLine = lines.find((line) => /chien/.test(line));
        check(
          "indicateur : le chien tenu en AF-S n'est plus nommé une fois hors du cadre",
          held !== null && named !== null && away.yaw > 0.85 && still !== null && !dogLine,
          `${held ?? "chien non gardé"} ; avant : ${named ?? "chien non nommé"} ; ${poseText(away)} : ${dogLine ?? lines[lines.length - 1]}`,
        );

        // Comme à la fin de « repère après une rotation » : un toucher au centre.
        await g.tap(cx, cy);
      },
    },
    {
      id: "rafale",
      name: "rafale",
      simulator: true,
      photo: true,
      // AF-C, comme à la fin de l'étape « collimateurs », en zone automatique avec la détection des yeux, et indicateur
      // d'équilibre coupé, pour la ligne « bruit » du bulletin (Sujet 50, version 0.4.20) : en AF-C, la mise au point est
      // refaite à chaque vue, sur l'œil de Sophia, que son animation, menée par l'horloge de la scène (app/src/scene.ts),
      // déplace d'une vue à l'autre ; chaque vue mesure son bruit à l'œil de son instant, sur sa photo. Jusqu'à la version
      // 0.4.19, l'étape jouait la rafale en point sélectif.
      start: (s0) => ({
        autoIso: false,
        previewDepthOfField: false,
        previewBalance: false,
        iso: s0.iso + 18,
        shutter: s0.shutter + 16,
        focusMode: "continuous",
        areaMode: "auto",
        detection: "faceEye",
      }),
      run: async () => {
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        // L'œil détecté avant l'appui, comme dans l'étape « défis ».
        await page
          .waitForFunction(() => /^Servo · Zone complète · œil · /.test(document.getElementById("af-badge").textContent), null, { timeout: 30000 })
          .catch(() => undefined);
        // Rafale : « Prise de vue en rafale à faible vitesse », 3 vues par seconde (EOS R50, version 1.0.126 ; Continu L
        // du Z 6 à 5 vues par seconde avant). En rendu logiciel, l'horloge de la scène avance moins vite que
        // le temps réel (100 ms au plus par image) : le déclencheur est relâché quand le bouton annonce au moins
        // deux vues, et non au bout d'une durée fixe (une seconde ne suffisait pas sur les profils mobiles).
        await openSetting(page, "release");
        await page.check('#release-dialog input[name="release"][value="cl"]');
        await page.click("#release-close");
        const shutterBox = await page.locator("#shutter-button").boundingBox();
        await g.down(shutterBox.x + shutterBox.width / 2, shutterBox.y + shutterBox.height / 2);
        await page.waitForFunction(() => /Rafale\u00a0: ([2-9]|\d\d) vues/.test(document.getElementById("shutter-button").textContent), null, { timeout: 60000 });
        await g.up();
        await page.waitForFunction(() => !document.getElementById("review").hidden && !document.getElementById("review-series").hidden, null, { timeout: 300000 });
        const first = await page.evaluate(() => ({ count: document.getElementById("review-count").textContent, caption: document.getElementById("review-caption").textContent }));
        const firstNoise = await bulletinNoise();
        const eyeCaption = / · Servo · Zone complète · œil · /;
        await page.click("#review-next");
        const second = await page.evaluate(() => document.getElementById("review-caption").textContent);
        const secondNoise = await bulletinNoise();
        check(
          "rafale : série de vues espacées de 1/3 s",
          /^Vue 1\/[2-9]\d* · \+0,00\u00a0s · /.test(first.caption) && /^Vue 2\/\d+ · \+0,33\u00a0s · /.test(second),
          `${first.count} ; ${first.caption.slice(0, 60)} | ${second.slice(0, 60)}`,
        );
        // Une ligne « bruit » par vue, mesurée sur sa photo, l'indicateur d'équilibre coupé (Sujet 50, version 0.4.20) :
        // avant, la ligne était la dernière lecture de l'indicateur, prise une fois pour la série, et absente quand il est
        // coupé. La légende de chaque vue nomme l'œil, les deux points visés diffèrent, chaque valeur se relit sur la photo
        // de sa vue, et les deux valeurs diffèrent, l'œil visé ayant bougé entre elles.
        const viewLine = (n) => noiseLine.test(n.text) && noiseOnPhoto(n);
        check(
          "rafale, indicateur d'équilibre coupé : une ligne « bruit » par vue, à l'œil visé de la vue, sa valeur relue sur sa photo, deux valeurs différentes",
          viewLine(firstNoise) &&
            viewLine(secondNoise) &&
            eyeCaption.test(first.caption) &&
            eyeCaption.test(second) &&
            firstNoise.point !== secondNoise.point &&
            firstNoise.value !== secondNoise.value,
          `vue 1 : ${noiseDetail(firstNoise)} | vue 2 : ${noiseDetail(secondNoise)} | légendes : ${eyeCaption.test(first.caption) ? "œil" : "pas d'œil"}, ${eyeCaption.test(second) ? "œil" : "pas d'œil"}`,
        );
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-rafale.png`), timeout: 120000 });
        await page.click("#review-back");
        await openSetting(page, "release");
        await page.check('#release-dialog input[name="release"][value="single"]');
        await page.click("#release-close");
        // Viseur de nouveau commandé après les calculs (relecture de la version 0.3.63, constat C-2) : après la rafale,
        // plusieurs calculs de suite, un glissé de 120 px sur le viseur, relâché, doit tourner l'appareil de 0,15 à
        // 0,40 rad, lu sur la vue de dessus (dépliée le temps du contrôle sur les petits écrans), une fois l'élan éteint :
        // 0,30 rad à une cadence régulière, moins dans la CI (gestures, plus haut), au doigt comme à la souris (issue
        // #310 ; 0,06 à 0,07 rad au doigt avant elle) ; la valeur exacte est essayée par app/tests/cameraInputs.test.ts.
        // L'orientation est d'abord relue toutes les 250 ms, 10 s au plus, jusqu'au début de la rotation : une image peut être lente.
        const dragBox = await page.locator("#frame").boundingBox();
        const dx = dragBox.x + dragBox.width / 2;
        const dy = dragBox.y + dragBox.height / 2;
        if (topCollapsed) await page.click("#top-view-toggle");
        const yawRest = await yaw();
        // Un seul glissé, au doigt comme à la souris : un défaut qui perdrait le premier glissé après le calcul doit
        // faire échouer le contrôle (contrôle final de la version 0.4.19, C1).
        await g.down(dx, dy);
        for (let i = 1; i <= 10; i++) await g.move(dx + 12 * i, dy);
        await g.up();
        let yawDragged = yawRest;
        for (let i = 0; i < 40 && !(Math.abs(yawDragged - yawRest) > 0.01); i++) {
          await page.waitForTimeout(250);
          yawDragged = await yaw();
        }
        await settledPose();
        await page.waitForTimeout(600); // la vue de dessus se redessine toutes les 250 ms
        yawDragged = await yaw();
        if (topCollapsed) await page.click("#top-view-toggle");
        check(
          "après la rafale : un glissé sur le viseur tourne l'appareil, au doigt comme à la souris (commandes rattachées après le calcul)",
          yawDragged - yawRest > 0.15 && yawDragged - yawRest < 0.4,
          `glissé de 120 px sur le viseur ; orientation de l'appareil (vue de dessus) : ${yawRest.toFixed(5)} rad avant, ${yawDragged.toFixed(5)} rad après, écart de ${(yawDragged - yawRest).toFixed(5)} rad`,
        );
      },
    },
    {
      id: "focus-clavier",
      name: "focus au clavier pendant un calcul",
      simulator: true,
      photo: true,
      // Issue #308 : le panneau et la case « Sur trépied » sont grisés pendant un calcul, et tout le compte du retardateur
      // dans le défi SIT-28 ; l'élément qui avait le focus le perdait, et il tombait sur la page. Seul « Déclencher », au
      // départ d'un calcul, était suivi (version 0.4.7). f/22 sans aperçu : une photo rapide à calculer. Compte de 10 s : en
      // rendu logiciel, celui de 2 s pouvait finir avant que le script ait déplacé le focus et l'ait relu.
      start: () => ({ exposureMode: "A", autoIso: true, aperture: 24, release: "timer", timerDelay: 10, previewDepthOfField: false, previewBalance: false }),
      run: async () => {
        // Un lien de fiche n'a pas d'identifiant : il est nommé par sa fiche.
        const active = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.dataset.fiche || document.activeElement?.tagName || "rien");
        // Déclenche au clavier, déplace le focus pendant le compte, puis lit où il est une fois l'écran de revue ouvert.
        // L'écran de revue de la photo d'avant peut rester ouvert : la nouvelle se reconnaît à l'adresse de son image.
        const shoot = async (move, then = async () => page.evaluate(() => document.getElementById("review-back").click())) => {
          const before = await page.evaluate(() => document.getElementById("review-image").src);
          await page.focus("#shutter-button");
          await page.keyboard.press("Enter");
          await page.waitForFunction(() => /\d\u00a0s$/.test(document.getElementById("shutter-button").textContent), null, { timeout: 30000 });
          await move();
          const during = await active();
          await page.waitForFunction(
            (src) => document.getElementById("review-image").src !== src && !document.getElementById("review").hidden && document.getElementById("progress").hidden && !document.getElementById("review-bulletin").hidden,
            before,
            { timeout: 300000 },
          );
          await page.waitForTimeout(300);
          const after = await active();
          await then();
          return { during, after };
        };
        const panel = await shoot(() => page.keyboard.press("Shift+Tab"));
        const tripod = await shoot(() => page.focus("#top-view-tripod"));
        const header = await shoot(() => page.focus("#challenge-button"));
        // Sur téléphone, l'écran de revue couvre l'en-tête, rendu inerte : le focus passe alors à « Revenir au viseur ».
        const covers = await page.evaluate(() => {
          const review = document.getElementById("review");
          review.hidden = false;
          const fixed = getComputedStyle(review).position === "fixed";
          review.hidden = true;
          return fixed;
        });
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="SIT-28"]');
        await page.click("#challenge-close");
        const alone = await shoot(async () => undefined);
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="none"]');
        await page.click("#challenge-close");
        // Issue #366 : la fenêtre « Aperçu », ouverte au clavier pendant le compte et fermée par Échap pendant le calcul, rend
        // le focus à son bouton, grisé à ce moment. Pendant le calcul, les images sont trop rares pour l'attente par défaut de
        // Playwright, d'où `polling`.
        await page.evaluate(() => {
          const greyed = () => !document.getElementById("progress").hidden && document.getElementById("preview-button").disabled;
          document.getElementById("preview-dialog").addEventListener("close", () => (window.routineClosedGreyed = greyed()), { once: true });
        });
        const dialog = await shoot(async () => {
          await page.focus("#preview-button");
          await page.keyboard.press("Enter");
          await page.waitForFunction(() => document.getElementById("preview-dialog").open, null, { timeout: 30000 });
          await page.waitForFunction(() => !document.getElementById("progress").hidden, null, { polling: 20, timeout: 60000 });
          await page.keyboard.press("Escape");
        });
        const computing = await page.evaluate(() => window.routineClosedGreyed === true);
        // Issue #372 : la photo suivante refait le bulletin, et le lien de fiche qui avait le focus disparaît, ou n'est plus là
        // pour le reprendre à la fermeture de sa fiche. Sur téléphone, l'écran de revue ouvert couvre « Déclencher ».
        let link = null;
        let ficheOpen = false;
        let ficheClosed = "";
        // Témoins, l'écran de revue ouvert : la fenêtre « Aperçu » rend le focus à son bouton, ou à la page si elle a été
        // ouverte sans qu'il ait le focus, comme à la souris dans Safari.
        const witness = { button: "", page: "" };
        if (!covers) {
          await openSetting(page, "challenges");
          await page.check('#challenge-dialog input[name="challenge"][value="SIT-01"]');
          await page.click("#challenge-close");
          const preview = async (open) => {
            await open();
            await page.waitForFunction(() => document.getElementById("preview-dialog").open, null, { timeout: 30000 });
            await page.keyboard.press("Escape");
            await page.waitForFunction(() => !document.getElementById("preview-dialog").open, null, { timeout: 30000 });
            await page.waitForTimeout(300);
            return active();
          };
          await shoot(async () => undefined, async () => {
            witness.button = await preview(async () => {
              await page.focus("#preview-button");
              await page.keyboard.press("Enter");
            });
            witness.page = await preview(() =>
              page.evaluate(() => {
                document.activeElement.blur();
                document.getElementById("preview-button").click();
              }),
            );
          });
          link = await shoot(() => page.focus("#review-bulletin [data-fiche]"), async () => undefined);
          await shoot(async () => {
            await page.focus("#review-bulletin [data-fiche]");
            await page.keyboard.press("Enter");
            await page.waitForFunction(() => document.getElementById("fiche-dialog").open, null, { timeout: 30000 });
          }, async () => {
            ficheOpen = await page.evaluate(() => document.getElementById("fiche-dialog").open);
            await page.keyboard.press("Escape");
            await page.waitForFunction(() => !document.getElementById("fiche-dialog").open, null, { timeout: 30000 });
            await page.waitForTimeout(300);
            ficheClosed = await active();
            await page.evaluate(() => document.getElementById("review-back").click());
          });
          await openSetting(page, "challenges");
          await page.check('#challenge-dialog input[name="challenge"][value="none"]');
          await page.click("#challenge-close");
        }
        const said = (r) => `${r.during} pendant le compte, ${r.after} à l'écran de revue`;
        check(
          "focus au clavier : un autre bouton du panneau, grisé par le calcul, le rend à « Revenir au viseur » (issue #308)",
          panel.during === "loupe-button" && panel.after === "review-back",
          said(panel),
        );
        check(
          "focus au clavier : la case « Sur trépied », grisée par le calcul, le rend à « Revenir au viseur » (issue #308)",
          tripod.during === "top-view-tripod" && tripod.after === "review-back",
          said(tripod),
        );
        check(
          "focus au clavier : une fenêtre du panneau, fermée pendant le calcul, le rend à « Revenir au viseur » (issue #366)",
          computing && dialog.after === "review-back",
          `fenêtre fermée ${computing ? "pendant le" : "hors du"} calcul, ${dialog.after} à l'écran de revue`,
        );
        if (!covers) {
          check(
            "focus au clavier : un lien de fiche du bulletin, refait par la photo suivante, le rend à « Revenir au viseur » (issue #372)",
            /^[A-Z]+-\d+$/.test(link.during) && link.after === "review-back",
            said(link),
          );
          check(
            "focus au clavier : une fiche ouverte depuis le bulletin, fermée après la photo suivante, le rend à « Revenir au viseur » (issue #372)",
            ficheOpen && ficheClosed === "review-back",
            `fiche ${ficheOpen ? "ouverte" : "fermée"} à l'arrivée de la photo, ${ficheClosed} après sa fermeture`,
          );
          check(
            "focus au clavier : témoin, une autre fenêtre fermée à côté de l'écran de revue ne donne pas le focus à « Revenir au viseur »",
            witness.button === "preview-button" && witness.page === "BODY",
            `${witness.button} après une ouverture au clavier, ${witness.page} après une ouverture sans focus`,
          );
        }
        check(
          "focus au clavier, défi SIT-28 : « Déclencher », grisé dès le compte, le rend à « Revenir au viseur » (issue #308)",
          alone.after === "review-back",
          said(alone),
        );
        check(
          "focus au clavier : témoin, un bouton de l'en-tête, jamais grisé, garde le focus tant que l'écran de revue ne le couvre pas",
          header.during === "challenge-button" && header.after === (covers ? "review-back" : "challenge-button"),
          `${said(header)} ; écran de revue ${covers ? "sur tout l'écran" : "à côté de l'en-tête"}`,
        );
      },
    },
    {
      id: "retardateur-revue",
      name: "écran de revue pendant un compte à rebours",
      simulator: true,
      photo: true,
      // On a phone the open review screen covers the shutter button: no countdown can start there.
      only: ["ordinateur"],
      start: () => ({ exposureMode: "A", autoIso: true, aperture: 24, release: "cl", timerDelay: 2, previewDepthOfField: false, previewBalance: false }),
      run: async () => {
        const shutterBox = await page.locator("#shutter-button").boundingBox();
        await g.down(shutterBox.x + shutterBox.width / 2, shutterBox.y + shutterBox.height / 2);
        await page.waitForFunction(() => /Rafale\u00a0: ([2-9]|\d\d) vues/.test(document.getElementById("shutter-button").textContent), null, { timeout: 60000 });
        await g.up();
        await page.waitForFunction(() => !document.getElementById("review").hidden && !document.getElementById("review-series").hidden && document.getElementById("progress").hidden, null, { timeout: 300000 });
        // The magnifier is open when the countdown starts, so that « Photo entière » can be clicked.
        await page.evaluate(() => document.getElementById("review-image").click());
        await page.waitForFunction(() => !document.getElementById("review-whole").hidden && document.getElementById("progress").hidden, null, { timeout: 300000 });
        await page.evaluate(() => document.querySelector('input[name="release"][value="timer"]').click());
        // One synchronous script: no timer fires in it, so the countdown cannot end between two clicks.
        const seen = await page.evaluate(() => {
          const el = (id) => document.getElementById(id);
          const read = () => ({
            hint: !el("review-hint").hidden,
            counting: / \d+\u00a0s$/.test(el("shutter-button").textContent),
            whole: el("review-whole").hidden,
            view: el("review-count").textContent,
            computing: !el("progress").hidden,
            src: el("review-image").src,
          });
          const click = (id) => {
            el(id).click();
            return read();
          };
          return {
            before: read(),
            started: click("shutter-button"),
            whole: click("review-whole"),
            next: click("review-next"),
            prev: click("review-prev"),
            touch: click("review-image"),
          };
        });
        const after = await page
          .waitForFunction(
            (src) => document.getElementById("review-image").src !== src && !document.getElementById("review").hidden && document.getElementById("progress").hidden && document.getElementById("review-series").hidden,
            seen.touch.src,
            { timeout: 300000 },
          )
          .then(() => page.evaluate(() => ({ photo: true, hint: !document.getElementById("review-hint").hidden })))
          .catch(() => ({ photo: false, hint: false }));
        const said = (s) => `consigne ${s.hint ? "affichée" : "masquée"}, ${s.counting ? "compte en cours" : "pas de compte"}, ${s.view}`;
        check(
          "retardateur : « Photo entière », « Vue suivante » et « Vue précédente », cliqués pendant le compte, ne remontrent pas « Touche la photo… » (issue #294)",
          [seen.started, seen.whole, seen.next, seen.prev].every((s) => s.counting && !s.hint) &&
            !seen.started.whole &&
            seen.whole.whole &&
            seen.next.view !== seen.whole.view &&
            seen.prev.view === seen.whole.view,
          `départ : ${said(seen.started)} | photo entière : ${said(seen.whole)} | suivante : ${said(seen.next)} | précédente : ${said(seen.prev)}`,
        );
        check(
          "retardateur : un toucher de la photo pendant le compte ne lance aucun calcul, et la photo du retardateur est prise",
          seen.touch.counting && !seen.touch.computing && seen.touch.whole && after.photo,
          `${seen.touch.computing ? "calcul lancé" : "aucun calcul"} au toucher, photo ${after.photo ? "prise" : "non prise"} à la fin du compte`,
        );
        check(
          "retardateur : témoin, « Touche la photo… » est affichée avant le compte et revient avec la nouvelle photo",
          seen.before.hint && !seen.before.counting && after.hint,
          `${seen.before.hint ? "affichée" : "masquée"} avant, ${after.hint ? "affichée" : "masquée"} après`,
        );
        await page.evaluate(() => document.getElementById("review-back").click());
      },
    },
    {
      id: "depart",
      name: "tout remettre au départ",
      simulator: true,
      start: () => ({ tripod: false }),
      run: async () => {
        // Issue #274 : un exercice joué après un autre partait de l'état qu'il avait laissé. L'état de référence est celui
        // du début de l'étape, avec les noms de Nikon, que la remise au départ doit garder. L'horloge de la scène continue :
        // la distance mesurée au centre du cadre n'est pas comparée, seulement refaite.
        const topCollapsed = !(await page.locator("#top-view-map").isVisible());
        if (topCollapsed) await page.click("#top-view-toggle");
        await page.evaluate(() => document.querySelector("#body-dialog input[name=names][value=nikon]").click());
        const state = async () => ({
          ...(await memoryState()),
          dials: await page.evaluate(() => [...document.querySelectorAll("#camera-panel output")].map((o) => o.textContent).join(" ")),
          ...(await page.evaluate(() => {
            const frame = document.getElementById("frame").getBoundingClientRect();
            const marker = document.getElementById("focus-marker").getBoundingClientRect();
            return {
              tripod: document.getElementById("top-view-tripod").checked,
              loupe: document.getElementById("loupe-button").getAttribute("aria-pressed"),
              challenge: document.getElementById("challenge-button").textContent,
              locked: document.getElementById("focus-marker").classList.contains("locked"),
              centred: Math.hypot(marker.x + marker.width / 2 - frame.x - frame.width / 2, marker.y + marker.height / 2 - frame.y - frame.height / 2) < 2,
            };
          })),
          pose: await settledPose(),
        });
        // Ce qui doit revenir : tout sauf la mémoire, comparée plus bas à ses valeurs de départ, et l'orientation, à 0,001 rad près.
        const visible = ({ storage, pose: _pose, ...rest }) => JSON.stringify(rest);
        // Verrou qu'une photo d'une étape précédente a pu laisser, levé par un passage en AF Servo : l'exercice pose le sien.
        await page.evaluate(() => {
          for (const mode of ["continuous", "single"]) document.querySelector(`#af-dialog input[name=focusMode][value=${mode}]`).click();
        });
        await page.waitForFunction(() => !document.getElementById("focus-marker").classList.contains("locked"), null, { timeout: 30000 });
        const before = await state();
        // Un exercice : 18 mm, le bas du cadre touché (le sol, vers 5 m, se verrouille), puis le reste.
        await turnDial(page, "focal", -3);
        const frameBox = await page.locator("#frame").boundingBox();
        await g.tap(frameBox.x + frameBox.width / 2, frameBox.y + 0.92 * frameBox.height);
        await page.waitForFunction(() => document.getElementById("focus-marker").classList.contains("locked"), null, { timeout: 30000 }).catch(() => undefined);
        const lockedText = await afText();
        // Lu avant la loupe, qui amène le point au centre d'un petit viseur.
        const pointCentred = (await state()).centred;
        await turnAway();
        const map = await page.locator("#top-view-map").boundingBox();
        await g.tap(map.x + ((7 + 8) / 16) * map.width, map.y + ((6.6 + 15) / 22) * map.height);
        await cameraAt(6, -6);
        await page.evaluate((notches) => {
          const radio = (dialog, name, value) => document.querySelector(`#${dialog} input[name=${name}][value=${value}]`).click();
          const click = (selector) => document.querySelector(selector).click();
          notches.forEach(click);
          radio("exposure-dialog", "exposureMode", "A");
          const compensation = document.querySelector("#exposure-dialog select[name=compensation]");
          compensation.value = "2";
          compensation.dispatchEvent(new Event("change"));
          click("#exposure-dialog input[name=autoIso]");
          radio("release-dialog", "release", "cl");
          radio("af-dialog", "areaMode", "wideL");
          radio("preview-dialog", "grid", "thirds");
          click("#preview-dialog input[type=checkbox][value=noise]");
          click("#top-view-tripod");
          radio("challenge-dialog", "challenge", "SIT-05");
          click("#loupe-button");
        }, [dialButton("aperture", 1), dialButton("iso", 1)]);
        const played = await state();
        await openSetting(page, "body");
        await page.click("#start-reset");
        const said = await page.evaluate(() => document.getElementById("start-reset-said").textContent);
        if (outDir) await page.screenshot({ path: path.join(outDir, `${name}-depart.png`), timeout: 120000 });
        await page.click("#body-close");
        await cameraAt(0, 0);
        // Une nouvelle mesure, sans verrou : le groupe est à plus de 5,5 m du départ, le sol touché plus haut en est à moins.
        const measured = await page
          .waitForFunction(() => {
            const text = document.getElementById("af-badge").textContent;
            const m = /(\d+[,.]\d)\sm$/.exec(text);
            return !/verrouillée/.test(text) && m && Number(m[1].replace(",", ".")) > 5.5 ? text : false;
          }, null, { timeout: 30000 })
          .then((handle) => handle.jsonValue())
          .catch(() => null);
        const after = await state();
        const left = Object.keys(before).filter((key) => !["storage", "pose", "centred"].includes(key) && JSON.stringify(played[key]) === JSON.stringify(before[key]));
        check(
          "tout remettre au départ : l'exercice joué avant laisse chaque partie ailleurs qu'au départ",
          left.length === 0 && before.centred && !pointCentred && !samePose(played.pose, before.pose) && lockedMetres(lockedText) < 5.5,
          `inchangé : ${left.join(", ") || "rien"} ; point ${pointCentred ? "au centre" : "déplacé"} ; ${poseText(played.pose)} ; ${lockedText}`,
        );
        check(
          "tout remettre au départ : réglages, aperçu, défi, trépied, loupe, point, place et direction reviennent, les noms choisis restent (issue #274)",
          visible(after) === visible(before) && samePose(after.pose, before.pose) && /^C'est fait\s: tout est revenu au départ\.$/.test(said),
          `« ${said} » ; ${visible(after) === visible(before) ? "même état" : `avant : ${visible(before)} ; après : ${visible(after)}`} ; ${poseText(before.pose)} au départ, ${poseText(after.pose)} après`,
        );
        check("tout remettre au départ : mise au point déverrouillée et mesurée de nouveau, en AF-S", measured !== null, `${lockedText} avant ; ${measured ?? (await afText())} après`);
        const saved = await page.evaluate(() =>
          Object.fromEntries(["boitier", "apercu", "revue", "defi"].map((key) => [key, localStorage.getItem(`tutophoto.${key}`)])),
        );
        const box = JSON.parse(saved.boitier ?? "{}");
        const preview = JSON.parse(saved.apercu ?? "{}");
        check(
          "tout remettre au départ : la visite suivante repart de là (mémoire du navigateur)",
          saved.defi === "none" &&
            JSON.stringify([box.exposureMode, box.compensation, box.autoIso, box.release, box.areaMode, box.noms]) === JSON.stringify(["M", 0, true, "single", "point", "nikon"]) &&
            preview.grid === "none" &&
            preview.noise === true,
          JSON.stringify(saved),
        );
        // Issue #446 : retardateur de 2 s, puis la remise au départ, dans un même appel pour que le compte ne finisse pas
        // entre les deux. Dans le défi SIT-28, le panneau grisé cache la fenêtre : son bouton est cliqué par le code.
        for (const challenge of ["none", "SIT-28"]) {
          const stopped = await page.evaluate((value) => {
            const el = (id) => document.getElementById(id);
            const read = () => ({ shutter: el("shutter-button").textContent, grey: el("body-button").disabled });
            document.querySelector(`#challenge-dialog input[name=challenge][value="${value}"]`).click();
            const delay = document.querySelector("#release-dialog [name=timerDelay]");
            delay.value = "2";
            delay.dispatchEvent(new Event("change"));
            document.querySelector("#release-dialog input[name=release][value=timer]").click();
            el("shutter-button").click();
            const during = read();
            el("start-reset").click();
            return { during, after: read(), said: el("start-reset-said").textContent };
          }, challenge);
          await page.waitForTimeout(4000);
          const photo = await page.evaluate(() => !document.getElementById("progress").hidden || !document.getElementById("review").hidden);
          const start = await settledPose();
          const turned = await turnAway();
          const where = challenge === "none" ? "" : `, défi ${challenge}`;
          check(
            `tout remettre au départ : le compte du retardateur s'arrête, sans photo, l'appareil se règle et se tourne${where} (issue #446)`,
            /^Retardateur\s: 2\s?s$/.test(stopped.during.shutter) &&
              stopped.during.grey === (challenge !== "none") &&
              stopped.after.shutter === "Déclencher" &&
              !stopped.after.grey &&
              /^C'est fait/.test(stopped.said) &&
              !photo &&
              !samePose(start, turned),
            `« ${stopped.during.shutter} » puis « ${stopped.after.shutter} » ; panneau ${stopped.during.grey ? "grisé" : "actif"} puis ${stopped.after.grey ? "grisé" : "actif"} ; ${photo ? "photo prise" : "aucune photo"} ; ${poseText(start)} puis ${poseText(turned)}`,
          );
        }
        if (topCollapsed) await page.click("#top-view-toggle");
      },
    },
    {
      id: "memoire",
      name: "mémoire des réglages et défi de l'adresse",
      simulator: true,
      start: (s0) => ({ autoIso: false, previewDepthOfField: false, iso: s0.iso + 18, shutter: s0.shutter + 16 }),
      run: async () => {
        // Défi choisi depuis la fiche d'une situation : simulateur?defi=SIT-06 (version 0.3.47), ici sans la barre finale
        // de simulateur/ : le serveur de la routine ne redirige pas, la page doit ajouter la barre elle-même (0.3.51).
        // Pendant le chargement, la progression s'affiche en Mio reçus.
        // Le texte est rendu par le contrôle d'attente lui-même : le relire ensuite par un second appel laissait le temps
        // au chargement de finir et au message de se vider (échec isolé du 11 novembre 2026 sur la machine de Claude,
        // puis dans la CI le 12, les deux fois sur le profil webgl1, texte lu vide). Si l'attente échoue, sa raison est
        // gardée.
        // La ligne de diagnostic est relue juste avant ce rechargement, qui l'efface : elle garde ce que la page a signalé
        // pendant tout le parcours du simulateur (INT-06 de l'audit, version 0.3.64) ; puis une fois encore à la fin.
        // Mémoire des réglages (magasin de réglages, constat ARC-02 de l'audit, version 0.4.9) : des réglages mémorisés,
        // changés ici dans les fenêtres, par le code de la page (un clic de Playwright prend plusieurs secondes en rendu
        // logiciel), doivent être relus au chargement qui suit. Choisis pour ne rien coûter au rendu de la suite : AF-S, bruit
        // et profondeur de champ du viseur coupés. Le relevé des fenêtres et des boutons, avant et après, doit être le même.
        await page.evaluate(() => {
          const radio = (dialog, name, value) => document.querySelector(`#${dialog} input[name=${name}][value=${value}]`).click();
          const choose = (dialog, name, value) => {
            const select = document.querySelector(`#${dialog} select[name=${name}]`);
            select.value = value;
            select.dispatchEvent(new Event("change"));
          };
          const tick = (selector, checked) => {
            const box = document.querySelector(selector);
            if (box.checked !== checked) box.click();
          };
          radio("exposure-dialog", "exposureMode", "A");
          choose("exposure-dialog", "compensation", "2");
          // Plafond et vitesse minimale avant de couper l'ISO auto, qui grise leurs listes.
          tick("#exposure-dialog input[name=autoIso]", true);
          choose("exposure-dialog", "maxIso", "12");
          choose("exposure-dialog", "minShutter", "33");
          tick("#exposure-dialog input[name=autoIso]", false);
          radio("release-dialog", "release", "cl");
          choose("release-dialog", "timerDelay", "2");
          radio("af-dialog", "focusMode", "single");
          // La détection ne se choisit qu'en zone automatique.
          radio("af-dialog", "areaMode", "auto");
          radio("af-dialog", "detection", "animal");
          radio("af-dialog", "areaMode", "wideL");
          tick("#preview-dialog input[type=checkbox][value=all]", true);
          tick("#preview-dialog input[type=checkbox][value=noise]", false);
          tick("#preview-dialog input[type=checkbox][value=depthOfField]", false);
          radio("preview-dialog", "grid", "thirds");
          // Noms du Nikon Z 6 (version 1.0.127), mémorisés sous le champ « noms ».
          radio("body-dialog", "names", "nikon");
          for (let i = 0; i < 3 && JSON.parse(localStorage.getItem("tutophoto.revue") ?? "null")?.display !== "histograms"; i++) {
            document.getElementById("review-info").click();
          }
        });
        const memoryBefore = await memoryState();
        // Écritures dans les trois clés pendant le chargement qui suit, comptées par un script posé avant lui (il vaut pour les
        // pages suivantes de l'onglet, sans rien changer d'autre). Comparer les chaînes avant et après ne suffisait pas : une
        // écriture des mêmes réglages redonne les mêmes chaînes (relecture de la version 0.4.9, R1).
        await page.addInitScript(() => {
          const setItem = Storage.prototype.setItem;
          window.__tutophotoMemoryWrites = [];
          Storage.prototype.setItem = function (key, value) {
            if (["tutophoto.boitier", "tutophoto.apercu", "tutophoto.revue"].includes(String(key))) window.__tutophotoMemoryWrites.push(String(key));
            return setItem.call(this, key, value);
          };
        });
        const problemBeforeReload = await diagnosticText();
        await page.goto(`${base}/simulateur?defi=SIT-06`);
        const progress = await page
          .waitForFunction(() => {
            const text = document.getElementById("status")?.textContent ?? "";
            return /Mio reçus|préparation/.test(text) ? text : false;
          }, null, { timeout: 60000 })
          .then((handle) => handle.jsonValue())
          .catch((error) => `attente échouée : ${String(error).split("\n")[0]}`);
        await page.waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 }).catch(() => undefined);
        const chosen = await page.evaluate(() => ({ text: document.getElementById("challenge-button").textContent, title: document.getElementById("challenge-button").title, path: location.pathname, search: location.search }));
        check(
          "adresse sans barre finale, défi choisi par l'adresse, progression du chargement",
          chosen.text === "Défi chien" && chosen.title === "SIT-06 · Enfant ou chien qui court" && chosen.path === "/simulateur/" && /Mio reçus|préparation/.test(progress) && !/^attente échouée/.test(progress),
          `${chosen.path} ; ${chosen.text}, infobulle « ${chosen.title} » ; pendant le chargement : « ${progress} »`,
        );
        {
          const memoryAfter = await memoryState();
          const memoryWrites = await page.evaluate(() => window.__tutophotoMemoryWrites ?? null);
          const saved = (key) => {
            try {
              return JSON.parse(memoryBefore.storage[key] ?? "null") ?? {};
            } catch {
              return {};
            }
          };
          const box = saved("tutophoto.boitier");
          const preview = saved("tutophoto.apercu");
          const fields = [
            Object.keys(box).join(","),
            Object.keys(preview).join(","),
            Object.keys(saved("tutophoto.revue")).join(","),
          ];
          const written =
            fields[0] === "focusMode,areaMode,detection,release,timerDelay,exposureMode,compensation,autoIso,maxIso,minShutter,noms" &&
            fields[1] === "all,brightness,noise,depthOfField,balance,grid" &&
            fields[2] === "display" &&
            JSON.stringify([box.focusMode, box.areaMode, box.detection, box.release, box.timerDelay]) ===
              JSON.stringify(["single", "wideL", "animal", "cl", 2]) &&
            JSON.stringify([box.exposureMode, box.compensation, box.autoIso, box.maxIso, box.minShutter, box.noms]) === JSON.stringify(["A", 2, false, 12, 33, "nikon"]) &&
            JSON.stringify([preview.all, preview.noise, preview.depthOfField, preview.grid]) === JSON.stringify([true, false, false, "thirds"]) &&
            saved("tutophoto.revue").display === "histograms";
          check(
            "mémoire des réglages : écrite avec les champs d'avant le magasin (sans la marque depuis 1.0.125, ni la cadence de Continu L depuis 1.0.126, avec les noms depuis 1.0.127), relue au chargement, pas récrite (ARC-02)",
            written &&
              Array.isArray(memoryWrites) &&
              memoryWrites.length === 0 &&
              JSON.stringify(memoryAfter.storage) === JSON.stringify(memoryBefore.storage) &&
              memoryAfter.inputs === memoryBefore.inputs &&
              memoryAfter.buttons === memoryBefore.buttons &&
              /^Canon EOS\u00a0R50 \| AF-S · Zone\u00a0L \| Continu\u00a0L · 3\u00a0vps/.test(memoryAfter.buttons),
            `champs : ${fields.join(" ; ")} ; boutons avant : ${memoryBefore.buttons} ; après : ${memoryAfter.buttons} ; fenêtres ${memoryAfter.inputs === memoryBefore.inputs ? "identiques" : `avant : ${memoryBefore.inputs} ; après : ${memoryAfter.inputs}`} ; écritures pendant le chargement : ${memoryWrites === null ? "non comptées" : memoryWrites.join(", ") || "aucune"} ; mémoire ${JSON.stringify(memoryAfter.storage) === JSON.stringify(memoryBefore.storage) ? "inchangée" : `changée : ${JSON.stringify(memoryAfter.storage)}`}`,
          );
        }
        // Noms affichés (version 1.0.127) : ceux du Nikon Z 6, relus de la mémoire, sur le bouton de l'indicateur, la pastille
        // et dans les fenêtres (textes de l'attribut data-texte) ; puis ceux du Sony A6000 (version 1.0.128) et de Canon,
        // choisis dans la fenêtre « Boîtier simulé », sans recharger la page : tout se refait.
        {
          const namesState = () =>
            page.evaluate(() => {
              const text = (selector) => document.querySelector(selector)?.textContent ?? "";
              return {
                meter: text("#meter-value"),
                badge: text("#af-badge"),
                buttons: ["af-button", "release-button"].map((id) => text(`#${id}`)).join(" | "),
                legends: ["afMode", "releaseTitle", "exposureModeLegend", "maxIso"].map((key) => text(`[data-texte=${key}]`)).join(" | "),
                note: text("#release-note"),
              };
            });
          const nikon = await namesState();
          await checkGroups(page, check, "noms du Nikon Z 6");
          // Noms du Sony A6000 (version 1.0.128), choisis dans la fenêtre, puis mémorisés.
          await page.evaluate(() => document.querySelector("#body-dialog input[name=names][value=sony]").click());
          await page.waitForTimeout(300);
          const sony = await namesState();
          await checkGroups(page, check, "noms du Sony A6000");
          const savedSony = await page.evaluate(() => JSON.parse(localStorage.getItem("tutophoto.boitier") ?? "{}").noms);
          check(
            "noms affichés : ceux du Sony A6000 choisis dans la fenêtre, mémorisés, avec ce qui reste de l'EOS R50 dit comme tel (1.0.128)",
            /^A · /.test(sony.meter) &&
              /^AF-S · Zone · /.test(sony.badge) &&
              sony.buttons === "AF-S · Zone | Continu\u00a0Lo · 3\u00a0vps" &&
              sony.legends === "Mode mise au point | Entraînement | Sélecteur de mode | ISO AUTO Maximum" &&
              /cadences de l'EOS\u00a0R50, pas celles de l'A6000/.test(sony.note) &&
              savedSony === "sony",
            `Sony : ${sony.meter} ; ${sony.badge} ; ${sony.buttons} ; ${sony.legends} ; mémoire : ${savedSony}`,
          );
          await page.evaluate(() => document.querySelector("#body-dialog input[name=names][value=canon]").click());
          await page.waitForTimeout(300);
          const canon = await namesState();
          await checkGroups(page, check, "noms de Canon");
          const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("tutophoto.boitier") ?? "{}").noms);
          check(
            "noms affichés : ceux du Nikon Z 6 relus de la mémoire, puis ceux de Canon choisis dans la fenêtre, sans recharger (1.0.127)",
            /^A · /.test(nikon.meter) &&
              /^AF-S · Zone\u00a0L · /.test(nikon.badge) &&
              nikon.legends === "Mode de mise au point | Mode de déclenchement | Sélecteur de mode | Sensibilité maximale" &&
              /cadences de l'EOS\u00a0R50, pas celles du Z\u00a06/.test(nikon.note) &&
              /^Av · /.test(canon.meter) &&
              /^One-Shot · Élargir autour · /.test(canon.badge) &&
              canon.buttons === "One-Shot · Élargir autour | Rafale lente · 3\u00a0vps" &&
              canon.legends === "Opération AF | Mode d'acquisition | Molette de sélection des modes | Max. pour Auto" &&
              saved === "canon",
            `Nikon : ${nikon.meter} ; ${nikon.badge} ; ${nikon.legends} ; Canon : ${canon.meter} ; ${canon.badge} ; ${canon.buttons} ; ${canon.legends} ; mémoire : ${saved}`,
          );
        }
        // Le paramètre ?defi= est retiré de l'adresse une fois lu et mémorisé (constat COD-03 de l'audit, version 0.3.72).
        check(
          "défi de l'adresse : mémorisé, puis retiré de l'adresse",
          chosen.search === "" && (await page.evaluate(() => localStorage.getItem("tutophoto.defi"))) === "SIT-06",
          `adresse après le chargement : ${chosen.path}${chosen.search || " (sans paramètre)"} ; tutophoto.defi : ${await page.evaluate(() => localStorage.getItem("tutophoto.defi"))}`,
        );
        // Progression du chargement (version 0.3.55) : tout fichier compté par la progression (ceux du manifeste, sauf
        // les textes de licence et les éléments chargés à la demande, on_demand) doit avoir été chargé par la scène, sinon
        // elle n'atteint jamais « préparation ».
        await page.waitForTimeout(1500);
        const counted = await page.evaluate(async () => {
          const manifest = await (await fetch("../scenes/parc/scene.json")).json();
          const files = manifest.assets
            .filter((asset) => !asset.on_demand)
            .flatMap((asset) => asset.files ?? [])
            .filter((f) => !f.path.endsWith(".txt"));
          const loaded = performance.getEntriesByType("resource").map((e) => decodeURIComponent(new URL(e.name).pathname));
          return { count: files.length, missing: files.filter((f) => !loaded.some((name) => name.endsWith(`/scenes/parc/${f.path}`))).map((f) => f.path) };
        });
        check(
          "progression du chargement : tous les fichiers comptés sont chargés par la scène",
          counted.count > 0 && counted.missing.length === 0,
          `${counted.count} fichiers comptés ; jamais chargés : ${counted.missing.join(", ") || "aucun"}`,
        );
        // Seconde lecture de la ligne de diagnostic, même critère que « aucun problème affiché » au chargement.
        const problemAtEnd = await diagnosticText();
        check(
          "aucun problème affiché à la fin du parcours",
          !problemBeforeReload && !problemAtEnd && sim.problems.length === 0,
          `avant le rechargement : ${problemBeforeReload ? `« ${problemBeforeReload} »` : "ligne vide"} ; à la fin, page rechargée pour le défi SIT-06 : ${problemAtEnd ? `« ${problemAtEnd} »` : "ligne vide"}` +
            (sim.reloads.length ? ` ; rechargements de départ : ${sim.problems.length ? sim.problems.join(" ; ") : "lignes vides"}` : ""),
        );
        // Chemin de la contre-vérification de COD-03 : arrivée par ?defi=SIT-06, « Aucun défi » choisi dans la fenêtre,
        // puis rechargement. Avant la version 0.3.72, le défi de l'adresse revenait et écrasait le choix mémorisé.
        // Placé après les contrôles qui lisent la page chargée : le rechargement n'attend que le texte du bouton
        // « Défis », écrit au démarrage, pas la fin du chargement de la scène.
        await openSetting(page, "challenges");
        await page.check('#challenge-dialog input[name="challenge"][value="none"]');
        await page.click("#challenge-close");
        // Automatic area with face and eye detection, kept by this reload in AF-S (issue #277, checked below).
        await page.evaluate(() => {
          for (const [name, value] of [["focusMode", "single"], ["areaMode", "auto"], ["detection", "faceEye"]]) {
            document.querySelector(`#af-dialog input[name=${name}][value=${value}]`).click();
          }
        });
        await page.reload();
        await page.waitForFunction(() => (document.getElementById("challenge-button")?.textContent ?? "") !== "", null, { timeout: 60000 }).catch(() => undefined);
        const afterReload = await page.evaluate(() => ({
          text: document.getElementById("challenge-button").textContent,
          title: document.getElementById("challenge-button").title,
          saved: localStorage.getItem("tutophoto.defi"),
          address: location.pathname + location.search,
        }));
        check(
          "défi de l'adresse, puis « Aucun défi » et rechargement : le choix fait dans la page reste (COD-03)",
          afterReload.text === "Défis" && afterReload.title === "" && afterReload.saved === "none" && afterReload.address === "/simulateur/",
          `bouton « ${afterReload.text} » ; tutophoto.defi : ${afterReload.saved} ; adresse rechargée : ${afterReload.address}`,
        );
        // Issue #277: opened in AF-S and in the automatic area, the simulator chooses no subject before a touch. The badge
        // says 5,0 m until the first reading: waiting for another distance keeps this check from passing before it.
        await page.waitForFunction(() => document.getElementById("status").hidden, null, { timeout: 300000 }).catch(() => undefined);
        await page
          .waitForFunction(() => !/ 5,0\sm$/.test(document.getElementById("af-badge")?.textContent ?? " 5,0 m"), null, { timeout: 60000 })
          .catch(() => undefined);
        const opened = await page.evaluate(() => {
          const marker = document.getElementById("focus-marker");
          const at = marker.getBoundingClientRect();
          const frame = document.getElementById("frame").getBoundingClientRect();
          return {
            badge: document.getElementById("af-badge").textContent,
            shown: !marker.hidden,
            classes: marker.className,
            x: (at.left + at.width / 2 - frame.left) / frame.width,
            y: (at.top + at.height / 2 - frame.top) / frame.height,
          };
        });
        check(
          "ouverture en AF-S et en zone automatique gardées : aucun sujet choisi avant le toucher, repère blanc au centre du cadre (issue #277)",
          /^One-Shot · Zone complète · (?!5,0)\d+,\d\sm$/.test(opened.badge) &&
            opened.shown &&
            !/detected|locked/.test(opened.classes) &&
            Math.abs(opened.x - 0.5) <= 0.01 &&
            Math.abs(opened.y - 0.5) <= 0.01,
          `pastille « ${opened.badge} » ; repère ${opened.shown ? "affiché" : "caché"}, classes « ${opened.classes} », à ${(opened.x * 100).toFixed(1)} % et ${(opened.y * 100).toFixed(1)} % du cadre`,
        );
      },
    },
  ];

  // Étapes jouées : toutes, ou celles de --etapes (--pages : « pages »), avec le chargement du simulateur si l'une
  // d'elles en a besoin ; celles de --photo seulement avec --photo ; celles d'autres profils, non.
  const wanted = (step) =>
    chosenSteps === null ||
    chosenSteps.has(step.id) ||
    (step.id === "chargement" && STEPS.some((s) => s.simulator && s.id !== "chargement" && chosenSteps.has(s.id)));
  const planned = STEPS.filter((step) => (!step.photo || withPhoto) && (!step.only || step.only.includes(name)) && wanted(step));
  const played = shareSteps(planned, share.count)[share.index];
  const bilan = [];
  // Plus de navigateurs que d'étapes : celui-ci n'a rien à jouer ; le premier écrit toujours son bilan.
  if (!played.length && share.index > 0) {
    await context.close();
    return { planned, steps: bilan, reloads: [] };
  }
  const known = new Set(STEPS.map((step) => step.id));
  for (const id of share.index === 0 ? (chosenSteps ?? []) : []) {
    if (!known.has(id)) check(`étape inconnue : ${id}`, false, `étapes : ${[...known].join(", ")}`);
  }
  const tag = share.count > 1 ? ` [navigateur ${share.index + 1}/${share.count}]` : "";
  let written = 0;
  const flush = (header) => {
    say(header);
    for (const c of checks.slice(written)) report(c);
    written = checks.length;
  };
  const replayed = played.filter((step) => step.id !== "chargement");
  flush(
    `-- profil ${name} : ${played.length} étape(s) : ${played.map((step) => step.name).join(", ")}${tag}\n` +
      `-- à rejouer seules : node scripts/test_app.cjs${withPhoto ? " --photo" : ""} --profils ${name} ` +
      `--etapes ${(replayed.length ? replayed : played).map((step) => step.id).join(",")}`,
  );
  let previous = "";
  try {
    for (const step of played) {
      const from = checks.length;
      const t0 = Date.now();
      let status;
      if (step.simulator && step.id !== "chargement" && !sim.loaded) {
        status = "non jouée : le simulateur ne s'est pas chargé";
      } else {
        try {
          if (step.simulator && step.id !== "chargement") await prepare(step, previous);
          if (injected === step.id) throw new Error(`échec injecté par la routine au début de l'étape (--echec-injecte ${step.id})`);
          await step.run();
          status = checks.slice(from).every((c) => c.ok) ? "réussie" : "en échec";
        } catch (error) {
          if (step.simulator) sim.dirty = true;
          const where = step.simulator || step.id === "pages" ? await pageState() : "";
          check(`étape « ${step.name} » : déroulement`, false, `${String(error).split("\n").slice(0, 25).join(" ⏎ ")}${where ? ` ; ${where}` : ""}`);
          status = "arrêtée par une exception";
        }
      }
      previous = step.name;
      bilan.push({ id: step.id, name: step.name, status, ms: Date.now() - t0, tag });
      const count = checks.length - from;
      flush(`-- étape « ${step.name} » : ${status}, ${count} contrôle(s), ${duration(Date.now() - t0)}${tag}`);
    }
    // Sans l'étape « mémoire », qui fait ce contrôle : certains problèmes ne s'écrivent que sur la page, pas dans la
    // console (app/src/main.ts, report), et ce navigateur ne les verrait pas.
    if (sim.loaded && !played.some((step) => step.id === "memoire")) {
      const last = await diagnosticText().catch((error) => `page illisible : ${String(error).split("\n")[0]}`);
      check(
        "aucun problème affiché à la fin du parcours",
        !last && sim.problems.length === 0,
        `à la fin : ${last ? `« ${last} »` : "ligne vide"}` +
          (sim.reloads.length ? ` ; rechargements de départ : ${sim.problems.length ? sim.problems.join(" ; ") : "lignes vides"}` : ""),
      );
    }
    // Navigateur tué (--echec-injecte navigateur), comme par le système quand la mémoire manque : SIGKILL de ses
    // processus, enfants de celui de la routine.
    if (injected === "navigateur") {
      require("child_process").execFileSync("pkill", ["-KILL", "-P", String(process.pid)]);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  } finally {
    // Erreurs des pages et de la console (INT-06 de l'audit, version 0.3.64) : un contrôle compté comme les autres,
    // fait ici, après les étapes, pour l'être aussi quand le simulateur ne se charge pas (étapes non jouées) ou qu'une
    // étape s'arrête sur une exception. Chaque erreur distincte est nommée, avec son nombre d'occurrences ; au-delà de
    // 40, le nombre de celles qui restent.
    const describe = (list) => {
      const counts = new Map();
      for (const e of list) counts.set(e, (counts.get(e) ?? 0) + 1);
      const named = [...counts].slice(0, 40).map(([e, n]) => (n > 1 ? `${e} (${n} fois)` : e));
      return named.join(" | ") + (counts.size > 40 ? ` | et ${counts.size - 40} autre(s) erreur(s) distincte(s)` : "");
    };
    const admitted = errors.filter((e) => ADMITTED_ERRORS.some((pattern) => pattern.test(e)));
    const unexpected = errors.filter((e) => !admitted.includes(e));
    check(
      "aucune erreur de la page ni de la console",
      unexpected.length === 0,
      (unexpected.length ? `${unexpected.length} erreur(s) : ${describe(unexpected)}` : "aucune") +
        (admitted.length ? ` ; admises : ${describe(admitted)}` : ""),
    );
    // Fermeture du contexte : une exception qu'elle lèverait est comptée comme un échec, les contrôles du profil déjà
    // écrits (défaut relevé à la version 0.3.64). Avec Playwright 1.63, elle n'en lève pas quand le navigateur a été
    // tué avant elle (essai de la version 0.4.19, SIGKILL de ses processus) ; le profil suivant en relance un.
    await context.close().catch((error) => check("fermeture du contexte du profil", false, String(error).split("\n").slice(0, 5).join(" ⏎ ")));
    flush(`-- fin du profil ${name}${tag}`);
  }
  return { planned, steps: bilan, reloads: sim.reloads };
}

/**
 * Le profil, ses étapes réparties entre les navigateurs, puis la garde (chaque étape prévue a été jouée) et le bilan,
 * étapes et durées dans l'ordre de STEPS.
 */
async function playProfile(browsers, name, base, say, report) {
  const started = Date.now();
  const results = await Promise.all(
    browsers.map((browser, index) =>
      runProfile(browser, name, base, say, report, { index, count: browsers.length }).catch((error) => {
        // Une exception hors des étapes (contexte impossible à créer, par exemple) : le profil est compté en échec, ses
        // contrôles déjà écrits le restent.
        const who = browsers.length > 1 ? `, navigateur ${index + 1}/${browsers.length}` : "";
        report({ label: `profil ${name}${who} : déroulement`, ok: false, detail: String(error).split("\n").slice(0, 10).join(" ⏎ ") });
        return null;
      }),
    ),
  );
  const done = results.filter(Boolean);
  const planned = done[0]?.planned ?? [];
  const order = planned.map((step) => step.id);
  const steps = done.flatMap((result) => result.steps).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const played = new Set(steps.filter((s) => !s.status.startsWith("non jouée")).map((s) => s.id));
  for (const step of planned) {
    if (!played.has(step.id)) report({ label: `étape « ${step.name} » : prévue, non jouée`, ok: false, detail: "" });
  }
  const by = (status) => [...new Set(steps.filter((s) => s.status.startsWith(status)).map((s) => s.name))];
  const list = (names) => (names.length ? names.join(", ") : "aucune");
  // Le détail avant le résumé : « checks.py run » ne montre d'un contrôle en échec que ses dernières lignes.
  say(`-- durées du profil ${name}`);
  for (const s of steps) say(`   ${s.name} : ${s.status}, ${duration(s.ms)}${s.tag}`);
  say(
    `-- bilan du profil ${name} : ${steps.length} étape(s) en ${duration(Date.now() - started)}, ${browsers.length} navigateur(s) ; ` +
      `réussies : ${steps.filter((s) => s.status === "réussie").length} ; en échec : ${list(by("en échec"))} ; ` +
      `arrêtées par une exception : ${list(by("arrêtée"))} ; non jouées : ${list(by("non jouée"))} ; ` +
      `page rechargée après : ${list(done.flatMap((result) => result.reloads))}`,
  );
}

(async () => {
  if (!fs.existsSync(path.join(dist, "simulateur", "index.html")) || !fs.existsSync(path.join(dist, "index.html"))) {
    console.error(`Site construit introuvable dans ${dist} : lance d'abord cd app && npm run build.`);
    process.exit(2);
  }
  const server = await serve(dist);
  const base = `http://127.0.0.1:${server.address().port}`;
  const launch = () => chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const browsers = [];
  let failed = 0;
  const failures = [];
  // Rappelés à la fin, avec leur détail : avec plusieurs navigateurs, un échec peut être loin au-dessus.
  const recalls = [];
  const say = (line) => console.log(line);
  const report = (c, where) => {
    const text = `${c.label}${c.detail ? ` : ${c.detail}` : ""}`;
    if (!c.ok) {
      failed++;
      failures.push(`${where} : ${c.label}`);
      recalls.push(`rappel, ${where} : ${text}`);
    }
    console.log(`${c.ok ? "ok    " : "ÉCHEC "} ${text}`);
  };
  console.log("\n== pages");
  for (const c of checkLinks(dist)) report(c, "pages");
  for (const name of profileNames) {
    console.log(`\n== ${name}`);
    // Navigateurs lancés au premier profil ; un navigateur fermé ou tué pendant le profil d'avant est relancé.
    for (let i = 0; i < browserCount; i++) if (!browsers[i]?.isConnected()) browsers[i] = await launch();
    await playProfile(browsers, name, base, say, (c) => report(c, name));
  }
  await Promise.all(browsers.map((browser) => browser.close().catch(() => undefined)));
  server.close();
  if (recalls.length) console.log(`\n${recalls.join("\n")}`);
  console.log(`\n${failed} échec(s)${failures.length ? ` : ${failures.join(" ; ")}` : ""}`);
  process.exit(failed ? 1 : 0);
})();
