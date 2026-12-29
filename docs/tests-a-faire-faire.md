# Tests à faire faire

Liste tenue par Claude, à la demande de Julien (15 novembre 2026) : « Continue avec tes propres testes, tu me feras un fichiers avec la liste des testes a faire faire que je ferais faire et que je te donnerais pour ajuster. Mais c'est pas bloquant. » Rien de cette liste ne bloque le travail. Allégée le 12 décembre 2026 (version 1.0.134), puis le 29 décembre 2026 ; textes d'avant : `git show 1a7a001:docs/tests-a-faire-faire.md` et `git show f7c6453:docs/tests-a-faire-faire.md`.

**Julien n'a plus aucun essai à faire.** Il en reste un, T29, qui demande un iPhone : Julien n'en a pas (« le T29 je ne peux pas le faire j'ai pas d'iphone », 29 décembre 2026). Il se jouera si une personne qui en a un est disponible, par exemple pendant les tests avec des débutants. Tout le reste a été joué le 29 décembre 2026, par Claude en émulation ou par Julien (T21, T38), ou va aux tests avec des débutants.

Règle depuis cette date, demandée par Julien : un essai n'entre dans la liste que si l'émulation ne peut pas le faire.

## Comment rendre un résultat

Pour chaque test : son numéro ; la version lue à l'écran ; l'appareil et le navigateur ; ce qui a été fait ; ce qui a été vu ; une capture d'écran si possible. Julien donne les résultats à Claude, qui note ici le résultat et ce qu'il en fait.

## Avant tout test : lire la version

Depuis la version 0.3.59, le site dit quelle version il est : en bas de la page d'accueil (« Version X.Y.Z ») et dans la fenêtre « Crédits » du simulateur, au-dessus de la liste des crédits (« Version du site : X.Y.Z ») ; la ligne se lit à l'ouverture de la fenêtre, sans la faire défiler. Le numéro de la fenêtre des crédits est celui du code du simulateur que le navigateur a chargé : c'est lui qui compte. Un numéro plus ancien que la version attendue veut dire que le navigateur n'a pas chargé la dernière version publiée.

## Sur un vrai téléphone

Ce que l'émulation ne peut pas dire : la vitesse, la mémoire, Safari.

| N° | Depuis la version | Quoi faire | Quoi rendre | Résultat |
| --- | --- | --- | --- | --- |
| T29 | 0.4.15 | Avec une personne qui a un iPhone, si possible celui où le simulateur s'est arrêté au chargement, dans Safari, sans rien fermer avant : dix ouvertures de `simulateur/?diagnostic`, puis dix de `simulateur/?diagnostic=textures-legeres`. **À attendre : l'issue #306 change ce chargement ; ne le jouer qu'une fois publiée.** | Le nombre de démarrages réussis sur dix, pour chaque série ; une capture d'un arrêt et une d'un démarrage réussi ; le modèle de l'iPhone et la version d'iOS. Remplace T22. Texte complet : `git show f7c6453:docs/tests-a-faire-faire.md`. | Attend l'issue #306, puis une personne qui a un iPhone |

Facultatif, avec une personne qui se sert d'un lecteur d'écran (T24) : parcourir le panneau du boîtier et répondre à la première question de LUM-02 ; noter ce qui est lu deux fois. Les noms que le navigateur donne au lecteur sont vérifiés, pas ce qu'il en dit.

À venir, écrits par Claude après la fusion de chaque fonction, et joués d'abord en émulation : la fluidité du viseur après le Sujet 40 ; l'histogramme en direct et sa version de mesure (`docs/specifications/aides-exposition-viseur.md`) ; la balance des blancs.

## Joués par Claude en émulation

Le 29 décembre 2026, version 1.4.2, à la demande de Julien : Pixel 8 Pro émulé par Playwright (448 × 921 px tenu droit, 945 × 396 px couché), Chromium, doigt émulé, police Roboto, **rendu logiciel**. Aucune erreur de page. Le vrai téléphone de Julien fait environ 527 px de large, d'après sa densité d'affichage (T21) : la disposition (T27) a été rejouée à 527 × 1035 px. Ces essais ne disent rien de la vitesse, de la mémoire, du ressenti au doigt ni de Safari.

