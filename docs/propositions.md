# Propositions et choix de Claude

**Page close le 15 décembre 2026 (version 1.0.136).** Claude ne tranche plus un choix qui change ce que voit le débutant : il pose la question à Julien, dont la réponse va dans `docs/historique.md`. La page reste parce que la documentation et le code citent ses sections ; plus rien ne s'y ajoute.

Les choix de Claude qui changent ce que voit le débutant, du recadrage du 5 décembre 2026 à la version 1.0.135 : Julien les confirme ou les annule après coup. Les choix d'avant le 5 décembre 2026 sont tenus pour acceptés (réponse « Tout clore » du recadrage, `docs/historique.md`) ; leur texte, sections 1 à 5 de l'ancienne page : `git show 1a7a001:docs/propositions.md`. Une nouvelle version ajoute ses choix en bas, en une ligne chacun.

Les pages retirées que cette page cite (`docs/audit/`, `docs/dossiers/`, `REPRISE.md`, `docs/pile-technique.md`, `docs/recadrage-v2.md`, spécifications des fonctions faites) se lisent au commit 1a7a001 : `git show 1a7a001:<chemin>`.

## Recadrage de la V2 (version 1.0.0, 5 décembre 2026)

Décisions de l'audit qui attendaient Julien, tranchées par Claude à sa demande (« Tout clore ») selon le recadrage (`docs/cadrage.md`) ; Julien peut revenir sur chacune.

| Décision | Ce que Claude tranche |
| --- | --- |
| D15 | L'éclairage de la scène reste tel quel, dit comme une approximation ; à revoir avec une vraie mesure de la lumière. |
| D16 | La scène garde 12,5 IL, et l'indicateur ses dixièmes d'IL. |
| D17 (1) | Pas de diaphragme animé : la brique « simulateur » de la notion dira ce que fait le simulateur, quand sa fiche sera reprise. |
| D17 (2) | Pas de rideau animé, de même. |
| D17 (3) | « L'appareil explique son choix » : le bulletin et l'indicateur d'équilibre le font déjà ; la brique le dira. |
| D17 (4) | L'alerte de vitesse trop lente viendra avec le bougé de la main. |
| D17 (5) | Pas de mode silencieux. |
| D18 | En AF-S, le comportement reste, et la fiche le dit. |
| D19 | Le défi SIT-06 ne juge pas si le chien est caché ; sa fiche le dit. |
| D22 | Le sens du cadre suit l'écran ; un choix viendra avec la V3 si l'ergonomie le demande. |
| D23 | Pas de commandes au clavier avant la V3. |
| D24 | Pas de repli sans rendu en flottants, sauf si un essai sur téléphone en montre le besoin. |
| D25 | Le plafond du flou du viseur se revoit avec le Sujet 40 et les chiffres de l'essai T21. |
| D26 | Pas de scène où le sujet court vers l'appareil dans la V2. |
| D27 | La brique « situation réelle » n'est plus exigée : une notion est faite avec sa fiche courte (explication, exercice) ; D28 se fait comme Julien l'a tranchée. |
| D29 | Le périmètre est celui du recadrage : le référentiel, sans la retouche, le drone ni la photo sous l'eau. |
| D30 | Les niveaux N1, N2 et N3 restent tels quels ; l'épreuvage (RET-12) sort avec la retouche. |
| D31 | Rien ne change pour le flash tant qu'il n'est pas dans la file. |
| D32 (1) | Le viseur reste sans flou de mouvement, approximation dite. |
| D32 (2) | La règle de la médiane reste. |
| D33 | Le décor d'une scène nouvelle se choisira quand une scène viendra dans la file. |
| D34 | Sans objet : TutoPhoto est en français seul. |
| D35 | L'accord pour les personnes scannées de Renderpeople reste une question ouverte (issues `question-ouverte`) ; les quatre modèles restent, remplaçables. |
| D36 | La pull request par l'API REST : faite, toutes passent par `gh api` depuis le 30 novembre 2026, sans lien de session. Pas de garde-fou des licences des dépendances. Pas d'ouverture à d'autres contributeurs : projet perso. |
| D37 | Les essais sur téléphone se font après la fusion, sur le site publié. |

