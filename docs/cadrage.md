# Cadrage

_Repris de la section 1 de `REPRISE.md` (7 novembre 2026), puis mis à jour avec les décisions de Julien : celles de la session 1, le même jour (version 0.3.0) ; le principe et le découpage du 10 novembre 2026 (versions 0.3.30 et 0.3.35) ; le retrait de l'anglais du 15 novembre 2026 (version 0.3.60) ; la scène de parc du 8 novembre 2026 et les tests avec des débutants, qui ne bloquent plus le travail depuis le 15 novembre 2026 (version 0.4.12). Détail dans `docs/historique.md`._

Un simulateur en 3D de synthèse apprend aux débutants à se servir d'un boîtier reflex ou hybride, avec les situations au centre. On commence par une V1 minimale (une scène de parc, trois situations), à faire essayer par des débutants ; depuis le 15 novembre 2026, ces essais ne bloquent pas le travail (décision D14, `docs/historique.md`).

## Recadrage du 5 décembre 2026

Décidé par Julien le 5 décembre 2026, dans la session du recadrage, après l'état des lieux `docs/recadrage-v2.md` (ses réponses : `docs/historique.md`). Il remplace ce qui le contredit dans les sections plus bas, gardées à leur date.

1. **Pour qui** : d'abord pour Julien, néophyte, qui a un boîtier et a lu la notice sans savoir s'en servir en pratique ; un projet perso et gratuit, pas une appli pro ni un produit à vendre. D'autres débutants pourront s'en servir.
2. **Le but** : maîtriser son boîtier et les bases : l'exposition, la mise au point, un minimum de composition, jugés de façon pragmatique (« Jugeons de tout ça le plus pragmatiquement »). Hors du périmètre : la retouche ; par pragmatisme, le drone et la photo sous l'eau.
3. **La V2** : ces notions du référentiel, chacune avec une fiche courte (une explication et un exercice) ; le simulateur là où il aide à comprendre. La V1 est close (version 1.0.0).
4. **La simulation** : réaliste mais simple, sans viser une fidélité parfaite. Un seul boîtier, avec un capteur APS-C (celui du Canon EOS R50 déjà simulé) ; un réglage choisit les noms affichés, ceux de Canon par défaut, ceux de Nikon ou de Sony au choix. Quand aucune source ne tranche, une approximation est permise, si l'écran dit que c'en est une ; les fiches restent sourcées.
5. **La méthode** : sobre, « Le coût des agents et de tokens ne doit pas exploser » ; pas d'agent sauf vrai besoin, une documentation courte, une session par version, niveau d'effort « high » par défaut, « max » pour une tâche difficile.
6. **L'ordre** : des fiches courtes, D28 d'abord, jusqu'à l'essai T21 de Julien ; puis le Sujet 40 ; puis les nouveautés du simulateur (les noms par marque, un critère d'exposition dans les défis, les situations jouables…). La file : `docs/etat-des-travaux.md`.
7. **Ce qui attendait Julien** : les choix de Claude d'avant sont tenus pour acceptés, et Claude a tranché les décisions de l'audit qui restaient (`docs/propositions.md`, « Recadrage de la V2 »).

## Principe du 10 novembre 2026

Julien, mot pour mot : « La règles est simple. On implemente que ce qui est source de façon à avoir le simulateur le plus proche de la réalité possible a des fins d'entraînement et de compréhension de la photo. Ça s'adresse à des débutants/néophyte. Le but étant d'éviter de faire un million de formation hors de prix ou de choper des morceaux d'info par-ci par la et de tout compiler eux même. Je veux faire gagner du temps et de l'argent au gens et surtout, mais surtout leurs permettre de découvrir la photo facilement, découvrir le fonctionnement et les boitiers afin de leurs donner les clés pour kiffer en photo. Je ne veux pas transformer les gens en professionnel de la photo, mais en des gens qui maîtrise le fonctionnement du boîtier et des bases de la photographie. Avoir assez d'informations pour être en maîtrise de ces photos, de ces compositions, savoir ce qu'on fait, comprendre nos erreurs savoir comment réagir, savoir comment régler savoir comment adapter ect. »

Ce que ça tranche (le premier point est remplacé par le recadrage du 5 décembre 2026 : une approximation dite à l'écran est permise) :
- **N'entre dans le simulateur que ce qui est sourcé.** Le reste est dit, ou attend une source.
- **Le public est débutant.** Le but est la compréhension et la maîtrise du boîtier et des bases, pas le niveau professionnel.
- **Premiers effets sur l'indicateur d'équilibre** : la profondeur de champ est montrée telle qu'elle est (zone nette, sujets nets ou flous), sans jugement sans source. Le bougé de la main en reste exclu tant qu'il n'est ni sourcé ni simulé.

## Découpage du 10 novembre 2026

Décisions de Julien, sur le bilan de la V1 minimale :
- BOI-07 (priorité à l'ouverture), BOI-08 (priorité à la vitesse) et MES-04 (correction d'exposition) entrent dans la V1 minimale, avec l'ISO auto (MES-10).
- LUM-02 (lumière dure ou douce) : simulateur en V2 ; en V1, une activité interactive le remplace.
- Solveur de situations : en V2 ; les recettes des trois situations de la V1 minimale sont écrites à la main dans leur fiche.

## Décisions du 7 novembre 2026

- Public : débutants avec un boîtier reflex ou hybride. La photo au smartphone, les compacts et les bridges sont hors périmètre.
- Scènes en 3D de synthèse dès la V1, à la place des photos réelles et de leur carte de profondeur (2.5D). Précisée le 8 novembre 2026 pour la scène de parc : le fond et l'éclairage viennent d'une photo à 360°, seul le premier plan est en 3D (`docs/historique.md`, 8 novembre 2026).
- Plus de découpage V1/V2 dans le référentiel : ses 191 notions et 49 situations relèvent toutes de la V1.
- V1 minimale d'abord : une scène 3D de parc, avec SIT-01 (portrait à l'ombre), SIT-05 (photo de groupe) et SIT-06 (enfant ou chien qui court), testée avec quelques débutants avant d'étendre. Le 15 novembre 2026, Julien a levé cette attente : les tests avec des débutants ne bloquent pas le travail (décision D14, `docs/historique.md`).

## Décisions du 6 novembre 2026

- Bilingue français et anglais dès la V1 : chaque notion, situation et texte d'interface a une clé stable et deux langues. Remplacée le 15 novembre 2026 : Julien retire la traduction anglaise, TutoPhoto est en français seul (version 0.3.60 pour le site).
- Les situations sont le cœur de la V1 : on part de « où, quand, quoi, pourquoi » pour arriver aux réglages.
- Toute la maîtrise du boîtier est au programme : modes, menus, mise au point, modes AF, collimateurs, mesure, obturateur, fichiers.
- Remplacées le 7 novembre : « V1 en 2.5D, maquette 2.5D validée avant de lancer la 3D » et « V2 : uniquement le passage en 3D et les contenus qu'il débloque ».

## Ce que « 100 % » veut dire

- Le référentiel liste toutes les notions, chacune avec un identifiant stable (ex. MAP-06).
- Une notion est couverte quand ses quatre briques existent : explication, simulateur, exercice, situation réelle. Jusqu'à la version 0.3.59, la règle les demandait en français et en anglais. Si une notion ne se simule pas, une activité interactive remplace le simulateur.
- Taux de couverture = notions couvertes ÷ notions du référentiel, affiché dans l'outil et dans le dépôt.
- Ajouter ou retirer une notion passe par une proposition de modification du référentiel, comme pour le code.
- Depuis le 5 décembre 2026 : une notion est faite quand sa fiche courte existe, avec son explication et son exercice ; le simulateur ou une activité là où ils aident. `scripts/coverage.py` compte encore les quatre briques.

## Périmètre

- Hors périmètre depuis le 5 décembre 2026 (recadrage) : la retouche (domaine RET), la photo par drone (PLA-09, SIT-41), la photo sous l'eau (COU-09, LUM-18, SIT-42) ; leurs identifiants restent dans le référentiel.
- Dans le périmètre depuis le 7 novembre 2026 : la photo par drone (PLA-09, SIT-41), la photo sous l'eau près de la surface (COU-09, LUM-18, SIT-42), la restauration de photos anciennes (RET-15, hors catalogue).
- Hors périmètre, décidé le 7 novembre 2026 : la photo au smartphone, les compacts et les bridges.
- Hors périmètre proposé : la vidéo ; le développement argentique (les principes de prise de vue restent valables, la chimie non) ; l'activité professionnelle (tarifs, clients, contrats).
