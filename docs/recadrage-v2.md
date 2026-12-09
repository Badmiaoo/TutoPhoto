# Recadrage de la V2 : état des lieux

Écrit le 5 décembre 2026 pour Julien, avant les questions du recadrage, la version 0.4.33 étant en ligne. Julien a décidé le même jour que la V1 s'arrête là et que la V2 se redéfinit (`docs/historique.md`, section du 5 décembre 2026). Chaque fait renvoie à sa source, dans le dépôt ou sur le site publié. C'est une photo de ce jour, qui ne sera pas tenue à jour : l'état courant est dans `docs/etat-des-travaux.md`.

Quelques mots employés plus bas. Un agent : une autre instance de Claude, lancée pour une tâche (écrire, relire, contrôler). Une refonte : une réorganisation du code, sans changement à l'écran. Un dossier de sources : les citations des manuels et des études sur un sujet, avant d'en rien faire. Une spécification : le plan détaillé d'une fonction, avant de l'écrire dans le code.

## En bref

- Le site publié offre une scène, un parc, avec trois défis, et 25 fiches (21 notions, 4 situations), aucune encore vérifiée par la relectrice.
- Depuis le 15 novembre 2026 : 67 versions. Les 13 dernières, du 29 novembre au 5 décembre, n'ont rien changé dans le simulateur : 9 n'étaient que de la documentation.
- Le choix du boîtier ne change que le capteur ; à l'écran, les noms sont ceux du Nikon Z 6 pour les trois boîtiers. Depuis la version 1.0.125, un seul boîtier, avec le capteur APS-C de l'EOS R50 ; depuis la version 1.0.126, les noms et les cadences de rafale de son manuel ; depuis la version 1.0.127, les noms du Nikon Z 6 au choix, dans la fenêtre « Boîtier simulé », et depuis la version 1.0.128 ceux du Sony A6000 (`docs/propositions.md`).
- Trois fonctions nouvelles sont écrites sur le papier, aucune n'est faite : le bougé de la main, trois situations jouables, l'histogramme en direct et les alertes d'exposition.
- Attendent ta réponse : 924 choix de Claude, 20 décisions de l'audit, 30 essais sur téléphone.

## 1. Ce que le site fait aujourd'hui pour un débutant

Essayé le 5 décembre 2026 vers 10 h 08 UTC, version 0.4.33, dans le Chromium de la machine de Claude (écran d'ordinateur, rendu logiciel). Sources : l'accueil et le simulateur publiés, `README.md`.

- L'accueil a trois entrées : « Je suis en situation » (4 fiches de situation, chacune avec sa recette de réglages, ses raisons et un plan B), « Je m'entraîne » (le simulateur, 34 Mio à télécharger), « J'apprends » (21 fiches de notions : une explication, un exercice et, pour 20 d'entre elles, ce qu'en montre le simulateur ou une activité, d'après `python3 -B scripts/coverage.py`). Les 25 fiches portent « en relecture ».
- Le simulateur montre le parc dans un viseur : un fond photographié à 360°, des personnages et un chien en 3D. Tu règles l'ouverture, la vitesse, l'ISO et la focale par des boutons − et + ; tu choisis le mode (M, A ou S), la correction d'exposition et l'ISO auto, la mise au point (AF-S ou AF-C, quatre modes de zone, détection des visages, des yeux ou des animaux), le déclenchement (vue par vue, rafales, retardateur) et le boîtier (Nikon Z 6, Sony A6000 ou Canon EOS R50). Un indicateur, en haut à gauche, dit ce que tes réglages font au point visé : zone nette, traînée d'un sujet qui bouge, bruit. Une vue de dessus déplace l'appareil.
- « Déclencher » calcule la photo ; l'écran de revue la montre avec un bulletin (exposition, zone nette, bruit, traînée des sujets), une loupe à 100 %, et, au choix, des histogrammes et les hautes lumières.
- La fenêtre « Défis » propose trois défis, un par situation de la V1 minimale : SIT-01 (le regard de Sophia net, le fond flou), SIT-05 (les quatre personnes du groupe nettes), SIT-06 (le chien net et figé). Elle dit que le défi ne juge ni l'exposition ni le bruit.
- Le boîtier : sa fenêtre dit qu'il ne change « que le capteur (taille, définition, bruit) et la zone couverte par l'autofocus », et que « Les noms des modes et des menus restent ceux du Nikon Z 6. » : ta décision D3 du 15 novembre 2026 (`docs/historique.md`). Les fiches, elles, donnent aussi les noms de Sony et de Canon (11 fiches sur 21).
- Ce que le simulateur dit ne pas simuler, dans ses fenêtres : le mode P, les poses longues, les modes de mesure (toute la scène vaut 12,5 IL), la diffraction. Pas simulés non plus : le bougé de la main (`docs/camera-physique.md`) et la balance des blancs (`docs/etat-des-travaux.md`, « Après le plan », ligne 3) ; le simulateur n'a pas de flash (aucune commande à l'écran).
- Une activité à part pour LUM-02 (lumière dure ou douce), avec un schéma.
- Sur un vrai téléphone, rien n'est vérifié par Claude, qui n'essaie que des écrans émulés. Sur l'iPhone de tes relevés, il a fallu de trois à dix rechargements avant un démarrage (28 novembre 2026, essai T29 de `docs/tests-a-faire-faire.md`) ; la cause n'est pas établie.

