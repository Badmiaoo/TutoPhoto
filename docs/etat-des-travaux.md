# État des travaux

Page de reprise : elle suffit pour reprendre depuis une session neuve, avec le dépôt seul. Courte et sans récit ; chaque pull request la réécrit. Le cadre : `docs/cadrage.md`, « Recadrage du 5 décembre 2026 » ; les règles : `CLAUDE.md`.

L'ancienne page, longue, telle qu'elle était le 5 décembre 2026 : `git show 5e9e2a9:docs/etat-des-travaux.md`. Les renvois des autres pages à ses sections (« Après le plan », « Sujet suivant », « Leçons pratiques », « Décisions en attente »…) s'y lisent.

## Où on en est

État au 5 décembre 2026.

- **Dernière version : 1.0.38** (pull request 171, branche `fiche-lum-03-06` ; en ligne dès sa fusion, tag `v1.0.38`, à vérifier par `git tag`) : les fiches LUM-03 (direction de la lumière) et LUM-06 (contre-jour et silhouettes). La précédente, 1.0.37 (pull request 170, tag `v1.0.37`, vérifié le 5 décembre 2026), est en ligne : la fiche LUM-01.
- **La V1 est close** : une scène de parc, trois défis (SIT-01, SIT-05, SIT-06) ; le jalon `v1-min` à 17 notions sur 17. Avec la version 1.0.38 : 80 fiches (76 notions, 4 situations), 37 notions couvertes (EXP-14 attend une fiche de SIT-03 ou de SIT-32 ; BOI-03, CMP-04, CMP-05, CMP-06, CMP-10, MAP-07, EXP-01, EXP-03, MVT-04, OPT-01, OPT-02, OPT-04 et OPT-05 attendent la fiche d'une de leurs situations ; OPT-15, rattachée à toutes les situations, attend une section « Situation réelle » ; MAP-02, CMP-03, CMP-07, BOI-30, BOI-04, BOI-05, BOI-21, BOI-16, BOI-17, BOI-22, BOI-23, BOI-35, MES-01, MES-02, MVT-02, MVT-03, MVT-12, COU-01 et COU-02 n'ont pas de section « Simulateur » ; LUM-01 est couverte ; LUM-03 et LUM-06 attendent la fiche d'une de leurs situations et n'ont pas de section « Simulateur »). Ce que fait le simulateur : `docs/recadrage-v2.md`, partie 1. L'exercice d'OPT-02, comme ceux de BOI-28 et d'OPT-01, compare les boîtiers du simulateur : à reprendre quand il n'y en aura plus qu'un. La recette de SIT-06 (1/1000 s), écrite pour le Z 6, laisse sur l'EOS R50 une traînée du chien au-delà de la limite (1,3 px pour 1,2 ; fiche MVT-10) : à revoir avec le boîtier unique.
- **Lignée** : la version 1.0.38 est faite par la session de profondeur 4 ; après la fusion, elle crée la suivante, profondeur 5, qui reprend ici (« Mandat en cours »).

## File de travail (V2)

L'ordre que Julien a gardé le 5 décembre 2026 (`docs/historique.md`). Prendre la première ligne que rien n'arrête.

