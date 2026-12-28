# STATE.md - état des travaux

Page de reprise : elle suffit pour reprendre depuis une session neuve, avec le dépôt seul. Courte et sans récit ; une pull request ne la change que si l'état ou la file change, sans y répéter la version. Le cadre : `docs/cadrage.md`, « Recadrage du 5 décembre 2026 » ; les règles : `CLAUDE.md` et `.claude/rules/`.

## Où on en est

État au 28 décembre 2026.

- **Le site** : une scène de parc ; un seul boîtier (capteur APS-C de l'EOS R50), noms de Canon, Nikon ou Sony ; 180 fiches (173 notions, 7 situations) ; cinq défis (SIT-01, SIT-05, SIT-06, SIT-V2-02, SIT-28) ; l'exercice de SIT-V2-06 dans la fiche CMP-07. Détail : `docs/fonctionnel.md`. Toutes les notions du périmètre ont une fiche ; la couverture à quatre briques se lit par `python3 -B scripts/coverage.py`.
- **Le paquet claude-kit est installé** (version dans `.claude/kit/VERSION`) : ses règles remplacent l'ancien `CLAUDE.md`, et ce qui est propre à TutoPhoto est dans `.claude/rules/project*.md`. Décisions de Julien du 15 décembre (`docs/historique.md`) : Claude ne tranche plus un choix qui change ce que voit le débutant, il pose la question ; il ne fusionne sa pull request qu'en session cloud, CI verte sur le dernier commit.
- **Suivi** : les défauts connus et les questions ouvertes sont des issues GitHub, étiquettes `defaut` et `question-ouverte`. Avant de toucher une partie du simulateur, lire les issues `defaut` qui la concernent. Chaque issue ouverte porte aussi une étiquette d'effort, `quick-win`, `medium` ou `complex`, ou `needs-info` quand l'attendu manque (une question y est posée en commentaire) ; les `quick-win` passent d'abord.
- **CI** : la session joue les contrôles que le changement demande (`.github/checks.json`, `python3 .claude/kit/checks.py run`) et en écrit la preuve, que le job `kit-checks` relit quand la pull request sort du brouillon ; GitHub Actions ne joue le lancement complet (`routine.yml`) que pour la pull request d'un robot, pour une version majeure et à la main ; à la fusion, seuls tournent la publication du site et le tag de la version (`.github/workflows/kit-version.yml`). Pour un patch, la routine joue sur le seul profil ordinateur ; pour une version mineure ou majeure, sur les quatre (`docs/outillage.md`).
- **Pages retirées le 12 décembre 2026** (version 1.0.134), lisibles par `git show 1a7a001:<chemin>` : `REPRISE.md`, `docs/audit/` (audit et plan de corrections), `docs/dossiers/` (dossiers de sources), `docs/specifications/grilles.md`, `histogramme-revue.md`, `situations-jouables.md`, `docs/recadrage-v2.md`, `docs/pile-technique.md`, et les longues versions des pages réécrites. Les commentaires du code et des scripts qui citent ces pages s'y lisent aussi.
- **Pages retirées le 15 décembre 2026** (version 1.0.136), lisibles par `git show e3ed4f6:<chemin>` : `docs/etat-des-travaux.md` (devenue cette page ; ses sections « Mandat en cours », « Comment reprendre », « Méthode » et « Leçons pratiques » sont passées dans le paquet et dans `.claude/rules/project*.md`), `docs/defauts-connus.md` et `docs/questions-ouvertes.md` (devenues des issues), `docs/propositions.md` (les choix de Claude du 5 au 12 décembre 2026 ; plus rien ne s'y ajoute, Claude pose la question), `.github/workflows/tag.yml`. Les commentaires du code qui citent ces pages s'y lisent aussi.
- **Lignée** : la session suivante lit sa profondeur avec `get_session` (`lineage`) et suit `.claude/reference/sessions.md`. La version 1.1.0 est faite par la session de profondeur 4, qui crée la profondeur 5.

## File de travail (V2)

L'ordre que Julien a gardé le 5 décembre 2026 (« Garder l'ordre actuel », `docs/historique.md`). Prendre la première ligne que rien n'arrête.

Avant cette file, les issues ouvertes, `quick-win` d'abord, la plus ancienne en premier, une version chacune.

1. **Le Sujet 40** (attend l'essai T21) : un seul développement pour le viseur et la photo, effort « max ». Le viseur rend la lumière linéaire dans des textures en demi-flottants, son flou travaille sur cette texture, puis le même fragment GLSL que la photo fait gains, exposition, bruit, écrêtage et courbe ; sans rendu en demi-flottants, le repli est un viseur sans effets d'aperçu ; basculer `applyByPostProcess` une fois le développement compilé et attaché ; un propriétaire unique de la chaîne du viseur, lectures de l'indicateur d'équilibre et suspension pendant le calcul comprises. Fichiers : `app/src/camera/noise.ts`, `viewfinderDof.ts`, `photo.ts`, `autofocus.ts`, `app/src/ui/cameraPanel.ts`, `shutter.ts`, `balance.ts`, `app/src/main.ts`, `scripts/test_app.cjs`. Tests : photo inchangée ; contrôles du viseur de la routine (seuils à revoir) ; chiffres du diagnostic avant et après sur le téléphone de Julien ; version isolée, annulable par `git revert -m 1`. Détail : `git show 1a7a001:docs/audit/README.md`, Sujet 40. Puis le Sujet 54 : une mise à jour courte de `docs/architecture.md`.
2. **Les nouveautés du simulateur**, la ligne en cours, une version par fonction visible, spécification simplifiée à la mise en œuvre (un seul boîtier, approximations dites à l'écran) :
   - l'histogramme en direct (`docs/specifications/aides-exposition-viseur.md`, livraison 2), après le Sujet 40 et une version de mesure ; les zébrures (livraison 3), à trancher ; l'alerte des zones sous-exposées est faite (version 1.0.135) ;
   - la suite du bougé de la main (`docs/specifications/bouge-main.md`, « Reste ») : la ligne de la vitesse de l'indicateur d'équilibre ; le reste est fait (versions 1.1.0 et 1.4.0) ;
   - la balance des blancs (`docs/specifications/balance-des-blancs.md`), après le Sujet 40.
3. **Plus tard** : de nouvelles scènes (dossier de sources : `git show 1a7a001:docs/dossiers/scenes.md`), le solveur de situations, le simulateur de LUM-02.
4. **La V3** : ergonomie et interface seulement.

## Ce qui attend Julien

- **L'essai T21** : les chiffres de `simulateur/?diagnostic` sur ton téléphone ; il ouvre le Sujet 40. **L'essai T29** : l'iPhone qui s'arrête au chargement. Les autres essais : `docs/tests-a-faire-faire.md`.
- **Les retraits de la version 1.0.134** : tu peux revenir sur chacun (liste dans la pull request 268), et sur les changements de `CLAUDE.md` qu'elle fait (chemins, table des pages, phrases sur `REPRISE.md` et l'audit retirés).
- **L'essai T32** (version 1.0.135) : l'alerte des zones sous-exposées sur ton téléphone ; **l'essai T33** (version 1.1.0) : le bougé de la main sur ton téléphone (`docs/tests-a-faire-faire.md`).
- Quand tu le voudras : les tests avec des débutants (`docs/grille-tests-debutants.md`), la relecture des fiches.
- Les choix de Claude du 5 au 12 décembre 2026, que tu n'as pas relus : `git show e3ed4f6:docs/propositions.md` ; tu peux revenir sur chacun.
- Les décisions que `docs/camera-physique.md` et `docs/contenus.md` disent en attente : D15, D16, D22, D25, D27, D32.
- Choix de la version 1.1.0 (bougé de la main, MVT-02 ; `docs/specifications/bouge-main.md`), faits par Claude le 12 décembre 2026 : tu les confirmes ou tu les annules.
  1. Pas de stabilisation : l'objectif virtuel n'en a pas, son gain pour l'EOS R50 n'est pas sourcé ; MVT-04 et BOI-15 restent sans section « Simulateur ».
  2. Cette version fait le bougé des photos, la case « Sur trépied », la légende et la ligne du bulletin ; le critère « Photo sans bougé » des défis est venu à la version 1.4.0 ; la ligne de l'indicateur d'équilibre viendra dans une version suivante.
  3. La rotation de chaque rendu est mise dans la projection gelée de la photo (équivalente à une rotation de l'appareil autour de la pupille), plutôt que dans `rotationQuaternion` : l'orientation du viseur n'est jamais touchée.
  4. Défi SIT-28 au retardateur : l'appareil est laissé posé pendant le compte, la photo est prise sans bougé.
  5. La routine de test met l'appareil sur trépied à chaque remise à zéro, pour que ses contrôles des photos ne dépendent pas d'un tirage ; l'étape du bougé le remet à main levée, graine posée.
- Facultatif, réglage de GitHub que toi seul peux faire : ajouter les jobs de la routine aux contrôles requis de la règle de `main` (Settings, Branches, Edit sur la règle de `main`, « Require status checks to pass before merging » : [règle de branche](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule.md) ; ou Settings, Rulesets : [ensembles de règles](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository.md), [contrôles requis](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets.md)).