## 2. Ce que contient la V1

- Une scène, le parc ; trois situations avec un défi, SIT-01, SIT-05 et SIT-06 (jalon `v1-min`, `data/jalons.yaml`) ; une quatrième fiche de situation, SIT-13 (« Neige, plage et scènes très claires », version 0.4.26), sans défi, TutoPhoto n'ayant ni neige ni plage.
- 25 fiches dans `content/` : 21 notions et 4 situations. Le 15 novembre 2026 (version 0.3.58), il y en avait 19 et 3.
- Couverture, d'après `python3 -B scripts/coverage.py` le 5 décembre 2026 : 17 notions sur 191 (8,9 %) ont leurs quatre briques (explication, simulateur ou activité, exercice, situation réelle) ; 4 situations rédigées sur 49 ; le jalon `v1-min` couvre 14 notions sur 17 et ses 3 situations. Les trois qui manquent, EXP-04, EXP-05 et EXP-06 (ouverture, vitesse, ISO), attendent les sections « Situation réelle » de ta décision D28 du 5 décembre 2026.
- Ce que « V1 » voulait dire jusqu'ici : tout le référentiel, 191 notions et 49 situations, dont le parc était la première tranche, la « V1 minimale » (`docs/cadrage.md`, décisions du 7 novembre 2026 ; `docs/propositions.md`, section 3). « La v1 s'arrête là » change ce sens.

## 3. Ce qui est fait depuis le 15 novembre 2026

Ton mandat du 15 novembre 2026 : finir la V1 en reprenant tout ce que l'audit a remonté, puis la V2, puis la V3 (`docs/etat-des-travaux.md`, « Mandat en cours »).

- 67 versions, de 0.3.59 (15 novembre) à 0.4.33 (5 décembre). Compté par les tags de version, avec, pour chacune, les dossiers que change sa fusion (`git diff` entre deux tags qui se suivent) : 37 ont touché le code du site (`app/`), 13 les fiches (`content/`).
- Du 15 au 23 novembre, puis le 28 novembre (versions 0.3.59 à 0.4.20) : surtout le plan de corrections de l'audit (186 constats, dont 160 confirmés : `docs/audit/README.md`). Ce qu'un débutant en voit (`docs/etat-des-travaux.md`, « Le simulateur publié ») : le site en français seul ; la version écrite sur l'accueil ; les trois boîtiers de référence ; une mise en page pour téléphone ; des messages quand le chargement échoue ; des noms lisibles par les lecteurs d'écran ; des notes qui disent les limites de la simulation ; la mise au point qui suit le chien ; des corrections de comportement (pendant le calcul d'une photo, à l'écran de revue, au retardateur).
- Du 29 novembre au 5 décembre (versions 0.4.21 à 0.4.33, 13 versions) : rien de changé dans le simulateur. 0.4.21 et 0.4.22 ont réorganisé le code sans effet visible (deux refontes de D10). 0.4.24 a changé le texte de deux fiches (CMP-02, SIT-01) et 0.4.26 en a ajouté trois (SIT-13, MES-03, EXP-11). Les neuf autres ne sont que de la documentation : la grille de relevé des tests avec les débutants (0.4.23), deux dossiers de sources (0.4.25, le bougé de la main ; 0.4.28, les situations jouables), trois spécifications (0.4.27, 0.4.29, 0.4.33) et trois relectures de dossiers (0.4.30 à 0.4.32).

## 4. Ce qui attend