Choix de la session du recadrage :
1. L'état des lieux dans une page à part, `docs/recadrage-v2.md`, datée et non tenue à jour.
2. La relance horaire de la session coupée pendant la discussion avec Julien : chaque réveil d'une longue conversation la relit en entier.
3. La page d'état réécrite, courte ; l'ancienne dans l'historique de git ; ses « Défauts connus » déplacés tels quels dans `docs/defauts-connus.md`.
4. Le jalon `v1-min` laissé tel quel dans `data/jalons.yaml`, à 14 notions sur 17 : D28 le complète.
5. Les notions hors du périmètre laissées dans le référentiel, sans retrait.
6. Les spécifications faites (bougé de la main, situations jouables, aides d'exposition du viseur) gardées, simplifiées à leur mise en œuvre d'après le recadrage, sans nouvelle relecture à la source.
7. Le Sujet 54 réduit à une mise à jour courte de `docs/architecture.md`, après le Sujet 40.
8. `CLAUDE.md` : la construction (`npm run build`) aussi avant une pull request qui touche `content/`, une fiche mal balisée arrêtant la construction.

Choix de la version 1.0.1 (D28) :
1. Trois sections « Situation réelle » et non six : la règle en demandait deux langues jusqu'à la version 0.3.59.
2. Les anciens renvois d'EXP-04 (SIT-04, SIT-18), EXP-05 (SIT-17) et EXP-06 (SIT-07, SIT-19) disparaissent avec `situations: all` ; les fiches renvoient à SIT-01, SIT-05 et SIT-06, rédigées.
3. EXP-06 ne renvoie à aucun défi : la scène du parc a une lumière fixe, l'ISO y reste bas.

Choix de la version 1.0.2 (fiches des bases) :
1. Trois fiches du mode M, les plus utiles à un néophyte parmi les notions N1 sans fiche, et que le simulateur montre déjà : EXP-07 (expositions équivalentes), BOI-09 (mode manuel), MES-09 (indicateur d'exposition en M). La mise au point et la composition viennent aux versions suivantes.
2. Exercices de BOI-09 et MES-09 adaptés au parc, dont la lumière est fixe : ni concert ni lumière qui change.

Choix de la version 1.0.3 (fiches des bases) :
1. Deux fiches du geste de la mise au point, le premier que fait un néophyte : BOI-02 (déclencheur à mi-course) et MAP-08 (mémorisation AF, puis recadrer). NET-07 et CMP-04 viennent ensuite.
2. MAP-08 : la limite du recadrage à grande ouverture est un calcul de TutoPhoto (S × cos a), tiré de la géométrie que donne Wikipedia ; l'exercice la montre à 2 m et f/1.4, sans le premier plan flou de la fiche du référentiel, que le parc n'a pas.
3. BOI-02 : un exercice sur le vrai boîtier, en plus de celui du simulateur, qui n'a pas de déclencheur à deux positions.

Choix de la version 1.0.4 (fiches des bases) :
1. NET-07 (pourquoi c'est flou) avant CMP-04 et MAP-01 : un néophyte rate d'abord ses photos par le flou, et la fiche relie les causes aux fiches déjà faites (NET-01, MVT-01, MAP-04). CMP-04 (horizon) et CMP-01 (cadrer) viennent ensuite.
2. Exercice de NET-07 inversé : le simulateur ne tire pas de photos floues au hasard ; le débutant produit trois flous (mise au point ailleurs, mouvement, profondeur trop courte) et lit leur cause dans le bulletin. La règle du 1/focale équivalente est donnée telle que Wikipedia la dit, une règle empirique.

Choix de la version 1.0.5 (fiches des bases) :
1. Deux fiches : MAP-01 (plan de mise au point) et CMP-04 (horizon), la base de la mise au point et un minimum de composition ; CMP-01 (cadrer) vient ensuite.
2. CMP-04 : le simulateur n'a pas de roulis ; l'exercice déplace l'horizon par l'inclinaison de l'appareil, repéré par les yeux du groupe (à la hauteur de l'appareil) sur la grille des tiers. MAP-01 : sans bague de mise au point, le toucher en AF-S déplace le plan.

Choix de la version 1.0.6 (fiches des bases) :
1. CMP-01 (cadrer) : la composition d'abord, comme le demande la file ; CMP-03 (lignes) et MAP-02 viennent ensuite.
2. CMP-01 : le simulateur n'a pas de bouton pour tourner l'appareil ; l'exercice passe en cadre vertical en tenant le téléphone debout ou en rétrécissant la fenêtre du navigateur. Le format (3:2, 4:3, 16:9, 1:1) est expliqué avec l'EOS R50, sans simulateur.

Choix de la version 1.0.7 (fiches des bases) :
1. MAP-02 (mise au point manuelle et aides) : la mise au point d'abord ; CMP-03 (lignes) vient ensuite.
2. MAP-02 : le simulateur n'a ni bague, ni loupe, ni contours en couleur ; l'exercice se fait sur son boîtier, sans section « Simulateur », et la notion reste non couverte au sens de `scripts/coverage.py`. Celui de la référence (faire le point sur une étoile) passe en « Situation réelle » : un exercice de jour, sur un livre, se fait tout de suite.

Choix de la version 1.0.8 (fiches des bases) :
1. CMP-05 (simplifier) avant CMP-03 (lignes) : son exercice tient dans le parc avec ce que le simulateur fait déjà (focale, ouverture) ; CMP-03 demande d'abord de vérifier quelles lignes le parc offre.
2. CMP-05 : l'exercice compare trois portraits de Sophia (24 mm f/8, 24 mm f/1.4, 200 mm f/8 en vertical) pour montrer qu'au grand-angle ouvrir ne suffit pas ; le poteau qui sort de la tête, que le parc n'a pas, reste en « Situation réelle ».

Choix de la version 1.0.9 (fiches des bases) :
1. MAP-07 (quand l'appareil choisit) avant CMP-03, CMP-06 et CMP-07 : la mise au point d'abord, et le simulateur a déjà la zone automatique, qui prend le sujet le plus proche sans visage détecté ; CMP-07 demande de changer la hauteur de l'appareil, que le simulateur fixe à 1,6 m.
2. MAP-07 : l'exercice corrige trois photos ratées à 35 mm et f/1.4, où l'erreur de la zone automatique sort le sujet de la zone nette : le sol au lieu du groupe (détection désactivée), le chien au lieu du groupe (détection des animaux), le groupe au lieu du chien (détection des visages et des yeux) ; la branche au premier plan de la spécification, que le parc n'a pas, reste dans l'explication.

Choix de la version 1.0.10 (fiches des bases) :
1. MAP-19 (déplacer son collimateur) avant CMP-03, CMP-06 et CMP-07 : le geste de tous les jours sur son boîtier, et le simulateur place déjà le point d'un toucher ; CMP-03 demande d'abord de vérifier les lignes du parc, CMP-07 une hauteur d'appareil que le simulateur fixe à 1,6 m.
2. MAP-19 : le simulateur n'a ni touches, ni joystick, ni retour au centre ; l'exercice du simulateur recompose en AF-C (Dennis passe de la ligne gauche à la ligne droite de la grille des tiers, le point reste sur le fond) et l'exercice sur son boîtier cherche les commandes (touche de sélection, touches directionnelles, MENU pour centrer sur l'EOS R50).

Choix de la version 1.0.11 (fiches des bases) :
1. CMP-03 (lignes) avant CMP-06 et CMP-07 : la composition d'abord, et sa source se lit (Nikon USA) ; CMP-07 demande une hauteur d'appareil que le simulateur fixe à 1,6 m.
2. CMP-03 : pas de section « Simulateur » ni de lignes surlignées, comme le prévoyait le référentiel : le parc n'a ni allée ni route ; l'exercice se fait dehors avec son boîtier.

Choix de la version 1.0.12 (fiches des bases) :
1. CMP-10 (direction et espace) avant CMP-06, CMP-07 et CMP-13 : niveau N1, sa source se lit (Nikon USA), et le promeneur du parc, qui marche de profil, en fait un exercice du simulateur ; CMP-07 demande une hauteur d'appareil que le simulateur fixe à 1,6 m.
2. CMP-10 : l'exercice du simulateur porte sur le mouvement seulement (le promeneur, appareil tourné vers la gauche, Dennis hors du cadre, 85 mm, 1/400 s) ; le regard de côté se travaille dehors, le parc n'ayant pas de personnage qui regarde vers un côté du cadre.
3. MAP-19 corrigée : recharger la page d'abord, puis régler, car le rechargement remet les molettes à leur valeur de départ.

Choix de la version 1.0.13 (fiches des bases) :
1. CMP-07 (point de vue) avant CMP-06 et CMP-13 : niveau N1, ses sources se lisent (Canon Asie, Nikon USA, Académie française), et le dossier des situations jouables les avait déjà repérées.
2. CMP-07 : pas de section « Simulateur » ; l'appareil du parc reste à 1,6 m du sol, la fiche le dit, et l'exercice (debout, à sa hauteur, plus bas, plus près) se fait dehors avec son boîtier, sur un sujet bas.

Choix de la version 1.0.14 (fiches des bases) :
1. CMP-13 (choisir son sujet) avant CMP-06 : niveau N1 (CMP-06 est N2), ses sources se lisent (Nikon USA, Canon Asie), et le parc offre plusieurs sujets depuis la place de départ.
2. CMP-13 est une activité (`activity: true`) : sa section « Activité » fait du parc du simulateur la scène à plusieurs sujets, sans page d'activité propre ; la fiche propose donc « Ouvrir le simulateur ».

Choix de la version 1.0.15 (fiches des bases) :
1. CMP-06 (profondeur et premiers plans) après CMP-13 : la dernière notion de composition de la file, ses sources se lisent (Canon Asie), et la vue de dessus du parc permet de créer un premier plan en se déplaçant.
2. CMP-06 : le sujet de l'exercice est Dennis, immobile, et non Sophia, dont la pose est animée et change la distance de mise au point d'un essai à l'autre ; le premier plan est Percy, vu de côté.

Choix de la version 1.0.16 (fiches des bases) :
1. BOI-06 (programme et décalage) en premier des notions N1 du boîtier sans fiche : toutes celles de la mise au point en ont une, et le mode P sert à toute prise de vue ; ses sources se lisent (manuels de l'EOS R50 et du Z 6).
2. BOI-06 : sans mode P dans le simulateur, sa section « Simulateur » fait du mode A le stand-in du décalage (mêmes couples à exposition égale) ; l'exercice finit sur le boîtier de l'élève.

Choix de la version 1.0.17 (fiches des bases) :
1. BOI-30 (réglage dioptrique du viseur) après BOI-06 : niveau N1, un réglage à faire avant tout le reste au viseur, et ses sources se lisent (manuels de l'EOS R50 et du Z 6, FAQ de Nikon).
2. BOI-30 : pas de section « Simulateur » ; TutoPhoto n'a pas de réglage dioptrique, son viseur est l'écran, et l'exercice suit sur le boîtier de l'élève la méthode de la FAQ de Nikon.

Choix de la version 1.0.18 (fiches des bases) :
1. BOI-29 (vérifier une photo à l'écran) après BOI-30 : niveau N1, premier nommé dans la file, et le simulateur aide (loupe à 100 %, histogrammes de l'écran de revue).
2. BOI-29 : l'exercice du référentiel (cinq photos) est ramené à trois photos dans TutoPhoto, qui ne garde que la dernière photo ou la dernière rafale ; les cinq se font avec son boîtier.

Choix de la version 1.0.19 (fiches des bases) :
1. BOI-03 (viseur et écran) après BOI-29 : niveau N1, premier nommé dans la file, et le simulateur aide (case « Luminosité (exposition) » de la fenêtre « Aperçu »).
2. BOI-03 : la différence entre viseur optique et électronique s'appuie sur Wikipedia (source secondaire), faute d'une page de constructeur lue qui la dise ; l'exercice se fait en mode M sans ISO auto, de 1/100 s à 1/25 s, pour que l'aperçu montre +1,8 IL.

Choix de la version 1.0.20 (fiches des bases) :
1. BOI-04 (aides à l'affichage) après BOI-03 : niveau N1, premier nommé dans la file ; sans section « Simulateur », TutoPhoto n'ayant ni niveau ni histogramme en direct (sa grille a déjà la fiche CMP-02) : l'exercice se fait avec son boîtier.
2. BOI-04 : ce que montre un niveau (roulis, tangage) vient du manuel du Nikon D850, un boîtier voisin, faute d'une description dans ceux du Z 6 et de l'EOS R50 ; la fiche le dit.

Choix de la version 1.0.21 (fiches des bases) :
1. BOI-01 (anatomie du boîtier) après BOI-04 : niveau N1, premier nommé dans la file, et le simulateur aide (son panneau tient lieu de commandes : la fiche dit ce que chaque bouton remplace).
2. BOI-01 : l'exercice du référentiel (« Trouve le réglage » chronométré) se fait sur son boîtier, avec la page des pièces de son manuel, puis dans TutoPhoto pour l'ordre des gestes ; les noms de Sony manquent, son guide d'aide refusant l'accès automatisé.

Choix de la version 1.0.22 (fiches des bases) :
1. BOI-05 (modes auto et scènes) après BOI-01 : niveau N1, premier nommé dans la file ; sans section « Simulateur », TutoPhoto n'ayant pas de mode auto : l'exercice se fait avec son boîtier.
2. BOI-05 : « où ça casse » ne reprend que les limites écrites dans les pages de Canon (A+, Portrait, Sports) ; le Z 6 n'a pas de modes scène dans sa page « Sélecteur de mode », et le guide de Sony n'a pas pu être lu.

Choix de la version 1.0.23 (fiches des bases) :
1. BOI-21 (formater sa carte) avant BOI-16 et BOI-17 : niveau N1, trois pages de manuel suffisent ; BOI-16 (RAW, JPEG ou HEIF) et BOI-17 (qualité et taille d'image) demandent plus de sources et viennent ensuite. Sans section « Simulateur », TutoPhoto n'ayant pas de carte mémoire : l'exercice se fait avec son boîtier.
2. BOI-21 : l'encadré « Pendant le formatage » de la page du Z 6 est illisible en français ; la fiche ne cite de Nikon que l'effacement et la sauvegarde, et le voyant d'accès d'après Canon.

Choix de la version 1.0.24 (fiches des bases) :
1. BOI-16 et BOI-17 dans une même version : les mêmes pages de manuel (qualité d'image, caractéristiques de l'EOS R50) servent aux deux. Sans section « Simulateur », TutoPhoto n'ayant ni choix du format ni choix de la qualité : les exercices se font avec son boîtier ou par le calcul.
2. BOI-16 : le HEIF n'est présenté que comme l'EOS R50 le propose (en HDR PQ) ; les 10 bits du HEIF ne sont pas cités, leur page chez Canon étant introuvable (404). La marge du RAW s'appuie sur Wikipedia (source secondaire) et sur Nikon (réglages modifiables au traitement, 12 ou 14 bits) ; l'exercice demande de comparer, sans promettre de résultat.
3. BOI-17 : la taille d'impression se calcule à 300 ppp, la base des tableaux de Nikon ; les nombres de photos par carte sont ceux de Canon, approchés, pour une carte de 32 Go.

Choix de la version 1.0.25 (fiches des bases) :
1. BOI-22 (configuration de base) et BOI-23 (batteries et autonomie) dans une même version : premières nommées des notions N1 du boîtier sans fiche, le menu Configuration de l'EOS R50 sert aux deux. Sans section « Simulateur », TutoPhoto n'ayant ni menu Configuration ni batterie : les exercices se font avec son boîtier ou par le calcul.
2. BOI-23 : l'autonomie est donnée par les chiffres CIPA (Canon, flash à 50 %, économie d'énergie ; Nikon), à 23 °C ; ni Canon ni Nikon ne chiffrent la perte par temps froid, la fiche le dit (« je ne sais pas »). BOI-22 : la position est décrite par le GPS via le smartphone de l'EOS R50, le seul que ses pages décrivent.

Choix de la version 1.0.26 (fiches des bases) :
1. BOI-25 (check-up avant de partir) et BOI-35 (connexion au smartphone) dans une même version : notions N1 du boîtier sans fiche, sources dans le manuel de l'EOS R50. BOI-27 (vocabulaire de sa marque) et BOI-28 (choisir son appareil, dont la source est ancienne) viennent ensuite.
2. BOI-25 : section « Simulateur », car TutoPhoto garde d'une visite à l'autre le mode, la correction, l'ISO auto, la mise au point et le déclenchement ; le « boîtier piégé » du référentiel devient des pièges que le débutant pose lui-même avant de recharger la page. Que TutoPhoto ne garde pas l'ouverture, la vitesse, l'ISO ni la focale est dit comme un choix du simulateur, non sourcé.
3. BOI-35 : sans section « Simulateur », TutoPhoto ne se reliant pas à un smartphone ; Camera Connect d'après le manuel de l'EOS R50, SnapBridge d'après le guide du Z f (le manuel du Z 6 renvoie à un guide réseau séparé, non lu) ; Sony n'est pas cité, ses pages d'assistance refusant l'accès automatisé.

Choix de la version 1.0.27 (fiches des bases) :
1. BOI-27 (vocabulaire de sa marque) et BOI-28 (choisir son appareil) dans une même version : les dernières notions N1 du boîtier sans fiche. Les deux ont une section « Simulateur » : les noms du Z 6 affichés pour les trois boîtiers (BOI-27), la fenêtre « Boîtier de référence » et le cadre à focale égale (BOI-28).
2. BOI-27 : cinq familles de réglages (modes, mise au point, zone AF, mesure, déclenchement) ; les noms de Sony viennent du manuel d'aide de l'A6000, relu le 5 décembre 2026, ses pages répondant ce jour-là.
3. BOI-28 : l'exercice du référentiel, « Choisir un appareil pour trois profils de photographe », devient la comparaison du cadre de deux capteurs dans TutoPhoto et la lecture des caractéristiques de son boîtier : aucune source lue ne dit quel appareil conseiller à qui. Les poids sont ceux des manuels, sans objectif ; la source ancienne (Cambridge in Colour) reste dans le champ sources, complétée.

Choix de la version 1.0.28 (fiches des bases) :
1. EXP-01 (exposition et luminosité) et EXP-02 (lumière de la scène) dans une même version, les deux premières notions N1 de l'exposition sans fiche ; EXP-03, MES-01 et MES-02 suivent.
2. EXP-01 : la jauge de lumière captée du référentiel n'existe pas ; la ligne du rapport signal sur bruit de l'indicateur d'équilibre en tient lieu dans l'exercice. Pas de section « Situation réelle » : SIT-07 et SIT-18 n'ont pas de fiche.
3. EXP-02 : le curseur de lumière ambiante du référentiel n'existe pas ; la section « Simulateur » dit que le parc vaut 12,5 IL, choix approché de TutoPhoto, non mesuré. Les rangées de la table de Wikipedia sont traduites sans ajouter « la nuit » ni « paysage » là où la table ne les dit pas.

Choix de la version 1.0.29 (fiches des bases) :
1. EXP-03 (diaphs et IL), MES-01 (ce que mesure la cellule) et MES-02 (modes de mesure) dans une même version : les dernières notions N1 de l'exposition et de la mesure sans fiche ; MES-01 et MES-02 renvoient à MES-03 pour les pièges et les remèdes.
2. EXP-03 : le compteur d'IL du référentiel est l'indicateur d'exposition ; exercice dans le simulateur (2 IL de vitesse rattrapés par six tiers d'ouverture ou d'ISO, mesurés dans le site construit). Le mot « diaph » n'est défini par aucune page lue : la fiche le dit.
3. MES-01 et MES-02 : pas de section « Simulateur », TutoPhoto n'ayant ni cellule qui lit l'image ni mode de mesure ; exercices sur le papier. Les « Quand » de MES-02 ne disent que ce que les manuels en disent.

Choix de la version 1.0.30 (fiches des bases) :
1. MVT-02 (flou de bougé) et MVT-03 (tenir son appareil) dans une même version, sans section « Simulateur » : le bougé n'est pas simulé. L'exercice de MVT-02 se sert du simulateur pour le prix de la vitesse de sécurité en ISO ; celui de MVT-03 se fait sur son boîtier, faute de mesure publiée du gain d'une posture.

Choix de la version 1.0.31 (fiches des bases) :
1. MVT-04 (ce que la stabilisation ne fait pas) et MVT-12 (trépied et appuis) dans une même version. MVT-04 a une section « Simulateur » : l'appareil fixe du simulateur vaut une stabilisation parfaite, simplification dite dans la fiche ; son exercice prend le chien du parc, détecté par l'autofocus, à la place de la personne qui marche du référentiel. MVT-12 n'en a pas ; la page de Cambridge in Colour (cic-tripods), protégée contre les lecteurs automatiques, n'a pas été relue : la fiche s'appuie sur Nikon États-Unis et Manfrotto, et ne chiffre pas le gain du poids suspendu.

Choix de la version 1.0.32 (fiches des bases) :
1. OPT-01 (focale et angle de champ) et OPT-05 (luminosité d'un objectif) dans une même version, avant MVT-10 : l'optique se sourçait avec des pages lues dans la session. Les sources d'OPT-01 dans le référentiel (PetaPixel, Photography Life) étant protégées contre les lecteurs automatiques, la fiche s'appuie sur Wikipedia et Nikon School. Le zoom du simulateur ouvrant à f/1.4 partout, l'exercice d'OPT-05 imite un zoom à ouverture variable en changeant l'ouverture à la main.

Choix de la version 1.0.33 (fiches des bases) :
1. OPT-02 (taille de capteur) et OPT-04 (familles d'objectifs) dans une même version, avant MVT-10. OPT-02 a une section « Simulateur » : son exercice compare la zone nette du Nikon Z 6 et de l'EOS R50 à cadrage égal ; il dépend des trois boîtiers du simulateur et sera à reprendre quand il n'y en aura plus qu'un. Le bruit n'y est pas comparé, le simulateur le tirant de mesures propres à chaque boîtier. OPT-04 : la liste d'objectifs du voyage est celle de Nikon School (2013), sans prix ni poids.

Choix de la version 1.0.34 (fiches des bases) :
1. MVT-10 (l'instant décisif) et OPT-15 (choisir son objectif) dans une même version : les dernières notions N1 du mouvement et de l'optique sans fiche. Viennent EXP-14, puis les N1 de la lumière, de la couleur, de la planification et de la lecture d'image.
2. MVT-10 : section « Simulateur » (la rafale, le chien au trajet prévisible) ; que TutoPhoto prenne la vue à l'instant de l'appui, sans retard au déclenchement ni mi-course, est dit comme un choix du simulateur, non sourcé. Le ballon du référentiel devient le chien qui passe entre deux personnages, à 1/1250 s : sur l'EOS R50, le 1/1000 s de la recette de SIT-06 laisse une traînée au-delà de la limite (mesuré).
3. OPT-15 : le sac du référentiel devient trois objectifs Canon RF réels, d'après leurs fiches techniques (Canon Asie) : poids, distance minimale, grandissement ; le simulateur ne sert qu'à mesurer l'écart de lumière entre f/1.8 et f/6.3. Pas de section « Situation réelle ».

Choix de la version 1.0.35 (fiches des bases) :
1. EXP-14 (l'œil et l'appareil) seule dans sa version, sans section « Simulateur » (le simulateur ne montre pas la scène vue à l'œil) ; les chiffres de plage dynamique de l'œil, qui varient d'une page à l'autre, ne sont pas retenus. Cambridge in Colour, source du référentiel, reste dans le champ sources avec une note : non relue (protection anti-robots). Viennent les N1 de la lumière et du flash (LUM-01 d'abord).

Choix de la version 1.0.36 (fiches des bases) :
1. COU-01 et COU-02 avant LUM-01 : la balance des blancs est un réglage du boîtier, priorité du recadrage ; LUM-01 vient ensuite. Pas de section « Simulateur » (pas de balance des blancs dans le simulateur). Les kelvins des réglages diffèrent entre Canon et Nikon (ombre 7000 ou 8000 K, ampoule 3200 ou 3000 K) : la fiche donne les deux et dit de retenir l'ordre ; l'exercice de COU-01 classe les sources avec les valeurs du Z 6.

Choix de la version 1.0.37 (fiches des bases) :
1. LUM-01 seule dans sa version, avec une section « Simulateur » : le parc montre une lumière de ciel couvert à lire ; ses ombres de contact, réglées à l'œil, sont dites approximation. Les trois directions viennent du guide de Canon Asie (SNAPSHOT), les qualités et le tour du sujet de la note Nikon School ; LUM-03 et LUM-06 (direction, contre-jour) restent à faire.

Choix de la version 1.0.38 (fiches des bases) :
1. LUM-03 (direction de la lumière) et LUM-06 (contre-jour et silhouettes) dans une même version, sans section « Simulateur » (une seule lumière de ciel couvert, ni contre-jour ni flash). Les directions et la texture viennent de Canon Asie (SNAPSHOT), la silhouette de Nikon États-Unis, le débouchage du portrait à contre-jour de Canon Asie ; la phrase de « Lesson 14 » qui associe contre-jour aux hommes et lumière de face aux femmes, contradictoire avec le reste de l'article, n'est pas reprise. Viennent LUM-04, 05, 07, 09 et 17.

Choix de la version 1.0.39 (fiches des bases) :
1. LUM-09 (flash : portée et chute) et LUM-17 (yeux rouges) dans une même version, avant LUM-04, LUM-05 et LUM-07 : le flash est un réglage du boîtier, et le manuel de l'EOS R50 le documente. Pas de section « Simulateur » (pas de flash dans le simulateur). Les portées sont calculées avec le nombre guide 6 de l'EOS R50, à côté de la table du manuel, un peu plus prudente, dont l'écart n'est pas expliqué. LUM-17 ajoute l'avis de l'Académie américaine d'ophtalmologie sur le reflet blanc ou jaune chez un enfant ; la correction après coup, de la retouche, n'est que nommée.

Choix de la version 1.0.40 (fiches des bases) :
1. LUM-04 (heure dorée, heure bleue) et PLA-01 (heures de lumière) dans une même version, sans section « Simulateur » (le parc n'a ni soleil ni heure). Les horaires de PLA-01 sont calculés avec SunCalc 2.1.4, figé, et l'heure bleue prise de 4 à 8 degrés sous l'horizon, l'exemple de son mode d'emploi ; ils sont contre-vérifiés auprès de l'Observatoire naval des États-Unis. Les températures de couleur de l'image de l'article « Golden hour » de Wikipedia, sans source dans l'article, ne sont pas reprises. Viennent LUM-05, LUM-07, COU-04 et COU-05.

Choix de la version 1.0.41 (fiches des bases) :
1. COU-04 (balance créative) et COU-05 (styles d'image) dans une même version, avant LUM-05 et LUM-07, sans section « Simulateur » (ni balance des blancs ni style d'image dans le simulateur). L'exercice de COU-05 compare quatre styles au lieu de « choisir un profil pour juger l'exposition » : les sources lues ne disent pas quel style aide à juger l'exposition. La source indirecte de COU-05 (Print Studio Pro, jamais lue) est remplacée par le manuel de l'EOS R50 et retirée de `data/sources.yaml` ; pour le RAW, la fiche cite Nikon, le manuel de l'EOS R50 lu ne le disant pas.

Choix de la version 1.0.42 (fiches des bases) :
1. LUM-05 (météo et lumière) et LUM-07 (lumière de fenêtre) dans une même version, sans section « Simulateur » (ni météo ni fenêtre dans le simulateur). LUM-05 donne les deux valeurs de correction pour le brouillard, +1/3 (Canon) et environ une valeur (Nikon), sans trancher, et renvoie à l'écran ; l'exercice reprend f/16 et ISO 200, les réglages du photographe de Canon. Pour la distance à la fenêtre, LUM-07 ne dit que « près de la fenêtre » : les sources lues ne donnent ni distance ni loi de baisse de la lumière. Viennent PLA-06 à PLA-08, puis LEC-01 et LEC-02.

Choix de la version 1.0.43 (fiches des bases) :
1. PLA-06 (repérage) et PLA-08 (préparer son sac) dans une même version, avant PLA-07 (droit et respect), qui demande les textes officiels pays par pays ; sans section « Simulateur » (ni lieu à repérer ni sac dans le simulateur). PLA-06 ne parle pas des marées, que cite le référentiel : aucune source lue à leur sujet. PLA-08 ne traite pas le caisson étanche (photo sous l'eau hors du périmètre) : la révision de Wikipedia « Underwater photography », qui n'était citée que par PLA-08, est retirée de `data/sources.yaml`. Les conseils sur l'affluence et les autorisations viennent d'un article sur les parcs nationaux des États-Unis et sont donnés comme tels. Viennent PLA-07, puis LEC-01 et LEC-02.

Choix de la version 1.0.44 (fiches des bases) :
1. PLA-07 (droit et respect) écrite pour trois pays francophones, la France, la Suisse et le Québec, d'après leurs textes officiels lus ; la Belgique manque (les sites officiels lus refusent les robots) ; pas de section « Simulateur ». Elle traite le droit à l'image et le droit d'auteur sur ses photos, pas les lieux réglementés, l'exception de panorama ni la faune : aucune source officielle lue (Légifrance refuse les robots). Les sources secondaires de la notion (Village de la Justice, Actu-Juridique, CMS) ne sont plus dans son champ sources, mais restent dans `data/sources.yaml`, où `docs/architecture.md` les cite. L'exercice suit le référentiel : un quiz de sept cas pratiques.

Choix de la version 1.0.45 (fiches des bases) :
1. LEC-01 (analyser une photo) et LEC-02 (critiquer ses photos) dans une même version, chacune avec une section « Simulateur » (la légende et le bulletin de l'écran de revue) et une section « Situation réelle » (notions rattachées à toutes les situations). L'exercice de LEC-01 (dix images) prend trois photos du simulateur et les huit photos de l'article de Canon Asie sur GOTO AKI, qui donnent leurs réglages : aucune photo n'est reprise dans TutoPhoto, droits obligent. La grille de LEC-02 suit celle du référentiel (intention, lumière, composition, technique), avec des conseils de Nikon USA et de Canon Asie, sources secondaires.

Choix de la version 1.0.46 (fiches des bases) :
1. EXP-08 (bruit numérique), première notion N2 : le bruit se voit et se mesure dans le simulateur. Le référentiel prévoyait un exercice sur une scène de nuit ; le parc n'en a pas : l'exercice compare deux réglages de même luminosité finale dans le parc. Les sources de DPReview et de Photography Life, relevées par Julien, ne sont plus dans le champ sources d'EXP-08 (la fiche ne les cite pas) ; EXP-06 les cite encore.

Choix de la version 1.0.47 (fiches des bases) :
1. MES-05 (mémorisation d'exposition) seule, sans section « Simulateur » (ni mémorisation ni mode de mesure dans le simulateur) ; l'exercice du référentiel (mesurer sur le visage, recadrer au tiers) se fait sur son boîtier, comparé à une photo sans mémorisation ; l'écart entre les deux n'est pas chiffré, aucune page lue ne le donne.

Choix de la version 1.0.48 (fiches des bases) :
1. MES-08 (bracketing d'exposition) seule, avec une section « Simulateur » : sans bracketing dans le simulateur, la série se fait à la main par la correction en mode A. L'exercice du référentiel (couvrir un coucher de soleil en un minimum de vues) n'est permis par aucune page lue ; l'exercice écrit fait prévoir l'ordre et les vitesses d'une série de trois vues à 1 IL d'écart. La source du Z50II en anglais est remplacée par les manuels des trois boîtiers de référence.

Choix de la version 1.0.49 (fiches des bases) :
1. NET-03 (hyperfocale) seule, avec une section « Simulateur » et l'exercice du référentiel (net de 1,5 m à l'infini) fait dans le simulateur, sur l'EOS R50 au 18 mm, à f/8 : le simulateur n'ayant pas de mise au point manuelle à une distance donnée, le point se fait sur le sol en bas du viseur (vers 3,9 m, au-delà de l'hyperfocale de 2,3 m) et non à l'hyperfocale exacte.

Choix de la version 1.0.50 (fiches des bases) :
1. EXP-09 (plage dynamique) seule, avec une section « Simulateur » : la plage de l'EOS R50 calculée à partir des mesures du simulateur, en prenant le bruit de lecture pour bas de la plage (convention non sourcée pour la photo, dite dans la fiche), et la part de pixels écrêtés mesurée de −3 à +3 IL. Le parc n'a pas de contre-jour : l'exercice du référentiel (choisir quoi sacrifier dans un contre-jour, déjà fait par LUM-06) devient, sur son boîtier, une fenêtre vue de l'intérieur, l'exemple du manuel du Z 6, puis l'essai de l'aide du boîtier.

Choix de la version 1.0.51 (fiches des bases) :
1. EXP-10 (exposition voulue) seule, avec une section « Simulateur » (la correction de −1 à +1 IL mesurée dans le site, la scène n'ayant qu'une lumière et une mesure uniforme). Le parc n'a ni coucher de soleil ni sujet blanc ou noir : l'exercice du référentiel (silhouette sur un ciel coloré) se fait sur son boîtier, complété d'un sujet blanc et d'un sujet noir, d'après la leçon 3 de Canon.

Choix de la version 1.0.52 (fiches des bases) :
1. MAP-12 (priorité au déclenchement ou à la mise au point) seule, sans section « Simulateur » : l'autofocus du simulateur ne rate jamais. Aucune page lue ne conseille un réglage pour un mariage ou un oiseau en vol : l'exercice du référentiel est remplacé par un essai sur une surface unie (d'après la liste de Canon des conditions difficiles pour l'autofocus) et par un choix pour le rugby, d'après Nikon États-Unis.

Choix de la version 1.0.53 (fiches des bases) :
1. MAP-10 (suivi du sujet) seule, sans section « Simulateur » : le simulateur ne suit que les visages, sans obstacle ni réglage de sensibilité. L'exercice du référentiel (un cycliste qui passe derrière un poteau) se fait sur son boîtier, avec le réglage a3 du Z 6 sur 5 puis sur 1.

Choix de la version 1.0.54 (fiches des bases) :
1. MES-12 (mesure spot liée au collimateur) seule, sans section « Simulateur » : le simulateur n'a pas de mode de mesure. L'option de Fujifilm vient du manuel du X-S20, un hybride, au lieu du compact X100T. Comme la mesure spot de l'EOS R50 et de l'A6000 reste au centre, l'exercice du référentiel (un visage décentré, sans mémoriser) commence par un essai qui dit si sa mesure spot suit le collimateur, et se fait avec mémorisation sur ces deux boîtiers.

Choix de la version 1.0.55 (fiches des bases) :
1. MAP-11 (découplage AF) seule, sans section « Simulateur » : le simulateur n'a pas de touche AF-ON. Les manuels lus ne nomment pas la technique en français ; la fiche garde le titre du référentiel et cite les noms anglais des articles de Nikon et de Canon. L'exercice du référentiel se fait sur son boîtier.

Choix de la version 1.0.56 (fiches des bases) :
1. MAP-16 (mise au point par zone) seule, avec une section « Simulateur » : sans bague dans le simulateur, le point verrouillé en AF-S tient lieu de point fait à l'avance. Aucune source lue ne donne le nom en français : la fiche garde le titre du référentiel, dit que c'est une traduction de TutoPhoto, et cite « zone focusing » (Wikipedia) et « prefocusing » (Fujifilm). L'exercice du référentiel (zone de 2 à 5 m) se fait sur l'EOS R50 au 24 mm, l'appareil penché vers le sol pour toucher un point à 2,9 m.

Choix de la version 1.0.57 (fiches des bases) :
1. NET-09 (aperçu de profondeur de champ) seule, avec une section « Simulateur » : la case « Profondeur de champ (approchée) » de la fenêtre « Aperçu » tient lieu de touche d'aperçu ; coupée, le viseur est net partout, un choix du simulateur non sourcé, dit dans la fiche. Le parc n'a pas de sujet de macro : l'exercice du référentiel (choisir l'ouverture d'une macro) devient le choix de l'ouverture d'un portrait (SIT-01), mesuré dans le site.

Choix de la version 1.0.58 (fiches des bases) :
1. MAP-21 (retouche manuelle en AF) seule, sans section « Simulateur » : le simulateur n'a pas de bague de mise au point. L'exercice du référentiel (reprendre un point accroché sur un grillage) se fait sur son boîtier ; les pages lues de Canon et de Sony ne disent pas comment l'autofocus repart après une retouche : la fiche demande de le vérifier.

Choix de la version 1.0.59 (fiches des bases) :
1. MAP-20 (collimateur selon l'orientation) seule, sans section « Simulateur » : le simulateur n'a pas ce réglage. Le boîtier simulé, l'EOS R50, ne l'a pas non plus (son menu AF), ni l'A6000 (sommaire du manuel) : l'exercice du référentiel (enchaîner sans replacer le collimateur) vaut pour un boîtier qui l'a, comme le Z 6 ou l'EOS R5 ; sur les autres, la fiche fait replacer le collimateur après chaque rotation.

Choix de la version 1.0.60 (fiches des bases) :
1. MAP-15 (mise au point dans le noir et à l'infini) seule, sans section « Simulateur » : le simulateur n'a ni scène de nuit ni bague. L'exercice du référentiel (des étoiles ponctuelles et nettes) devient une étoile ou une lumière lointaine nette à la loupe, plus un essai de la lampe d'assistance AF dans une pièce sombre : les pages lues ne disent rien de la forme des étoiles selon la durée de pose.

Choix de la version 1.0.61 (fiches des bases) :
1. MAP-03 (comment l'AF voit) seule, sans section « Simulateur » : l'autofocus du simulateur ne rate jamais. L'exercice du référentiel (faire accrocher l'AF dans une scène sombre) est celui de MAP-15 ; il devient une surface unie, un contour et des lignes horizontales, les cas que listent les manuels de l'EOS R50 et du Z 6. Le cas des rayures n'est cité que du Z 6 : la phrase de l'EOS R50 (« contraste uniquement dans le sens horizontal ») ne dit pas clairement l'orientation des lignes.

Choix de la version 1.0.62 (fiches des bases) :
1. BOI-14 (types d'obturateur) seule, sans section « Simulateur » : le simulateur n'a pas de choix d'obturateur. Les bandes sous LED tiennent à deux sources : le guide de l'α7 IV range les LED parmi les éclairages qui scintillent, les manuels de l'EOS R50 et du Z 6 disent qu'un éclairage qui scintille fait des bandes avec l'obturateur électronique. L'exercice du référentiel (concert, gymnase, église) garde ses trois cas, avec la lumière de chacun dite, et ajoute un essai chez soi.

Choix de la version 1.0.63 (fiches des bases) :
1. BOI-34 (zone d'image, recadrage APS-C, zoom numérique) seule, sans section « Simulateur » : le simulateur n'a ni zone d'image ni zoom numérique. L'exercice du référentiel (recadrer dans le boîtier ou au développement, pour un oiseau lointain) garde son cas, avec le téléconvertisseur de l'EOS R50, sans traiter la retouche ; il commence par un calcul de champ et de pixels et finit par un essai chez soi. Les pixels d'où vient l'image au téléconvertisseur (6 millions à 2x) sont un calcul, Canon ne les donne pas.

Choix de la version 1.0.64 (fiches des bases) :
1. BOI-31 (réduction du scintillement) seule, sans section « Simulateur » : le simulateur n'a ni lampe qui scintille ni cette fonction. Les LED tiennent au guide de l'α7 IV. L'exercice du référentiel (une série homogène sous un éclairage qui scintille) devient un cas à corriger, un gymnase éclairé aux LED, puis un essai chez soi. La page du Z f est remplacée par celle du Z 6 en français, qui dit la même chose.

Choix de la version 1.0.65 (fiches des bases) :
1. BOI-15 (réglages de stabilisation) seule, sans section « Simulateur » : l'appareil du simulateur ne bouge pas pendant la pose et n'a pas de réglage de stabilisation. L'exercice du référentiel (choisir le mode pour un filé) garde son cas, un cycliste au 1/30 s, avec les réponses du Z 6 et du RF-S 55-210 mm ; le guide de l'α7 IV lu ne dit rien du filé, la fiche le dit. Le gain en IL de la stabilisation reste dans MVT-04.

Choix de la version 1.0.66 (fiches des bases) :
1. MVT-06 (filé) seule, avec une section « Simulateur » qui ne simule pas le filé (l'appareil ne tourne pas pendant la pose) mais en montre l'inverse : le chien au 1/30 s traîne de 41 px, le fond ne file pas. Le déplacement du fond d'un filé réussi (40 à 44 px) est un calcul de TutoPhoto, dit comme tel. L'exercice du référentiel, un cycliste au 1/30 s, se fait avec son boîtier ; il part du 1/250 s, la plus rapide des vitesses des exemples de Canon, qui conseille de commencer rapide.

Choix de la version 1.0.67 (fiches des bases) :
1. NET-05 (bokeh) seule, sans section « Simulateur » : la scène du parc n'a pas de point lumineux, et le flou du simulateur ne reproduit pas la forme des lames. Les étoiles des points lumineux à petite ouverture ne sont pas reprises : la page de Canon lue inverse, dans son résumé, la règle du nombre de branches qu'elle donne plus haut. L'exercice du référentiel (boules de lumière rondes) se fait avec son boîtier, en fermant ensuite à f/8 et f/16 pour voir les polygones.

Choix de la version 1.0.68 (fiches des bases) :
1. NET-04 (diffraction) seule, sans section « Simulateur » : le simulateur ne dessine pas la diffraction (fenêtre « Boîtier de référence »). L'exercice du référentiel (trouver le compromis entre profondeur et piqué) se fait avec son boîtier, de f/8 à f/22. L'explication de « Learning about Aperture » (une « irregular reflection » autour des lames) n'est pas reprise ; la fiche s'en tient aux essais et aux conseils de Canon.

Choix de la version 1.0.69 (fiches des bases) :
1. OPT-06 (perspective) seule, avec une section « Simulateur » : la vue de dessus déplace l'appareil. L'exercice du référentiel (portrait au 24 et au 85 mm à cadrage égal) prend le 105 mm : l'appareil va de 6,5 m (départ) à 1,6 m de Sophia (au plus près), et 24 × 6,5 ÷ 1,6 ≈ 98 mm ; le 105 mm donne presque le même cadrage. Le fond photo à 360°, à 500 m, est dit comme une approximation. Le recadrage du grand-angle se fait avec son boîtier (renvoi à OPT-01). Les sources de PetaPixel et de Photography Life, illisibles derrière leur protection anti-robots, sont remplacées par Wikipedia, Canon Asie et Bryan et al. (2012).

Choix de la version 1.0.70 (fiches des bases) :
1. MVT-05 (flou de mouvement créatif) seule, avec une section « Simulateur » : le promeneur, qui marche à 1,25 m/s, traîne au 1/13 s au 35 mm, le fond reste net. Le 1/13 s remplace le 1/10 s de départ de Canon, parce qu'au 1/10 s le parc (12,5 IL) dépasse f/22 et l'ouverture clignote ; la fiche le montre comme le cas du filtre ND, que le simulateur n'a pas. L'exercice du référentiel (rivière soyeuse, rochers nets) se fait avec son boîtier, au 1/10 s à main levée puis 1 s sur trépied, d'après Canon et Nikon. La source du référentiel (Tabellion et al., 2023, sur la pose longue calculée) reste, pour le simulateur prévu ; la fiche s'appuie sur Canon Asie et Nikon États-Unis.

Choix de la version 1.0.71 (fiches des bases) :
1. BOI-10 (poses B et T) seule, sans section « Simulateur » (il n'a pas de pose B). L'exercice du référentiel (trois bouquets de feu d'artifice en une pose) demande une méthode que les manuels lus ne décrivent pas ; il est remplacé par une série de nuit à 30, 60 et 120 s, à sensibilité et ouverture fixes, qui montre la pose B, la pose T et le compte en crans. La source du Z 8 est remplacée par les manuels du Z 6, de l'EOS R50 et de l'A6000.

Choix de la version 1.0.72 (fiches des bases) :
1. MVT-07 (pose longue de jour) seule, avec une section « Simulateur » : le simulateur n'a ni filtre ND ni pose au-delà de 30 s (le référentiel prévoyait un filtre ND en crans) ; la section montre la vitesse la plus lente sans filtre (1/13 s à f/22) et l'écart à 30 s (+8,5 IL), et fait le calcul du filtre. L'exercice du référentiel (poser 30 s en plein jour) se fait avec son boîtier ; le calcul par le facteur du filtre est celui de TutoPhoto, tiré du tableau de Nikon et de Wikipedia. La source du référentiel manquait ; la fiche s'appuie sur Canon Asie (Aki Goto, 2015) et Nikon États-Unis (Taku Kumabe, 2023).

Choix de la version 1.0.73 (fiches des bases) :
1. CMP-09 (équilibre et poids visuel) seule, sans section « Simulateur » : le référentiel prévoyait des zones d'attention annotées, que le simulateur n'a pas. L'exercice du référentiel (rééquilibrer une composition) se fait avec son boîtier, par la méthode des quarts de Hirokazu Nagane (Canon Asie) ; dire que la grille « 6x4 » de Canon dessine les quarts est une déduction de TutoPhoto (six et quatre cases : une ligne au milieu dans chaque sens).

Choix de la version 1.0.74 (fiches des bases) :
1. CMP-11 (échelle) seule, sans section « Simulateur » : le référentiel prévoyait des scènes avec un personnage lointain, et le simulateur n'a qu'un parc, sans grand paysage. L'exercice du référentiel (intégrer un randonneur pour donner l'échelle) se fait avec son boîtier, avec une personne ou soi-même au retardateur ; la source du référentiel manquait, la fiche s'appuie sur Canon Asie (Ryosuke Takahashi, 2018 ; Takeshi Akaogi, 2016 ; Haruka Yamamoto, 2023) et Nikon États-Unis (Erik Johnson, 2025).

Choix de la version 1.0.75 (fiches des bases) :
1. CMP-08 (cadre dans le cadre, motifs) seule, sans section « Simulateur » : le référentiel prévoyait des scènes riches en motifs, et le parc n'a ni porte, ni fenêtre, ni motif à cadrer de près. L'exercice du référentiel (trouver une rupture de motif) se fait avec son boîtier, précédé d'un cadre dans le cadre ; la source du référentiel manquait, la fiche s'appuie sur Canon Asie (2019, 2020 ; Yuya Maekado, 2025 ; Haruka Yamamoto, 2023 ; Tatsuya Tanaka, 2019) et Nikon États-Unis (2012).

Choix de la version 1.0.76 (fiches des bases) :
1. BOI-20 (personnaliser les commandes) et BOI-11 (modes personnalisés) ensemble, sans section « Simulateur » : le référentiel prévoyait des touches à assigner et des configurations à rappeler dans le boîtier virtuel, que le simulateur n'a pas. Les exercices du référentiel (changer de collimateur et d'ISO sans quitter le viseur ; une configuration action et une paysage) se font avec son boîtier, d'après les manuels de l'EOS R50, du Z 6 et de l'A6000. Les deux configurations reprennent la recette de SIT-06 et l'exercice de NET-03 ; l'AF ponctuel pour le paysage est un choix de TutoPhoto. Le mode C de l'EOS R50 ne sert qu'en vidéo : la fiche le dit, en déduction de deux pages du manuel, et propose « Mon menu » et une fiche papier à la place.

Choix de la version 1.0.77 (fiches des bases) :
1. BOI-13 (mémoire tampon et cartes) seule, sans section « Simulateur » : le référentiel prévoyait un tampon qui se remplit et se vide, que le simulateur n'a pas (ses rafales s'arrêtent à 20 vues). L'exercice du référentiel (format et rafale pour cinq secondes d'action) se calcule avec les nombres du manuel de l'EOS R50 et se vérifie avec son boîtier ; la cadence après le remplissage n'est pas chiffrée par Canon, la fiche le dit. Le temps d'écriture d'un RAW selon la classe de la carte est un calcul de TutoPhoto, donné comme un plafond, d'après la vitesse minimale de la classe.

Choix de la version 1.0.78 (fiches des bases) :
1. BOI-19 (réduction du bruit en pose longue) seule, sans section « Simulateur » : le référentiel prévoyait une attente simulée et une comparaison avec et sans, que le simulateur n'a pas (pas de traitement, 30 s au plus). L'exercice du référentiel (décider pour une série d'étoiles) devient une série quelconque de poses longues de nuit, les manuels lus ne parlant pas des étoiles ; l'attente se calcule avec la durée maximale que donne Canon, puis se mesure avec son boîtier.

Choix de la version 1.0.79 (fiches des bases) :
1. BOI-26 (télécommande et intervallomètre) seule, sans section « Simulateur » : le référentiel prévoyait un intervallomètre simulé, que le simulateur n'a pas (il a un retardateur). L'exercice du référentiel (planifier une série d'étoiles à empiler) devient une série d'une heure de jour et de nuit, puis un test sur son boîtier : les manuels lus ne parlent ni d'étoiles ni d'empilement.

Choix de la version 1.0.80 (fiches des bases) :
1. BOI-32 (pré-capture) seule, sans section « Simulateur » : le référentiel prévoyait un envol d'oiseau en temps réel, que le simulateur n'a pas (ni mi-course ni pré-capture). Les manuels lus décrivent la pré-capture du Nikon Z f ; l'EOS R50, le Z 6 et l'A6000 n'en ont pas. L'exercice du référentiel (capter l'envol en réglant la durée) devient un calcul des vues gardées et un essai sur un geste qui part sans prévenir, avec ou sans pré-capture.

Choix de la version 1.0.81 (fiches des bases) :
1. BOI-36 (doubles emplacements de carte) seule, sans section « Simulateur » : le référentiel prévoyait un menu des emplacements, que le simulateur n'a pas (il n'a pas de carte). La fiche s'appuie sur le manuel du Nikon Z f, qui a deux logements ; l'exercice du référentiel (configurer une sauvegarde pour un événement) devient un choix du rôle de la seconde carte selon trois sorties, un calcul de place et un essai sur son boîtier s'il a deux logements.

Choix de la version 1.0.82 (fiches des bases) :
1. BOI-33 (exposition multiple) seule, sans section « Simulateur » : le référentiel prévoyait une superposition de vues des scènes, que le simulateur n'a pas. La fiche s'appuie sur la « Surimpression » du manuel du Nikon Z f, en français, qui remplace la page anglaise du ZR. L'exercice du référentiel (une Lune détaillée dans un paysage de crépuscule), qu'aucune source lue ne décrit, devient une prévision de la luminosité selon le mode (calcul de TutoPhoto), un choix du mode et un essai sur son boîtier.

Choix de la version 1.0.83 (fiches des bases) :
1. OPT-08 (vignetage) seule, sans section « Simulateur » : le référentiel prévoyait un vignetage selon l'ouverture et le profil d'objectif, que le simulateur ne dessine pas. La fiche s'appuie sur les manuels de l'EOS R50, du Nikon Z f et du Sony α6000 et sur un article de Canon Asie ; l'exercice du référentiel (choisir l'ouverture pour un ciel uniforme) se fait avec son boîtier, correction coupée puis remise. Que fermer le diaphragme rende le vignetage moins visible est une déduction de TutoPhoto, dite dans la fiche, que l'exercice fait vérifier.

Choix de la version 1.0.84 (fiches des bases) :
1. OPT-07 (distorsions) seule, sans section « Simulateur » : le référentiel prévoyait des profils d'objectifs et une correction activable, que le simulateur n'a pas (son image garde les lignes droites). La fiche s'appuie sur Wikipedia, « Distortion (optics) », pour distinguer la distorsion de l'objectif, qui courbe les lignes, de la perspective, qui ne les courbe pas, et sur les manuels de l'EOS R50, du Nikon Z f et du Sony α6000 et l'article de Canon Asie pour la correction ; l'exercice du référentiel se fait avec son boîtier. Tenir l'appareil droit pour garder des verticales parallèles est une déduction de TutoPhoto, dite dans la fiche.

Choix de la version 1.0.85 (fiches des bases) :
1. OPT-09 (aberrations, reflets, pare-soleil) seule, sans section « Simulateur » : le référentiel prévoyait un soleil près du cadre et un pare-soleil activable, que le simulateur n'a pas (ciel couvert, sans soleil). La fiche s'appuie sur Wikipedia (« Chromatic aberration », « Lens flare », « Lens hood »), sur deux articles de Canon Asie et sur les manuels de l'EOS R50 et du Sony α6000 ; pour Nikon, elle dit seulement que la table des matières du Z f n'a pas de rubrique pour l'aberration chromatique. L'exercice du référentiel se fait avec son boîtier, avec en plus la recherche de franges.

Choix de la version 1.0.86 (fiches des bases) :
1. BOI-18 (traitements internes) seule, sans section « Simulateur » : le référentiel prévoyait des options avec un avant/après, que le simulateur n'a pas (son grain est un bruit brut, sans réduction). La fiche s'appuie sur les manuels de l'EOS R50, du Nikon Z f et du Sony α6000, et sur Wikipedia, « Raw image format » ; elle renvoie aux fiches des corrections de l'objectif (OPT-07, OPT-08, OPT-09, NET-04) plutôt que de les répéter. Dire que le menu Lecture de l'EOS R50 n'a pas de traitement RAW vient de la liste de ce menu dans le manuel. L'exercice du référentiel se fait avec son boîtier.

Choix de la version 1.0.87 (fiches des bases) :
1. OPT-10 (piqué) seule, sans section « Simulateur » : le référentiel prévoyait des profils d'objectifs au piqué variable, que le simulateur n'a pas (son objectif fictif a le même piqué partout, sans diffraction). La fiche s'appuie sur trois articles de Canon Asie, une page de Nikon États-Unis sur les courbes FTM et le manuel de l'EOS R50 ; l'ouverture la plus nette citée vient d'un seul essai, de deux 50 mm, et la fiche le dit. Le conseil de juger le piqué sur un sujet plat est une déduction de TutoPhoto, dite comme telle. L'exercice du référentiel se fait avec son boîtier, au centre et dans un coin.

Choix de la version 1.0.88 (fiches des bases) :
1. BOI-24 (entretien et capteur) seule, sans section « Simulateur » : le référentiel prévoyait des poussières visibles à f/16 sur un ciel, que le simulateur n'a pas. La fiche s'appuie sur la leçon de Canon Asie sur le nettoyage du capteur et sur les manuels de l'EOS R50, du Nikon Z f et du Sony α6000 ; dire que l'EOS R50 n'a pas de nettoyage du capteur dans son menu vient de la liste de son menu Configuration. La correction par logiciel est seulement nommée (retouche hors du périmètre). L'exercice du référentiel, diagnostiquer des taches sur une série, se fait avec son boîtier, par le test du ciel de Canon.

Choix de la version 1.0.89 (fiches des bases) :
1. LUM-13 (flash de débouchage) seule, sans section « Simulateur » : le référentiel prévoyait un dosage entre flash et ambiance, que le simulateur n'a pas (pas de flash). La fiche s'appuie sur trois articles de Teppei Kohno pour Canon Asie et sur les manuels de l'EOS R50, du Z 6 et de l'α6000 ; l'exercice se fait à contre-jour plutôt que face au plein soleil, le cas que décrivent les sources ; la portée du flash intégré (environ 1 m à f/5.6 et 100 ISO) est un calcul de TutoPhoto, d'après le nombre guide.

Choix de la version 1.0.90 (fiches des bases) :
1. LUM-10 (flash TTL ou manuel) seule, sans section « Simulateur » : le référentiel prévoyait des modes de flash et la mémorisation de la puissance dans le boîtier virtuel, qui n'a pas de flash. La fiche s'appuie sur deux articles de Canon Asie (« Start Flash Photography in 9 Steps! », « What is E-TTL II Flash Metering? ») et sur les manuels de l'EOS R50, du Z 6 et de l'α6000 ; la source en anglais du Nikon ZR, que plus rien ne citait, est remplacée par la page « Mémorisation FV » du Z 6 en français. L'effet de la distance en flash manuel est une déduction de TutoPhoto (fiche LUM-09), et le calcul de l'exercice suppose que « Maximale » soit la pleine puissance, ce que le manuel ne dit pas.

Choix de la version 1.0.91 (fiches des bases) :
1. LUM-14 (flash indirect) seule, sans section « Simulateur » : le référentiel prévoyait une tête de flash orientable dans une pièce en 3D, que le simulateur n'a pas (pas de flash). La fiche s'appuie sur cinq articles de Canon Asie et sur le manuel de l'EOS R50. L'exercice compare plafond, mur et panneau réflecteur du flash (la « carte de rebond » du référentiel n'est pas dans les sources lues), et ajoute une surface colorée ; le conseil de viser un mur sous un plafond haut est une déduction de TutoPhoto.

Choix de la version 1.0.92 (fiches des bases) :
1. LUM-11 (synchronisation) seule, sans section « Simulateur » : le référentiel prévoyait une bande noire au-delà de la vitesse de synchronisation, et l'obturateur central, que le simulateur n'a pas (pas de flash) ; la fiche ne parle pas de l'obturateur central, absent des sources lues et des boîtiers visés. Elle s'appuie sur cinq articles de Canon Asie et sur les manuels de l'EOS R50 et du Z 6 ; pour l'α6000, la fiche dit « Je ne sais pas ». L'exercice du référentiel (débouchage en plein soleil à grande ouverture) commence par la vitesse plafonnée et la photo à f/11 ; les valeurs (f/11 à 1/250 s, environ 1/4000 s à f/2.8 en synchro haute vitesse) sont des calculs de TutoPhoto, à partir de 15 IL en plein soleil (fiche EXP-02).

Choix de la version 1.0.93 (fiches des bases) :
1. LUM-12 (rideaux et synchro lente) seule, sans section « Simulateur » : le référentiel prévoyait un sujet mobile, un flash et le choix du rideau, que le simulateur n'a pas (pas de flash). La traînée devant le sujet en synchro sur le premier rideau est sourcée par « Built-in Flash Techniques #5 » de Canon Asie (les phares devant la voiture, qui semble reculer) ; l'explication par le moment de l'éclair et la longueur de la traînée sont des déductions de TutoPhoto, dites comme telles. L'exercice remplace le danseur du référentiel par un ami qui traverse le cadre une lampe à la main (l'article parle de phares), et commence par la synchro lente (fond sombre, puis visible).

Choix de la version 1.0.94 (fiches des bases) :
1. OPT-12 (filtres) seule, sans section « Simulateur » : il n'a pas de filtre. La fiche parle du ND (renvoi à MVT-07 pour les forces et le calcul), du dégradé et du polarisant, d'après trois articles de Canon Asie et le manuel de l'EOS R50 ; la polarisation du ciel, maximale à 90° du soleil, y est sourcée par Canon. L'angle des reflets (environ 35° au-dessus de la surface) n'est que dans Wikipedia : la fiche n'en parle pas, et la tâche reste. L'exercice du référentiel (reflet d'une vitrine, équilibre du ciel et du sol) devient : repérer l'horizon à 90° du soleil (repère déduit par TutoPhoto, dit comme tel), le ciel, le contre-jour et les reflets avec un polarisant ; l'équilibre du ciel et du sol, qui demande un filtre dégradé, est laissé à la fiche EXP-09.

Choix de la version 1.0.95 (fiches des bases) :
1. LUM-16 (réflecteurs et diffuseurs) seule, sans section « Simulateur » : le référentiel prévoyait un réflecteur positionnable en 3D, que le simulateur n'a pas (une seule lumière de ciel couvert). Huit articles de Canon Asie (SNAPSHOT), dont quatre déjà cités ; aucune source lue ne compare les réflecteurs argentés, blancs et dorés : la fiche dit seulement que la surface ajoute sa couleur et conseille le blanc ou l'aluminium. Le diffuseur tenu entre le soleil et le visage est une déduction de TutoPhoto, dite comme telle. Exercice du référentiel gardé (déboucher un visage à contre-jour), avec un carton blanc et un carton d'aluminium, puis un drap fin au soleil.

Choix de la version 1.0.96 (fiches des bases) :
1. CMP-14 (diriger une personne) seule, sans section « Simulateur » : le référentiel prévoyait un personnage posable en 3D, que le simulateur n'a pas. Cinq articles de Canon Asie (SNAPSHOT), dont deux déjà cités ; deux d'entre eux, sur les mains et les expressions, sont écrits pour l'autoportrait : la fiche le dit. L'article sur la pose vise en partie un modèle féminin (pose en K) : la fiche n'en garde que les repères généraux. Exercice du référentiel gardé : trois portraits, chacun sans puis avec consignes.

Choix de la version 1.0.97 (fiches des bases) :
1. EXP-13 (le capteur) seule, avec une section « Simulateur » courte (le bruit du simulateur suit la matrice de Bayer : à la loupe à 50 %, celui du vert vaut de 71 à 74 % de celui du rouge) ; le capteur agrandi du référentiel n'existe pas. Cambridge in Colour, source prévue, refuse les robots : remplacée par quatre articles de Canon Asie (SNAPSHOT) et des sources déjà citées ; le manuel de l'EOS R50 ne donne pas la profondeur de ses RAW, la fiche le dit. Exercice du référentiel, avec ton boîtier : −2 IL puis +2 IL au logiciel, RAW et JPEG comparés à la photo bien exposée.

Choix de la version 1.0.98 (fiches des bases) :
1. COU-07 (couleur et composition) et COU-08 (penser en noir et blanc) dans une même version, sans section « Simulateur » : ni cercle chromatique ni noir et blanc dans le simulateur. Six articles de Canon Asie (SNAPSHOT), Wikipedia (« Color scheme », « Photographic filter ») et le manuel de l'EOS R50 ; les phrases de Wikipedia marquées « citation needed » ne sont pas reprises. Dans COU-08, que deux couleurs de même clarté donnent des gris proches est dit comme une déduction de TutoPhoto. Exercices du référentiel gardés : isoler une couleur ; faire ressortir un ciel avec les effets de filtre du boîtier.

Choix de la version 1.0.99 (fiches des bases) :
1. COU-03 (lumière mixte) seule, sans section « Simulateur » : ni balance des blancs ni lampe dans le simulateur. Quelle source neutraliser n'est dit par aucune source lue : la fiche propose, comme déduction de TutoPhoto, la lumière qui éclaire le sujet, et la mesure du blanc à la place du sujet. Sources : Nikon États-Unis (« Setting White Balance »), Canon Asie (SNAPSHOT) et le manuel de l'EOS R50.

Choix de la version 1.0.100 (fiches des bases) :
1. OPT-16 (étoiles de soleil) seule, sans section « Simulateur » : ni soleil, ni lampe, ni lamelles dans le simulateur. La source du référentiel (B&H Explora) refuse les robots : la fiche s'appuie sur deux articles de Canon Asie (SNAPSHOT) et Wikipedia (« Diffraction spike »), qui donne la cause (la diffraction sur les bords des lamelles) ; l'explication de Canon par la lumière qui fuit entre les lamelles n'est pas reprise. Exercice adapté : obtenir 14 branches suppose un objectif à 7 lamelles ; la fiche fait compter les branches d'une lampe de nuit et vérifier la règle avec les caractéristiques de son propre objectif. S'exercer de nuit ou avec le soleil à moitié caché est une déduction de TutoPhoto, dite comme telle.

Choix de la version 1.0.101 (fiches des bases) :
1. MVT-08 (traînées lumineuses et light painting) seule, sans section « Simulateur » : ni nuit, ni lampe, ni pose B dans le simulateur. Cinq articles de Canon Asie (SNAPSHOT), dont un déjà cité, Wikipedia (« Light painting ») et le manuel de l'EOS R50. Les deux articles sur le light painting ne donnent pas la même ouverture : la fiche le dit. Aucune source lue ne parle des lampadaires brûlés : l'exercice prévu (« sans brûler les lampadaires ») est adapté, il compare trois durées, et son critère et son remède pour les lampadaires sont donnés comme une déduction de TutoPhoto.

Choix de la version 1.0.102 (fiches des bases) :
1. OPT-11 (macro) et MAP-14 (distance minimale et limiteur) dans une même version, sans section « Simulateur » : ni objectif macro, ni distance minimale réelle, ni limiteur dans le simulateur. Six articles de Canon Asie (SNAPSHOT), le mode d'emploi du RF100mm Macro (le limiteur d'un objectif d'hybride, que MAP-14 attendait ; la source sur le RX10 IV, un appareil à objectif fixe, est retirée), Wikipedia et des fiches techniques déjà citées. La profondeur de champ en gros plan (2 N c (1 + m) / m²) est un calcul de TutoPhoto tiré de la formule du flou, dit comme tel. Exercices adaptés : OPT-11 mesure le grandissement avec une règle et compare f/6.3 et f/11 ; MAP-14 cherche la distance minimale de son objectif et choisit la plage d'un limiteur à trois positions (réponses données comme déductions), au lieu des oiseaux lointains seuls.

Choix de la version 1.0.103 (fiches des bases) :
1. LUM-08 (lumières artificielles) seule, en synthèse qui renvoie à COU-03, BOI-31 et BOI-14, sans section « Simulateur » : ni lampe, ni balance des blancs, ni scintillement dans le simulateur. Trois articles de Canon Asie (SNAPSHOT) et des sources déjà citées. Les articles « Cosplay Photography Techniques (2) » et « (3) », lus, parlent de flashes et de leur placement, pas des lumières artificielles : non retenus. L'exercice prévu (« Intérieur éclairé aux LED sans bandes ») est gardé ; la comparaison à 1/60 s teste ce que dit Canon (des inégalités à une vitesse rapide), sans promettre de résultat.

Choix de la version 1.0.104 (fiches des bases) :
1. PLA-02 (position du soleil) seule, sans section « Simulateur » : le simulateur n'a qu'une lumière de ciel couvert, sans soleil. SunCalc (déjà cité), l'Observatoire naval des États-Unis pour la contre-vérification, Wikipedia « Sun path » et deux articles de Canon Asie (SNAPSHOT). La hauteur du soleil à midi, la longueur des ombres et la règle de la façade éclairée (azimut à moins de 90 degrés de son orientation) sont des calculs de TutoPhoto, dits comme tels. L'exercice prévu (« Choisir l'heure où une façade sera éclairée ») est gardé, avec des réponses pour Paris.

Choix de la version 1.0.105 (fiches des bases) :
1. PLA-04 (météo pour la photo) seule, sans section « Simulateur » : le référentiel prévoyait des scénarios de prévision à interpréter, que le simulateur n'a pas (une seule lumière de ciel couvert). Les nuages viennent de la NOAA (Corfidi), le brouillard de Météo-France et de l'IRM, le vent et les cas pratiques de Canon Asie (SNAPSHOT) ; ce que le temps fait aux réglages reste dans LUM-05. L'exercice du référentiel est gardé ; sa grille de décision est une déduction de TutoPhoto, dite comme telle.

Choix de la version 1.0.106 (fiches des bases) :
1. PLA-03 (la Lune) seule, sans section « Simulateur » : le référentiel prévoyait un calculateur lunaire, que le simulateur n'a pas (ni Lune ni nuit). Les phases et les heures viennent de Wikipedia « Lunar phase », de SunCalc et de l'Observatoire naval des États-Unis ; l'exposition, de la table des indices de lumination de Wikipedia et de Canon Asie (SNAPSHOT) ; la taille de la Lune sur le capteur, le déplacement de la Lune pendant la pose et l'écart entre la règle « Looney 11 » et la table sont des calculs de TutoPhoto, dits comme tels. L'exercice du référentiel est gardé, avec des réponses pour Paris en septembre 2027.

Choix de la version 1.0.107 (fiches des bases) :
1. PLA-05 (ciel nocturne) seule, sans section « Simulateur » : le référentiel prévoyait un même ciel à plusieurs niveaux de pollution lumineuse, que le simulateur n'a pas (ni nuit ni étoiles). L'obscurité du ciel vient de deux articles de Canon Asie (SNAPSHOT), de SunCalc et de Wikipedia (« Bortle scale », « Skyglow ») ; la hauteur du centre de la Voie lactée à Paris, sa position nuit par nuit et la pose la plus longue sur l'EOS R50 sont des calculs de TutoPhoto, dits comme tels. L'exercice du référentiel (choisir un lieu pour la Voie lactée) est gardé, avec trois sites fictifs et des nuits de 2027 à Paris.

Choix de la version 1.0.108 (fiches des bases) :
1. LEC-03 (culture photographique) seule, avec une section « Activité » faite d'une frise écrite, avec des liens vers des pages de Wikipedia qui montrent les œuvres : le référentiel prévoyait une frise interactive, que le site n'a pas. Les genres viennent d'un article de Canon Asie (huit profils, une liste parmi d'autres) ; les courants et les dates, de Wikipedia. L'exercice du référentiel (associer des photos à leur courant) est gardé, avec quatre photos dont les pages de Wikipedia donnent la réponse, et deux questions de réglage (pose longue, petite ouverture) qui relient l'histoire au boîtier.

Choix de la version 1.0.109 (fiches des bases) :
1. LEC-04 (progresser par projets) seule, avec une section « Activité » écrite : six semaines de défis, chacun une situation du catalogue et une contrainte d'un article de Canon Asie ; le choix des situations et des contraintes est celui de TutoPhoto, et la fiche le dit. Le référentiel prévoyait des défis interactifs, que le site n'a pas. L'exercice du référentiel (une série de cinq images sur un thème) est gardé.
2. Après LEC-04, toutes les notions N1 et N2 dans le périmètre ont une fiche. Viennent les N3 dans le périmètre, dans cet ordre : l'exposition (EXP-12, MES-11, MES-13), la mise au point et la netteté (MAP-17, MAP-18, MAP-22, NET-02, NET-08), puis MVT-09, MVT-11, LUM-15, COU-06, CMP-12, OPT-03, OPT-14, OPT-13 et OPT-17. LUM-18 et COU-09 (sous l'eau) et le domaine RET restent hors périmètre.

Choix de la version 1.0.110 (fiches des bases) :
1. EXP-12 (exposer à droite) seule, avec une section « Simulateur » : le simulateur n'a ni RAW ni développement (ni les histogrammes RAW et JPEG que prévoyait le référentiel), mais son affichage « hautes lumières » et le bruit du bulletin montrent le bord droit et le gain de lumière, et la comparaison avec ISO 200 montre que l'ISO n'ajoute pas de lumière ; la fiche le dit. L'explication vient de Wikipedia (« Exposing to the right », page à bandeaux, dont deux phrases marquées « Dubious » ne sont pas reprises) et de deux articles de Canon Asie. L'exercice du référentiel (gagner en propreté sur une scène peu contrastée) est gardé ; son dernier pas demande le logiciel RAW de la marque, réglage d'exposition seulement, comme la fiche BOI-16.

Choix de la version 1.0.111 (fiches des bases) :
1. MES-11 (mesure incidente) seule, sans section « Simulateur » : le simulateur n'a ni posemètre à main ni carte grise ; la fiche dit que sa mesure, une valeur de toute la scène, se comporte comme une mesure incidente, et que c'est une déduction de TutoPhoto. L'exercice du référentiel (une personne en noir sur fond blanc) se fait avec le boîtier et une carte grise mesurée au spot, ou la règle du f/16 ; l'arrondi du demi-IL de Kodak en +1/3 et +2/3 est un choix de TutoPhoto, dit dans la fiche.

Choix de la version 1.0.112 (fiches des bases) :
1. MES-13 (système de zones) seule, sans section « Simulateur » : le simulateur n'a pas l'échelle de zones prévue par le référentiel, et sa mesure, une valeur de toute la scène, ne permet pas d'y placer un ton. Source primaire : l'entretien d'Ansel Adams à la Bancroft Library, dont le manuscrit interdit les citations sans autorisation ; la fiche le résume. La règle « zone = 5 plus l'écart de l'indicateur en mesure spot » est une déduction de TutoPhoto, dite comme telle ; la variante sans neige (un drap blanc au soleil) est un choix de TutoPhoto.

Choix de la version 1.0.113 (fiches des bases) :
1. MAP-17 (réglage précis de l'AF) seule, sans section « Simulateur » : le simulateur n'a pas l'objectif décalé prévu par le référentiel (son autofocus fait le point exactement). L'exercice (un mètre ruban et une carte, sur trépied, cinq photos à pleine ouverture) est une mise en place de TutoPhoto, dite dans la fiche ; les pages lues ne donnent que le trépied, les conditions réelles et la vérification à la lecture. Que le capteur d'autofocus séparé d'un reflex explique le besoin du réglage est une lecture de TutoPhoto, dite comme telle.

Choix de la version 1.0.114 (fiches des bases) :
1. MAP-18 (bracketing de mise au point) et NET-08 (empilement de mise au point) ensemble, NET-08 avant MAP-22 et NET-02 : la même page du manuel de l'EOS R50 couvre la série et la fusion dans le boîtier. Sans section « Simulateur » : le simulateur n'a ni la série au pas réglable ni la fusion prévues par le référentiel. Les exercices du référentiel sont gardés (une fleur en un minimum de vues ; une macro nette de bout en bout, comparée à une seule photo à f/8 et à f/22) ; leur mise en place (paliers 2 et 6, série de 30, souffle sur la fleur en contre-épreuve) est un choix de TutoPhoto, dit dans les fiches. La fusion sur ordinateur est rangée dans la retouche, hors du périmètre ; la série à la main, à la bague, pour l'A6000, est une lecture de TutoPhoto, dite comme telle.

Choix de la version 1.0.115 (fiches des bases) :
1. MAP-22 (options des collimateurs) seule, sans section « Simulateur » : le simulateur n'a ni touches, ni joystick, ni le menu prévu par le référentiel. Sources : le Z 6 (a5, a9, f2) et l'EOS R50 en français d'abord, le Z 8 et l'EOS R5 Mark II, déjà au référentiel, pour la position enregistrée, que ni l'EOS R50 ni le Z 6 n'ont. L'exercice du référentiel est gardé ; sur l'EOS R50, qui ne boucle pas, le geste d'un bord à l'autre est le tapotement sur l'écran (déduction de TutoPhoto, dite dans la fiche).

Choix de la version 1.0.116 (fiches des bases) :
1. NET-02 (netteté perçue) seule, avec une section « Simulateur » : il n'a pas de vignette, mais la photo entière et la vue à 100 % suffisent à montrer l'effet de l'agrandissement. L'exercice du simulateur (Dennis à f/22, point sur lui puis sur les arbres) est un choix de TutoPhoto, joué dans le site ; l'exercice du référentiel (un tirage grand format) est gardé pour le boîtier, avec un tirage de 60 cm de large et la formule de Wikipedia, calcul de TutoPhoto dit dans la fiche.

Choix de la version 1.0.117 (fiches des bases) :
1. MVT-09 (étoiles ponctuelles ou filées) seule, sans section « Simulateur » : il n'a ni nuit ni étoiles. L'exercice du référentiel (pose maximale au 14 mm puis au 50 mm) est gardé, sur le papier avec l'EOS R50 à f/2.8 ; les traînées en pixels sont un calcul de TutoPhoto, dit dans la fiche. Que la télécommande BR-E1 enchaîne des poses reste inconnu (« Je ne sais pas ») : son mode d'emploi n'est pas lu.

Choix de la version 1.0.118 (fiches des bases) :
1. MVT-11 (zoom pendant la pose et mouvement volontaire) seule, avec une section « Simulateur » qui ne montre que l'exposition : il ne bouge ni ne zoome pendant la pose, mais son indicateur donne la vitesse la plus lente sans filtre au parc (1/13 s à f/22) et l'excès à 1/8 s et à 1/2 s ; l'effet des filtres est un calcul de TutoPhoto. L'exercice du référentiel (zoom pendant la pose sur des lumières de ville) est gardé pour le boîtier, avec la rotation de Nakahara et un déplacement vertical.

Choix de la version 1.0.119 (fiches des bases) :
1. LUM-15 (flash déporté et studio) seule, sans section « Simulateur » : il n'a ni flash ni studio. L'exercice du référentiel (reproduire un éclairage donné) se fait avec une lampe, qui montre ses ombres avant la photo, puis au flash déporté pour le Rembrandt : la lampe est un choix de TutoPhoto, dit dans la fiche. Les flashes et émetteurs compatibles avec l'EOS R50 ne sont pas listés par son manuel (« Je ne sais pas »).

Choix de la version 1.0.120 (fiches des bases) :
1. COU-06 (espaces couleur et écrans) seule, avec une section « Activité » écrite (pas de page d'activité) : la même photo sur plusieurs écrans, puis l'outil de calibrage du système, d'après un article de Canon de 2017. Le repère « une photo en Adobe RVB montrée sur le Web risque d'y paraître terne » est une déduction de TutoPhoto, dite dans la fiche ; ce que le réglage change à un fichier RAW n'est pas dans les pages lues : « je ne sais pas ».

Choix de la version 1.0.121 (fiches des bases) :
1. CMP-12 (enfreindre les règles) seule, avec une section « Activité » écrite (pas de page d'activité) : l'exercice du collimateur central et d'une seule focale d'Okajima (Canon Asie), au lieu des comparaisons commentées du référentiel ; la focale de 24 mm proposée et le repère « une règle enfreinte exprès se justifie en une phrase » sont des choix de TutoPhoto, dits dans la fiche.

Choix de la version 1.0.122 (fiches des bases) :
1. OPT-03 (équivalences entre formats) seule, avec une section « Simulateur » sur le seul EOS R50 au lieu des « deux boîtiers côte à côte » du référentiel : le plein format de l'exercice est calculé (flou acceptable 43,3 ÷ 1500), pour que l'exercice survive au boîtier unique ; les limites (ISO 100 minimum, ouverture de l'objectif) sont des déductions de TutoPhoto, dites dans la fiche.

Choix de la version 1.0.123 (fiches des bases) :
1. OPT-14 (multiplicateurs, bagues allonge et bonnettes) seule, sans section « Simulateur » (le simulateur n'a aucun de ces accessoires) ; l'exercice du référentiel, choisir entre multiplicateur, bonnette et recadrage, se fait sur le papier, pour trois photos, avec la bague en plus ; la source cic-closeup (Cambridge in Colour), illisible derrière un contrôle anti-robots, est remplacée par Wikipedia, « Extension tube » et « Close-up lens ».

Choix de la version 1.0.124 (fiches des bases) :
1. OPT-13 et OPT-17 en une version, deux fiches courtes. OPT-13 sans section « Simulateur » ; l'exercice du référentiel (un bâtiment aux verticales parallèles) se fait avec un objectif ordinaire, appareil droit puis recadrage, calcul à l'appui, et l'effet miniature de l'EOS R50 remplace la bascule. OPT-17 avec une section « Simulateur » sans la rotule du référentiel : l'appareil du simulateur tourne autour de son point sans parallaxe, et la vue de dessus montre la parallaxe ; la source hugin-nopar, illisible derrière un contrôle anti-robots, est remplacée par la page « No-parallax point » du wiki de PanoTools et par Wikipedia.
2. La ligne 1 de la file est finie : la suivante que rien n'arrête est la ligne 3, en commençant par le boîtier unique APS-C (la ligne 2, le Sujet 40, attend l'essai T21).

Choix de la version 1.0.125 (boîtier unique) :
1. Découpage de la première nouveauté de la ligne 3 en deux versions : la 1.0.125 garde un seul boîtier, le capteur APS-C de l'EOS R50 (le Nikon Z 6 et le Sony A6000 disparaissent comme boîtiers ; la fenêtre « Boîtier de référence » devient « Boîtier simulé », sans choix) et reprend sur ce capteur les exercices et les recettes qui s'appuyaient sur le Z 6 ; la 1.0.126 fera les noms de Canon par défaut et le choix des noms de Nikon ou de Sony. D'ici là, les noms, les cadences et les réglages de départ restent ceux du Z 6, et la fenêtre le dit.
2. Pour garder les cadrages des exercices écrits pour le plein format, les focales passent au cran qui cadre à peu près pareil sur l'APS-C (50 mm du Z 6 → 35 mm, 35 → 24, 24 → 18, 70 → 50, 85 → 50, 135 → 85, 200 → 135) ; les chiffres sont recalculés et mesurés dans le site construit. La recette de SIT-06 passe à 1/1250 s (à 1/1000 s, la traînée du chien dépasse la limite sur ce capteur) ; l'exemple de SIT-05 passe au 70 mm (au 85 mm, le visage de Dennis sort du cadre) ; MAP-08 passe au 18 mm à 1,5 m de Sophia (au 50 mm, l'œil ne sortait de la zone nette qu'au bord des pointillés).

Choix de la version 1.0.126 (noms de Canon) :
1. Découpage : la 1.0.126 affiche les noms du manuel de l'EOS R50 (modes Av et Tv, « Opération AF », « Zone AF », « Sujet à détecter », « Mode d'acquisition », « Max. pour Auto ») et reprend les fiches qui citaient ceux du Z 6 pour le simulateur ; le choix des noms de Nikon ou de Sony vient à la 1.0.127.
2. Le mode d'acquisition prend aussi les cadences de l'EOS R50 avec « 1 rideau élec. » (3, 7,6 et 12 vues par seconde, cadence fixe) et ses retardateurs de 10 et 2 s ; « Max. pour Auto » part de ISO 400, comme sur l'EOS R50. Les exercices de rafale passent à 7,6 vues par seconde, mesurés dans le site construit.
3. Zones : « AF point sélectif » devient « 1 collimateur AF », les zones larges (S) et (L) « Élargir zone AF » et « Élargir zone AF : autour », la zone automatique « AF zone complète » ; TutoPhoto garde la règle du sujet le plus proche, que le manuel de l'EOS R50 ne donne pas pour ces zones, et le dit à l'écran.
4. « Sujet à détecter » et « Détection œil », deux réglages de l'EOS R50, deviennent une liste de quatre choix ; la détection ne compte qu'en AF zone complète, simplification dite à l'écran.
5. Gardés du Z 6, et dits à l'écran : les réglages de départ et la vitesse minimale de l'ISO auto, que le manuel de l'EOS R50 ne décrit pas. Les formes courtes des boutons (« One-Shot · 1 collimateur », « Rafale rapide · 7,6 vps ») sont de TutoPhoto.

Choix de la version 1.0.127 (choix des noms) :
1. Découpage : la 1.0.127 pose le réglage des noms dans la fenêtre « Boîtier simulé » (« Noms des modes et des menus » : Canon, par défaut, ou Nikon), avec les noms du Nikon Z 6 déjà sourcés et affichés jusqu'à la version 1.0.125 ; les noms de Sony passent à la 1.0.128 : l'A6000 n'a que deux rafales pour les trois de l'EOS R50, pas de détection des animaux, et des zones de mise au point qui ne correspondent pas une à une, ce qui demande de relire son manuel.
2. Avec les noms du Z 6, les cadences (3, 7,6 et 12 vues par seconde en Continu L, Continu H et Continu H (étendu)), les délais du retardateur (10 et 2 s), la « Sensibilité maximale » à partir de ISO 400 et la zone couverte par l'autofocus restent ceux de l'EOS R50 : les notes des fenêtres le disent. Le choix est mémorisé sous un champ neuf, « noms » ; l'ancien champ « brand » ne le choisit pas.

Choix de la version 1.0.128 (noms de Sony) :
1. Le manuel de l'A6000 donne trois vitesses de rafale (« Prise de vue en continu : Lo », « Mid », « Hi », environ 2,5, 6 et 11 images par seconde) : elles prennent la place des trois rafales de l'EOS R50, avec ses cadences (3, 7,6 et 12 vues par seconde), dites dans la note.
2. Zones de mise au point : « Spot flexible » pour le collimateur placé, « Zone » (neuf zones de mise au point sur l'A6000) pour la plus grande des deux zones larges de TutoPhoto, « Large » pour la zone automatique ; la petite zone large garde le nom de l'EOS R50, « Élargir zone AF », dit sans équivalent ; « Centre » n'est pas simulé.
3. Détection : « Sourire/Dét. visage », « ON », « OFF » ; « AF sur les yeux », une touche sur l'A6000, devient le choix « ON, avec AF sur les yeux », aussi en AF-C comme sur l'EOS R50 ; « Animaux » garde le nom de l'EOS R50, dit sans équivalent (le manuel de l'A6000 ne décrit pas de détection des animaux).
4. Clignotement : « le sujet est trop lumineux (ou trop sombre) pour les réglages actuels », d'après la page de dépannage du manuel ; « ISO AUTO Minimum » n'est pas proposé (ISO 100).

Choix de la version 1.0.129 (critère d'exposition des défis, D20) :
1. Les trois défis jugent l'exposition : réussie à 1/3 d'IL près de l'exposition correcte (ligne « Exposition » du bulletin), seuil de la méthode SOS de la norme ISO 12232 pour l'exposition automatique (Wikipedia, « Film speed »), appliqué aux réglages du photographe : approximation dite dans la fenêtre « Défis » et dans le critère (« seuil approché »). Dans le parc (12,5 IL, réglages par tiers), seuls les réglages à −0,2 ou +0,2 IL réussissent ; une correction d'exposition voulue fait manquer le critère. Notions à revoir : MES-09, MES-04. Les hautes lumières écrêtées et le bruit ne sont pas jugés : aucune source lue ne donne de seuil.

Choix de la version 1.0.130 (situations jouables, SIT-V2-02) :
1. Découpage des situations jouables, la plus simple d'abord : SIT-V2-02 (version 1.0.130), sans modèle 3D neuf ; puis SIT-28, l'autoportrait au retardateur, qui demande un modèle de photographe sous CC0 ou CC BY (sans modèle convenable, pas de défi, comme le prévoit la spécification) ; puis l'exercice de SIT-V2-06 dans la fiche CMP-07, sans défi. Le bouton « Comparer » de l'écran de revue viendra avec l'une d'elles ou plus tard.
2. Défi SIT-V2-02 simplifié : Sophia au 24 et au 85 mm, son visage à la même taille à 10 % près (focale ÷ distance de son œil, un seul capteur), son œil net sur les deux, et l'exposition commune ; la dernière vue du défi à chaque focale est gardée jusqu'au rechargement ; sans vue gardée à l'autre focale, une étape sans verdict qui donne la distance à prendre ; ensuite, une ligne compare les deux distances.
3. Sophia tient la pose pendant le défi, à 15,5 s de sa boucle (de face, ses deux yeux à la même profondeur), dit dans la fenêtre « Défis ».
4. « Avancer » et « Reculer », sous la vue de dessus, déplacent l'appareil de 10 cm le long de la visée, défi ou non.
5. La zone de déplacement n'est pas étendue vers le groupe : Sophia reste à 1,6 m au plus près, dit dans la fiche ; les distances proches des études (45 cm) ne sont pas à portée.
6. Le titre d'un défi se sépare de son but et de son verdict par « — » (le titre de SIT-V2-02 contient un deux-points), pour les quatre défis.

Choix de la version 1.0.131 (situations jouables, SIT-28) :
1. Le photographe, toi, est Eric Rigged 001 de Renderpeople (Sketchfab, CC BY 4.0, licence vérifiée par l'API de Sketchfab), livré bras écartés : ses bras sont baissés par son squelette au chargement (écart de 8° de la verticale, à l'œil). Il se charge au premier choix du défi, pas avec la scène, et n'apparaît que sur les photos prises au retardateur dans le défi SIT-28 (jamais dans le viseur, ni pour l'autofocus), à sa place devant le banc (x = −3,4 m, z = 7,3 m), tourné vers l'appareil.
2. Défi SIT-28 simplifié : photo prise au retardateur, tes yeux dans le cadre, tes yeux dans la zone nette (avec les deux distances dans le détail), et l'exposition commune ; sans retardateur, tu n'es pas sur la photo et les deux derniers critères sont manqués d'office. Notions à revoir : BOI-12, MAP-08, MAP-04, NET-01.
3. Ni case « Sur trépied », ni nombre de vues et intervalle, ni mise au point déplacée à l'appui, ni zone vivante pour le compte : pendant le compte, dans le défi, l'appareil est laissé seul (réglages grisés, viseur et carte figés) ; la mise au point se fait à la fin du compte, sans le photographe, ce qui revient à la faire à l'appui puisque l'appareil n'a pas bougé (seuls les sujets en mouvement ont avancé). Dit dans la fenêtre « Défis » et dans la fiche.
4. La vue de dessus montre ta place en cercle pointillé dans le défi SIT-28, vert quand tes yeux, tourné vers l'appareil, y seraient nets ; la loupe d'une vue du défi remet le photographe à sa place.

Choix de la version 1.0.132 (situations jouables, SIT-V2-06) :
1. L'exercice du parc de SIT-V2-06 va dans la fiche CMP-07, sans défi, comme le prévoyait la spécification ; il ne touche pas au simulateur : l'inclinaison n'est écrite ni dans la légende des photos ni dans la note de la vue de dessus (choix 15 de la spécification non retenu), et la phrase sur la hauteur fixe va dans la fiche, pas dans « Lecture et limites ». L'exercice se lit dans le cadre (l'horizon, ce qu'on voit du banc), et les angles cités sont mesurés ou calculés par TutoPhoto.
2. L'exercice se fait sur le banc, immobile (plongée de près, à environ 2,75 m, puis à hauteur de loin, à environ 14 m), et sur les arbres de la photo à 360° (contre-plongée au 18 puis au 50 mm), plutôt que sur le chien : de près, le groupe le cache et il traverse le cadre en une demi-seconde ; la fiche dit seulement qu'il est toujours vu d'au-dessus, de 13° à 3° sous l'horizontale selon la distance (calcul).
3. La fiche SIT-V2-06 n'a que sa recette pour le terrain ; le parc ne la nomme pas dans le champ `situations` de sa scène, faute de défi.

Choix de la version 1.0.133 (situations jouables, bouton « Comparer ») :
1. « Comparer » reste utile : dans le site construit, après la photo au 24 mm du défi SIT-V2-02, celle au 85 mm n'était plus visible nulle part, alors que la différence de fond entre les deux est ce que le défi fait voir. Le bouton, à état, vient dans la barre collée en bas de l'écran de revue, à côté de « Revenir au viseur », toujours visible sur un téléphone (la barre de la série, que prévoyait la spécification, tombe sous le bulletin), dans ce défi seulement : il montre la dernière vue du défi à l'autre focale, avec sa légende (« Photo à comparer · … », sans son rang de rafale) et son bulletin d'alors, puis revient ; « Enregistrer la photo » enregistre la photo montrée.
2. La vue gardée garde la place de l'appareil, que sa loupe reprend le temps du calcul ; le photographe et la pose de Sophia, déjà repris, ne changent pas.
3. Hors défi, pas de « Comparer » : l'exercice d'OPT-06, au 105 et au 24 mm, fait enregistrer les deux photos.

Choix de la version 1.0.135 (alerte des zones sous-exposées, MES-07) :
1. Zone sous-exposée : pixel dont au moins une couche vaut 0 (le noir complet), pendant du seuil 255 des hautes lumières ; le guide du Sony A7 III ne donne pas de seuil, et l'écran dit que c'est une approximation.
2. L'alerte est dans l'affichage « histogrammes » : les zones surexposées y clignotent désormais en noir et les zones au noir complet en blanc, au rythme des hautes lumières ; un pixel des deux sortes est en noir ; « hautes lumières » ne change pas.
3. Avec la loupe, zones et parts portent sur la fenêtre recalculée, comme les histogrammes et les hautes lumières d'aujourd'hui, plutôt que sur la photo entière recadrée que prévoyait la spécification : un seul comportement pour tout l'écran de revue.
4. Une deuxième ligne sous la part des pixels à 255 donne la part au noir complet, puis la source (guide du Sony A7 III, montré avec l'EOS R50) et l'approximation du seuil.
