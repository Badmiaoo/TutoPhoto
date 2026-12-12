# CLAUDE.md

Simulateur photo open source, en français, pour débutants avec un boîtier reflex ou hybride (pas de smartphone, de compact ni de bridge). D'abord pour Julien, néophyte : un projet perso et gratuit, pas une appli pro ni un produit à vendre. Scènes en 3D de synthèse ; une scène de parc aujourd'hui.
Publication : site statique sur GitHub Pages (https://badmiaoo.github.io/TutoPhoto/), à chaque fusion sur `main` ; tout tourne dans le navigateur. Moteur 3D : Babylon.js ; architecture : `docs/architecture.md` ; outillage, publication et tests : `docs/outillage.md` ; ce que fait le site : `docs/fonctionnel.md`.
Source de vérité : `data/` (référentiel, situations, sources, jalons). Le cadre : `docs/cadrage.md`, « Recadrage du 5 décembre 2026 ». L'état et la file de travail, pour reprendre à tout moment : `docs/etat-des-travaux.md`.
V1 close (version 1.0.0, 5 décembre 2026). V2 : les notions qui servent à maîtriser son boîtier et les bases, chacune avec une fiche courte et un exercice, le simulateur là où il aide. Puis la V3 : ergonomie et interface seulement. Claude travaille seul, une session par version, avec des relances automatiques, sobrement.

`REPRISE.md` (retiré le 12 décembre 2026 : `git show 1a7a001:REPRISE.md`), et les parties de `docs/` qui en sont reprises (leur en-tête le dit), sont un brouillon : probablement incomplet, mal écrit par endroits, avec des erreurs. Tout peut être remis en question, arguments et sources à l'appui ; Julien tranche.

## Règles
- Réaliste mais simple : retenir le comportement le plus proche du réel, sans viser une fidélité parfaite ni les détails qu'un débutant ne verra pas. Quand aucune source ne tranche, une approximation est permise, si l'écran dit que c'en est une (Julien, 5 décembre 2026).
- Un seul boîtier simulé, avec un capteur APS-C ; un réglage choisit les noms affichés, ceux de Canon par défaut, ceux de Nikon ou de Sony au choix (Julien, 5 décembre 2026).
- Pragmatique : ce qui aide un néophyte à maîtriser son boîtier et les bases (exposition, mise au point, un minimum de composition) passe d'abord ; la retouche, le drone et la photo sous l'eau sont hors du périmètre.
- Les fiches enseignent ce qui est sourcé : toute affirmation factuelle d'une fiche est sourcée (auteur, date, lien) ; les sources vont dans `data/sources.yaml`.
- Ne jamais inventer, extrapoler ou deviner. Information invérifiable : « Je ne sais pas ». Expliquer le calcul de toute donnée discutable.
- Sobriété (Julien, 5 décembre 2026 : « Le coût des agents et de tokens ne doit pas exploser ») : pas d'agent sauf vrai besoin ; une documentation courte, sans horodatage à la seconde ni récit ; niveau d'effort « high » par défaut, « max » pour une tâche difficile, comme le calcul de l'image (Sujet 40).
- Français, tutoiement, direct et structuré. Pas d'emoji, pas de formules emphatiques.
- Claude décide et produit sans attendre Julien ; il note en une ligne, dans `docs/propositions.md`, les choix qui changent ce que voit le débutant, et Julien confirme ou annule après coup. Une question pour Julien lui est posée dans la session, par une question à choix ; elle ne suspend que le travail qui en dépend.
- Contenu juridique pays par pays, à partir des textes officiels.

## Dépôt public : rien ne doit filtrer (`docs/publication.md`)
- Ne jamais écrire dans un fichier, un message de commit, une pull request ou un commentaire : secret (jeton, clé, mot de passe, clé privée), donnée personnelle (adresse électronique hors « noreply », téléphone, adresse postale), lien vers une ressource privée (Claude, Google Docs ou Drive, Dropbox, Notion), chemin local qui révèle un nom d'utilisateur. Seules exceptions : le nom de Julien comme auteur des commits et comme titulaire du copyright dans `LICENSE`.
- Commits uniquement avec une adresse « noreply ». Ni ligne « Claude-Session » ni lien vers une session Claude dans les commits et les pull requests (fuite du 8 novembre 2026, `docs/publication.md`). Aucun nom de modèle dans le dépôt.
- Après chaque écriture de la description d'une pull request, la relire : un lien de session se retire toujours ; le contrôle `description` de la CI échoue tant qu'il y est (`docs/publication.md`).
- Un secret nécessaire à un workflow va dans les secrets GitHub du dépôt, jamais dans un fichier.
- `python3 scripts/check_public.py --commits all` avant toute pull request ; la CI le lance, avec gitleaks sur tout l'historique.
- Si quelque chose a fuité : le dire à Julien tout de suite ; un secret se révoque chez son émetteur, l'historique publié ne se réécrit pas.

## Dépôt
- Jamais de push sur `main` : une branche et une pull request par sujet.
- Julien autorise Claude à gérer la configuration de ce dépôt, et de lui seul (7 novembre 2026). Ce qui vit dans le dépôt (workflows, `.github/`) passe par une pull request ; un réglage de GitHub que les outils de Claude ne permettent pas de changer est indiqué à Julien, avec le chemin exact dans l'interface.
- `python3 scripts/validate.py` avant toute pull request qui touche `data/` ; `cd app && npm run build` avant toute pull request qui touche `app/` ou `content/` ; `python3 scripts/check_scenes.py` avant toute pull request qui touche `app/public/scenes/`.
- Toute pull request qui touche `app/` est testée sur ordinateur et sur mobile par la routine que la CI lance (`routine.yml` : ordinateur, Android, iPhone, WebGL 1, et « routine (pages) ») ; faire le maximum de tests soi-même (Julien, 9 novembre 2026). Une pull request qui ne touche que `content/` ou `data/` ne joue que « routine (pages) ». Attendre ses jobs verts et dire leurs résultats dans la pull request, avec ce que ces tests n'émulent pas : le processeur graphique et le moteur de Safari (`docs/outillage.md`).
- Claude fusionne lui-même ses pull requests quand la CI est verte sur le dernier commit (commit de fusion, pas de squash), puis vérifie que le tag de version a été posé.
- Chaque pull request fusionnée est une version : sa section de `CHANGELOG.md`, en quelques lignes (ce qui change pour le débutant, les essais, la CI), contrôlée par `python3 scripts/changelog.py check --base origin/main` ; le workflow `tag.yml` pose le tag annoté `vX.Y.Z` sur son commit de fusion et publie la release GitHub. Numérotation dans `CHANGELOG.md`.
- Chaque pull request réécrit `docs/etat-des-travaux.md`, courte : où on en est, la file de travail, ce qui attend Julien ; un seul état, sans récit. Elle doit suffire à reprendre depuis une session neuve, avec le dépôt seul.
- Un seul sujet à la fois. Son premier commit est poussé aussitôt, dans une pull request en brouillon : aucun sujet commencé ne reste sur la machine de Claude (Julien, 13 novembre 2026).
- Après chaque fusion, le travail repart d'une session neuve, à partir de `docs/etat-des-travaux.md` : une longue conversation relit tout son contenu à chaque action. Si Julien est là, Claude lui dit de lancer `/clear` ; sinon Claude crée lui-même la session suivante, et la session finie s'arrête (Julien, 13 et 15 novembre 2026).
- Audit du travail antérieur (retiré le 12 décembre 2026 : `git show 1a7a001:docs/audit/README.md` ; reste le Sujet 40, `docs/etat-des-travaux.md`) : ne corriger que les constats contre-vérifiés par un second agent.
- Identifiants stables, jamais renumérotés ; un identifiant retiré va dans `data/referentiel/retired.yaml`.
- Les tests avec des débutants ne bloquent pas le travail (Julien, 15 novembre 2026) : Claude tient à jour `docs/tests-a-faire-faire.md`, la liste des tests que Julien fera faire.
- Vérifier la licence de toute dépendance, de tout modèle et de toute scène avant de l'ajouter.
- Licences (`docs/licences.md`) : code sous MIT, contenus et données sous CC BY-SA 4.0 ; modèles et textures 3D de tiers sous CC0 ou CC BY uniquement, avec auteur, adresse d'origine et licence dans les métadonnées de la scène.

## Quelle page pour quelle information
Une information, un endroit ; les autres pages y renvoient (décision D6 de Julien, 15 novembre 2026).

| Information | Page |
| --- | --- |
| Le cadre : pour qui, le but, le périmètre, les règles de simulation | `docs/cadrage.md` |
| Ce qui a changé, version par version, en quelques lignes | `CHANGELOG.md` |
| L'état, la file de travail, ce qui attend Julien | `docs/etat-des-travaux.md` |
| Les décisions de Julien, datées et citées ; rien d'autre | `docs/historique.md` |
| Les choix de Claude qui changent ce que voit le débutant, une ligne chacun | `docs/propositions.md` |
| Ce qui reste ouvert ou non sourcé dans la simulation et les contenus | `docs/questions-ouvertes.md` |
| Les tests que Julien fera faire, et leurs résultats | `docs/tests-a-faire-faire.md` |
| Les défauts relevés du simulateur, non corrigés | `docs/defauts-connus.md` |
| Ce que fait le site pour le débutant | `docs/fonctionnel.md` |
| Comment le site est fait : code, outillage, publication, tests ; le modèle physique | `docs/architecture.md`, `docs/outillage.md`, `docs/camera-physique.md` |
| Les fonctions à venir du simulateur | `docs/specifications/` |
| Le format des fiches et du référentiel | `docs/contenus.md`, `docs/lire-le-referentiel.md` |
