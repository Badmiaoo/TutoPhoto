# Spécification : bougé de la main (MVT-02, MVT-03, MVT-04, MVT-12, BOI-15)

Réduite le 12 décembre 2026 (version 1.0.134) à ce que la mise en œuvre demande, d'après la spécification de la version 0.4.27 et son dossier de sources (version 0.4.25), relus à la source ; textes complets, avec les citations, les adresses (section 7 du dossier) et le détail des calculs : `git show 1a7a001:docs/specifications/bouge-main.md` et `git show 1a7a001:docs/dossiers/bouge-main.md`. Ces textes visaient trois boîtiers ; ici, le seul boîtier simulé, l'EOS R50 (capteur de 22,3 mm de grand côté, `app/src/camera/bodies.ts`). Choix de la mise en œuvre : posés à Julien (`docs/STATE.md`, « Ce qui attend Julien »), réponses dans `docs/historique.md`. **Fait à la version 1.1.0** : le modèle, la photo, la graine, la case « Sur trépied », la légende, la ligne du bulletin, la fiche MVT-02 ; sans stabilisation (première voie de la section « Stabilisation ») ; la rotation de chaque rendu est mise dans la projection gelée de la photo plutôt que dans `rotationQuaternion`, ce qui laisse l'orientation du viseur intacte. **Fait à la version 1.4.0** : le critère « Photo sans bougé » des défis SIT-01, SIT-05 et SIT-06, et les sections « Défi » de leurs fiches. **Fait à la version 1.5.0** : la ligne de la vitesse de l'indicateur d'équilibre. **Reste** : rien, hormis la stabilisation si elle est un jour retenue.

## Périmètre

Le débutant, à main levée, voit ses photos se brouiller quand la pose s'allonge ou que la focale monte ; il lit dans le bulletin le flou de bougé de chaque photo, à côté de la traînée des sujets ; il cherche la vitesse la plus lente qu'il tient au 200 mm ; il pose l'appareil sur un trépied. Non simulés, faute de source ou parce que c'est une autre notion : la translation de l'appareil, la posture et la respiration (MVT-03 : la fiche explique les consignes des manuels sans en simuler l'effet), le filé, le monopode et les appuis, les vibrations de l'obturateur, un viseur qui tremble, la différence d'une personne à l'autre.

## Sources (résumé du dossier)