- Tes essais sur téléphone (`docs/tests-a-faire-faire.md`) : T21, les chiffres de `simulateur/?diagnostic` sur ton téléphone, d'où part le Sujet 40 ; T29, dix ouvertures sur l'iPhone qui s'arrête au chargement, puis dix avec les textures allégées. En tout, 30 essais, T1 à T30.
- Les refontes de D10 : le Sujet 40, un seul calcul de l'image pour le viseur et la photo, qui changera l'image du viseur, attend l'essai T21 ; le Sujet 54, la partie « produit » de `docs/architecture.md`, attend les autres refontes. Les fonctions nouvelles venant après les refontes, aucun sujet de la file n'est libre sans T21 (`docs/etat-des-travaux.md`, « Sujet suivant »).
- Trois fonctions nouvelles écrites, non faites :
  - le bougé de la main (`docs/specifications/bouge-main.md`, version 0.4.27) ;
  - trois situations jouables dans le parc : l'autoportrait au retardateur (SIT-28), « Portrait : choisir sa distance » (SIT-V2-02), « Plongée et contre-plongée » (SIT-V2-06) (`docs/specifications/situations-jouables.md`, version 0.4.29) ; SIT-28 attend aussi un personnage « toi » en 3D, sous licence libre, à trouver ;
  - l'histogramme en direct dans le viseur, les zébrures et l'alerte des zones sous-exposées (`docs/specifications/aides-exposition-viseur.md`, version 0.4.33), en trois livraisons que le recadrage place.
- La balance des blancs : son dossier de sources est relu (version 0.4.31) ; sa spécification est à reprendre, après le Sujet 40.
- D28 et D20, tranchées le 5 décembre 2026, pas faites : les sections « Situation réelle » d'EXP-04, EXP-05 et EXP-06, à écrire et à sourcer ; un critère d'exposition dans les défis, une fois son seuil sourcé.
- 20 décisions de l'audit sans réponse, de D15 à D37 hors D20, D21 et D28 (`docs/etat-des-travaux.md`, « Décisions en attente »).
- 924 choix de Claude notés depuis le 15 novembre 2026 dans `docs/propositions.md`, section 5 (compte des lignes de ses tables de choix), que tu confirmes ou annules après coup. Quelques-uns sont tranchés par tes réponses à des questions, par exemple le choix 15 de la version 0.4.30, le 5 décembre 2026 ; les autres restent en place sans réponse.
- Ce que toi seul peux faire : les tests avec cinq débutants (aucun n'est fait), la relecture des fiches avec la relectrice (aucune n'est relue) (`docs/etat-des-travaux.md`, « Ce que Julien seul peut faire »).

## 5. Ce qui a éloigné le travail de l'essentiel

Les faits, sans les défendre : des règles et des décisions écrites, et la façon dont Claude les a appliquées.

