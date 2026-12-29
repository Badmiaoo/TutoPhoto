# Ce que fait le site

Documentation fonctionnelle : ce que TutoPhoto offre au débutant à la version 1.0.135, vérifié dans le site construit et dans le code. Comment c'est fait : `docs/architecture.md`.

## Accueil

L'accueil (https://badmiaoo.github.io/TutoPhoto/) a trois entrées :
- **Je suis en situation** : 7 fiches de situation (SIT-01, SIT-05, SIT-06, SIT-13, SIT-28, SIT-V2-02, SIT-V2-06), chacune avec sa recette de réglages, ses raisons et un plan B.
- **Je m'entraîne** : le simulateur, qui télécharge la scène 3D (36 Mio), et un bouton « Télécharger les ressources du simulateur » qui mesure le réseau.
- **J'apprends** : 173 fiches de notions, rangées par domaine. Une fiche a une explication et un exercice, sourcés ; une section « Simulateur » quand le simulateur aide.

Aucune fiche n'est encore relue par Julien : chacune dit « pas encore relue » sous son titre, et l'accueil la marque « en relecture ». Sur un téléphone tenu droit, le bouton d'une fiche (« Jouer le défi », « Faire l'activité » ou « Ouvrir le simulateur ») reste visible en bas de l'écran. Le pied de l'accueil donne la version du site.

## Simulateur

Un viseur dans une scène de parc : un fond photographié à 360°, des personnages et un chien en 3D. Un seul boîtier, un hybride à capteur APS-C, celui du Canon EOS R50, et un objectif virtuel de 18 à 200 mm ouvrant à f/1.4.

- **Molettes** : ouverture, vitesse (de 30 s à 1/4000 s), ISO, focale, par des boutons − et +.
- **Boîtier simulé** : les noms des modes et des menus de Canon (par défaut), de Nikon (Z 6) ou de Sony (A6000) ; seuls les noms changent. « Tout remettre au départ », dans la même fenêtre, remet le simulateur comme à la première visite, sauf ces noms et les photos déjà prises ; touché pendant le compte du retardateur, il l'arrête, sans photo.
- **Exposition** : modes M, Av et Tv, correction d'exposition, ISO auto ; un indicateur d'exposition.
- **Mise au point** : One-Shot ou Servo ; 1 collimateur, Élargir zone AF, Élargir zone AF : autour, AF zone complète ; détection des personnes (avec ou sans l'œil) ou des animaux. Toucher le viseur choisit le point.
- **Mode d'acquisition** : vue par vue, trois rafales, retardateur.
- **Aperçu dans le viseur** : un interrupteur général et quatre effets (luminosité, bruit, profondeur de champ approchée, indicateur d'équilibre), et une grille de cadrage (tiers, seize cases, vingt-quatre cases, tiers et diagonales).
- **Indicateur d'équilibre** : un triangle qui dit ce que les réglages font au point visé : zone nette, bougé attendu à main levée (moyenne d'après la norme CIPA, approximation dite à l'écran) et traînée d'un sujet qui bouge, bruit.
- **Vue de dessus** : la zone nette sur une carte ; on y déplace l'appareil, « Avancer » et « Reculer » de 10 cm, « Retour au départ » (sa place et sa direction, pas les réglages) ; la case « Sur trépied » (décochée au départ, non mémorisée). Sur petit écran, la déplier replie l'indicateur d'équilibre, et inversement.
- **Loupe** du viseur, jusqu'à 100 %.
- **Déclencher** calcule la photo, à main levée avec le bougé d'une main moyenne (norme CIPA, approximation dite à l'écran), sur trépied sans bougé. L'écran de revue la montre avec son bulletin (exposition, zone nette, bruit, flou de bougé au point visé, traînée des sujets, notions à revoir), une loupe à 100 %, « Infos » (photo seule ; histogrammes, avec les zones surexposées qui clignotent en noir et les zones au noir complet en blanc ; hautes lumières) et « Enregistrer la photo ».
- **Défis** (fenêtre « Défis ») : SIT-01 (le regard de Sophia net, le fond flou), SIT-05 (le groupe net), SIT-06 (le chien dans le cadre, net et figé), SIT-V2-02 (Sophia au 24 et au 85 mm, à la même taille, l'œil net ; « Comparer » montre la photo prise à l'autre focale), SIT-28 (autoportrait au retardateur). Chaque défi juge aussi l'exposition, à 1/3 d'IL près, et les trois premiers le bougé de la main (« photo sans bougé », toujours réussi sur trépied), deux approximations que l'écran dit. Le bouton de l'en-tête porte un nom court du défi choisi (« Défi portrait », « Défi groupe », « Défi chien », « Défi distance », « Défi selfie ») ; à la souris, l'infobulle donne l'identifiant et le titre.
- **Crédits** : auteurs et licences des modèles, version du site, lien vers la page des licences.
- Le simulateur garde certains réglages d'une visite à l'autre (mode, mise au point, déclenchement, aperçu, noms, défi), pas les molettes ; « Tout remettre au départ » les efface, sauf les noms.

Ce que le simulateur dit ne pas simuler : le flash, le mode P, les poses longues (BULB), le choix du mode de mesure (toute la scène vaut 12,5 IL, une approximation), la diffraction. Il n'a ni stabilisation, ni balance des blancs.

## Activité

LUM-02 (lumière dure ou douce) : un schéma en 2D d'une source, d'un objet et de son ombre, avec deux questions, ouvert depuis sa fiche.

## Ce qui n'est pas vérifié

Les essais de Claude tournent dans Chromium, en rendu logiciel, sur des écrans émulés. Sur un vrai téléphone, rien n'est vérifié par Claude ; sur un iPhone, le simulateur s'arrête parfois au chargement (essai T29, `docs/tests-a-faire-faire.md`).