| N° | Ce qui a été vu | Suite |
| --- | --- | --- |
| T1, T3, T4, T19, T28 | La version se lit aux deux endroits ; la deuxième photo s'ouvre en haut ; français partout, même avec l'ancien réglage « en » ; fenêtres « Boîtier simulé » et « Crédits » lues en entier, « Fermer » visible, page des licences ouverte. | Faits. |
| T2, T11 | La fluidité est mesurée sur le vrai téléphone par T21 (`docs/outillage.md`). La ligne « zone nette » de l'indicateur suit un cran d'ouverture en 0,3 à 0,5 s, en rendu logiciel. | Faits ; la suite est le Sujet 40. |
| T5, T13, T14 | Rafale tenue pendant que le doigt glisse, sans menu ni sélection de texte ; un toucher pendant le calcul de la loupe ou le compte du retardateur ne rouvre pas l'écran de revue ; un défi quitté le reste après un rechargement. | Faits. |
| T6, T23 | L'indicateur qui clignote s'ouvre dix fois sur dix ; ISO 6400 et 1/4000 s : la phrase est en tête de la fenêtre ; absente quand rien ne clignote. Pointillés de l'autofocus visibles dans le viseur clair. | Faits. |
| T7 | Photo de 50 mm : le toucher pendant le calcul reste sans effet (6,4 m avant et après) ; à 200 mm, doigt glissé pendant le calcul : même orientation avant et après, pas de traînée. Rafale de deux vues, un doigt posé sur le viseur : même cadrage, contours simples. | Fait. |
| T8 | Six photos pendant le passage du chien : « œil », vers 9 m, sur les deux du premier passage ; « sujet le plus proche » sur les quatre autres, où sa tête n'est pas visible en entier. | Fait. |
| T9 | EXP-06, trois points du sol, rapport signal sur bruit : 68 à 71 à ISO 320 ; 60 à 62 à ISO 6400, soit 12 % de moins environ ; 15 à 18 à f/9 et 1/4000 s, soit 3,9 à 4,5 fois moins qu'à ISO 320. | Fait : la fiche annonce « change peu », puis environ 4,5. |
| T10 | MAP-05, couché, 35 mm : au même endroit, sous les pieds, 6,7 m en « 1 collimateur AF » et 5,9 m en « Élargir zone AF : autour » (la fiche : 6,6 m et 5,9 m). | Fait. |
| T15 | Aucune ponctuation seule en début de ligne ; dans une fiche, une unité seule l'était. | Corrigé (issue #448). |
| T16, T20, T34 | Dessin de LUM-02 : « source », « objet » et « mur » lisibles, sans se chevaucher ; pointillés de l'autofocus justes dans les deux zones ; au 70 mm, f/1.4, Sophia et Fabienne en vert, Percy et Dennis non, puis les quatre à f/8. | Faits. |
| T17 | SIT-05, couché, au 70 mm de la fiche : « manqués : Dennis, Percy » à f/1.4, « réussi » à f/2. Au 85 mm, le visage de Dennis sort du cadre, comme la fiche le dit. | Fait. |
| T18 | Le grain du bruit se voit dans la loupe à 100 % du viseur et dans celle de la photo, d'aspect proche ; sa force n'est pas mesurée. | Fait. |
| T26 | Après fermeture de l'onglet : mise au point, rafale, mode, correction et grille gardés ; focale revenue à 50 mm. | Fait. |
| T27 | Après cinq changements de réglage, viseur, cadre et déclencheur à la même place au pixel près, aucun libellé coupé ; couché, panneau à droite et déclencheur visible, même à 340 px de haut. À 527 px de large, l'écran de revue ne couvre pas l'écran. | Issue #452, corrigée depuis : en émulation à 527 × 1035 px, il couvre tout l'écran. |
| T30 | 224 px de glissé tournent l'appareil de 32° ; un doigt immobile, de 0°. À 200 mm, 30 px font défiler le cadre entier. | Issue #447. |
| T31 | « Comparer » est à côté de « Revenir au viseur » ; la légende commence par « Photo à comparer » ; la loupe montre l'autre photo. | Fait ; la compréhension va aux débutants. |
| T32, T33, T37 | Zones sombres et claires distinctes, deuxième ligne lue en entier ; ligne « Flou de bougé » et case « Sur trépied » visibles ; critère « photo sans bougé » manqué à main levée, réussi sur trépied. À 200 mm et 4 s, copies distinctes du décor, défaut déjà connu. | Issue #449 pour les nombres arrondis ; la compréhension va aux débutants. |
| T35 | Le bouton se voit sans faire défiler, « C'est fait » aussi ; pendant le compte du retardateur, la photo part quand même. | Issue #446, corrigée ; trouver le bouton sans aide va aux débutants. |
| T36 | Fichier `tutophoto.png`, 2,9 Mo, valide ; deux rafales rapides de cinq vues à la suite, sans rechargement. | Fait ; la mémoire et la durée : T38. |
| T39 | Version 1.5.2, à 448 px de large. La ligne de la vitesse se lit en entier, dès les réglages de départ (1/100 s, 0,7 px). À 200 mm, sommet et point verts à 1/500 s, orange de 1/400 s à 1/250 s, rouges de 1/200 s à 1/60 s ; sur trépied, « sur trépied » remplace le bougé attendu et le sommet devient gris. À 527 px, seuls les réglages de départ ont été vus. Cet essai porte le numéro T38 dans la version 1.5.0. | Fait ; la compréhension de « bougé attendu » et de « seuil de la norme » va aux débutants. |
| T40 | Version 1.6.0, avant sa publication, jouée le 29 décembre 2026 : l'éclairage des personnages (issue #316). Réglages de départ (M, f/8, 1/100 s, ISO 100 auto, 50 mm, à main levée), tenu droit et couché, à trois instants de la scène, comparés à la version 1.5.4. Les visages regardés (Sophia, Fabienne, Percy, et Dennis couché) restent lisibles, yeux et bouche compris, mais sont nettement plus sombres qu'avant. Le haut blanc de Sophia garde ses plis et ses coutures, y compris sous la taille, où la version 1.5.4 rendait un blanc presque uni (loupe de l'écran de revue). Part de la photo à la valeur maximale : de 1,5 à 1,9 % avant, de 0,05 à 0,08 % après. | Fait ; ce que montre un vrai écran, à sa luminosité, n'est pas vu. |
| T41 | Avant la publication de la correction de l'issue #282, à 448 × 921 px : en AF One-Shot et AF zone complète, verrouillé sur l'œil de Sophia, appareil tourné au doigt, puis « Avancer » dix fois. Horloge de la scène remise à l'instant du verrouillage à chaque vue, le repère reste sur son œil ; sur la version d'avant, il restait à la même place du viseur et la quittait. La pastille reste à 6,6 m. Sophia bouge d'elle-même, et le repère ne la suit pas. | Issue #282. La fluidité du repère sous un vrai doigt, sans retard ni saccade, n'est pas vue en rendu logiciel. |
| T42 | Version 1.7.0, avant sa publication, jouée le 29 décembre 2026 à 448 × 921 px et à 945 × 396 px (issue #284), « AF Servo », « AF zone complète », 85 mm, à côté du groupe. Sans toucher, le promeneur qui passe prend la mise au point. Un sujet proche touché sans visage détecté (à 8,4 m tenu droit ; la corbeille, à 7,3 m, couché) la garde pendant son passage. Changer « Sujet à détecter », « Retour au départ » et « Tout remettre au départ » oublient l'endroit. L'aide de la fenêtre « Mise au point » dit la règle, lue en faisant défiler. Un endroit touché sur le trajet du promeneur, à 10 ou 11 m, ne tient pas : il passe devant, ou son visage le reprend. | Fait ; l'aide dit les deux cas. La précision d'un vrai doigt, la vitesse et la fluidité ne sont pas vues. |

## Joués par Julien sur son téléphone

Le 29 décembre 2026, sur le Google Pixel 8 Pro de Julien :

- **T21** : `docs/outillage.md`, « Affichage de diagnostic ».
- **T38**, version 1.4.2, qui remplace T12, T25, et les durées et la mémoire de T33 et de T36 : « T38 s'est bien passé ». Photo à 135 mm et f/1.4 : « 256 rendus, calculée en 2,5 s », sous le plafond de 5 s. Deux rafales rapides, puis un passage par l'appareil photo du téléphone : ni rechargement ni message signalé. La capture montre l'écran de revue sans la disposition d'un téléphone : issue #452.

## Avec des débutants

Protocole retenu par Julien le 11 novembre 2026 : cinq testeurs, débutants de son entourage, chacun sur son propre téléphone ou ordinateur, et quatre critères pour étendre (`docs/historique.md` ; texte du protocole : `git show 1a7a001:docs/propositions.md`, section 2) ; depuis D14, ces critères ne bloquent plus le travail. Grille de relevé, une par testeur, à imprimer ou à recopier : `docs/grille-tests-debutants.md` (version 0.4.23). Les grilles remplies restent hors du dépôt, qui est public ; Julien les donne à Claude dans une session, et Claude écrit ici la synthèse, anonyme, puis ce qu'il en fait (`docs/publication.md`). Ce qui suit, sauf la synthèse, se lit avant les tests, mais ne se montre pas aux testeurs : il donne les réponses attendues.

À regarder pendant ces tests, sans le demander au testeur (venus de T31, T32, T33, T35 et T39) : trouve-t-il « Comparer » et « Tout remettre au départ » sans aide ; comprend-il que les points noirs et blancs montrent les zones sans détail ; comprend-il que le flou de bougé est celui d'une main moyenne ; comprend-il, dans l'indicateur d'équilibre, que « bougé attendu » parle de sa main et pas du sujet, et « sous le seuil de la norme » sans ouvrir « Limites et lecture » ?

### Ce qui entre dans la synthèse

- Y entrent : le code du testeur (A à E, dans l'ordre des séances) ; le type d'appareil (iPhone, téléphone Android, ordinateur…), son système et son navigateur, et leur modèle et leurs versions seulement quand un problème en dépend ; de l'affichage de diagnostic, s'il est relevé, les capacités de rendu en flottants et la limite du processeur graphique, et, comme le modèle, le nom du processeur graphique et la densité de l'écran seulement quand un problème en dépend ; la version du site ; le chargement de la scène et le calcul des photos ; pour chaque défi, le résultat, les photos prises, la durée et l'aide reçue ; le niveau de chaque réponse, avant et après ; les blocages et les remarques, dits sur le site, et une phrase du testeur quand elle aide à comprendre ; jamais rien qui le désigne.
- N'y entrent jamais : un nom, des initiales, un âge, un métier, un lien avec Julien, un lieu, une adresse, un numéro de téléphone, une photo d'une personne. Une photo ou une capture d'écran n'y entre que si elle ne montre que le site, vidée de ses métadonnées (`docs/publication.md`, « Images ») : une photo de l'écran prise avec un autre appareil peut montrer une main, un reflet ou la pièce, et ses métadonnées le lieu.

### Lecture des réponses

Chaque réponse prend un niveau : juste, en partie, ou faux (« ne sait pas » compris), d'après ce que disent les fiches. Ces niveaux sont un choix de Claude : aucune source lue ne dit comment noter de telles réponses (choix de la version 0.4.23, `git show 1a7a001:docs/propositions.md`, section 5, « Grille de relevé des tests avec les débutants », choix 9). La réponse mot pour mot reste dans la grille ; la synthèse en donne le niveau, et la phrase quand elle aide à comprendre.

| Question | Ce que disent les fiches | Juste | En partie | Faux |
| --- | --- | --- | --- | --- |
| « Pour flouter le fond, tu ouvres ou tu fermes le diaphragme ? » | Fermer le diaphragme (un nombre f plus grand) agrandit la zone nette (NET-01) ; la tache de flou d'un fond est proportionnelle à A = f / N, donc grandit quand le nombre f diminue (NET-06) ; pour un portrait au fond flou, « ouvre à f/2 ou davantage (f/1.8, f/1.6, f/1.4 : un nombre plus petit) » (BOI-07). | Ouvrir (une grande ouverture, un petit nombre f). | Sans objet : la question n'a que deux réponses. | Fermer, ou ne sait pas. |
| « Que fait l'autofocus continu ? » | En AF-C, l'appareil fait le point en continu tant que le déclencheur est à mi-course, et prédit la distance d'un sujet qui bouge : c'est le mode des sujets en mouvement ; en AF-S, la mise au point se verrouille (MAP-04, d'après le manuel du Nikon Z 6). | La mise au point se refait sans cesse, ou suit un sujet qui bouge. | Une mise au point faite par l'appareil, sans l'idée qu'elle se refait ou qu'elle suit le sujet. | Autre chose, ou ne sait pas. |
| « Que règle l'ISO auto ? » | L'appareil règle lui-même la sensibilité quand l'exposition optimale est impossible avec la valeur choisie ; une sensibilité maximale et une vitesse minimale l'encadrent ; en mode M, il la règle pour l'exposition optimale à la vitesse et à l'ouverture choisies (MES-10, d'après le manuel du Nikon Z 6). | L'appareil règle la sensibilité (les ISO) pour que la photo soit bien exposée. | La sensibilité, sans dire pour quoi ; ou la luminosité de la photo, sans dire par quoi. | Autre chose, ou ne sait pas. |

### Lecture des quatre critères

Les critères sont ceux que Julien a tranchés le 11 novembre 2026 : « tous les testeurs » (`git show 1a7a001:docs/propositions.md`, section 2). La synthèse les lit ainsi (choix 10 de la version 0.4.23, même page, section 5) :

1. Aucun blocage technique : pour chaque testeur, la scène s'est chargée à chaque ouverture du simulateur, et chaque photo s'est calculée. Un arrêt que règle un rechargement compte comme un blocage, avec le nombre de rechargements.
2. Chaque défi réussi sans aide extérieure, fiches comprises : pour chaque testeur et chaque défi, un bulletin a dit « réussi » sans aide de l'observateur ni d'un tiers, dans les 30 minutes des tâches. Ouvrir une fiche n'est pas une aide : « fiches comprises » se lit « les fiches permises », la première tâche demandant de trouver la recette dans une fiche. Pour la tâche 1, le critère ne juge que le défi ; la recette trouvée se lit avec les blocages.
3. Des réponses meilleures après qu'avant : pour chaque testeur, au moins une des trois questions monte (d'un niveau ou plus), et aucune ne descend. Un testeur qui répond juste aux trois avant ne peut pas répondre mieux : la synthèse le dit, sans compter le critère comme tenu pour lui.
4. Les problèmes relevés corrigés : tenu quand chaque problème relevé a la version qui le corrige ; un problème qui n'a que sa ligne dans la file de `docs/STATE.md` le laisse non tenu. La synthèse donne la suite de chacun.

### Synthèse

Aucune grille reçue au 29 novembre 2026. Quand les grilles arrivent : une ligne par testeur, puis chaque critère, tenu ou non, et la liste des problèmes relevés, chacun avec sa suite.

| Testeur | Appareil, système, navigateur | Version | Scène chargée ; photos calculées | SIT-05 | SIT-01 | SIT-06 | Réponses, avant puis après |
| --- | --- | --- | --- | --- | --- | --- | --- |