- **La règle des sources.** Ton principe du 10 novembre 2026 : « On implemente que ce qui est source de façon à avoir le simulateur le plus proche de la réalité possible » (`docs/cadrage.md`). `CLAUDE.md` l'écrit « On n'implémente que ce qui est sourcé », avec « le comportement le plus réaliste, sourcé ». Claude l'a appliquée aux comportements, aux seuils et aux noms : le défi ne juge pas l'exposition faute de seuil sourcé (D20) ; le bougé de la main n'est pas simulé tant qu'aucun modèle n'est sourcé (`docs/camera-physique.md`) ; l'échelle des zébrures de la version 0.4.33 est un « choix de TutoPhoto », écrit comme contraire à la règle (`docs/propositions.md`, choix 12 de la spécification de la version 0.4.33).
- **Trois boîtiers, leurs manuels lus en entier.** Ton mandat du 15 novembre 2026 : « couvre toutes les fonctionnalités de chaque boutier » ; D4, le même jour : un Nikon, un Sony et un Canon, « les plus communs ». Claude a pris le Nikon Z 6, le Sony A6000 et le Canon EOS R50 (version 0.3.79). Chaque fonction nouvelle part d'un dossier de sources qui cite leurs trois manuels, lus en entier, en français et en anglais (versions 0.4.30 et 0.4.31 : `docs/etat-des-travaux.md`, « Leçons pratiques », « Environnement »), puis sa spécification décrit le comportement de chaque boîtier. À l'écran, les trois boîtiers ne diffèrent que par le capteur et l'autofocus.
- **La méthode à plusieurs agents.** « Méthode » de `docs/etat-des-travaux.md` : pour une fonction nouvelle, un dossier de sources relu par un second agent, puis une spécification critiquée par deux agents et révisée, puis la mise en œuvre relue sous trois angles ; chaque version a un contrôle final par un agent qui n'a rien écrit. En pratique, une fonction a pris plusieurs versions avant tout code : les situations jouables, leur dossier (0.4.28) et leur spécification (0.4.29) ; l'histogramme en direct, deux relectures de son dossier (0.4.30, 0.4.32) et sa spécification (0.4.33). Chaque version écrit aussi sa section de `CHANGELOG.md`, avec les heures à la seconde, réécrit la page d'état et note chacun de ses choix.
- **Les refontes avant les fonctions.** D10 : tu as retenu le 15 novembre 2026 « Les neuf refontes de l'audit » (`docs/historique.md`), l'option « neuf refontes sans changement visible avant les fonctions nouvelles » (`docs/audit/README.md`), et gardé cet ordre le 29 novembre (« Je fais T21 d'abord »). Le Sujet 40 attendant ton essai T21, aucun sujet n'était libre : de 0.4.23 à 0.4.33, les sessions ont préparé les fonctions suivantes, dossiers, spécifications et relectures, sans pouvoir les faire.
- **Claude décide seul et note tout.** Depuis le 15 novembre 2026, Claude décide sans t'attendre et note chaque choix, avec sa raison et l'autre voie, pour que tu le confirmes ou l'annules après coup (`CLAUDE.md`) : d'où les 924 choix.

## 6. Ce que coûte cette méthode

Ce qui se compte dans le dépôt :

- **Agents.** Pour les onze versions 0.4.23 à 0.4.33, de 2 à 5 agents par version, 36 en tout, plus la session qui les lance, chacune avec un contrôle final par un agent qui n'avait rien écrit (paragraphes « Rédaction », « Relecture », « Critiques », « Contre-vérification » et « Contrôle final » de leurs sections de `CHANGELOG.md`). Exemple, la version 0.4.33, une spécification : de la création de sa session, à 7 h 37 UTC, à sa fusion, à 9 h 54, quatre agents (une rédaction, deux critiques, un contrôle final), la rédaction étant reprise pour la révision.
- **Volume écrit**, compté en mots par un script sur les fichiers des tags v0.3.58 (15 novembre) et v0.4.33 (5 décembre) :

  | Fichier | 15 novembre | 5 décembre |
  | --- | --- | --- |
  | `CHANGELOG.md` | 11 028 | 261 334 |
  | `docs/propositions.md` | 2 805 | 130 069 |
  | `docs/etat-des-travaux.md` | 4 293 | 37 134 |
  | `docs/`, hors l'audit | 75 089 | 407 279 |
  | Les 25 fiches que lit un débutant (`content/`) | | 19 379 |

  Chaque session neuve relit en entier `CLAUDE.md` (1 492 mots) et la page d'état.
- **Attente.** La limite d'usage hebdomadaire a arrêté le travail deux fois : du 23 novembre à 23 h 14 au 28 novembre à 1 h 52 UTC, et du 30 novembre à 5 h 31 au 5 décembre à 1 h 21 UTC (`docs/etat-des-travaux.md`, « Leçons pratiques »), soit 8 jours et 22 heures sur les 20 jours (4 j 2 h 38 min + 4 j 19 h 49 min). La même page compte « de trois à sept agents par tranche de 5 heures ». Que la méthode ait causé ces arrêts : je ne sais pas, le dépôt ne mesure pas la part de chaque version.
- **Pour toi.** 924 choix, 20 décisions et 30 essais à reprendre (partie 4).
- **En argent** : je ne sais pas ; le dépôt ne le relève pas.

## 7. Les questions du recadrage

Posées le 5 décembre 2026, avec d'autres, et toutes répondues : les réponses dans `docs/historique.md`, le cadre qui en sort dans `docs/cadrage.md`, « Recadrage du 5 décembre 2026 ».

Posées à Julien par questions à choix ; ses réponses, mot pour mot, vont dans `docs/historique.md`, et ce qu'elles changent dans `docs/etat-des-travaux.md` et, s'il le décide, dans `CLAUDE.md` et `docs/cadrage.md`.

1. Le but et le périmètre de la V2 : quelles notions, quelles situations, quels exercices, pour un néophyte.
2. Les boîtiers : un comportement commun, avec les noms de chaque marque choisis par un réglage, ou trois boîtiers simulés chacun d'après son manuel.
3. La règle de fidélité : « On n'implémente que ce qui est sourcé » telle quelle, ou une approximation permise si elle est dite à l'écran.
4. La méthode : le nombre d'agents par version, les relectures à la source, la taille des versions.
5. L'ordre du travail : les refontes avant les fonctions (D10), ou d'abord ce qui se voit ; ce que deviennent le Sujet 40, le Sujet 54 et les spécifications faites.
6. Ce que la fin de la V1 change au numéro de version (« X : 0 jusqu'à la publication de la V1 », `CHANGELOG.md`) et au jalon `v1-min`.
7. La place de D28 et de D20.