- **Norme CIPA DC-X011-2024** (brouillon public) : angles moyens de lacet et tangage composés (figure 4-5-1c) et de roulis (figure 4-5-1d), par vitesse de 1/2000 s à 30 s, pour la forme d'onde WB-H (critère I, masse totale de 600 g ou plus) ; flou théorique = focale équivalente × tan θ ; seuil du flou de 20 µm sur un 24 × 36 (63 µm dans les éditions de 2012 et 2015). La forme d'onde elle-même n'est pas publique.
- **EOS R50** : « Le mouvement de l'appareil photo au moment de l'exposition en prise de vue à main levée s'appelle un flou de bougé. » ; la stabilisation est dans l'objectif (« Stabilisateur d'image », « Mode Stabilisé », « Act. », « Désac. ») ; son gain : je ne sais pas (aucune page d'objectif lue pour l'EOS R50).
- **Canon Asie** : environ 5 IL pour le RF24-105mm f/4L IS USM ; « The conditions created by the vibratory apparatus differ from actual camera shake ».
- **Nikon School** : la règle « 1/focale » ; « VR does nothing to stop your subject's movement ».
- **Joshi et al. (2010)** : la translation ne compte, dans les cas courants, que pour des objets à moins d'un mètre.

## Modèle

- **Trois rotations** (lacet, tangage, roulis), autour de la pupille de l'objectif ; pas de translation (aucun sujet du parc à moins de 1,5 m de l'appareil).
- **Amplitude** : les angles du critère I, aux vitesses réelles de la norme (2^(−k/3) s aux crans entiers, celles de TutoPhoto). La norme choisit le critère d'après la masse avec l'objectif (4-2-6) : I à partir de 600 g (EOS R50 et zoom 55-210 mm, environ 645 g), III de 400 à 600 g (avec le 18-45 mm, environ 505 g ; masses : OPT-15). Le critère I pour tous les objectifs est un choix de TutoPhoto, confirmé par Julien (`docs/historique.md`). Rapporté au critère I, le III donne en lacet et tangage 1,00 à 1/250 et 1/60 s, 1,12 à 1/8 s, 1,20 à 1 s et 2,09 à 30 s (calcul sur la table du dossier, section 3.1). Lacet et tangage de même amplitude (choix non sourcé : le brouillon ne les donne que composés).
- **Chemin** : sur chaque axe, une somme de 23 sinusoïdes, θ(τ) = Σ a_k cos(2π f_k τ + φ_k), f_k = 2^(k/2) Hz pour k de −12 à 10, phases tirées pour chaque prise ; amplitudes ajustées pour que la moyenne de l'étendue retrouve la table du critère I (table des a_k : section 3.4 de la spécification de la version 0.4.27). Forme, fréquences et phases sont des choix de TutoPhoto ; seuls les angles moyens viennent de la norme.
- **Angle d'une pose** : l'étendue du chemin pendant la pose (écart entre le plus grand et le plus petit angle), lacet et tangage composés en racine de la somme des carrés. Choix non sourcé : le brouillon ne dit pas comment il compte l'angle d'une pose (3-1-17). Ce choix retrouve la règle de la norme sur le flou d'un bord de sa mire (4-2-8) aux poses courtes, à 5 % près jusqu'à 0,5 s environ ; si la norme compte son angle comme ce bord, le bougé simulé est trop petit aux poses longues, d'environ 1,08 fois à 1 s jusqu'à 1,7 fois à 30 s.
- **Photo** : chaque rendu tourne l'appareil de l'angle du chemin à son instant, dans le repère de l'appareil (`rotationQuaternion`) ; `takePhoto` remet `rotationQuaternion` et `upVector` et force `getViewMatrix(true)` dans son `finally`. La place de l'œil sur le disque d'ouverture suit l'appareil tourné. Chaque vue part du cadrage du viseur.
- **Graine** : tirée à l'appui (au premier appui d'une rafale, à la fin du compte du retardateur), à main levée seulement ; phases par mulberry32 ; une rafale suit un seul chemin ; la loupe de l'écran de revue reprend la graine de sa vue. L'accès de la routine peut poser la graine.
- **Seuil** : d / 1500 (1,2 px de la photo), la limite de la zone nette et de la traînée, pour le bulletin et les défis ; le seuil de 20 µm (0,83 px) pour la couleur de l'indicateur.
- **Coût** : `plannedSamples` reçoit le plus grand écart local du bougé ; 16 rendus aux réglages de départ ; jusqu'à 256 rendus aux poses longues à main levée (au 200 mm dès 2 s) ; au-delà de 4 px d'écart local, un lissage d'au moins la moitié de cet écart, 12 px au plus.

Chiffres pour l'EOS R50 (calculs de la version 0.4.27, flou moyen de lacet et tangage au centre, en pixels de la photo) :

| Vitesse | 18 mm | 50 mm | 200 mm |
| --- | --- | --- | --- |
| 1/1000 s | 0,03 | 0,08 | 0,33 |
| 1/250 s | 0,10 | 0,28 | 1,13 |
| 1/60 s | 0,39 | 1,07 | 4,30 |
| 1/15 s | 1,31 | 3,65 | 14,60 |
| 1/8 s | 2,10 | 5,83 | 23,34 |
| 1 s | 7,84 | 21,78 | 87,11 |

Vitesse où le flou moyen atteint 1,2 px : 1/18, 1/59 et 1/245 s à 18, 50 et 200 mm (1/focale équivalente : 1/29, 1/81, 1/323 s). Au 200 mm, part des photos au-delà de 1,2 px : 4 % à 1/500 s, 15 % à 1/400 s, 30 % à 1/320 s, 47 % à 1/250 s, 83 % à 1/125 s. Aux réglages de départ (50 mm, f/8, 1/100 s), 0,75 px en moyenne et 12 % des photos au-delà de la limite.

## Stabilisation (à trancher à la mise en œuvre)

