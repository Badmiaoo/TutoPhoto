# Décisions de Julien

Les décisions de Julien encore en vigueur, datées et citées ; rien d'autre (`CLAUDE.md`). Réécrite le 12 décembre 2026 (version 1.0.134) : les décisions remplacées et le récit des versions sont sortis de la page ; l'ancienne page, avec ses citations complètes et les questions posées : `git show 1a7a001:docs/historique.md`. Le cadre en vigueur : `docs/cadrage.md`, « Recadrage du 5 décembre 2026 », qui l'emporte sur ce qui le contredit plus bas.

## Le projet

- **7 novembre 2026** : public des boîtiers reflex et hybrides seulement ; la photo au smartphone, les compacts et les bridges sont hors du périmètre. Scènes en 3D de synthèse. Nom : TutoPhoto. Site statique sur GitHub Pages, publié à chaque fusion sur `main` ; dépôt public, Julien comme auteur des commits et titulaire du copyright dans `LICENSE`. Claude gère la configuration de ce dépôt, et de lui seul ; les réglages de GitHub hors de portée de ses outils restent faits par Julien, sur indication de Claude.
- **7 novembre 2026** : licences : code sous MIT, contenus et données sous CC BY-SA 4.0, modèles et textures 3D de tiers sous CC0 ou CC BY seulement (`docs/licences.md`).
- **7 novembre 2026** : moteur 3D Babylon.js ; TypeScript et Vite, dans `app/`.
- **7 novembre 2026** : Claude fusionne lui-même ses pull requests quand la CI est verte ; un tag `vX.Y.Z` par pull request fusionnée, décrit dans `CHANGELOG.md`.
- **15 novembre 2026** (D7) : « Retire la traduction anglaise, on garde tout en full français. »
- **15 novembre 2026** (D8) : il renonce aux tags `v0.2.0`, `v0.2.1` et `v0.2.2`.
- **15 novembre 2026** (D9) : le passage d'une notion en activité compte comme un reclassement (numéro Y, `CHANGELOG.md`, « Numérotation »).
- **15 novembre 2026** (D2, D3, D5) : le champ `used_in` de `data/sources.yaml` est retiré (`scripts/validate.py` calcule où chaque source est citée) ; un champ `terms` par notion pour le vocabulaire des marques ; les ouvertures s'écrivent avec un point, « f/5.6 ».

## Méthode de travail

