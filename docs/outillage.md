# Outillage

Documentation technique : avec quoi le site est construit, publié et testé, et ce qu'il demande à l'appareil, d'après le dépôt de la version 1.0.134. Structure du code : `docs/architecture.md`.

## Dépendances

Versions de `app/package-lock.json` ; Playwright, de `.github/workflows/routine.yml`. Licences : `docs/licences.md`.

| Paquet | Version | Licence | Rôle | Dans le site publié |
| --- | --- | --- | --- | --- |
| [TypeScript](https://www.npmjs.com/package/typescript) | 7.0.2 | Apache-2.0 | langage de `app/`, vérification des types | non |
| Vite | 8.3.6 | MIT | construction | sa fonction de préchargement |
| Rolldown | 1.2.16 | MIT | assemblage, dépendance de Vite | deux fonctions d'assemblage |
| [@babylonjs/core](https://www.npmjs.com/package/@babylonjs/core), [@babylonjs/loaders](https://www.npmjs.com/package/@babylonjs/loaders) | 9.35.0 | Apache-2.0 | moteur 3D, chargement glTF | oui |
| [babylonjs-gltf2interface](https://www.npmjs.com/package/babylonjs-gltf2interface) | 9.35.0 | Apache-2.0 | types seulement | non |
| [@types/node](https://www.npmjs.com/package/@types/node) | 22.20.5 | MIT | types des tests rapides | non |
| [undici-types](https://www.npmjs.com/package/undici-types) | 6.21.0 | MIT | amené par @types/node | non |
| Playwright | 1.63.0 | Apache-2.0 | routine de test, installée hors du dépôt avec son Chromium | non |

## Construction

- `cd app && npm ci && npm run build` : vérification des types (`tsconfig.json` pour `src/`, `tsconfig.node.json` pour les configurations de Vite), simulateur, activité de LUM-02, licences, puis accueil et fiches (`app/scripts/build-pages.mjs`, qui échoue sur un balisage de fiche qu'il ne connaît pas). Le site va dans `app/dist/`.
- Un seul fichier JavaScript pour le simulateur (`inlineDynamicImports`, `app/vite.config.ts`) : réparti en fichiers chargés à la demande, le site s'était bloqué au chargement sur le téléphone de Julien le 9 novembre 2026 (version 0.3.25).
- Version du site : le numéro du premier titre de version de `CHANGELOG.md`, lu par `app/scripts/version.mjs` ; l'accueil, la fenêtre « Crédits », l'affichage de diagnostic et les messages d'échec l'écrivent.
- Manifeste de la scène : `app/vite.config.ts` met `app/public/scenes/parc/scene.json` dans le code du simulateur, comme la version. La fenêtre « Crédits » et la progression du chargement ne dépendent donc pas du réseau (issue #293). Un manifeste modifié demande une nouvelle construction.
- Organisation du site : l'accueil à la racine ; le simulateur sous `simulateur/` ; les fiches sous `fiches/`, une page statique par fiche ; les activités sous `activites/<ID>/`. Une seule langue, le français.
- Viseur calculé à la densité de l'écran plafonnée à 2 pixels par pixel CSS (version 0.3.53 ; débit mesuré sur le téléphone de Julien : essai T21, « Affichage de diagnostic »).

## Publication

- `.github/workflows/pages.yml` publie le site sur GitHub Pages à chaque fusion sur `main` (source « GitHub Actions » dans les réglages du dépôt).
- `.github/workflows/kit-version.yml`, que le paquet claude-kit installe, pose le tag annoté `vX.Y.Z` sur le commit que la fusion écrit sur `main` et publie la release, avec le texte de la section de `CHANGELOG.md`.
- `.github/workflows/kit-checks.yml`, que le paquet installe aussi, joue sur une pull request quatre contrôles dans un seul job, `kit-checks` : la version en tête de `CHANGELOG.md` n'est pas déjà étiquetée ; le dernier commit est la preuve que les contrôles demandés par le changement ont été joués (`.claude/kit/checks.py`) ; rien de privé dans les commits, les fichiers, le titre ni la description (`.claude/kit/leaks.py`) ; aucun secret dans les commits (gitleaks).
- `pages.yml` se lance aussi à la main ([github-actions-workflow-dispatch](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/content/actions/reference/workflows-and-actions/events-that-trigger-workflows.md)), mais ses jobs ne tournent que si `github.ref` vaut `refs/heads/main` ([github-actions-jobs-if](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/jobs/section-using-conditions-to-control-job-execution.md), [github-actions-github-ref](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/ref-description.md)) : un lancement sur une autre branche ne publie rien et ne pose aucun tag ; `deploy`, qui attend `build`, est sauté avec lui ([github-actions-jobs-needs](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/jobs/section-using-jobs-in-a-workflow-needs.md)). Un groupe de concurrence par référence ([github-actions-concurrency](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/actions-group-concurrency.md)) ; déclencheurs : [github-actions-about-triggers](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/about-triggers.md), [github-actions-expressions](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/content/actions/reference/workflows-and-actions/expressions.md).
- Ce qui ne doit jamais entrer dans le dépôt, public : `docs/publication.md`.

## Contrôles du dépôt

- `python3 scripts/validate.py` : schémas et cohérence de `data/`, titres des fiches et du simulateur, et toute adresse `https` d'une fiche, du code ou d'une page de `docs/` présente dans `data/sources.yaml` ; `--base origin/main` contrôle aussi les identifiants et le champ `since` ; `--citations ID` dit où une source est citée.
- `python3 scripts/coverage.py` : comptes et couverture des notions.
- `python3 scripts/check_scenes.py` : licences, empreintes et tailles des scènes (`docs/licences.md`).
- `python3 scripts/changelog.py check --base origin/main` : la pull request ajoute une version plus récente et ne retire aucune version publiée.
- `python3 .claude/kit/leaks.py --commits all --tree` : rien de privé dans les commits et les fichiers (`docs/publication.md`) ; `--pull-request <fichier JSON>` pour le titre et la description d'une pull request. C'est le contrôle du paquet claude-kit.
- Ces contrôles, sauf le dernier, forment le contrôle `referentiel` de `.github/checks.json`, que la session joue pour chaque pull request, avec la construction et les tests rapides quand `app/` change : `python3 .claude/kit/checks.py run` joue ce que le changement demande et l'écrit dans un commit vide, le dernier de la branche, qui en est la preuve. Le job `kit-checks` (`.github/workflows/kit-checks.yml`, du paquet claude-kit) relit cette preuve et joue le dernier contrôle : sur le titre et la description de chaque pull request dès qu'ils sont écrits, puis sur ses commits et sur tous les fichiers, avec gitleaks sur ses commits. Il tourne quand la pull request sort du brouillon, une fois par commit poussé ensuite ; rien ne retourne à la fusion, sauf la publication et le tag (`.claude/rules/workflows.md`). GitHub Actions ne rejoue les contrôles eux-mêmes que dans le lancement complet (`.github/workflows/routine.yml`) : pour la pull request d'un robot, pour une version majeure et à la main.
- Avant un commit : `.pre-commit-config.yaml` (gitleaks sur les fichiers du commit, shellcheck, gros fichiers, conflits de fusion) ; les outils viennent de `.claude/kit/prepare.sh`.
- Dépendances : Renovate (`renovate.json`, configuration recommandée, fusion automatique quand les contrôles passent).

## Tests rapides des formules

`cd app && npm test` : vérification des types des tests (`app/tests/tsconfig.json`), puis le lanceur de Node.js ([nodejs-22-test-runner](https://raw.githubusercontent.com/nodejs/node/60553651579ec33ca1aef9e1eedab2c3855f1f7e/doc/api/test.md)), qui exécute le TypeScript en retirant les types ([nodejs-23-6-0-typescript](https://raw.githubusercontent.com/nodejs/node/9fa6aeb4a6e54330f6c055a6dcfac265b150f902/doc/api/typescript.md)), sur `app/tests/*.test.ts`, des modules qui se chargent sans navigateur (135 tests à la version 1.0.134). `coverage.test.ts` compare `scripts/coverage.py` à la construction des pages : il demande `python3` et les paquets de `requirements.txt`. `app/tests/resolve.mjs` résout les imports écrits sans extension, par `module.registerHooks` ([nodejs-23-5-0-module-hooks](https://raw.githubusercontent.com/nodejs/node/d8c3089cd5bf82fddd7939a1195631ea057261e2/doc/api/module.md)), chargé par l'option `--import` ([nodejs-22-cli](https://raw.githubusercontent.com/nodejs/node/60553651579ec33ca1aef9e1eedab2c3855f1f7e/doc/api/cli.md)) ; ces fonctions de Node.js sont encore expérimentales ou en cours de développement.

## Tests sur ordinateur et sur mobile

- Script : `node scripts/test_app.cjs --photo`, depuis la racine, sur le site construit. `--profils ordinateur` ne lance qu'un profil ; `--etapes <nom>` ne joue que les étapes nommées ; `--pages` ne joue que les pages. Les étapes d'un profil se jouent dans plusieurs navigateurs à la fois, chaque étape restant dans le sien : quatre par défaut, moins sur une machine qui a moins de cœurs, et `--navigateurs N` choisit leur nombre. Avec `--etapes` ou `--pages`, un seul par défaut, pour rejouer une suite d'étapes dans une même page. Sur GitHub, un seul par défaut aussi : à quatre, des contrôles qui réussissent avec un seul y échouaient. La sortie de chaque navigateur commence par la commande qui rejoue ses étapes. La liste des contrôles est en tête du script.
- Profils : ordinateur (1280 × 800), Android (Pixel 7 émulé), iPhone (iPhone 14 émulé, avec la mise en page sur téléphone à sept tailles, dont deux petits téléphones tenus à l'horizontale, un contrôle à chacune de deux plus petites, 320 × 568 et 360 × 512, et, à 527 × 1035, taille d'un téléphone au petit réglage d'affichage, l'en-tête, les molettes et l'écran de revue), ordinateur sans WebGL 2. Sur les quatre, l'étape « sans WebGL » mesure aussi son message à 320 × 568, 360 × 512, 750 × 340 et 568 × 320. L'étape « fichier non reçu », sur le profil ordinateur, regarde ce que couvre son message à ces quatre tailles, à 390 × 664 et à 915 × 412. Sur les profils de téléphone, les gestes du viseur, de la carte, de la photo et du déclencheur sont des touchers émulés.
- Accès de la routine : avec `?routine` dans l'adresse seulement, `window.__tutophotoRoutine` (`app/src/routineAccess.ts`) remet les réglages et l'appareil au départ, avec la mise au point (point au centre, loupe coupée, sans verrou), lit l'orientation de l'appareil, pose la graine du bougé de la main et place l'horloge de la scène à un instant choisi.
- Playwright et son Chromium sont installés hors du dépôt, donnés à Node.js par `NODE_PATH` ; la version est `PLAYWRIGHT_VERSION` de `routine.yml`.
- Dans la CI (`routine.yml`, le lancement complet) : un job joue les contrôles du référentiel, la construction, les tests rapides et les pages seules ; un job par profil joue le scénario, en parallèle. Il tourne pour la pull request d'un robot, pour une version majeure, où le job `kit-checks` le lance, et à la main ; chaque job porte cette condition, et un job sauté compte comme réussi ([github-actions-skipped-job-success](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions.md)).
- Ce que joue une pull request (`.github/checks.json`, `.claude/rules/workflows.md`) : la session joue la routine elle-même, par `python3 .claude/kit/checks.py run`. Pour un patch (`CHANGELOG.md`, « Numérotation ») : les pages seules quand `app/`, `content/` ou `data/` change ; le scénario sur le seul profil ordinateur quand `app/`, hors `app/tests/`, ou `scripts/test_app.cjs` change, et sur le profil iphone aussi quand une feuille de style change. Pour une version mineure ou majeure : les pages et le scénario sur les quatre profils. Les tests rapides de `app/tests/` ne lancent pas la routine.
- Comparaison de deux constructions : `node scripts/compare_builds.cjs releve <site construit> <relevé.json>`, puis `ecarts <A.json> <B.json>`, pour un changement qui ne doit rien changer à l'écran.
- Mesure de la lumière des photos : `node scripts/measure_light.cjs <site construit> <résultat.json>`, à jouer avant et après un changement de l'éclairage de la scène. Pour chaque réglage des exercices des fiches qu'il rejoue : pixels à la valeur maximale et au noir complet, exposition, bruit et luminance moyenne ; `--series` choisit les séries, `--captures <dossier>` garde les photos.
- Limites : Chromium seul, en rendu logiciel. Ni le processeur graphique d'un téléphone ni le moteur de Safari ne sont émulés : les essais sur un vrai téléphone sont dans `docs/tests-a-faire-faire.md`.

## Versions de Node.js et de Playwright

Node.js 22 (`node-version: "22"` des workflows, que `actions/setup-node` cherche d'abord dans le cache de la machine, [actions-setup-node-readme](https://raw.githubusercontent.com/actions/setup-node/949feb2413d6458794dcd2491c4babbbce0c15c1/README.md) ; `engines` de `app/package.json` : `^22.23.5`) et Playwright 1.63.0 : celles de l'environnement de Claude, que la CI reprend.

## Navigateurs et appareils

Le simulateur crée un moteur WebGL 2, ou WebGL 1. Sans l'un ni l'autre, un message dit quoi faire ; ses sources sont à côté de son texte (`noWebgl`, `app/src/texts.ts`).

### Rendu en flottants : une exigence de l'appareil

La photo rend dans des textures en demi-flottants et fait sa somme en flottants (`app/src/camera/photo.ts`) ; l'autofocus rend sa carte de profondeur en flottants (`app/src/camera/autofocus.ts`), que lit aussi l'aperçu de la profondeur de champ. Il faut les capacités `textureFloatRender` et `textureHalfFloatRender` de Babylon.js (en WebGL 2, l'extension `EXT_color_buffer_float`, [khronos-webgl-ext-color-buffer-float](https://raw.githubusercontent.com/KhronosGroup/WebGL/39443210f7f81db4773eb104facadfb85d05dfa4/extensions/EXT_color_buffer_float/extension.xml) ; Chrome depuis la version 56, Firefox 51, Safari 15, d'après [mdn-bcd-8-1-8-webgl-extensions](https://github.com/mdn/browser-compat-data/tree/v8.1.8)). Si l'une manque, la ligne des problèmes dit « Photo impossible sur cet appareil » avec les capacités absentes, et « Déclencher » est désactivé (`refusedForCapabilities`, `app/src/ui/shutter.ts`). Quels téléphones sont dans ce cas : je ne sais pas ; l'affichage de diagnostic le dit sur chaque appareil.

### Contexte perdu au démarrage

Panne vue par Julien le 22 novembre 2026 sur un iPhone, dans Safari (version 0.4.2) : viseur gris, « Unable to create vertex buffer ». Babylon.js lève cette erreur quand `gl.createBuffer()` rend null, ce que fait la spécification de WebGL 1.0.3 sur un contexte perdu ([khronos-webgl-1-0-3-context-lost](https://raw.githubusercontent.com/KhronosGroup/WebGL/39443210f7f81db4773eb104facadfb85d05dfa4/specs/1.0.3/index.html) ; le brouillon actuel ne le fait plus, [khronos-webgl-draft-context-lost](https://raw.githubusercontent.com/KhronosGroup/WebGL/39443210f7f81db4773eb104facadfb85d05dfa4/specs/latest/1.0/index.html)), comme les branches `safari-7618` à `safari-7624` de WebKit ([webkit-safari-7624-webgl-context](https://raw.githubusercontent.com/WebKit/WebKit/0f8c6795eafb755b6c7480d2a57305315fd40ae4/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp) ; la branche `safari-7625` rend un objet marqué perdu, [webkit-safari-7625-webgl-createbuffer](https://raw.githubusercontent.com/WebKit/WebKit/7dc13736dc3c83fcb8bb837c0c681eaa3da8b16c/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp)). Que le contexte ait été perdu sur cet iPhone, et pourquoi : non établi. Depuis la version 0.4.4, un contexte déjà perdu à la création du moteur, ou une exception au démarrage, arrête le démarrage avec « Le simulateur n'a pas pu démarrer », la version et « Recharger » (`startOrFail`, `app/src/main.ts`). Essai T22.

### Contexte perdu pendant le chargement

Panne vue le 23 novembre 2026 sur un iPhone 14 ou plus récent, dans Safari (version 0.4.13) : perte du contexte pendant le chargement, « Unable to create texture », de trois à dix rechargements avant un démarrage. Les causes possibles d'après le code de WebKit (trop de contextes actifs, création qui échoue, envoi qui échoue, processus graphique qui annonce la perte ou s'arrête, par exemple sur une limite de mémoire) ne se distinguent pas depuis la page ([webkit-safari-7625-webgl-pertes](https://raw.githubusercontent.com/WebKit/WebKit/7dc13736dc3c83fcb8bb837c0c681eaa3da8b16c/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp), [webkit-safari-7625-gpu-relais](https://raw.githubusercontent.com/WebKit/WebKit/7dc13736dc3c83fcb8bb837c0c681eaa3da8b16c/Source/WebKit/WebProcess/GPU/graphics/RemoteGraphicsContextGLProxy.cpp), [webkit-safari-7625-gpu-contexte-graphique](https://raw.githubusercontent.com/WebKit/WebKit/7dc13736dc3c83fcb8bb837c0c681eaa3da8b16c/Source/WebKit/GPUProcess/graphics/RemoteGraphicsContextGL.cpp), [webkit-safari-7625-processus-gpu](https://raw.githubusercontent.com/WebKit/WebKit/7dc13736dc3c83fcb8bb837c0c681eaa3da8b16c/Source/WebKit/UIProcess/WebProcessPool.cpp)). Le simulateur demande deux contextes WebGL par page et environ 294 Mio de textures, dont 96 Mio pour la photo de fond (mesure en rendu logiciel, version 0.4.15). Depuis la version 0.4.15, une perte pendant le chargement arrête le démarrage avec la progression figée et « Recharger ». Essai T29, avec et sans `?diagnostic=textures-legeres`.

### Affichage de diagnostic

`simulateur/?diagnostic` : un calque en bas à gauche du viseur, réécrit chaque seconde (`app/src/ui/diagnosticView.ts`, `app/src/diagnosticModel.ts`) : version du site ; version de WebGL et processeur graphique ; densités et taille de l'image calculée ; images par seconde ; durée d'une image côté processeur ; durée côté processeur graphique, si le navigateur expose `EXT_disjoint_timer_query_webgl2` ou `EXT_disjoint_timer_query` ([khronos-webgl-ext-disjoint-timer-query](https://raw.githubusercontent.com/KhronosGroup/WebGL/39443210f7f81db4773eb104facadfb85d05dfa4/extensions/EXT_disjoint_timer_query/extension.xml) ; sinon « non mesurée », probable dans Chrome Android d'après les données de MDN) ; capacités de rendu en flottants ; textures (nombre, estimation de la mémoire demandée, plus grand côté accepté).

- `?diagnostic=densite-complete` : viseur à la densité complète de l'écran, sans le plafond de 2.
- `?diagnostic=textures-legeres` : scène chargée avec des textures ramenées à 1024 px de côté au plus (environ 105 Mio), pour l'essai T29.
- Le paramètre n'accepte qu'une valeur à la fois.
- Comparer deux versions : par le débit, que l'écran plafonne (la boucle suit `requestAnimationFrame`, souvent 60 Hz : [mdn-request-animation-frame](https://raw.githubusercontent.com/mdn/content/df622a2a1c1e9626976cb3c091622d35e799b0cf/files/en-us/web/api/window/requestanimationframe/index.md)) ; le faire passer dessous avec `?diagnostic=densite-complete`, au 135 mm à f/1.4, aperçu de la profondeur de champ en marche, même téléphone, même sens, même cadrage, mêmes cases de la fenêtre « Aperçu ».
- Chaque lecture de pixels attend que le processeur graphique ait fini son travail : l'indicateur d'équilibre lit le viseur toutes les 0,3 s, l'autofocus sa carte de profondeur toutes les 0,2 s en AF Servo.
- La mémoire graphique n'est pas mesurée. Les chiffres de la routine, en rendu logiciel, ne disent rien d'un téléphone : les premiers sont ceux de l'essai T21, ci-dessous.

Point de départ du Sujet 40, essai T21 du 29 décembre 2026 : quatre captures de Julien, version 1.4.1, son téléphone tenu droit (WebGL 2, « ANGLE (ARM, Mali-G715, OpenGL ES 3.2) », densité de l'écran 2,55), mode M, 1/100 s, 100 ISO :

| Adresse | Réglages | Densité du viseur, image | Images par seconde | Durée d'une image, processeur (textures de rendu) | Textures |
|---|---|---|---|---|---|
| `?diagnostic` | 50 mm, f/8 | 2,00, 1054 × 1312 px | 60,0 | 4,5 ms (1,2 ms) | 31, environ 309 Mio |
| `?diagnostic` | 135 mm, f/1.4 | 2,00, 1054 × 1312 px | 31,1 | 13,8 ms (0,9 ms) | 31, environ 309 Mio |
| `?diagnostic=densite-complete` | 50 mm, f/8 | 2,55, 1343 × 1672 px | 60,0 | 4,8 ms (1,3 ms) | 31, environ 323 Mio |
| `?diagnostic=densite-complete` | 135 mm, f/1.4 | 2,55, 1343 × 1672 px | 21,5 | 26,8 ms (0,9 ms) | 31, environ 323 Mio |

- Rendu en flottants : les cinq capacités affichées sont à « oui » (`textureHalfFloatRender` et `textureHalfFloatLinearFiltering` comprises) ; ce téléphone peut donc rendre le viseur en demi-flottants.
- Durée côté processeur graphique : « non mesurée (EXT_disjoint_timer_query_webgl2 absente) ».
- Au 135 mm à f/1.4, le débit passe de 31,1 à 21,5 images par seconde sans le plafond de densité de 2 : ce plafond reste utile. Une seule mesure par cas ; les cases cochées dans la fenêtre « Aperçu » ne se lisent pas sur les captures.
