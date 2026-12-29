# Interface : direction et valeurs

Direction A, « la bague », choisie par Julien le 29 décembre 2026. Elle arrive en six versions ; le plan et l'accord sont sur l'issue #441. Les valeurs sont dans `app/src/design.css`, que lisent le simulateur, l'activité de LUM-02, l'accueil et les fiches ; les contrastes sont calculés par `app/tests/designContrast.test.ts`.

## Intention

- **Pour qui** : un débutant avec un reflex ou un hybride, le plus souvent sur son téléphone.
- **Action principale** : déclencher, dans le simulateur ; l'ouvrir ou jouer le défi, sur les pages.
- **Rendu par défaut à éviter** : fond blanc, liens et boutons bleus, commandes toutes au même poids.
- **Ce que la direction prend au sujet** : la bague d'un objectif, seul élément fort, la même pour les quatre réglages du simulateur et sur l'accueil.

## Couleurs

Le jaune (`--jaune`, `#ffc21a`) marque ce qui se touche ou se règle : un fond sous le texte `--sur-jaune`, une case cochée sur fond sombre, ou la poignée d'un curseur, cerclée de `--sur-jaune`. Sur fond clair, il n'est **jamais** un texte ni un trait seul (1,5:1). Un lien garde la couleur du texte et reste souligné.

| Rôle | Variable | Clair | Sombre et simulateur |
| --- | --- | --- | --- |
| Fond | `--fond` | `#f3f5f5` | `#1b2423` |
| Surface : fenêtres, messages | `--surface` | `#ffffff` | `#2a3634` |
| Texte | `--texte` | `#16201f` | `#eef3f2` |
| Texte secondaire | `--discret` | `#566361` | `#b4c0bd` |
| Trait de séparation | `--ligne` | `#d5dcda` | `#3a4745` |
| Bord d'une commande | `--bordure` | `#6d7b78` | `#8b9996` |
| Erreur | `--erreur` | `#9b1c1c` | `#f19a9a` |
| Réussite | `--reussi` | `#1d6b2a` | `#7ee08a` |
| Case cochée, curseur natif | `--selection` | `#16201f` | `#ffc21a` |

Contrastes : au moins 4,5:1 pour les textes, 3:1 pour les bords des commandes et la sélection, dans les trois thèmes ; `--sur-jaune` sur le jaune est à 10,3:1.

- L'accueil, les fiches et l'activité de LUM-02 suivent le réglage clair ou sombre du système.
- Le simulateur est graphite dans les deux cas (`data-theme="graphite"`), pour que rien autour du viseur ne soit plus clair que la scène.
- Les couleurs posées sur le viseur (repères de mise au point, indicateur d'équilibre, vue de dessus, grilles) gardent leur sens d'appareil et leurs contrastes, écrits dans `app/src/style.css`.

## Typographie, espaces et formes

- **Police** : celle du système (`--police`) ; aucune police distante, aucune dépendance de plus.
- **Texte** : `--taille-texte` (17 px) sur les pages, `--taille-note` pour les notes. Les chiffres des molettes, de l'indicateur d'exposition et du diagnostic sont à chasse fixe (`tabular-nums`).
- **Espaces** : `--espace-1` à `--espace-6`, de 0,25 à 2 rem. Les dimensions du simulateur, mesurées pour que le viseur garde sa place, restent dans `app/src/style.css`.
- **Rayons** : `--rayon-petit` (6 px) sur le viseur, `--rayon` (10 px) pour les boutons du panneau et les fenêtres, `--rayon-pilule` pour l'action principale et les boutons seuls.
- **Ombres** : aucune, hors le trait qui détache un repère de la scène.

## Composants et états

- **Action principale** : fond jaune, texte `--sur-jaune` ; une par écran.
- **Autre bouton** : fond transparent, bord `--bordure`.
- **Fiche** : le titre d'abord, puis son code, suivi de « pas encore relue » tant qu'elle ne l'est pas ; des traits `--ligne` séparent les éléments d'une liste. Sur un téléphone tenu droit, son action reste collée en bas, sur une barre graphite.
- **Curseur** (activité de LUM-02) : poignée jaune cerclée de `--sur-jaune`, piste `--bordure`.
- **Bouton enfoncé** (`aria-pressed`) : fond jaune.
- **Désactivé** : les molettes, les boutons du panneau et le déclencheur sont à moitié transparents.
- **Focus** : celui du navigateur, jamais retiré.

## La bague (à venir)

- Elle se règle sans glisser : boutons − et + à ses deux bouts, flèches du clavier (un tiers), « Page préc. » et « Page suiv. » (un cran entier), « Début » et « Fin ».
- Elle dit sa valeur aux lecteurs d'écran, reste grisée quand l'appareil choisit, et ses animations se coupent avec `prefers-reduced-motion`.
- « + » garde le sens choisi par Julien le 26 décembre 2026 (« Aller plus vite »).

## Mouvement et ton

- Les seuls mouvements sont ceux qui disent un état (clignotement hors limites, zones écrêtées), coupés par `prefers-reduced-motion`.
- L'interface tutoie, en français.
