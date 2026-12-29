# Contenus et couverture

Décidé le 7 novembre 2026, pendant la session 1. Les règles de cette page sont appliquées par `scripts/coverage.py` (couverture, titres des sections), par `scripts/validate.py` (noms des fichiers, titres, section « Notions », adresses des liens) et par la construction des pages (`app/scripts/build-pages.mjs`, balisage) ; aucun script n'applique celles de la section « Sources d'une fiche » (version 0.4.3).

Les pages retirées que cette page cite, dont `docs/propositions.md` d'avant le 5 décembre 2026 (`docs/audit/`, `docs/dossiers/`, `REPRISE.md`, `docs/pile-technique.md`, `docs/recadrage-v2.md`, spécifications des fonctions faites) se lisent au commit 1a7a001 : `git show 1a7a001:<chemin>`. Les choix de Claude du 5 au 12 décembre 2026 : `git show e3ed4f6:docs/propositions.md`.

## Emplacement

Les contenus sont en français seul depuis la version 0.3.60 (décision de Julien du 15 novembre 2026 : « Retire la traduction anglaise, on garde tout en full français. »). Avant, il y avait un arbre par langue, `content/fr/` et `content/en/`.

```text
content/
  notions/EXP-01.md
  situations/SIT-01.md
```

Le nom de fichier est l'identifiant stable de la notion ou de la situation : trois lettres, un tiret et deux chiffres (`EXP-04`, `SIT-05`), ou `SIT-V2-` et deux chiffres, les identifiants des anciennes situations V2, gardés tels quels (`docs/lire-le-referentiel.md`). La construction des pages et la fenêtre de fiche du simulateur lisent les deux formes avec la même expression, `app/src/ficheId.mjs`, et `data/relecture.yaml` les accepte aussi (version 0.3.81, constat RST-01 de l'audit). Un fichier `.md` de `content/notions/` ou de `content/situations/` dont le nom n'a pas l'une de ces formes arrête la construction ; les autres fichiers y sont ignorés.

Le nom d'un fichier de `content/notions/` est l'identifiant d'une notion du référentiel, celui d'un fichier de `content/situations/` l'identifiant d'une situation, jamais un identifiant retiré (`data/referentiel/retired.yaml`). La première ligne qui n'est pas blanche est `# ID · Titre`, avec le titre de la notion ou de la situation dans `data/`, tel quel : la construction des pages en fait le titre de la page. `scripts/validate.py` contrôle l'un et l'autre (version 0.3.83, constats RST-02 et CHX-05 de l'audit) ; avant, une fiche `XYZ-99`, une fiche d'un identifiant retiré, ou un fichier au nom d'une notion rangé sous `situations/` et écrit comme une fiche de situation, avec sa recette, étaient publiés.

## Fiche de notion

Une section de niveau 2 par brique, avec ces titres exacts ; la casse compte, comme pour la construction des pages, qui refuse un autre titre (version 0.3.83 ; avant, elle ne comptait pas pour `scripts/coverage.py`) :

| Brique | Titre |
| --- | --- |
| Explication | `## Explication` |
| Simulateur | `## Simulateur` |
| Activité, si la notion a `activity: true` | `## Activité` |
| Exercice | `## Exercice` |
| Situation réelle, pour une notion `situations: all` ou sans situation | `## Situation réelle` |

Une section compte si au moins une de ses lignes donne du texte une fois convertie par la construction des pages. Une ligne blanche (espaces, tabulations, U+FEFF) ou faite de balisage que la construction refuse (un titre de niveau 3, « **** », « - » seul…) n'en donne pas : une section qui ne contient que cela est vide pour `scripts/coverage.py`, et la construction s'arrête. Les règles du convertisseur (`app/scripts/build-pages.mjs`) sont récrites dans `scripts/referentiel.py` (`gives_text`), et un test rapide compare les deux lectures (`app/tests/coverage.test.ts`).

`scripts/coverage.py` reste moins sévère que la construction : une section qui mêle du texte et une ligne refusée compte, alors que la construction s'arrête. Il ignore les commentaires HTML (`<!-- ... -->`) : un modèle de fiche dont les sections ne contiennent que des commentaires compte comme vide, et un texte à côté d'un commentaire compte, sauf si la ligne commence par un blanc une fois le commentaire ôté ; la construction, elle, refuse une fiche qui contient un commentaire HTML (« balisage non reconnu »).

## Fiche de situation