1. **Fiches courtes, jusqu'à l'essai T21.** D28 est faite (version 1.0.1), le mode M aussi (EXP-07, BOI-09, MES-09 : version 1.0.2), le geste de la mise au point (BOI-02, MAP-08 : version 1.0.3), les causes du flou (NET-07 : version 1.0.4), le plan de mise au point et l'horizon (MAP-01, CMP-04 : version 1.0.5), le cadrage (CMP-01 : version 1.0.6), la mise au point manuelle (MAP-02 : version 1.0.7), simplifier (CMP-05 : version 1.0.8), quand l'appareil choisit (MAP-07 : version 1.0.9), déplacer son collimateur (MAP-19 : version 1.0.10), les lignes (CMP-03 : version 1.0.11), direction et espace (CMP-10 : version 1.0.12), le point de vue (CMP-07 : version 1.0.13), choisir son sujet (CMP-13 : version 1.0.14), profondeur et premiers plans (CMP-06 : version 1.0.15), programme et décalage (BOI-06 : version 1.0.16), le réglage dioptrique (BOI-30 : version 1.0.17), vérifier une photo à l'écran (BOI-29 : version 1.0.18), viseur et écran (BOI-03 : version 1.0.19), les aides à l'affichage (BOI-04 : version 1.0.20), l'anatomie du boîtier (BOI-01 : version 1.0.21), les modes auto et scènes (BOI-05 : version 1.0.22), formater sa carte (BOI-21 : version 1.0.23), RAW, JPEG ou HEIF et qualité et taille d'image (BOI-16, BOI-17 : version 1.0.24), configuration de base et batteries (BOI-22, BOI-23 : version 1.0.25), check-up avant de partir et connexion au smartphone (BOI-25, BOI-35 : version 1.0.26), le vocabulaire de sa marque et choisir son appareil (BOI-27, BOI-28 : version 1.0.27), exposition et luminosité et lumière de la scène (EXP-01, EXP-02 : version 1.0.28), diaphs et IL, ce que mesure la cellule et modes de mesure (EXP-03, MES-01, MES-02 : version 1.0.29), flou de bougé et tenir son appareil (MVT-02, MVT-03 : version 1.0.30), stabilisation, trépied et appuis (MVT-04, MVT-12 : version 1.0.31), focale et angle de champ, luminosité d'un objectif (OPT-01, OPT-05 : version 1.0.32), taille de capteur et familles d'objectifs (OPT-02, OPT-04 : version 1.0.33), l'instant décisif et choisir son objectif (MVT-10, OPT-15 : version 1.0.34), l'œil et l'appareil (EXP-14 : version 1.0.35), température de couleur et balance des blancs (COU-01, COU-02 : version 1.0.36), lire la lumière (LUM-01 : version 1.0.37), direction de la lumière et contre-jour (LUM-03, LUM-06 : version 1.0.38). Ensuite, les fiches des bases qui manquent : les notions N1 de la mise au point, du boîtier, de l'exposition, de la mesure, du mouvement, de l'optique, de la netteté et de la composition en ont toutes une ; viennent les notions N1 sans fiche de la lumière et du flash (LUM-04, 05, 07, 09, 17), de la couleur (COU-04, 05), de la planification (PLA-01, 06 à 08 ; PLA-09, drone, hors périmètre) et de la lecture d'image (LEC-01, 02), puis les N2 ; `python3 -B scripts/coverage.py` liste les notions sans fiche. Une fiche : une explication courte et un exercice, sourcés ; une section « Simulateur » seulement si le simulateur aide (ce qu'il garde d'une visite à l'autre : fiche BOI-25).
2. **Le Sujet 40**, un seul calcul de l'image pour le viseur et la photo (`docs/audit/README.md`), dès que l'essai T21 donne ses chiffres ; effort « max ». Puis le Sujet 54 : une mise à jour courte de `docs/architecture.md`.
3. **Les nouveautés du simulateur**, dans cet ordre :
   - un seul boîtier avec un capteur APS-C (celui de l'EOS R50, déjà simulé) ; les noms de Canon par défaut, ceux de Nikon et de Sony au choix (les termes par marque sont dans le champ `terms` du référentiel) ;
   - un critère d'exposition dans les défis (D20), avec un seuil approché, dit à l'écran ;
   - les situations jouables (`docs/specifications/situations-jouables.md`), l'histogramme en direct et les alertes d'exposition (`docs/specifications/aides-exposition-viseur.md`), le bougé de la main (`docs/specifications/bouge-main.md`), la balance des blancs (`docs/dossiers/balance-des-blancs.md`) : leurs spécifications se simplifient à la mise en œuvre (un seul boîtier, approximations dites à l'écran), sans nouvelle relecture à la source.
4. **Plus tard** : de nouvelles scènes, le solveur de situations, le simulateur de LUM-02.
5. **La V3** : ergonomie et interface seulement.

## Ce qui attend Julien

- **L'essai T21** : les chiffres de `simulateur/?diagnostic` sur ton téléphone ; il ouvre le Sujet 40. **L'essai T29** : l'iPhone qui s'arrête au chargement. Les autres essais : `docs/tests-a-faire-faire.md`.
- Quand tu le voudras : les tests avec des débutants, la relecture des fiches.
- Aucune décision en attente : les décisions de l'audit sont tranchées par Claude (`docs/propositions.md`, « Recadrage de la V2 »), et les choix d'avant le 5 décembre sont tenus pour acceptés ; tu peux revenir sur chacun.
- Facultatif, réglage de GitHub que toi seul peux faire : ajouter les jobs de la routine aux contrôles requis de la règle de `main` (Settings, Branches, Edit sur la règle de `main`, « Require status checks to pass before merging » : [règle de branche](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule.md) ; ou Settings, Rulesets : [ensembles de règles](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository.md), [contrôles requis](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets.md)). Les autres points de l'ancienne page, « Ce que Julien seul peut faire », ne sont pas nécessaires.

## Mandat en cours

- Le recadrage du 5 décembre 2026 (`docs/cadrage.md`) ; Julien a validé la reprise (« Oui, écris et reprends »).
- Claude travaille seul, une session par version. Après la fusion et la relecture du tag, il crée la session suivante (même modèle ; effort « high », « max » pour le Sujet 40), avec la consigne de reprendre à partir de cette page. Si Julien est là, il lui dit plutôt de lancer `/clear`.
- Chaque session pose une relance horaire, qui ne fait rien si le travail avance ou si une question attend Julien, et la supprime à la fin. Elle s'archive quand tout est fini : version fusionnée et tag relu, session suivante créée, relance supprimée, rien de non poussé, aucune question à Julien sans réponse.
- À la limite de profondeur : une session de profondeur 8 ne peut ni créer de session ni poser de relance. Celle de profondeur 7 fait créer la suivante par la session de départ, « TutoPhoto : départ de la chaîne des sessions (profondeur 0) », qu'elle désarchive d'abord (outil unarchive_session) ; en cas de refus, elle pose la question à Julien.
- Sobriété : pas d'agent sauf vrai besoin ; la session relit elle-même ce qu'elle écrit.

## Comment reprendre

1. Lire `CLAUDE.md`, la première section de `docs/cadrage.md`, puis cette page.
2. Regarder l'état réel : dernier tag, pull requests ouvertes, tâches programmées. Une pull request encore ouverte : la finir (CI verte sur le dernier commit, fusion par commit de fusion, tag relu). Supprimer toute relance d'un travail fini.
3. Prendre la première ligne de la file ; poser la relance horaire ; pousser le premier commit dans une pull request en brouillon.

## Méthode

- Une fiche : lire la source soi-même (manuel, page), la citer, l'entrer dans `data/sources.yaml` ; `python3 scripts/validate.py` ; `cd app && npm run build`, qui construit les fiches ; la CI joue « routine (pages) ».
- Le simulateur : une version par fonction visible, de la source au code ; `cd app && npm test` et la routine de la CI sur quatre profils ; un agent relecteur seulement pour un changement risqué, comme le calcul de l'image.
- La section de `CHANGELOG.md` : quelques lignes (ce qui change pour le débutant, les essais, la CI).
- Défauts connus du simulateur : `docs/defauts-connus.md`.

## Leçons pratiques

- **GitHub** : tout passe par `gh api`, en REST ; GraphQL est refusé (`gh pr`, `gh issue` échouent). CI d'un commit : `gh api "repos/Badmiaoo/TutoPhoto/commits/<sha>/check-runs?per_page=100&page=1"`. Pull request en brouillon : `gh api -X POST repos/Badmiaoo/TutoPhoto/pulls -f title=… -f head=<branche> -f base=main -F draft=true -F body=@<fichier>` ; description : `-X PATCH …/pulls/<n> -F body=@<fichier>`, contrôlée avant par `python3 scripts/check_public.py --pull-request <fichier JSON>` ; sortie du brouillon : `-X POST …/pulls/<n>/ccr/ready_for_review` ; fusion : `-X PUT …/pulls/<n>/merge -f merge_method=merge -f sha=<dernier commit>`. `gh api` ajoute à la description un pied « Generated by Claude Code », sans lien de session : il reste. Le contrôle `description`, relancé par chaque réécriture, doit finir vert avant la fusion. Paginer par `per_page=100&page=N`. Un job tombé sans cause dans le dépôt : `gh api -X POST repos/Badmiaoo/TutoPhoto/actions/runs/<id>/rerun-failed-jobs`.
- **Commits** : auteur Julien, repris de `main` (`--author="$(git log -1 --format='%an <%ae>' origin/main)"`) ; seule ligne de fin `Co-Authored-By: Claude <noreply@anthropic.com>`. Le dépôt local est un clone superficiel : pour l'historique entier, un `git clone` complet hors du dépôt.
- **Espaces insécables** : écrire un échappement (`\u00a0`) par un script qui le construit, puis vérifier par `grep -c $'\xc2\xa0'` qu'aucun caractère invisible n'est entré dans un fichier.
- **Adresses** : une adresse `https` dans une fiche, le code, le référentiel ou une page de `docs/` (hors dossiers de travail et audit) a son entrée dans `data/sources.yaml`, sinon `validate` échoue.
- **Promeneur du parc** : il marche à 12,5 m, de x = −5 à 5 m, à 1,25 m/s ; appareil tourné de 0,42 rad vers la gauche à 85 mm, il entre par la droite et fait demi-tour dans le cadre. En rendu logiciel, la scène avance lentement : une photo déclenchée par un script tombe plus tard que la capture qui l'a décidée.
- **Site publié** : l'accueil dit la version ; `simulateur/?diagnostic`, lu une fois le message de la scène (`#status`) masqué, donne la ligne des textures (motif `Textures\s*:\s*\d+`, la page met une espace insécable avant le deux-points). Les essais se font dans Chromium en rendu logiciel : rien sur un vrai téléphone ni dans Safari.
- **CI** : un push annule la routine du commit précédent ; pousser les corrections en une fois.
- **Limites d'usage** : `rate_limit_info` de l'outil qui décrit la session ; quand une limite tombe, la relance horaire reprend après sa réouverture.
- **Redémarrages du conteneur** : le dépôt et le bloc-notes survivent, pas ce qui tournait en arrière-plan ; les outils des sessions se rechargent par ToolSearch.
