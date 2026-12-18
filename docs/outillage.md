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
- Organisation du site : l'accueil à la racine ; le simulateur sous `simulateur/` ; les fiches sous `fiches/`, une page statique par fiche ; les activités sous `activites/<ID>/`. Une seule langue, le français.
- Viseur calculé à la densité de l'écran plafonnée à 2 pixels par pixel CSS (version 0.3.53, à juger par Julien : essai T2).

## Publication

- `.github/workflows/pages.yml` publie le site sur GitHub Pages à chaque fusion sur `main` (source « GitHub Actions » dans les réglages du dépôt).
- `.github/workflows/kit-version.yml`, que le paquet claude-kit installe, pose le tag annoté `vX.Y.Z` sur le commit que la fusion écrit sur `main` et publie la release, avec le texte de la section de `CHANGELOG.md`.
- `.github/workflows/kit-checks.yml`, que le paquet installe aussi, joue sur une pull request trois contrôles dans un seul job, `kit-checks` : la version en tête de `CHANGELOG.md` n'est pas déjà étiquetée ; rien de privé dans les commits, les fichiers, le titre ni la description (`.claude/kit/leaks.py`) ; aucun secret dans les commits (gitleaks).
- `pages.yml` se lance aussi à la main ([github-actions-workflow-dispatch](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/content/actions/reference/workflows-and-actions/events-that-trigger-workflows.md)), mais ses jobs ne tournent que si `github.ref` vaut `refs/heads/main` ([github-actions-jobs-if](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/jobs/section-using-conditions-to-control-job-execution.md), [github-actions-github-ref](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/ref-description.md)) : un lancement sur une autre branche ne publie rien et ne pose aucun tag ; `deploy`, qui attend `build`, est sauté avec lui ([github-actions-jobs-needs](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/jobs/section-using-jobs-in-a-workflow-needs.md)). Un groupe de concurrence par référence ([github-actions-concurrency](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/actions-group-concurrency.md)) ; déclencheurs : [github-actions-about-triggers](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/data/reusables/actions/about-triggers.md), [github-actions-expressions](https://raw.githubusercontent.com/github/docs/d7487f5debb5a5a2a6e65e6f9fa539266f5f8db6/content/actions/reference/workflows-and-actions/expressions.md).
- Ce qui ne doit jamais entrer dans le dépôt, public : `docs/publication.md`.

## Contrôles du dépôt

- `python3 scripts/validate.py` : schémas et cohérence de `data/`, titres des fiches et du simulateur, et toute adresse `https` d'une fiche, du code ou d'une page de `docs/` présente dans `data/sources.yaml` ; `--base origin/main` contrôle aussi les identifiants et le champ `since` ; `--citations ID` dit où une source est citée.
- `python3 scripts/coverage.py` : comptes et couverture des notions.
- `python3 scripts/check_scenes.py` : licences, empreintes et tailles des scènes (`docs/licences.md`).
- `python3 scripts/changelog.py check --base origin/main` : la pull request ajoute une version plus récente et ne retire aucune version publiée.
- `python3 .claude/kit/leaks.py --commits all --tree` : rien de privé dans les commits et les fichiers (`docs/publication.md`) ; `--pull-request <fichier JSON>` pour le titre et la description d'une pull request. C'est le contrôle du paquet claude-kit.
- Dans la CI (`.github/workflows/validate.yml`) : ces contrôles, sauf le dernier, la construction et les tests rapides. Le dernier est joué par le job `kit-checks` (`.github/workflows/kit-checks.yml`, du paquet claude-kit) : sur le titre et la description de chaque pull request dès qu'ils sont écrits, puis sur ses commits et sur tous les fichiers, avec gitleaks sur ses commits. Ces contrôles et la routine tournent quand la pull request sort du brouillon, une fois par commit poussé ensuite ; rien ne retourne à la fusion, sauf la publication et le tag (`.claude/rules/workflows.md`).
- Avant un commit : `.pre-commit-config.yaml` (gitleaks sur les fichiers du commit, shellcheck, gros fichiers, conflits de fusion) ; les outils viennent de `.claude/kit/prepare.sh`.
- Dépendances : Renovate (`renovate.json`, configuration recommandée, fusion automatique quand les contrôles passent).

## Tests rapides des formules

`cd app && npm test` : vérification des types des tests (`app/tests/tsconfig.json`), puis le lanceur de Node.js ([nodejs-22-test-runner](https://raw.githubusercontent.com/nodejs/node/60553651579ec33ca1aef9e1eedab2c3855f1f7e/doc/api/test.md)), qui exécute le TypeScript en retirant les types ([nodejs-23-6-0-typescript](https://raw.githubusercontent.com/nodejs/node/9fa6aeb4a6e54330f6c055a6dcfac265b150f902/doc/api/typescript.md)), sur `app/tests/*.test.ts`, des modules qui se chargent sans navigateur (135 tests à la version 1.0.134). `app/tests/resolve.mjs` résout les imports écrits sans extension, par `module.registerHooks` ([nodejs-23-5-0-module-hooks](https://raw.githubusercontent.com/nodejs/node/d8c3089cd5bf82fddd7939a1195631ea057261e2/doc/api/module.md)), chargé par l'option `--import` ([nodejs-22-cli](https://raw.githubusercontent.com/nodejs/node/60553651579ec33ca1aef9e1eedab2c3855f1f7e/doc/api/cli.md)) ; ces fonctions de Node.js sont encore expérimentales ou en cours de développement.

## Tests sur ordinateur et sur mobile

- Script : `node scripts/test_app.cjs --photo`, depuis la racine, sur le site construit. `--profils ordinateur` ne lance qu'un profil ; `--etapes <nom>` ne joue que les étapes nommées ; `--pages` ne joue que les pages. La liste des contrôles est en tête du script.
- Profils : ordinateur (1280 × 800), Android (Pixel 7 émulé), iPhone (iPhone 14 émulé, avec la mise en page sur téléphone à cinq tailles), ordinateur sans WebGL 2. Sur les profils de téléphone, les gestes du viseur, de la carte, de la photo et du déclencheur sont des touchers émulés.
- Accès de la routine : avec `?routine` dans l'adresse seulement, `window.__tutophotoRoutine` (`app/src/routineAccess.ts`) remet les réglages et l'appareil au départ et lit l'orientation de l'appareil.
- Playwright et son Chromium sont installés hors du dépôt, donnés à Node.js par `NODE_PATH` ; la version est `PLAYWRIGHT_VERSION` de `routine.yml`.
- Dans la CI (`routine.yml`) : un job « fichiers changés » trie la pull request, entre le commit de fusion qu'elle essaie et son premier parent ([github-actions-pull-request-sha](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/actions/reference/workflows-and-actions/events-that-trigger-workflows.md), [actions-checkout-readme](https://raw.githubusercontent.com/actions/checkout/3d3c42e5aac5ba805825da76410c181273ba90b1/README.md)), plutôt qu'un filtre par chemins, que GitHub déconseille pour un workflow requis ([github-actions-path-filtering-required](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/data/reusables/pull_requests/path-filtering-required-workflows.md)) ; les jobs tournent toujours et sautent leurs étapes ([github-actions-skipped-job-success](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions.md), [github-actions-needs-result](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/actions/reference/workflows-and-actions/contexts.md), [github-actions-cancelled](https://raw.githubusercontent.com/github/docs/6dd875c27b0a1262bb71679e979059c80ff8de72/content/actions/reference/workflows-and-actions/expressions.md)) ; un changement de `app/`, de la routine ou du workflow joue le scénario sur les quatre profils, en parallèle ; un changement de `content/` ou de `data/` seul joue « routine (pages) ».
- Ce que joue la routine dépend du niveau de la version (`CHANGELOG.md`, « Numérotation ») : pour un patch, le scénario sur le seul profil ordinateur, et sur le profil iphone aussi quand une feuille de style change ; pour une version mineure ou majeure, et pour un lancement à la main, sur les quatre profils (`scripts/routine-scope.sh`, `.claude/rules/workflows.md`). Les tests rapides de `app/tests/` ne lancent pas la routine.
- Comparaison de deux constructions : `node scripts/compare_builds.cjs releve <site construit> <relevé.json>`, puis `ecarts <A.json> <B.json>`, pour un changement qui ne doit rien changer à l'écran.
- Limites : Chromium seul, en rendu logiciel. Ni le processeur graphique d'un téléphone ni le moteur de Safari ne sont émulés : les essais sur un vrai téléphone sont dans `docs/tests-a-faire-faire.md`.

## Versions de Node.js et de Playwright

Node.js 22 (`node-version: "22"` des workflows, que `actions/setup-node` cherche d'abord dans le cache de la machine, [actions-setup-node-readme](https://raw.githubusercontent.com/actions/setup-node/949feb2413d6458794dcd2491c4babbbce0c15c1/README.md) ; `engines` de `app/package.json` : `^22.23.5`) et Playwright 1.63.0 : celles de l'environnement de Claude, que la CI reprend.

## Navigateurs et appareils

Le simulateur crée un moteur WebGL 2, ou WebGL 1.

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
- La mémoire graphique n'est pas mesurée. Les chiffres de la routine, en rendu logiciel, ne disent rien d'un téléphone : les premiers seront ceux de l'essai T21.
