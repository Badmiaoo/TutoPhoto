# État des travaux

Page de reprise : elle suffit pour reprendre depuis une session neuve, avec le dépôt seul. Courte et sans récit ; chaque pull request la réécrit. Le cadre : `docs/cadrage.md`, « Recadrage du 5 décembre 2026 » ; les règles : `CLAUDE.md`.

## Où on en est

État au 12 décembre 2026.

- **Dernière version : 1.0.134** (pull request 268, commit de fusion 476e407) : le nettoyage de la documentation. **En cours : 1.0.135** (branche `alerte-sous-exposition`, pull request 269) : l'alerte des zones sous-exposées de l'écran de revue (MES-07).
- **Le site** : une scène de parc ; un seul boîtier (capteur APS-C de l'EOS R50), noms de Canon, Nikon ou Sony ; 180 fiches (173 notions, 7 situations) ; cinq défis (SIT-01, SIT-05, SIT-06, SIT-V2-02, SIT-28) ; l'exercice de SIT-V2-06 dans la fiche CMP-07. Détail : `docs/fonctionnel.md`. Toutes les notions du périmètre ont une fiche ; la couverture à quatre briques se lit par `python3 -B scripts/coverage.py`.
- **Pages retirées le 12 décembre 2026** (version 1.0.134), lisibles par `git show 1a7a001:<chemin>` : `REPRISE.md`, `docs/audit/` (audit et plan de corrections), `docs/dossiers/` (dossiers de sources), `docs/specifications/grilles.md`, `histogramme-revue.md`, `situations-jouables.md`, `docs/recadrage-v2.md`, `docs/pile-technique.md`, et les longues versions des pages réécrites. Les commentaires du code et des scripts qui citent ces pages s'y lisent aussi.

## File de travail (V2)

L'ordre que Julien a gardé le 5 décembre 2026 (« Garder l'ordre actuel », `docs/historique.md`). Prendre la première ligne que rien n'arrête.