Une situation est rédigée quand sa fiche a une section « Recette » non vide, hors commentaires HTML, comme une brique de notion (version 0.3.81, constat RST-13 de l'audit). Une fiche de situation sans cette section arrête la construction des pages (« Publication sur le site », plus bas).

Plan retenu avec les premiers défis (version 0.3.39), confirmé par Julien le 11 novembre 2026, une section de niveau 2 par partie :

| Partie | Titre |
| --- | --- |
| Le cadre de la situation | `## Où, quand, quoi, pourquoi` |
| Les réglages et leurs raisons, avec un plan B | `## Recette` |
| Le défi jouable dans le simulateur | `## Défi` |
| Les notions de la situation (règle ci-dessous) | `## Notions` |

Le solveur de situations étant en V2 (décision du 10 novembre 2026), la recette des situations de la V1 minimale est écrite à la main ; chaque chiffre y est calculé avec les formules sourcées du simulateur.

La section « Notions » cite d'abord les notions clés de la situation (`key_notions`, `data/situations.yaml`), dans leur ordre, puis les autres notions que la recette cite, dans l'ordre où elle les cite ; chaque code est suivi du titre de la notion, en un paragraphe : « MAP-06 Collimateurs ; MAP-09 Détection des yeux et des sujets. ». `scripts/validate.py` contrôle cette forme et que chaque titre est celui de `data/` ; il ne contrôle ni l'ordre ni la liste (version 0.3.83). Chacune de ces notions renvoie à la situation par son champ `situations` du référentiel. Règle écrite le 20 novembre 2026 (version 0.3.76), d'après le constat FMA-21 de l'audit. C'est cette section qui fait apparaître la situation dans la fiche de la notion (« Publication sur le site », plus bas) ; la règle de couverture, elle, lit le champ `situations` du référentiel. Compter plutôt la brique « situation réelle » par cette section était une proposition de l'audit (RST-09), sans objet depuis le 5 décembre 2026 : la brique « situation réelle » n'est plus exigée, une notion est faite avec sa fiche courte (D27, `docs/historique.md`).

## Sources d'une fiche

Règle écrite à la version 0.4.3, d'après les constats FEX-18 et FMA-09 de l'audit (Sujet 35 du plan de corrections). L'adresse d'un lien vers une source est celle d'une entrée de `data/sources.yaml` (« Publication sur le site », plus bas).

- **Source secondaire.** Une fiche dit d'une source secondaire qu'elle l'est, à chaque citation qui porte son lien : « source secondaire », dans la parenthèse de la citation, après le lien et avant la date de lecture ; le libellé de son entrée dans `data/sources.yaml` le dit aussi. TutoPhoto appelle primaire une source qui établit elle-même ce que la fiche en tire : le manuel ou une page d'un constructeur pour ses propres appareils (le « guide d'aide » de Sony est le manuel de ses boîtiers), le texte d'une norme, l'article qui publie une mesure ou une méthode, la page qui publie un élément de la scène et le décrit. Il appelle secondaire une source qui rapporte ou explique ce que d'autres ont établi : une encyclopédie (Wikipedia), un article de presse ou de blog, un guide ou un cours qui explique une notion ; et un texte primaire lu ailleurs que chez son auteur, en copie, en résumé ou en reproduction, comme le range l'audit des sources (`docs/audit/sources.md`, « Sources secondaires qui tiennent lieu de primaires »). Le texte que Julien relève à la page même, quand son hôte ne se joint pas d'ici, compte comme une lecture de cette page (`docs/lire-le-referentiel.md`, « Champs d'une source ») : la source reste primaire ou secondaire selon la page. Une page de Wikipedia se cite par sa révision (`oldid`), comme le font déjà les fiches.
- **Date de lecture.** Une fiche date sa lecture de chaque source secondaire qu'elle cite, et peut dater celle d'une source primaire : « lu le … » ou « relu le … », accordé. Écrite dans la parenthèse de la citation, la date vaut pour le lien qui la précède, ou, au pluriel, pour tous les liens de la parenthèse (« lus le … ») ; écrite après la parenthèse, au pluriel, elle vaut pour les liens qui la précèdent dans le paragraphe depuis la date précédente, lus le même jour ; pour un texte que Julien a relevé, « relevé par Julien le … », accordé (« texte relevé », « page relevée »). La date est celle d'une lecture connue de la page qui a vérifié ce que la fiche en tire : la dernière, que donne le champ `read` de l'entrée, ou une plus ancienne, que son libellé date ; jamais une date plus récente que `read`. Une relecture faite pour la fiche met à jour ensemble la date de la fiche, `read` et le libellé, qui dit ce qui a été lu (`docs/lire-le-referentiel.md`, « Champs d'une source ») ; une relecture faite pour autre chose ne change que `read` et le libellé.
- Aucun script ne contrôle ces deux règles : elles se vérifient en relisant la fiche.

## Règle de couverture

- Explication, simulateur ou activité, exercice : la section existe et n'est pas vide. Une notion avec `activity: true` doit avoir la section Activité, les autres la section Simulateur.
- Situation réelle :
  - notion qui renvoie à des situations : au moins une de ces situations est rédigée ;
  - notion `situations: all` ou sans situation (LEC-03, RET-15) : la section Situation réelle existe et n'est pas vide.
- Une notion est couverte quand ses quatre briques existent. Jusqu'à la version 0.3.59, la règle les demandait en français et en anglais.
- Taux de couverture = notions couvertes ÷ notions du référentiel.

## Publication sur le site

Décisions de Julien du 11 novembre 2026, version 0.3.46, en français seul depuis la version 0.3.60 :
- chaque fiche est publiée sur le site, sous `fiches/` (`fiches/EXP-04.html`), avec un lien depuis l'accueil. Jusqu'à la version 0.3.59, les fiches étaient sous `fiches/fr/` et `fiches/en/` : ces adresses n'existent plus ;
- tant qu'elle n'est pas relue, une fiche dit « pas encore relue » après son code, sous son titre (par exemple « SIT-01 · pas encore relue »), et l'accueil la marque « en relecture ». Une fiche est relue quand elle figure dans `data/relecture.yaml`, contrôlé par `scripts/validate.py` ;
- `app/scripts/build-pages.mjs` convertit les fiches. Il ne reconnaît que :
  - un titre de niveau 1, `# ID · Titre`, sur la première ligne qui n'est pas blanche ;
  - les sections de niveau 2 des tableaux ci-dessus ;
  - des paragraphes et des listes à tirets ;
  - du gras (`**…**`) et des liens `[texte](https://…)`.

  Tout autre balisage, ou un code de notion ou de situation sans fiche, fait échouer la construction. Depuis la version 0.3.81 (constat RST-13 de l'audit et relecture de cette version), la font aussi échouer, en nommant le fichier : une fiche sans section ; une section qui ne contient aucun texte ; une puce sans texte (« - » seul, ou suivi de blancs) ; une fiche de situation sans section « Recette », que l'accueil promet pour chaque situation. Depuis la version 0.3.83 (contrôle final de la version 0.3.81, F7) : « + » seul, autre puce sans texte, et toute ligne faite seulement de « - », « = », « _ », « * », « + » et de blancs. Markdown lit certaines d'entre elles comme une ligne de séparation (trois « - », « _ » ou « * » au moins, « --- ») ou, sous une ligne de texte, comme le soulignement d'un titre (« === », « --- ») ([spécification CommonMark 0.31.2](https://raw.githubusercontent.com/commonmark/commonmark-spec/9103e341a973013013bb1a80e13567007c5cef6f/spec.txt), sections « Thematic breaks » et « Setext headings ») ; avant, « + », « --- », « === » ou « ___ » étaient publiés comme un paragraphe, et « - - - » comme une puce ;
- une fiche s'écrit avec des espaces ordinaires : la construction pose les espaces insécables avant « : », « ; », « ? », « ! », dans les guillemets et entre un nombre et son unité, sauf dans un lien pour cette dernière (`app/src/frenchSpaces.ts`) ;
- les codes de notions et de situations cités dans une fiche deviennent des liens vers leurs fiches ; la fiche d'une notion liste les situations dont la section « Notions » la cite.
- l'adresse de chaque lien `[texte](https://…)` d'une fiche est celle d'une entrée de `data/sources.yaml`, et, dans une fiche de notion, cette entrée est dans le champ `sources` de la notion : sinon, `scripts/validate.py` donne une erreur, depuis la version 0.4.2 (`docs/lire-le-referentiel.md`, « Champs d'une source »).
- activités interactives (version 0.3.50) : une notion qui a une section « Activité » et une page d'activité (`app/activites/<ID>/`, construite par Vite) propose « Faire l'activité » au lieu d'« Ouvrir le simulateur ». Première activité : LUM-02, un schéma vu de côté (source, objet, mur) où l'on règle la taille et la distance de la source et où l'on voit l'ombre pleine et la pénombre ; calcul par triangles semblables, expliqué dans la fiche et dans la page de l'activité (`app/src/activities/lum02.ts`), calculé dans `app/src/activities/lum02Model.ts` (depuis la version 0.3.87) ;
- depuis le simulateur (version 0.3.47) : la fiche d'une situation qui a une section « Défi » propose « Jouer le défi », qui ouvre le simulateur avec ce défi (`simulateur/?defi=SIT-05`) ; les notions « À revoir » du bulletin et le bouton « Fiche » de la fenêtre « Défis » ouvrent la fiche dans une fenêtre par-dessus le simulateur, sans perdre la scène ni les réglages. Dans cette fenêtre, les liens vers d'autres fiches y restent, et les liens vers les sources s'ouvrent dans un nouvel onglet.

## Limite connue

La brique simulateur est comptée par la présence de sa section dans la fiche (`scripts/coverage.py`). Le simulateur existe, mais la limite reste : une section « Simulateur » qui n'est pas vide suffit à compter la brique, sans que rien ne contrôle que le simulateur fait ce qu'elle décrit.
