# TutoPhoto

Simulateur photo open source, en français, pour apprendre à se servir d'un boîtier reflex ou hybride : régler l'exposition, faire la mise au point, composer un minimum, et réussir une photo dans une situation donnée. Un projet perso et gratuit, d'abord pour Julien, néophyte.

Le site : https://badmiaoo.github.io/TutoPhoto/ (accueil et fiches ; le simulateur est sous `simulateur/`). Tout tourne dans le navigateur.

## État

- Une scène de parc en 3D de synthèse ; un seul boîtier simulé, un hybride à capteur APS-C (celui du Canon EOS R50), avec les noms de Canon, de Nikon ou de Sony au choix ; 180 fiches (173 notions, 7 situations) ; cinq défis. Ce que fait le site : [docs/fonctionnel.md](docs/fonctionnel.md).
- Les fiches portent « en relecture » tant que Julien ne les a pas relues.
- La V1 est close (version 1.0.0) ; le cadre de la V2 : [docs/cadrage.md](docs/cadrage.md) ; où on en est et ce qui vient : [docs/STATE.md](docs/STATE.md) ; chaque version : [CHANGELOG.md](CHANGELOG.md).

## Contenu du dépôt

| Chemin | Rôle |
| --- | --- |
| `data/` | Référentiel des notions, situations, sources et jalons : la source de vérité ([docs/lire-le-referentiel.md](docs/lire-le-referentiel.md)) |
| `content/` | Fiches des notions et des situations, en Markdown ([docs/contenus.md](docs/contenus.md)) |
| `app/` | Le site : TypeScript, Babylon.js, Vite ; la scène 3D et ses crédits dans `app/public/scenes/` ([docs/architecture.md](docs/architecture.md)) |
| `scripts/` | Contrôles du référentiel, des scènes, du dépôt public et du changelog ; routine de test du site construit ([docs/outillage.md](docs/outillage.md)) |
| `schemas/` | Schémas JSON de `data/` et des manifestes de scène |
| `docs/` | Cadre, état, décisions, documentation technique et fonctionnelle, spécifications des fonctions à venir, essais à faire ; les questions ouvertes et les défauts connus sont des issues GitHub |
| `CLAUDE.md`, `.claude/` | Règles de travail : celles du paquet claude-kit, et celles du projet dans `.claude/rules/project*.md` |
| `CHANGELOG.md` | Versions et tags |
| `LICENSE`, `LICENSES/` | Textes des licences |

## Lancer et tester

Node.js 22 (à partir de 22.23.5) :

```sh
cd app
npm ci
npm run dev      # serveur de développement
npm run build    # types, simulateur, accueil et fiches dans app/dist/
npm test         # tests rapides ; demande aussi python3 et requirements.txt (plus bas)
```

Routine de test du site construit, depuis la racine, avec Playwright et son Chromium installés hors du dépôt : `node scripts/test_app.cjs --photo` (ordinateur, Android, iPhone, WebGL 1, en rendu logiciel). Contrôles du référentiel :

```sh
pip install -r requirements.txt
python3 scripts/validate.py
python3 scripts/coverage.py
```

## Contribuer

- Une branche et une pull request par sujet ; pas de push sur `main`. Chaque pull request fusionnée donne une version, décrite dans `CHANGELOG.md` et marquée par un tag `vX.Y.Z`.
- Les identifiants sont stables ; un identifiant retiré va dans `data/referentiel/retired.yaml`.
- Toute affirmation factuelle d'une fiche est sourcée ; les sources vont dans `data/sources.yaml`.
- Toute scène 3D passe par `scripts/check_scenes.py` ([docs/licences.md](docs/licences.md)).
- Dépôt public : aucun secret, aucune donnée personnelle, aucun lien privé ([docs/publication.md](docs/publication.md)) ; `python3 .claude/kit/leaks.py --commits all --tree` le vérifie.

## Licence

- Code (`app/` hors modèles et textures de tiers, `scripts/`, `schemas/`, `.github/`) : MIT ([LICENSE](LICENSE)) ; les lignes du flou du viseur reprises de bgfx gardent sa licence (BSD à 2 clauses, [LICENSES/bgfx-LICENSE.txt](LICENSES/bgfx-LICENSE.txt)).
- Contenus et données (`content/`, `docs/`, `data/`, README, changelog) : CC BY-SA 4.0 ([LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt)).
- Modèles, textures et photos 3D de tiers (`app/public/scenes/`) : CC0 ou CC BY uniquement, avec leur auteur et leur licence, affichés dans le simulateur (bouton « Crédits »). Détail : [docs/licences.md](docs/licences.md).