L'EOS R50 n'a de stabilisation qu'avec un objectif stabilisé, et l'objectif virtuel de TutoPhoto n'en a pas. Deux voies, à faire choisir par Julien : pas de stabilisation (MVT-04 et BOI-15 sans section « Simulateur ») ; ou un objectif virtuel stabilisé, « Act. » ou « Désac. », avec un gain de 5 IL repris de Canon Asie pour un autre objectif, dit à l'écran comme une approximation. Si un gain G est retenu : le chemin stabilisé d'une pose T est celui d'une pose T / 2^G sans stabilisation (compression du temps, qui retrouve la définition de la norme : G IL à tout seuil) ; une vue de rafale parcourt θ(τ_i + s × T / 2^G) − θ(τ_i).

## Interface

- **Tenue** : une case « Sur trépied » dans la vue de dessus, décochée au départ, non mémorisée, avec la phrase : ce n'est pas un réglage du boîtier ; sur trépied, l'appareil ne bouge pas, et ni le vent, ni l'appui sur le déclencheur, ni les vibrations de l'obturateur ne sont simulés.
- **Légende** : « à main levée » ou « sur trépied » après le boîtier.
- **Bulletin** : une ligne après celle du bruit : « Flou de bougé au point visé : 0,5 px, sous le flou acceptable (limite 1,2 px) ; en moyenne 0,7 px au centre à ces réglages » ; sur trépied, « aucun ». Au-delà de la limite, la ligne ouvre la fiche MVT-02. Le bougé et la traînée des sujets restent séparés.
- **Défis** : un critère « Photo sans bougé » aux points jugés (le portrait, le groupe, le sujet qui court), toujours rempli sur trépied ; les fiches des situations le nomment.
- **Indicateur d'équilibre** : la ligne de la vitesse donne le bougé attendu au centre, en mots ; le sommet « vitesse » vert sous 0,83 px, orange au-delà, rouge au-delà de 1,2 px ; la note dit d'où vient le bougé attendu.
- **Viseur** : il ne tremble pas (choix non sourcé, comme le viseur sans flou de mouvement).

## Code

`app/src/camera/shake.ts` (nouveau, sans rendu, testé : table, interpolation, chemin, graine, fenêtre d'une vue, étendue) ; `optics.ts` (`plannedSamples`, lissage) ; `photo.ts` (rotation par rendu, remise dans `finally`, `PhotoReplay`) ; `settings.ts` (réglage `support`, non mémorisé ; la stabilisation si elle est retenue) ; `ui/shutter.ts` (graine, fenêtre de chaque vue, légende, loupe) ; `routineAccess.ts` (graine) ; `bulletin.ts` (flou de bougé, critère) ; `ui/challenges.ts` (ligne, bouton de fiche) ; `ui/balance.ts` ; `ui/topView.ts`, `index.html`, `texts.ts`, `style.css` ; `app/tests/shake.test.ts` ; `scripts/test_app.cjs`, `scripts/compare_builds.cjs`. Fiches : MVT-02 (section « Simulateur ») ; MVT-01 et BOI-07, qui disent aujourd'hui le bougé non simulé ; les sections « Défi » de SIT-01, SIT-05, SIT-06.

## Essais

- Tests rapides : même graine, mêmes phases ; moyenne de l'étendue sur 4000 tirages rapportée à la table, entre 0,92 et 1,08 de 1/125 s à 30 s (lacet et tangage), entre 0,80 et 1,25 (roulis).
- Routine : la ligne du bougé aux réglages de départ ; au 200 mm à 1/8 s, l'indicateur à 23,3 px et le bulletin « au-delà » ; sur trépied, « aucun » ; deux vues d'une rafale au bougé différent ; la matrice de vue rétablie après une photo et une loupe ; le flou mesuré sur un bord net de la photo cohérent avec le chemin de la graine.
- Comparaison de deux constructions : sur trépied, photos et pixels du viseur identiques à `main`.
- Sur téléphone (à ajouter à `docs/tests-a-faire-faire.md`) : durée d'une photo à main levée au 200 mm à 4 s ; lisibilité de la ligne de la vitesse.
