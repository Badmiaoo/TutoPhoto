# Cadrage

Le cadre du projet. Réécrit court le 12 décembre 2026 (version 1.0.134) : la section du recadrage est gardée, son introduction sans le renvoi à l'état des lieux retiré (`docs/recadrage-v2.md`) ; les décisions qu'elle remplace sont sorties (ancienne page : `git show 1a7a001:docs/cadrage.md`). Les décisions de Julien, datées et citées : `docs/historique.md`.

Un simulateur en 3D de synthèse apprend aux débutants à se servir d'un boîtier reflex ou hybride, avec les situations au centre.

## Recadrage du 5 décembre 2026

Décidé par Julien le 5 décembre 2026, dans la session du recadrage (ses réponses : `docs/historique.md`). Il remplace ce qui le contredit ailleurs.

1. **Pour qui** : d'abord pour Julien, néophyte, qui a un boîtier et a lu la notice sans savoir s'en servir en pratique ; un projet perso et gratuit, pas une appli pro ni un produit à vendre. D'autres débutants pourront s'en servir.
2. **Le but** : maîtriser son boîtier et les bases : l'exposition, la mise au point, un minimum de composition, jugés de façon pragmatique (« Jugeons de tout ça le plus pragmatiquement »). Hors du périmètre : la retouche ; par pragmatisme, le drone et la photo sous l'eau.
3. **La V2** : ces notions du référentiel, chacune avec une fiche courte (une explication et un exercice) ; le simulateur là où il aide à comprendre. La V1 est close (version 1.0.0).
4. **La simulation** : réaliste mais simple, sans viser une fidélité parfaite. Un seul boîtier, avec un capteur APS-C (celui du Canon EOS R50 déjà simulé) ; un réglage choisit les noms affichés, ceux de Canon par défaut, ceux de Nikon ou de Sony au choix. Quand aucune source ne tranche, une approximation est permise, si l'écran dit que c'en est une ; les fiches restent sourcées.
5. **La méthode** : sobre, « Le coût des agents et de tokens ne doit pas exploser » ; pas d'agent sauf vrai besoin, une documentation courte, une session par version, niveau d'effort « high » par défaut, « max » pour une tâche difficile.
6. **L'ordre** : des fiches courtes, D28 d'abord, jusqu'à l'essai T21 de Julien ; puis le Sujet 40 ; puis les nouveautés du simulateur (les noms par marque, un critère d'exposition dans les défis, les situations jouables…). La file : `docs/STATE.md`.
7. **Ce qui attendait Julien** : les choix de Claude d'avant sont tenus pour acceptés, et Claude a tranché les décisions de l'audit qui restaient (`git show e3ed4f6:docs/propositions.md`, « Recadrage de la V2 »).

## Ce qui reste en vigueur d'avant

- **Le but, dans les mots de Julien** (10 novembre 2026) : « Je ne veux pas transformer les gens en professionnel de la photo, mais en des gens qui maîtrise le fonctionnement du boîtier et des bases de la photographie. »
- **Les situations au cœur** (6 novembre 2026) : on part de « où, quand, quoi, pourquoi » pour arriver aux réglages.
- **La scène** (7 et 8 novembre 2026) : 3D de synthèse ; pour le parc, le fond et l'éclairage viennent d'une photo à 360°, le premier plan est en 3D.
- **Le référentiel** : toutes les notions, chacune avec un identifiant stable (`data/`). Une notion est faite quand sa fiche courte existe, avec son explication et son exercice, et le simulateur ou une activité là où ils aident ; `scripts/coverage.py` compte encore quatre briques (explication, simulateur ou activité, exercice, situation réelle).
- **Les tests avec des débutants** ne bloquent pas le travail (D14, 15 novembre 2026).

## Périmètre

- Hors du périmètre : la photo au smartphone, les compacts et les bridges (7 novembre 2026) ; la retouche (domaine RET), la photo par drone (PLA-09, SIT-41), la photo sous l'eau (COU-09, LUM-18, SIT-42) (5 décembre 2026). Leurs identifiants restent dans le référentiel.
- Proposé hors du périmètre (date non écrite dans le cadrage d'origine) : la vidéo ; le développement argentique (les principes de prise de vue restent valables, la chimie non) ; l'activité professionnelle.