- **13 novembre 2026** : aucun sujet commencé ne reste sur la machine de Claude ; chaque pull request fusionnée contient ce qu'il faut pour reprendre d'une session neuve.
- **15 novembre 2026** : les questions à Julien se posent dans la session, par des questions à choix. Après chaque fusion, en son absence, Claude crée la session suivante.
- **15 novembre 2026** (D14) : « Continue avec tes propres testes, tu me feras un fichiers avec la liste des testes a faire faire que je ferais faire et que je te donnerais pour ajuster. Mais c'est pas bloquant. » (`docs/tests-a-faire-faire.md`).
- **19 novembre 2026** : « Tu continues sur le même model, une session par sujets avec la relance horaire et tu continues tant que on a pas fini tous les sujets » ; une session de profondeur 0 recrée la chaîne quand la limite de profondeur est atteinte.
- **28 novembre 2026** : « Archive automatiquement les conversations de cette suite uniquement quand elles sont finies ».
- **12 décembre 2026** : nettoyage de la documentation : « Mettons a jours les readme.md, les doc technique et les doc fonctionnelle. Et repartons proprement en ne gardant que les parties pas encore fini ou a venir. » (version 1.0.134).
- **15 décembre 2026** : le dépôt se plie au paquet claude-kit : « le kit a toujours raison », « les dépôts doivent se plier au kit, pas d'exception, on adapte les dépôts ». Ses règles (`CLAUDE.md`, `.claude/rules/core.md`) remplacent l'ancien `CLAUDE.md` ; ce qui est propre à TutoPhoto est dans `.claude/rules/project*.md`.
- **15 décembre 2026** : « Claude ne décide pas. Fusion quand la CI est verte uniquement en mode Claude cloud. » Claude ne tranche plus un choix qui change ce que voit le débutant, il pose la question ; hors d'une session cloud, la fusion attend Julien. La page des choix de Claude est retirée (`git show e3ed4f6:docs/propositions.md`). Le niveau d'effort et l'usage des agents sont ceux du paquet (« le kit gagne ! ») ; le modèle des sessions est celui que fixe le paquet (« le kit gagne, on retire aussi »), et ses noms de modèles peuvent figurer dans le dépôt. « Une session par version, qui crée la suivante » reste (« c'est le vrai comportement qu'on veut ») et vit dans le paquet (`.claude/reference/sessions.md`). Sorties de la page, parce que remplacées : du 15 novembre, « Claude décide sans l'attendre » et les délégations D12 et D13 (mise en page sur téléphone, notices de licence : « retire ») ; du 28 novembre, le modèle des sessions ; du 5 décembre, le niveau d'effort.
- **15 décembre 2026** : la routine en entier seulement pour une version « majeur, mineur et à la demande » ; un patch ne joue que les essais des parties touchées. « Ce fonctionnement de tests doit être partout pareil » : il est dans le paquet (`.claude/rules/workflows.md`), et le numéro de version dit l'importance du changement (`CHANGELOG.md`, « Numérotation »).
- **15 décembre 2026** : les fichiers texte que Claude laisse partout « polluent énormément » et ne sont « jamais cleaned » : un fichier texte ne se commite plus qu'à une place déclarée, et les plans, notes et rapports d'une session restent hors du dépôt (`.claude/rules/docs.md`, contrôle `text-places`).
- **15 décembre 2026** : « supprime toutes les branches inutiles. Inscris aussi cette règle dans le ClaudeKit » : une branche fusionnée se supprime (`.claude/reference/git.md`).
- **15 décembre 2026** : une mise à jour de dépendance qui échoue se corrige si la correction est petite ; sinon elle devient une issue et sa pull request se ferme (« oui fais ça » ; `.claude/reference/github.md`).
- **15 décembre 2026** : le suivi passe par les issues GitHub : les défauts connus et les questions ouvertes sont les issues #272 à #331. Renovate par son application GitHub, avec « la config recommended classic avec auto merge en plus ».

## La scène et le simulateur