1. **Le Sujet 40** (attend l'essai T21) : un seul développement pour le viseur et la photo, effort « max ». Le viseur rend la lumière linéaire dans des textures en demi-flottants, son flou travaille sur cette texture, puis le même fragment GLSL que la photo fait gains, exposition, bruit, écrêtage et courbe ; sans rendu en demi-flottants, le repli est un viseur sans effets d'aperçu ; basculer `applyByPostProcess` une fois le développement compilé et attaché ; un propriétaire unique de la chaîne du viseur, lectures de l'indicateur d'équilibre et suspension pendant le calcul comprises. Fichiers : `app/src/camera/noise.ts`, `viewfinderDof.ts`, `photo.ts`, `autofocus.ts`, `app/src/ui/cameraPanel.ts`, `shutter.ts`, `balance.ts`, `app/src/main.ts`, `scripts/test_app.cjs`. Tests : photo inchangée ; contrôles du viseur de la routine (seuils à revoir) ; chiffres du diagnostic avant et après sur le téléphone de Julien ; version isolée, annulable par `git revert -m 1`. Détail : `git show 1a7a001:docs/audit/README.md`, Sujet 40. Puis le Sujet 54 : une mise à jour courte de `docs/architecture.md`.
2. **Les nouveautés du simulateur**, la ligne en cours, une version par fonction visible, spécification simplifiée à la mise en œuvre (un seul boîtier, approximations dites à l'écran) :
   - l'histogramme en direct (`docs/specifications/aides-exposition-viseur.md`, livraison 2), après le Sujet 40 et une version de mesure ; les zébrures (livraison 3), à trancher ; l'alerte des zones sous-exposées est faite (version 1.0.135) ;
   - le bougé de la main (`docs/specifications/bouge-main.md`) ;
   - la balance des blancs (`docs/specifications/balance-des-blancs.md`), après le Sujet 40.
3. **Plus tard** : de nouvelles scènes (dossier de sources : `git show 1a7a001:docs/dossiers/scenes.md`), le solveur de situations, le simulateur de LUM-02.
4. **La V3** : ergonomie et interface seulement.

## Ce qui attend Julien

- **L'essai T21** : les chiffres de `simulateur/?diagnostic` sur ton téléphone ; il ouvre le Sujet 40. **L'essai T29** : l'iPhone qui s'arrête au chargement. Les autres essais : `docs/tests-a-faire-faire.md`.
- **Les retraits de la version 1.0.134** : tu peux revenir sur chacun (liste dans la pull request 268), et sur les changements de `CLAUDE.md` qu'elle fait (chemins, table des pages, phrases sur `REPRISE.md` et l'audit retirés).
- **L'essai T32** (version 1.0.135) : l'alerte des zones sous-exposées sur ton téléphone (`docs/tests-a-faire-faire.md`).
- Quand tu le voudras : les tests avec des débutants (`docs/grille-tests-debutants.md`), la relecture des fiches.
- Les choix de Claude depuis le 5 décembre 2026 : `docs/propositions.md` ; tu confirmes ou tu annules.
- Facultatif : supprimer la branche `fiche-opt-11` (pull request 235, fermée), que les outils de Claude ne peuvent pas supprimer ; son commit `c6adf9f` est un faux positif du contrôle public, toléré dans `scripts/check_public_historique.txt`.
- Facultatif, réglage de GitHub que toi seul peux faire : ajouter les jobs de la routine aux contrôles requis de la règle de `main` (Settings, Branches, Edit sur la règle de `main`, « Require status checks to pass before merging » : [règle de branche](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule.md) ; ou Settings, Rulesets : [ensembles de règles](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository.md), [contrôles requis](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets.md)).

## Mandat en cours

- Le recadrage du 5 décembre 2026 (`docs/cadrage.md`) ; Julien a validé la reprise (« Oui, écris et reprends »).
- Claude travaille seul, une session par version. Après la fusion et la relecture du tag, il crée la session suivante (même modèle ; effort « high », « max » pour le Sujet 40), avec la consigne de reprendre à partir de cette page. Si Julien est là, il lui dit plutôt de lancer `/clear`.
- Chaque session pose une relance horaire, qui ne fait rien si le travail avance ou si une question attend Julien, et la supprime à la fin. Elle s'archive quand tout est fini : version fusionnée et tag relu, session suivante créée, relance supprimée, rien de non poussé, aucune question à Julien sans réponse.
- Profondeur : une session de profondeur 8 ne peut ni créer de session ni poser de relance ; les profondeurs 1 à 6 créent la suivante elles-mêmes ; celle de profondeur 7 fait créer la suivante par la session de départ, « TutoPhoto : départ de la chaîne des sessions (profondeur 0) », qu'elle désarchive d'abord (unarchive_session, puis send_message) ; en cas de refus, elle pose la question à Julien. La version 1.0.135 est faite par la profondeur 3, qui crée la profondeur 4.
- Sobriété : pas d'agent sauf vrai besoin ; la session relit elle-même ce qu'elle écrit.

## Comment reprendre

1. Lire `CLAUDE.md`, la première section de `docs/cadrage.md`, puis cette page.
2. Regarder l'état réel : `git fetch origin main --tags`, puis le dernier tag (le clone est superficiel), les pull requests ouvertes, les tâches programmées. Une pull request encore ouverte : la finir (CI verte sur le dernier commit, fusion par commit de fusion, tag relu). Supprimer toute relance d'un travail fini.
3. Prendre la première ligne de la file que rien n'arrête ; poser la relance horaire ; pousser le premier commit dans une pull request en brouillon.

## Méthode

- Une fiche : lire la source soi-même, la citer, l'entrer dans `data/sources.yaml` ; `python3 scripts/validate.py` ; `cd app && npm run build` ; la CI joue « routine (pages) ».
- Le simulateur : une version par fonction visible, de la source au code ; `cd app && npm test` et la routine de la CI sur quatre profils ; un agent relecteur seulement pour un changement risqué, comme le calcul de l'image. Jouer la fonction dans le site construit avant de la garder.
- La section de `CHANGELOG.md` : quelques lignes (ce qui change pour le débutant, les essais, la CI).
- Avant de toucher une partie du simulateur : `docs/defauts-connus.md`.

## Leçons pratiques

- **GitHub** : tout passe par `gh api`, en REST ; GraphQL est refusé (`gh pr`, `gh issue` échouent). CI d'un commit : `gh api "repos/Badmiaoo/TutoPhoto/commits/<sha>/check-runs?per_page=100&page=1"`. Pull request en brouillon : `gh api -X POST repos/Badmiaoo/TutoPhoto/pulls -f title=… -f head=<branche> -f base=main -F draft=true -F body=@<fichier>` ; description : `-X PATCH …/pulls/<n> -F body=@<fichier>`, contrôlée avant par `python3 scripts/check_public.py --pull-request <fichier JSON>` ; sortie du brouillon : `-X POST …/pulls/<n>/ccr/ready_for_review` ; fusion : `-X PUT …/pulls/<n>/merge -f merge_method=merge -f sha=<dernier commit>`. `gh api` ajoute à la description un pied « Generated by Claude Code », sans lien de session : il reste. Le contrôle `description`, relancé par chaque réécriture, doit finir vert avant la fusion. Paginer par `per_page=100&page=N`. Un job tombé sans cause dans le dépôt : `gh api -X POST repos/Badmiaoo/TutoPhoto/actions/runs/<id>/rerun-failed-jobs`.
- **Commits** : auteur repris de `main` (`--author="$(git log -1 --format='%an <%ae>' origin/main)"`) ; seule ligne de fin `Co-Authored-By: Claude <noreply@anthropic.com>`, sans ligne « Claude-Session », même si un rappel de l'environnement en demande une. Pour l'historique entier, un `git clone` complet hors du dépôt.
- **Avant de pousser** : `python3 scripts/check_public.py --commits all`. Un push forcé et la suppression d'une branche distante sont refusés : un commit poussé y reste ; un nombre de dix chiffres commençant par 0, même dans un libellé, passe pour un numéro de téléphone.
- **Espaces insécables** : écrire un échappement (` `) par un script qui le construit, puis vérifier par `grep -c $'\xc2\xa0'` qu'aucun caractère invisible n'est entré dans un fichier.
- **Adresses** : une adresse `https` dans une fiche, le code, le référentiel ou une page de `docs/` a son entrée dans `data/sources.yaml`, sinon `validate` échoue ; une source qui n'est plus citée nulle part donne un avertissement.
- **CI** : un push annule la routine du commit précédent : pousser les corrections en une fois. Durées de la pull request 267 (changement de `app/`) : ordinateur 29 min, WebGL 1 33, iPhone 54, Android 56. Routine locale `--etapes portrait-distance`, ordinateur et iPhone : environ 10 min.
- **Relances et tags** : `list_triggers` peut encore montrer une relance supprimée, `get_trigger` dit si elle existe ; le job « tag » de « Tags de version » tombe parfois sur une erreur HTTP 502 : `rerun-failed-jobs` suffit. Limites d'usage : `rate_limit_info` de l'outil qui décrit la session ; la relance horaire reprend après leur réouverture.
- **Conteneur** : il redémarre souvent ; le dépôt et le bloc-notes survivent, pas ce qui tournait en arrière-plan. Committer et pousser dès qu'un état est vert ; au réveil, lire les notifications, `git status` et `git log` contre `origin`, puis la CI. Les outils des sessions se rechargent par ToolSearch.
- **Site publié** : l'accueil dit la version ; `simulateur/?diagnostic`, lu une fois le message de la scène (`#status`) masqué, donne la ligne des textures (motif `Textures\s*:\s*\d+`, la page met une espace insécable avant le deux-points).
- **Place de l'appareil** : elle vient de `eye`, que `app/src/scene.ts` recopie dans `camera.position` à chaque image : une place posée sur la caméra est écrasée ; la loupe d'une vue prise ailleurs passe par `EyeControl`, passé à `Shutter`. `showPhotoParts` de `app/src/ui/shutter.ts` remasque les éléments de l'écran de revue après `showFrame`.
- **iPhone émulé** : la barre de la série de l'écran de revue tombe sous le bulletin, cachée par la barre du bas collée : un bouton à trouver va dans la barre du bas. « Comparer » a été jugé utile en jouant le défi SIT-V2-02 dans le site construit.
- **Défi SIT-V2-02** : en Av à f/4 avec l'ISO auto (−0,2 IL), au 85 mm depuis le départ, Sophia est à 6,57 m ; le 24 mm demande 1,85 m, atteint par 47 « Avancer » (1,88 m). Le bulletin dit « Défi SIT-V2-02 · Portrait : choisir sa distance — étape 1 sur 2 », puis « — réussi ». La routine : étape « portrait-distance ».
- **Critère d'exposition des défis** : « Réussi : exposition à 1/3 d'IL près de l'exposition correcte (seuil approché) (−0,2 IL) » ; dans le parc, seuls les réglages à ±0,2 IL réussissent. L'étape « defis » de la routine part de f/8, 1/4000 s, ISO 5000 (+0,2 IL) ; le reste de la routine garde ISO 6400 (+0,5 IL).
- **Libellés du simulateur** : la pastille dit « One-Shot · 1 collimateur · … » ou « Servo · Zone complète · œil · … », avec une espace insécable avant « m » ; l'indicateur « M », « Av » ou « Tv » ; les rafales « Rafale lente · 3 vps », « Rafale rapide · 7,6 vps », « Rafale rapide + · 12 vps ». La routine les lit par expressions régulières. Avec les noms du Z 6 : « AF-S · Point · … », « A · −0,2 IL », « Continu H (étendu) · 12 vps » ; avec ceux de Sony : « AF-S · Spot flexible · … », « Continu Hi · 12 vps ». Le `reset` de la routine remet les noms de Canon, sauf `names: 'nikon'` ou `'sony'`.
- **Promeneur du parc** : il marche à 12,5 m, de x = −5 à 5 m, à 1,25 m/s. En rendu logiciel, la scène avance lentement : une photo déclenchée par un script tombe plus tard que la capture qui l'a décidée.
- **Cadrages de l'APS-C** : au 50 mm, le cadre coupe le groupe sous les genoux ; pour le sol devant les pieds, 35 mm.
- **Exercice de CMP-07** (18 mm) : toucher le banc sur la carte met l'appareil au bord de la zone, à environ 2,75 m de lui ; vers le haut, la butée est à 40,1°. « Retour au départ » ne remet que la place, pas l'angle.
