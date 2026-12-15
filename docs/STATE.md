# STATE.md - état des travaux

Page de reprise : elle suffit pour reprendre depuis une session neuve, avec le dépôt seul. Courte et sans récit ; chaque pull request la réécrit. Le cadre : `docs/cadrage.md`, « Recadrage du 5 décembre 2026 » ; les règles : `CLAUDE.md` et `.claude/rules/`.

## Où on en est

État au 15 décembre 2026.

- **Dernière version : 1.0.140** : un fichier texte ne se commite qu'à une place déclarée (contrôle `text-places`). La 1.0.139 : Renovate fusionne sans attendre son tour. La 1.0.138 : relecture de la migration. La 1.0.137 : le niveau d'une version décide de ce que joue la routine. La 1.0.136 : le dépôt se plie au paquet claude-kit. La précédente, 1.0.135 (pull request 269) : l'alerte des zones sous-exposées de l'écran de revue (MES-07).
- **Le site** : une scène de parc ; un seul boîtier (capteur APS-C de l'EOS R50), noms de Canon, Nikon ou Sony ; 180 fiches (173 notions, 7 situations) ; cinq défis (SIT-01, SIT-05, SIT-06, SIT-V2-02, SIT-28) ; l'exercice de SIT-V2-06 dans la fiche CMP-07. Détail : `docs/fonctionnel.md`. Toutes les notions du périmètre ont une fiche ; la couverture à quatre briques se lit par `python3 -B scripts/coverage.py`.
- **Le paquet claude-kit est installé** (version dans `.claude/kit/VERSION`) : ses règles remplacent l'ancien `CLAUDE.md`, et ce qui est propre à TutoPhoto est dans `.claude/rules/project*.md`. Décisions de Julien du 15 décembre (`docs/historique.md`) : Claude ne tranche plus un choix qui change ce que voit le débutant, il pose la question ; il ne fusionne sa pull request qu'en session cloud, CI verte sur le dernier commit.
- **Suivi** : les défauts connus et les questions ouvertes sont des issues GitHub, #272 à #331 à leur création, étiquettes `defaut` (45) et `question-ouverte` (15). Avant de toucher une partie du simulateur, lire les issues `defaut` qui la concernent.
- **CI** : les contrôles d'une pull request tournent une fois, quand elle sort du brouillon ; un commit plus récent annule le lancement en cours ; à la fusion, seuls tournent la publication du site et le tag de la version (`.github/workflows/kit-version.yml`). Pour un patch, la routine joue sur le seul profil ordinateur ; pour une version mineure ou majeure, ou à la main, sur les quatre (`docs/outillage.md`). Choisir aussi les étapes d'après les fichiers changés reste à faire : issue #334.
- **Pages retirées le 12 décembre 2026** (version 1.0.134), lisibles par `git show 1a7a001:<chemin>` : `REPRISE.md`, `docs/audit/` (audit et plan de corrections), `docs/dossiers/` (dossiers de sources), `docs/specifications/grilles.md`, `histogramme-revue.md`, `situations-jouables.md`, `docs/recadrage-v2.md`, `docs/pile-technique.md`, et les longues versions des pages réécrites. Les commentaires du code et des scripts qui citent ces pages s'y lisent aussi.
- **Pages retirées le 15 décembre 2026** (version 1.0.136), lisibles par `git show e3ed4f6:<chemin>` : `docs/etat-des-travaux.md` (devenue cette page ; ses sections « Mandat en cours », « Comment reprendre », « Méthode » et « Leçons pratiques » sont passées dans le paquet et dans `.claude/rules/project*.md`), `docs/defauts-connus.md` et `docs/questions-ouvertes.md` (devenues des issues), `docs/propositions.md` (les choix de Claude du 5 au 12 décembre 2026 ; plus rien ne s'y ajoute, Claude pose la question), `.github/workflows/tag.yml`. Les commentaires du code qui citent ces pages s'y lisent aussi.
- **Lignée** : la session suivante lit sa profondeur avec `get_session` (`lineage`) et suit `.claude/reference/sessions.md`.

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
- Les choix de Claude du 5 au 12 décembre 2026, que tu n'as pas relus : `git show e3ed4f6:docs/propositions.md` ; tu peux revenir sur chacun.
- Les décisions que `docs/camera-physique.md` et `docs/contenus.md` disent en attente : D15, D16, D22, D25, D27, D32.
- La pull request 270 (bougé de la main) porte aussi la version 1.0.136 : elle prendra 1.0.137 à son rebase.
- Facultatif : supprimer la branche `fiche-opt-11` (pull request 235, fermée), que les outils de Claude ne peuvent pas supprimer ; son commit `c6adf9f` est un faux positif du contrôle public, toléré dans `scripts/check_public_historique.txt`.
- Facultatif, réglage de GitHub que toi seul peux faire : ajouter les jobs de la routine aux contrôles requis de la règle de `main` (Settings, Branches, Edit sur la règle de `main`, « Require status checks to pass before merging » : [règle de branche](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule.md) ; ou Settings, Rulesets : [ensembles de règles](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository.md), [contrôles requis](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets.md)).
