# Architecture

Documentation technique : comment le site est fait, d'après le code de la version 1.0.134. Outillage, publication et tests : `docs/outillage.md`. Ce que chaque calcul simule, et ses sources : `docs/camera-physique.md`. Cette page se met à jour dans la pull request qui ajoute, retire ou découpe un module de `app/`, ou qui change ce qu'elle en dit.

## Pile

- **Babylon.js 9.35.0** ([dépôt](https://github.com/BabylonJS/Babylon.js/tree/9.35.0) ; `@babylonjs/core`, `@babylonjs/loaders`), choix de Julien du 7 novembre 2026 (`docs/historique.md`). TutoPhoto lui prend le moteur WebGL (WebGL 2, ou WebGL 1), la scène et ses animations, la caméra (`UniversalCamera`), les textures et cibles de rendu, la carte de profondeur (`DepthRenderer`), le cadre des post-traitements (`PostProcess`, `EffectRenderer`, `ShaderStore`), le fond et l'éclairage (`PhotoDome`, `HDRCubeTexture`), le sol qui reçoit les ombres (`BackgroundMaterial`, `ShadowGenerator`) et le chargement des modèles glTF. Il n'utilise ni la profondeur de champ ni le flou de mouvement de Babylon.js : les shaders du bruit, du flou du viseur et de l'accumulation de la photo sont écrits pour TutoPhoto.
- **TypeScript et Vite**, dans `app/`. Tout le code du simulateur tient en un seul fichier JavaScript (`app/vite.config.ts`).
- **Site statique** sur GitHub Pages : rien ne tourne sur un serveur.

## Pages et constructions (`app/`)

- `app/simulateur/index.html` : la page du simulateur, entrée de Vite. Les éléments à texte fixe portent la clé de leur texte dans l'attribut `data-texte`, que pose `app/src/ui/pageTexts.ts`.
- `app/activites/LUM-02/index.html` et `app/src/activities/` : l'activité de LUM-02 (schéma 2D d'une ombre), construite à part (`app/vite.activites.config.ts`).
- `app/scripts/build-pages.mjs` : l'accueil et les fiches, pages statiques produites après Vite à partir de `content/` (format : `docs/contenus.md`) ; les espaces insécables de la ponctuation y sont posées par `app/src/frenchSpaces.ts`, comme dans le simulateur. `app/scripts/version.mjs` lit la version en tête de `CHANGELOG.md` ; `app/scripts/copy-licences.mjs` copie les licences dans `dist/licences/`.
- `app/public/` : copié tel quel ; la scène de parc (`scenes/parc/`, avec son manifeste `scene.json`) et la page des licences.

## Le simulateur (`app/src/`)

- `main.ts` assemble tout : le moteur (viseur à la densité de l'écran plafonnée à 2), la scène, puis, dans cet ordre, le bruit du viseur, le magasin de réglages, l'accès de la routine (avec `?routine` seulement), le panneau du boîtier, l'autofocus, l'affichage de diagnostic (avec `?diagnostic` seulement), la profondeur de champ du viseur, les défis, le déclencheur, l'indicateur d'équilibre et la vue de dessus. Avant tout geste, il retient l'orientation de départ de l'appareil (`start.ts`). Il tient la progression du chargement et les messages d'échec (chargement, WebGL absent, contexte graphique perdu).
- `scene.ts` : la scène de parc. Fond et éclairage tirés d'une photo à 360°, personnages, chien, banc et poubelle en glTF, la caméra de l'appareil, l'horloge de la scène, les sujets et leurs yeux, les repères de la vue de dessus, les maillages des modèles (`objects`, que lit la profondeur de champ du viseur), et le photographe (`Photographer`) montré pendant le calcul d'une photo au retardateur du défi SIT-28. La place de l'appareil vient de `eye`, recopiée dans `camera.position` à chaque image ; `cameraInputs.ts` dit les gestes qui le tournent, les mêmes au doigt et à la souris. Ce que la scène dit d'elle-même (`SceneDescription`) : sa luminosité (12,5 IL), les rôles des défis et les noms de ses sujets.
- `camera/`, sans rendu (testés sans navigateur, sauf `faces.ts`) : `exposure.ts` (échelles par tiers, écart d'exposition), `exposureModes.ts` (M, Av, Tv, correction, ISO auto), `bodies.ts` (le boîtier simulé, capteur APS-C de l'EOS R50), `settings.ts` (le magasin de réglages et la mémoire du navigateur), `viewfinder.ts` (cadre, champ de vue, grilles), `optics.ts` (champ, zone nette, traînée, plan des rendus de la photo), `noiseModel.ts` (loi du bruit, en TypeScript et en GLSL), `histogram.ts` (histogrammes et zones écrêtées de la photo), `shake.ts` (bougé de la main : table de la norme CIPA, chemin, graine), `bulletin.ts` (le bulletin d'une vue et les critères des défis : `judgeExposure`, `judgeDistancePair`, `judgeSelfPortrait`…), `faces.ts` (visages et yeux de la zone automatique), `focusReading.ts` (ce que l'autofocus lit de lui-même, sans toucher ni photo), `depthReadings.ts` (l'ordre des lectures de la carte de profondeur : celles de l'autofocus l'une après l'autre, celle de l'indicateur d'équilibre à part), `viewfinderBlur.ts` (le plus grand flou du viseur, et la spirale d'échantillons qui s'y arrête).
- `camera/`, avec rendu : `noise.ts` (bruit du viseur), `viewfinderDof.ts` (profondeur de champ approchée du viseur), `autofocus.ts` (carte de profondeur, distance au point visé, zone automatique), `photo.ts` (la photo calculée et la loupe de l'écran de revue).
- `ui/` : `cameraPanel.ts` (le boîtier virtuel, ses molettes, et les parties de `ui/panel/` : `state.ts`, `view.ts`, `loupe.ts` et une fenêtre par fichier : boîtier, aperçu, mise au point, déclenchement, exposition) ; `shutter.ts` (toucher du viseur, déclencheur, calcul de la photo, écran de revue, sa loupe, les vues gardées du défi SIT-V2-02 et le bouton « Comparer ») ; `reviewInfo.ts` (histogrammes et hautes lumières de l'écran de revue) ; `balance.ts` (indicateur d'équilibre) ; `topView.ts` (vue de dessus, « Avancer » et « Reculer ») ; `smallScreen.ts` (seuils du petit écran, où déplier l'indicateur replie la vue de dessus, et inversement, et où un message d'échec replie les deux à son arrivée) ; `challenges.ts` (fenêtre « Défis » et bulletin affiché) ; `ficheDialog.ts` (fiche ouverte par-dessus le simulateur) ; `dialogs.ts` ; `diagnosticView.ts` ; `pageTexts.ts`.
- `texts.ts` : les textes de l'interface, en français, chacun sous une clé (`t()`), avec les tables `nikonNames` et `sonyNames` que `t()` lit quand ces noms sont choisis ; `frenchSpaces.ts` pose les espaces insécables, de la ponctuation (`frenchSpaces`) et, pour le simulateur, entre un nombre et son unité, dans un nom de boîtier ou de mode (`simulatorSpaces`) : un texte composé dans `ui/` passe par elle quand il est écrit dans la page. Aussi : `sceneFiles.ts` (le nom français de chaque fichier de la scène, pour les messages du chargement), `version.ts`, `credits.ts` (le manifeste de la scène, que la construction met dans le code, et la fenêtre « Crédits »), `diagnosticModel.ts`, `routineAccess.ts` (accès de la routine de test, avec `?routine`), `start.ts` (remise au départ de l'appareil, et de tout le simulateur), `ficheId.mjs`, `style.css`.
- `app/tests/` : un fichier de tests rapides par module testé (135 tests à la version 1.0.134).

## Trajet d'un réglage

Un bouton de la page écrit dans le magasin de réglages (`set`, `camera/settings.ts`), qui valide la valeur, la range dans la mémoire du navigateur (`tutophoto.boitier`, `tutophoto.apercu`, `tutophoto.revue`) et prévient ses abonnés : le panneau, l'autofocus, les affichages de l'écran de revue. Le panneau résout l'exposition (`resolveExposure`, avec la luminosité de la scène) et met à jour le viseur ; le déclencheur, l'indicateur d'équilibre et la vue de dessus lisent les réglages courants. Le défi choisi est gardé sous `tutophoto.defi`.

Cette mémoire est voulue, comme celle d'un boîtier éteint puis rallumé. « Tout remettre au départ » (`resetToStart`, `start.ts`) y écrit les valeurs de départ, sauf les noms, quitte le défi et remet la place, la direction, le point, la loupe et la mise au point ; il est refusé, et le dit, pendant une photo en cours. « Retour au départ » ne remet que la place et la direction.

## Trajet d'une image

Deux chaînes, d'après la décision de Julien du 8 novembre 2026 : des effets approchés dans le viseur, une photo calculée au déclenchement.

- **Viseur** : les matériaux de Babylon.js appliquent l'exposition et la courbe ; puis, sur une image de 8 bits par couche, la profondeur de champ (`viewfinderDof.ts`), puis le bruit (`noise.ts`), qui revient en lumière linéaire, ajoute le bruit et réencode.
- **Photo** (`photo.ts`) : chaque rendu, l'œil placé en un point du disque d'ouverture et à un instant de la pose, s'ajoute à une somme en flottants ; un shader de finition fait la moyenne, le lissage selon la profondeur, l'exposition, le bruit, l'écrêtage et la courbe. La photo est mesurée (histogrammes, zones écrêtées, valeur au point visé pour le bulletin), puis encodée en PNG, sans perte : un JPEG adoucirait le bruit.
- Le développement (exposition, courbe, écrêtage, bruit) est donc écrit deux fois, la loi du bruit exceptée (`noiseModel.ts`). Les réunir est le **Sujet 40** (`docs/STATE.md`).
- Pendant le calcul d'une photo, `Shutter.compute` (`ui/shutter.ts`) désactive le panneau, arrête la boucle de rendu, suspend le bruit, la profondeur de champ et l'autofocus du viseur, puis rétablit le tout.

## Sens des dépendances

- Aucun fichier de `camera/` n'importe `ui/` ni `scene.ts` ; les modules de `camera/` sans rendu n'importent que d'autres modules sans rendu.
- `scene.ts` ne prend à `camera/` que des types.
- Les modules de `ui/panel/` n'importent pas `ui/cameraPanel.ts`, qui les importe.