- **8 novembre 2026** : le fond et l'éclairage de la scène de parc viennent d'une photo à 360° (autumn_hockey, Greg Zaal, CC0) ; seul le premier plan est en 3D (personnages de Renderpeople et chien sous CC BY 4.0). L'appareil se déplace peu : on tourne et on zoome, les sujets bougent.
- **8 novembre 2026** : le viseur montre en temps réel le cadrage, l'exposition et une profondeur de champ approchée ; au déclenchement, la photo est calculée par accumulation de rendus. Crans par tiers ; objectif virtuel de 18 à 200 mm ouvrant à f/1.4, présenté comme tel. Toucher le viseur choisit le point net. De 16 à 256 rendus, 5 s de calcul au plus.
- **9 novembre 2026** : bruit physique, coloré selon la matrice de Bayer, visible dans le viseur et sur la photo. « Tout doit se voir dans le viseur et sur la photo » ; un interrupteur coupe l'aperçu, pour s'entraîner ; loupe jusqu'à 100 %. Flou du viseur en disque de taille physique (option B). Indicateur d'équilibre en triangle (forme B). Pour la zone automatique : « fais ce qu'il y a de plus réaliste, ça reste une sandbox de simulation pour entraînement. »
- **10 novembre 2026** : LUM-02 en activité interactive (schéma 2D, retenu le 11 novembre) ; le solveur de situations plus tard ; pour l'ISO auto, l'option la plus large (priorités et correction).
- **11 novembre 2026** : un défi par situation, un bulletin après chaque photo ; fiches publiées avant relecture, avec la mention « en relecture » ; l'accueil à la racine, le simulateur sous `simulateur/` ; fiches ouvertes par-dessus le simulateur. Descriptions de pull request sans lien de session, contrôlées par la CI.
- **11 novembre 2026** : densité du viseur plafonnée à 2, version isolée, à juger (essai T2).
- **11 novembre 2026** : protocole de test avec les débutants : cinq testeurs de son entourage, chacun sur son appareil (`docs/grille-tests-debutants.md`).
- **12 novembre 2026** : les grilles de cadrage sont les mêmes pour tous les boîtiers (« faisons les même pour tous les boitiers »). La balance des blancs est reportée tant que le viseur et la photo n'ont pas un développement commun (éviter la dette technique).
- **15 novembre 2026** (D10, D11) : « Les neuf refontes de l'audit. » ; le développement du viseur et de la photo est partagé (Sujet 40).
- **15 novembre 2026** (D1) : pas d'annulation du retardateur par un second appui.
- **28 novembre 2026** (D21) : « Mesurer sur la photo » : la ligne « bruit » du bulletin vient de la photo (fait, version 0.4.20). Sujet 51 (identifiant de boîtier) : « Ne pas le faire ».
- **5 décembre 2026** : l'alerte des zones sous-exposées est gardée : « On la garde et pour les boitiers ou tu as pas la doc tu même la même chose que le boîtier Sony . Le but est d'avoir un effet visuelle pour apprendre. » D28 : « situations: all » (fait). D20 : « Ajouter un critère » d'exposition aux défis (fait, version 1.0.129). Pas de grille 9 × 9.
- **19 décembre 2026** : à la question « Pour #280 et #307, je fais les changements recommandés ? », « Oui les deux ». Le critère « œil net » du défi SIT-01 renvoie aussi à MAP-04, qui explique le verrouillage de l'AF One-Shot (fait, version 1.1.9) ; les grilles de cadrage se tracent comme la zone couverte par l'autofocus, en blanc à 85 % et en noir à 65 % au lieu de 70 % et 35 % (issue #307 ; fait, version 1.1.10).
- **26 décembre 2026** : à la question « Que doit faire le bouton « + » ? » de la molette « Vitesse », « Aller plus vite » : « + » raccourcit la pose et « − » l'allonge, à l'inverse d'avant (issue #275, fait).
- **26 décembre 2026** : sur téléphone, le message d'échec couvrait le triangle de l'indicateur d'équilibre ; à la question « Que doit faire ce message ? », « Se décaler à droite » : l'indicateur et la vue de dessus se déplient devant lui (issue #291, fait).
- **26 décembre 2026** : à la question « Où veux-tu le bouton « Tout remettre au départ » ? », « Fenêtre Boîtier simulé », plutôt que la barre sous le viseur ou la vue de dessus (issue #274, fait).
- **27 décembre 2026** : à la question « Quel fichier « Enregistrer la photo » doit-il donner ? », « Enregistrer en PNG » : `tutophoto.png`, exactement l'image de l'écran, plutôt que le JPEG d'avant ou un JPEG de qualité maximale (issue #302, fait).
- **27 décembre 2026** : à la question « Que doit-il dire quand un défi est choisi ? », pour le bouton des défis de l'en-tête, « Un nom court », plutôt que le titre entier ou un libellé selon l'écran ; pour SIT-28, « Défi selfie », plutôt que « Défi autoportrait », qui débordait à 320 px de large (issue #295, fait).
- **29 décembre 2026** : à la question « Veux-tu que je lance ces trois sessions, avec l'option 1 pour #330 et les choix recommandés pour #338 ? », posée après « seuls les textes changent. On garde la courbe actuelle du bougé, la mention actuelle à l'écran et l'absence de stabilisation. », « Lance les trois sessions » : le bougé garde la courbe de la norme pour 600 g ou plus, la mention « approximation » de l'écran ne change pas et son détail va dans MVT-02, et le simulateur reste sans stabilisation (issue #338, fait).
- **29 décembre 2026** : à la question « Faut-il assombrir les personnages pour qu'ils reçoivent la même lumière que le décor ? », captures avant et après à l'appui, « Assombrir, lancer (Recommandé) » : intensité 1/1,93, les 12,5 IL gardés (D15 et D16, issue #316). Les modes de mesure de la lumière : « La noter à part (Recommandé) » (issue #440).
- **29 décembre 2026** : à la question « Que faire du ciel du parc ? », « Le dire, puis vrai ciel (Recommandé) » : l'écran le dit d'abord, le vrai ciel vient après #316 et Julien voit les images avant (issue #317).
- **29 décembre 2026** : « je suis tes reco sur toutes les questions », écrit devant la question du repère vert (issue #282) ; les suivantes ne lui ont pas été affichées une par une. Les recommandations des plans des issues #279, #282, #284, #297, #306, #315, #319, #321, #325, #326 et #328 sont donc retenues ; chaque issue dit lesquelles. Dans le viseur, pas de flou de mouvement, et l'écran le dit (D32).
- **29 décembre 2026** : par la même phrase, les choix de Claude du 5 au 12 décembre 2026 (`git show e3ed4f6:docs/propositions.md`), ceux de la version 1.1.0 (`docs/specifications/bouge-main.md`) et les retraits de la version 1.0.134 (pull request 268) restent en place. D22 : le sens du cadre suit l'écran jusqu'à la V3 ; D25 : le plafond du flou du viseur se revoit avec le Sujet 40 et l'essai T21 ; D27 : la brique « situation réelle » n'est plus exigée. Julien peut revenir sur chacun.
- **29 décembre 2026** : à la question « Est-ce que je lance aussi tout le travail qu'elles demandent ? », coût des 12 plans à l'appui, « Tout lancer (Recommandé) » (issues #279, #282, #284, #297, #306, #315, #316, #317, #319, #321, #325 et la partie 1 de #328).
- **29 décembre 2026** : à la question « As-tu déjà un accord écrit de Renderpeople ? », « Oui, j'en ai un » ; puis, le même jour, « objectif utiliser des libre de droit pour remplacer les rederpeople » : les cinq modèles seront remplacés (issue #442), et le plan de #325, qui les gardait, n'est pas lancé.
- **29 décembre 2026** : « et tu utilisera aussi le skill de design pour refacto completement l'interface stp aussi dan sune issue dedié » (issue #441, plan en cours). Le même jour, la direction : « Direction A, « la bague ». » ; puis, plan à l'appui, « Tout, tout de suite » (sans attendre la V3 ni la fin des corrections), « Ceux d'aujourd'hui (Recommandé) » pour les personnages des photos, et « D'accord, lancer (Recommandé) » pour le coût des six versions.
- **29 décembre 2026** : « pourquoi tu ne les fias pas toi meme via une emulation d'un google pixel 8 pro ? », puis « lance les alors, fait en sorte de reduire au maximm le nombre de tests qu emoi je dois lancer manuellement » : un essai n'entre plus dans `docs/tests-a-faire-faire.md` que si l'émulation ne peut pas le faire. Puis « le T29 je ne peux pas le faire j'ai pas d'iphone » : T29 ne l'attend plus, il se jouera avec une personne qui a un iPhone, et l'outil de relevé que #306 prévoyait pour lui est reporté (« Le reporter (Recommandé) »).

## Le recadrage du 5 décembre 2026

Quatorze questions à choix ; réponses citées (« (R) » : la recommandation de Claude) :
1. Le but de la V2 : « Tout le référentiel ».
2. Les boîtiers : « Noms seuls, un capteur ».
3. La fidélité : « Approché, dit (Recommandé) » : une approximation quand aucune source ne tranche, dite à l'écran.
4. La méthode : « Je te laisse faire le meilleur choix pour ça. Mais n'oublie pas qu'on est sur un outil pour débutants pour moi. On est pas sur une application de prod marchands le c'est du pur perso. On est pas une appli pro. Le coût des agents et de tokens ne doit pas exploser. […] »
5. Pour qui : « Oui, moi d'abord ».
6. Le but : « Un mix entre les deux. La retouche photo effectivement on exclut, mais la compo faut un minimum, l'exposition est importante aussi pour mois tout ça fait partie des bases. Jugeons de tout ça le plus pragmatiquement. »
7. L'ampleur : « Fiche courte, simu si utile ».
8. La direction : « Garder l'ordre actuel » : le Sujet 40 dès l'essai T21, puis les nouveautés.
9. Les noms affichés par défaut : « Canon ».
10. D'ici l'essai T21 : « Fiches courtes (Recommandé) ».
11. Le numéro de version : « 1.0.0 maintenant (Recommandé) ».
12. Les choix de Claude et les décisions de l'audit en attente : « Tout clore (Recommandé) » : les choix tenus pour acceptés, les décisions tranchées par Claude (`git show e3ed4f6:docs/propositions.md`, « Recadrage de la V2 »).
13. Le cadre réécrit (`docs/cadrage.md`) : « Oui, écris et reprends ».
14. L'effort des sessions : « high, max si difficile (Recommandé) ».
