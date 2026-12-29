// Textes de l'interface du simulateur, en français, chaque texte sous une clé stable : la table messages, avec les noms
// du manuel du Canon EOS R50, affichés par défaut ; et, depuis la version 1.0.127, la table nikonNames, qui remplace les
// noms des modes et des menus par ceux du manuel du Nikon Z 6 quand ils sont choisis dans la fenêtre « Boîtier simulé »
// (camera/settings.ts, réglage names ; règle de Julien du 5 décembre 2026) ; depuis la version 1.0.128, la table
// sonyNames, avec ceux du manuel du Sony A6000. Seuls les noms changent : les notes des tables Nikon et Sony disent que
// les cadences, les délais du retardateur et le comportement restent ceux de l'EOS R50.

import type { NameBrand } from "./camera/settings";
import { simulatorSpaces } from "./frenchSpaces";

const messages = {
  subtitle: "Simulateur photo : la scène de parc, en construction",
  home: "Accueil",
  ficheOpen: "Fiche",
  // Nom accessible de chacun des trois boutons « Fiche » de la fenêtre « Défis » (constat INT-19 de l'audit, point 7,
  // version 0.4.7) : le texte affiché, puis l'identifiant de la situation.
  ficheOpenNamed: "Fiche {id}",
  fichePage: "Ouvrir la page de la fiche",
  ficheUnavailable: "fiche indisponible.",
  licences: "Licences",
  credits: "Crédits",
  creditsTitle: "Crédits",
  creditsIntro: "Les éléments de la scène, leurs auteurs et leurs licences, puis le code de tiers du simulateur.",
  // Code de tiers du simulateur, sous la liste des crédits de la scène (version 0.4.14, décision D13 ; constats PHY-19
  // et LIC-08 de l'audit). Les mentions et les textes des licences sont sur la page des licences (docs/licences.md).
  creditsCode:
    "Code de tiers : Babylon.js (Apache-2.0) ; la boucle du flou du viseur, reprise de l'exemple 45-bokeh de bgfx (Copyright 2021 elven cache ; licence BSD à 2 clauses de bgfx) ; la fonction de préchargement de Vite et deux fonctions d'assemblage de Rolldown, que la construction ajoute (MIT). Mentions et textes des licences :",
  creditsCodeLink: "page des licences",
  by: "par",
  changes: "Modifications :",
  siteVersion: "Version du site : {version}",
  close: "Fermer",
  aperture: "Ouverture",
  shutter: "Vitesse",
  iso: "ISO",
  focal: "Focale",
  decrease: "moins",
  increase: "plus",
  // Effet de chaque bouton de molette, dans son nom accessible et son infobulle (constat INT-16 de l'audit, version
  // 0.4.7) : « + » augmente le nombre f, ce qui ferme le diaphragme, la vitesse, ce qui raccourcit la pose (issue #275 ;
  // il l'allongeait avant), l'ISO et la focale ; « Ouverture : plus » seul disait l'inverse. Les signes sont des
  // symboles, pas des textes affichés au sens du critère « Label in Name » [wcag-22-label-in-name-understanding] : le
  // nom dit l'effet, après le mot du signe, gardé pour qui le prononce. Ouvertures, vitesses et
  // ISO vont par tiers de cran (camera/exposure.ts) ; les focales suivent la liste de l'objectif virtuel.
  apertureDecrease: "ouvrir d'un tiers de cran (nombre f plus petit)",
  apertureIncrease: "fermer d'un tiers de cran (nombre f plus grand)",
  shutterDecrease: "plus lente d'un tiers de cran (pose plus longue)",
  shutterIncrease: "plus rapide d'un tiers de cran (pose plus courte)",
  isoDecrease: "sensibilité plus basse d'un tiers de cran",
  isoIncrease: "sensibilité plus élevée d'un tiers de cran",
  // Avec l'ISO auto, les boutons changent la valeur choisie, que l'appareil peut ne pas retenir : en M, il règle la
  // sensibilité sans en partir ; elle ne compte que comme plafond, quand elle dépasse la sensibilité maximale
  // (camera/exposureModes.ts, resolveExposure ; relecture de la version 0.4.7, R1 ; contrôle final, F3).
  isoDecreaseAuto: "valeur choisie plus basse d'un tiers de cran",
  isoIncreaseAuto: "valeur choisie plus élevée d'un tiers de cran",
  focalDecrease: "focale plus courte",
  focalIncrease: "focale plus longue",
  meterUnit: "IL",
  // Dans la fenêtre « Exposition » et l'infobulle du bouton de l'indicateur (constat INT-09 de l'audit, version 0.4.7).
  meterHelp: "Indicateur d'exposition : 0 pour une exposition correcte, plus pour une photo plus claire, moins pour une photo plus sombre.",
  bodyTitle: "Boîtier simulé",
  // Choix des noms affichés : ceux de Canon par défaut, ceux de Nikon (version 1.0.127) ou de Sony (version 1.0.128) au
  // choix (règle de Julien du 5 décembre 2026).
  namesLegend: "Noms des modes et des menus",
  namesCanon: "Canon, ceux du manuel de l'EOS\u00a0R50",
  namesNikon: "Nikon, ceux du manuel du Z\u00a06",
  namesSony: "Sony, ceux du manuel de l'A6000",
  namesNote:
    "Seuls les noms changent : le capteur, les cadences de la rafale, les délais du retardateur, la zone couverte par l'autofocus et le comportement restent ceux de l'EOS\u00a0R50 dans TutoPhoto. Les noms des trois grandes marques sont comparés dans la fiche BOI-27.",
  // Bouton de la même fenêtre qui remet tout au départ (issue #274, start.ts), sa note, et ce qu'il répond.
  startReset: "Tout remettre au départ",
  startResetNote:
    "Remet le simulateur comme à la première visite : les réglages, l'aperçu, la mise au point, la place et la direction de l'appareil ; le défi en cours est quitté. Les noms choisis plus haut et les photos déjà prises restent.",
  startResetDone: "C'est fait : tout est revenu au départ.",
  startResetBusy: "Pas pendant une photo en cours : attends qu'elle s'affiche, puis touche de nouveau ce bouton.",
  // Dans la note du capteur de la fenêtre « Boîtier simulé » : « Canon EOS R50, APS-C de 22,3 × 14,9 mm ».
  // Trait d'union insécable (\u2011) dans « APS-C » : « APS- » puis « C » se coupaient (iPhone SE émulé).
  apsc: "APS\u2011C",
  sensor: "Capteur",
  // Un seul boîtier simulé, avec le capteur APS-C du Canon EOS R50 (règle de Julien du 5 décembre 2026, version
  // 1.0.125 ; camera/bodies.ts : taille et définition du capteur, capacité des photosites et bruit de lecture,
  // couverture de l'autofocus). Depuis la version 1.0.126, les noms des modes et des menus et les cadences de la rafale
  // sont ceux de son manuel (data/sources.yaml, entrées canon-eos-r50-…) ; les réglages de départ et la vitesse
  // minimale de l'ISO auto, que ce manuel ne décrit pas, restent ceux du Nikon Z 6 (décision D3 de Julien, 15 novembre
  // 2026, docs/historique.md ; git show e3ed4f6:docs/propositions.md, version 1.0.126). Espaces insécables (\u00a0) dans « Z 6 » et
  // « EOS R50 », pour qu'ils ne se coupent pas en fin de ligne.
  bodyNote:
    "TutoPhoto simule un seul boîtier, un hybride à capteur APS\u2011C, celui du Canon EOS\u00a0R50 : taille et définition du capteur, bruit, zone couverte par l'autofocus, noms des modes et des menus, cadences de la rafale. Les réglages de départ, et la vitesse minimale de l'ISO auto, que le manuel de l'EOS\u00a0R50 ne décrit pas, viennent du manuel du Nikon Z\u00a06. Ce que TutoPhoto simplifie est dit dans chaque fenêtre.",
  shutterButton: "Déclencher",
  computing: "Calcul de la photo…",
  computingLoupe: "Calcul de la loupe…",
  reviewBack: "Revenir au viseur",
  save: "Enregistrer la photo",
  focusHint: "AF Servo : touche le viseur pour choisir le point de mise au point ; la mise au point le suit.",
  renders: "rendus",
  computedIn: "calculée en",
  focusedAt: "mise au point à",
  focusLockedAt: "mise au point verrouillée à",
  lockedAt: "verrouillée à",
  afTitle: "Mise au point",
  // Noms du manuel de l'EOS R50 [canon-eos-r50-af-operation-fr], [canon-eos-r50-af-area-fr] (version 1.0.126 ; ceux
  // du Nikon Z 6 avant). Les formes courtes (« One-Shot », « Servo », « 1 collimateur »…), pour le bouton et la pastille
  // du viseur, sont de TutoPhoto ; le manuel écrit aussi « AF One-Shot ».
  afMode: "Opération AF",
  afSingle: "Autofocus One-Shot",
  afContinuous: "AF Servo",
  afSingleShort: "One-Shot",
  afContinuousShort: "Servo",
  // Nom accessible du bouton de la mise au point : le texte affiché (« One-Shot · 1 collimateur »), puis ce qu'il ouvre et les
  // réglages en toutes lettres (constat INT-15 de l'audit, version 0.4.7 ; critère « Label in Name » du WCAG 2.2,
  // [wcag-22-label-in-name]).
  afButtonName: "mise au point, {mode}, {area}",
  afSingleName: "Autofocus One-Shot",
  afContinuousName: "AF Servo",
  areaMode: "Zone AF",
  areaPoint: "1 collimateur AF",
  areaWideS: "Élargir zone AF",
  areaWideL: "Élargir zone AF : autour",
  areaPointShort: "1 collimateur",
  areaWideSShort: "Élargir",
  areaWideLShort: "Élargir autour",
  areaAuto: "AF zone complète",
  areaAutoShort: "Zone complète",
  // « Sujet à détecter » et « Détection œil » sont deux réglages de l'EOS R50 [canon-eos-r50-af-area-fr] ; TutoPhoto
  // les réunit dans une liste. Non simulés : « Auto » et « Véhicules ».
  detectionLegend: "Sujet à détecter",
  detFaceEye: "Personnes, avec la détection œil",
  detFace: "Personnes, sans la détection œil",
  detAnimal: "Animaux",
  detOff: "Aucun",
  targetEye: "œil",
  targetFace: "visage",
  targetNearest: "sujet le plus proche",
  targetPoint: "point touché",
  afHelp:
    "Autofocus One-Shot : toucher le viseur fait le point et verrouille la distance jusqu'au toucher suivant. AF Servo : la mise au point suit le point choisi jusqu'au déclenchement. Avec « Élargir zone AF », TutoPhoto fait le point sur le sujet le plus proche dans la zone ; le manuel de l'EOS\u00a0R50 ne dit pas comment l'appareil y choisit, et ne donne pas la taille des zones, choisie pour TutoPhoto. En AF zone complète, l'appareil fait le point sur un œil ou un visage détecté, celui que tu touches, puis le suit ; sans visage, sur le sujet le plus proche, jusqu'à ce qu'un visage entre dans le cadre. Si aucun visage n'est détecté quand tu touches un sujet, l'appareil le garde tant que l'endroit touché est dans le cadre et qu'aucun visage n'y arrive ; sinon, il prend le visage détecté le plus proche du point touché. En AF One-Shot et en AF zone complète, le repère reste à l'endroit où la mise au point a été faite quand tu recadres : c'est une approximation de TutoPhoto. La distance ne change plus : si ton sujet bouge ou si tu te déplaces, touche de nouveau le viseur. Simplifications de TutoPhoto : le sujet à détecter ne compte qu'en AF zone complète, les seuils de détection sont choisis pour TutoPhoto, « Aucun » vise le sujet le plus proche, un sujet touché sans visage n'est pas suivi s'il se déplace, et ce qui passe devant l'endroit touché prend la mise au point. Noms du manuel de l'EOS\u00a0R50.",
  focusHintSingle: "One-Shot : touche le viseur pour faire le point ; la distance reste verrouillée jusqu'au toucher suivant.",
  photoError: "La photo n'a pas pu être calculée.",
  loupeError: "La loupe n'a pas pu être calculée ; ta photo n'est pas perdue : « Photo entière » la remontre.",
  photoContextLost: "L'affichage 3D est interrompu ; attends qu'il reprenne, ou recharge la page.",
  photoNotReadyFile:
    "La scène n'est pas prête, et un de ses fichiers n'a pas été reçu (message en haut du viseur) ; recharge la page.",
  photoNotReady: "La scène n'est pas encore prête ; réessaie dans un moment, ou recharge la page.",
  photoUnknown: "TutoPhoto ne reconnaît pas la cause ; réessaie, et si l'échec revient, recharge la page.",
  previewButton: "Aperçu",
  previewTitle: "Aperçu dans le viseur",
  previewAll: "Aperçu des réglages",
  previewBrightness: "Luminosité (exposition)",
  previewNoise: "Bruit numérique",
  // Noms français des réglages des trois boîtiers du simulateur (data/sources.yaml) : Z 6, lu le 20 novembre 2026,
  // https://onlinemanual.nikonimglib.com/z7_z6/fr/09_menu_guide_05_d08.html ; EOS R50, lu le 6 décembre 2026,
  // https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0380.html ; A6000, lu le 24 décembre 2026,
  // https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000226975.html
  previewNote:
    "Coupé, le viseur reste correctement exposé, sans bruit et net partout, quels que soient les réglages : il faut lire l'indicateur d'exposition et anticiper. L'EOS\u00a0R50 (« Afficher simulation »), le Sony A6000 (« Affichage Live View ») et le Nikon Z 6 (réglage d8, « Appliquer réglages à visée écran ») proposent ce choix pour la luminosité. La photo garde toujours tous les effets. Le bruit montré est une approximation : un tirage au hasard, calculé d'après des mesures du capteur de l'EOS\u00a0R50, dont certaines comptent déjà une réduction du bruit ; celle que règle l'appareil n'est pas ajoutée. La profondeur de champ du viseur est approchée : devant un sujet net, un premier plan flou y reste presque opaque jusqu'à son bord, alors que la photo laisse voir au travers, et les très grands flous y sont plus petits que sur la photo.",
  // Approximations of the 360° backdrop (issue #317). The sky ratio is a calculation of TutoPhoto on the two Poly Haven
  // files (docs/camera-physique.md, « Exposition », « Ciel »).
  backdropNote:
    "Le fond du parc est une photo à 360°, pas un décor en 3D. Approximations de TutoPhoto : tout ce qu'elle montre, sol compris, est placé à 500\u00a0m, donc plus flou qu'en vrai sur tes photos quand tu fais le point sur un sujet proche à grande ouverture ; on la suppose prise à 1,6\u00a0m du sol, faute de valeur publiée ; son ciel est jusqu'à environ 7 fois moins lumineux qu'en vrai.",
  previewOff: "Aperçu coupé",
  previewBrightnessShort: "luminosité",
  previewNoiseShort: "bruit",
  previewDepthOfField: "Profondeur de champ (approchée)",
  previewDepthOfFieldShort: "profondeur de champ",
  previewBalance: "Indicateur d'équilibre",
  previewBalanceShort: "indicateur",
  gridLegend: "Grille de cadrage",
  gridNone: "Aucune",
  gridThirds: "Tiers (3 × 3)",
  gridSixteen: "Seize cases (4 × 4)",
  gridTwentyFour: "Vingt-quatre cases (6 × 4)",
  gridThirdsDiagonals: "Tiers et diagonales",
  // Sources of the grids: camera/viewfinder.ts, GRIDS.
  gridNote:
    "La grille aide à cadrer ; TutoPhoto ne la dessine pas sur la photo. Les grilles sont les mêmes quels que soient les noms affichés. Tiers : « 3x3 » de l'EOS\u00a0R50 et « Grille règle des tiers » du Sony A6000. Vingt-quatre cases, et tiers et diagonales : « 6x4 » et « 3x3+diag » de l'EOS\u00a0R50, dont le manuel montre les icônes sans décrire le tracé ; celui de TutoPhoto, déduit de ces noms et de ces icônes, est une approximation. Le manuel du Nikon Z 6 dit seulement qu'un quadrillage s'affiche, sans le décrire. Seize cases : les pages lues de ces trois manuels ne décrivent pas cette grille ; c'est une approximation de TutoPhoto.",
  // Noms du manuel de l'EOS R50 [canon-eos-r50-drive-fr] (version 1.0.126 ; ceux du Nikon Z 6 avant). Les formes
  // courtes, pour le bouton, sont de TutoPhoto (le boîtier montre des icônes).
  releaseTitle: "Mode d'acquisition",
  releaseSingle: "Vue par vue",
  releaseCL: "Prise de vue en rafale à faible vitesse",
  releaseCH: "Prise de vue en continu à vitesse élevée",
  releaseCHX: "Prise de vue en continu à vitesse élevée +",
  releaseCLShort: "Rafale lente",
  releaseCHShort: "Rafale rapide",
  releaseCHXShort: "Rafale rapide +",
  releaseTimer: "Retardateur",
  releaseDelay: "Délai du retardateur",
  challengesTitle: "Défis",
  challengeShort: "Défi",
  challengeNone: "Aucun défi : entraînement libre",
  challengeNote:
    "Le bulletin, sous chaque photo, dit ce qui est réussi et les notions à revoir. Critères : zone nette et flou acceptable (diagonale du capteur / 1500), comme l'indicateur d'équilibre ; un élément est « derrière » le sujet à plus de 1 m derrière lui. L'exposition doit être à 1/3 d'IL près de l'exposition correcte (ligne « Exposition » du bulletin) : c'est la tolérance que la norme ISO 12232 (méthode SOS) donne à l'exposition automatique d'un appareil ; l'appliquer aux défis est une approximation de TutoPhoto. SIT-01, SIT-05 et SIT-06 demandent aussi une photo sans bougé : à main levée, le flou de bougé, une approximation, reste sous le flou acceptable aux yeux du sujet ; sur trépied, c'est toujours réussi. Le défi ne juge ni le bruit ni les hautes lumières écrêtées. SIT-V2-02 compare tes photos au 24 et au 85 mm : pendant ce défi, Sophia tient la pose, et la taille de son visage est jugée à 10\u00a0% près, un seuil choisi par TutoPhoto ; « Comparer », à côté de « Revenir au viseur », montre la dernière photo du défi à l'autre focale. SIT-28 te met sur la photo, devant le banc, seulement au retardateur : pendant le compte, tu as quitté l'appareil, qui ne se tourne, ne se déplace et ne se règle plus ; la mise au point se fait sans toi devant l'appareil. Simplifications de TutoPhoto : pas de trépied à choisir, une seule vue, et ton trajet jusqu'à ta place n'est pas simulé.",
  // Titres des défis : ceux des situations dans data/situations.yaml, contrôlés par scripts/validate.py (version 0.3.83).
  challenge01Title: "Portrait à l'ombre ou par ciel couvert",
  challenge01Goal: "le regard de Sophia net, le fond derrière elle flou",
  challenge05Title: "Photo de groupe",
  challenge05Goal: "Dennis, Sophia, Fabienne et Percy nets",
  challenge06Title: "Enfant ou chien qui court",
  challenge06Goal: "le chien dans le cadre, net et figé",
  challengeV202Title: "Portrait : choisir sa distance",
  challengeV202Goal: "Sophia au 24 et au 85 mm, à la même taille, l'œil net",
  challenge28Title: "Autoportrait au retardateur",
  challenge28Goal: "toi devant le banc, au retardateur : tes yeux dans le cadre et nets",
  // Short names of the challenges on the header's button (ui/challengeButton.ts), chosen by Julien (issue #295): on a
  // 320 px wide screen, "Défi autoportrait" made the page scroll sideways.
  challenge01Button: "Défi portrait",
  challenge05Button: "Défi groupe",
  challenge06Button: "Défi chien",
  challengeV202Button: "Défi distance",
  challenge28Button: "Défi selfie",
  challengeStep: "étape 1 sur 2",
  challengePassed: "réussi",
  challengeRetry: "à reprendre",
  thingDennis: "Dennis",
  thingSophia: "Sophia",
  thingFabienne: "Fabienne",
  thingPercy: "Percy",
  thingFabiennePercy: "Fabienne et Percy",
  thingWalker: "le promeneur",
  thingDog: "le chien",
  thingBench: "le banc",
  thingBin: "la poubelle",
  thingBackdrop: "le fond photo",
  thingLighting: "l'éclairage",
  thingYou: "toi",
  critEyeSharp: "œil de Sophia dans le cadre et dans la zone nette",
  critBackgroundBlurred: "fond derrière Sophia hors de la zone nette",
  critGroupSharp: "les quatre visages du groupe dans le cadre et dans la zone nette",
  critDogInFrame: "chien dans le cadre",
  critDogSharp: "chien dans la zone nette",
  critDogFrozen: "chien figé, traînée sous le flou acceptable",
  critNoShake: "photo sans bougé, flou de bougé sous le flou acceptable",
  critExposure: "exposition à 1/3 d'IL près de l'exposition correcte (seuil approché)",
  critFocalPair: "une photo au 24 mm et une au 85 mm",
  critFocalThis: "celle-ci : {f} mm",
  critSameSize: "visage de Sophia à la même taille sur les deux photos, à 10\u00a0% près",
  critSizeSmaller: "visage {p}\u00a0% plus petit sur celle-ci : approche-toi",
  critSizeLarger: "visage {p}\u00a0% plus grand sur celle-ci : recule",
  critSizeSame: "écart de {p}\u00a0%",
  critSizeOut: "Sophia hors du cadre sur l'une des deux photos",
  critEyeSharpBoth: "œil de Sophia dans le cadre et dans la zone nette sur les deux photos",
  critTimer: "photo prise au retardateur",
  critYouInFrame: "tes yeux dans le cadre",
  critYouAbsent: "tu n'es pas sur la photo : sans retardateur, tu restes derrière l'appareil",
  critYouOut: "hors du cadre : tourne l'appareil vers ta place, ou prends une focale plus courte",
  critYouSharp: "tes yeux dans la zone nette",
  critYouSharpDetail: "toi à {d}, mise au point à {s}",
  bulletinTrip: "Ton trajet jusqu'à ta place n'est pas simulé : sur le terrain, prends un délai qui t'en laisse le temps.",
  critOk: "Réussi :",
  critFailed: "Manqué :",
  critStillSharp: "encore net :",
  critMissed: "manqués :",
  bulletinExposure: "Exposition :",
  bulletinZone: "Zone nette :",
  bulletinFocus: "mise au point à",
  bulletinNoise: "Bruit au point visé, sur la photo :",
  bulletinNoiseClipped: "hautes lumières écrêtées, pas de rapport signal/bruit",
  bulletinNoiseUnknown: "non mesuré",
  bulletinNoiseApprox: "approximation",
  // Bougé de la main (version 1.1.0 ; camera/shake.ts).
  bulletinShake: "Flou de bougé au point visé :",
  bulletinShakeMean: "en moyenne {m} px au centre à ces réglages (main moyenne de la norme CIPA, approximation)",
  bulletinShakeTripod: "Flou de bougé : aucun, sur trépied (ni vent, ni appui sur le déclencheur, ni vibrations simulés)",
  bulletinShakeRested: "Flou de bougé : aucun, appareil posé pendant le retardateur",
  holdHand: "à main levée",
  holdTripod: "sur trépied",
  holdRested: "appareil posé",
  tripodLabel: "Sur trépied",
  tripodNote:
    "Ce n'est pas un réglage du boîtier. À main levée, les photos ont le bougé d'une main moyenne, d'après la norme CIPA (approximation). Sur trépied, l'appareil ne bouge pas : ni le vent, ni l'appui sur le déclencheur, ni les vibrations de l'obturateur ne sont simulés.",
  bulletinTrailIs: "traînée de",
  bulletinFrozen: "sous le flou acceptable",
  bulletinTrail: "au-delà du flou acceptable",
  bulletinLimit: "limite",
  bulletinReview: "À revoir :",
  // Défi SIT-V2-02 (version 1.0.130) : {f1} et {d1}, focale et distance de Sophia sur la photo gardée ; {f2} et {d2},
  // l'autre focale et la distance à prendre, ou celles de cette vue ; {r}, leur rapport.
  bulletinStepFarther:
    "Photo au {f1} mm gardée, Sophia à {d1} m. Pour le même cadrage au {f2} mm, place-toi à {d2} m de son œil ({r} fois plus loin) : la pastille de mise au point donne la distance.",
  bulletinStepCloser:
    "Photo au {f1} mm gardée, Sophia à {d1} m. Pour le même cadrage au {f2} mm, place-toi à {d2} m de son œil ({r} fois plus près) : la pastille de mise au point donne la distance.",
  bulletinStepOutFarther:
    "Photo au {f1} mm gardée, Sophia à {d1} m. Le même cadrage au {f2} mm demanderait {d2} m, hors de la zone : refais la photo au {f1} mm de plus loin.",
  bulletinStepOutCloser:
    "Photo au {f1} mm gardée, Sophia à {d1} m. Le même cadrage au {f2} mm demanderait {d2} m, hors de la zone : refais la photo au {f1} mm de plus près.",
  bulletinStepUnmeasured: "Sophia n'est pas devant l'appareil : photo non gardée.",
  bulletinCompareFarther:
    "Sophia à {d1} m au {f1} mm sur la photo gardée, à {d2} m au {f2} mm sur celle-ci : {r} fois plus loin. Rapporté à elle, le fond photo est {r} fois plus grand.",
  bulletinCompareCloser:
    "Sophia à {d1} m au {f1} mm sur la photo gardée, à {d2} m au {f2} mm sur celle-ci : {r} fois plus près. Rapporté à elle, le fond photo est {r} fois plus petit.",
  bulletinCompareSame: "Sophia à la même distance sur les deux photos ({d} m) : rapporté à elle, le fond photo garde sa taille.",
  topViewTitle: "Vue de dessus",
  topViewLabel:
    "Vue de dessus : l'appareil, le champ de l'objectif, le plan de mise au point et la zone nette ; personnages et objets, cerclés de vert quand la photo les jugerait nets, sur leurs yeux pour les personnages et le chien ; Fabienne et Percy, qu'elle porte, ont chacun leur cercle, côte à côte. Le vert ne dit que la netteté, pas si le sujet est dans le cadre. Dans le défi SIT-28, ta place, devant le banc, en cercle pointillé.",
  topViewZone: "Zone nette :",
  topViewMove: "Touche la carte pour déplacer l'appareil.",
  topViewReset: "Retour au départ",
  moveForward: "Avancer",
  moveBack: "Reculer",
  moveForwardLabel: "Avancer l'appareil de 10 cm",
  moveBackLabel: "Reculer l'appareil de 10 cm",
  exposureTitle: "Exposition",
  exposureButtonTitle: "Mode d'exposition, correction d'exposition et ISO auto",
  // Nom accessible du bouton de l'indicateur : son texte (« M · −0,2 IL »), puis ce qu'il ouvre (constat INT-15 de
  // l'audit, version 0.4.7).
  exposureButtonName: "mode d'exposition, correction d'exposition et ISO auto",
  // Noms du manuel de l'EOS R50 (version 1.0.126 ; ceux du Nikon Z 6 avant) : modes [canon-eos-r50-m-fr],
  // [canon-eos-r50-av-fr], [canon-eos-r50-tv-fr], molette de sélection des modes [canon-eos-r50-av-fr], ISO
  // [canon-eos-r50-iso-fr] (« [AUTO] », « Max. pour Auto »). La vitesse minimale de l'ISO auto n'est pas sur la page
  // des réglages de sensibilité ISO de l'EOS R50, qui ne décrit que « Max. pour Auto » : TutoPhoto garde ce réglage du
  // Nikon Z 6, sous un nom de TutoPhoto.
  exposureModeLegend: "Molette de sélection des modes",
  modeM: "M : Exposition manuelle",
  modeA: "Av : Priorité à l'ouverture",
  modeS: "Tv : Priorité à l'obturation",
  modeMShort: "M",
  modeAShort: "Av",
  modeSShort: "Tv",
  compensation: "Correction d'exposition",
  compensationShort: "corr.",
  autoIsoLegend: "Sensibilité ISO",
  autoIsoOn: "AUTO",
  maxIso: "Max. pour Auto",
  minShutter: "Vitesse minimale de l'ISO auto (Av), réglage du Nikon Z 6",
  isoAuto: "ISO auto",
  isoChosen: "valeur choisie",
  setByCamera: "auto",
  // Les mots du manuel de l'EOS R50 (version 1.0.126 ; ceux du Nikon Z 6 avant) : en Av, « Si la vitesse
  // d'obturation de « 30" » clignote, la photo sera sous-exposée. », « Si la vitesse d'obturation de « 1/4000 »
  // clignote, la photo sera surexposée. » [canon-eos-r50-av-fr] ; en Tv, « Si la valeur d'ouverture la plus basse
  // clignote, la photo sera sous-exposée. », « Si la valeur d'ouverture la plus élevée clignote, la photo sera
  // surexposée. » [canon-eos-r50-tv-fr]. Écrits dans la fenêtre « Exposition » tant que la valeur clignote (constat
  // INT-09 de l'audit, version 0.4.7). L'aiguille de l'indicateur clignote aussi : une aide de TutoPhoto.
  tooBright: "la photo sera surexposée",
  tooDark: "la photo sera sous-exposée",
  limitShutter: "La vitesse d'obturation clignote",
  limitAperture: "La valeur d'ouverture clignote",
  // TutoPhoto limit (audit finding PHY-12): the scene is 12.5 EV wherever you aim (scene.ts, PARK.ev100), a declared
  // approximation (docs/camera-physique.md, "Exposition"); no metering modes. To be revisited with light metering. It
  // takes the sentence of fiche MES-04, completed on the metering mode. Non-breaking spaces (\u00a0) in "Z 6",
  // "ISO 100", "12,5 IL" and "mode P": "Z 6" broke at a line end in lensNote, and "le mode" / "P" in this note
  // (emulated Pixel 7).
  exposureNote:
    "D'après le manuel de l'EOS\u00a0R50. En Av et en Tv, l'appareil choisit la vitesse ou l'ouverture ; hors de ses limites, elle clignote. Avec l'ISO auto, la correction d'exposition s'applique aussi en M ; sans lui, en M, TutoPhoto ne déplace que l'indicateur, comme le Nikon Z\u00a06. L'ISO auto va de ISO\u00a0100 à « Max. pour Auto » ; en Av, TutoPhoto ne le fait monter que si la vitesse passerait sous la vitesse minimale, un réglage du Nikon Z\u00a06 que le manuel de l'EOS\u00a0R50 ne décrit pas. Limite de TutoPhoto : sa mesure de la lumière donne la même valeur où que tu vises. Toute la scène vaut 12,5\u00a0IL, une approximation à mi-chemin entre un ciel couvert lumineux (13) et un couvert épais (12), pas une mesure ; et tu ne peux pas choisir de mode de mesure. Non simulés : le flash, le mode\u00a0P, la pose longue (BULB).",
  releaseFpsShort: "vps",
  // Cadences du manuel de l'EOS R50 [canon-eos-r50-drive-fr], avec le mode d'obturation « 1 rideau élec. » ; les
  // 20 vues au plus sont une limite de TutoPhoto (ui/shutter.ts, MAX_BURST).
  releaseNote:
    "Modes et cadences du manuel de l'EOS\u00a0R50, avec le mode d'obturation « 1 rideau élec. » : environ 3,0, 7,6 et 12 photos par seconde au maximum (12 à 1/1000 s ou plus rapide, entre autres conditions) ; l'obturateur électronique, plus rapide, n'est pas simulé, ni le retardateur en continu. En rafale, maintiens le déclencheur appuyé : une vue par intervalle, jamais plus vite que la durée de pose ; en AF Servo, la mise au point est refaite à chaque vue, en One-Shot elle reste celle de la première. TutoPhoto calcule au plus 20 vues par rafale, pour le temps de calcul.",
  burstCount: "Rafale :",
  burstFrame: "vue",
  burstFrames: "vues",
  burstTruncated: "Rafale interrompue : la vue {failed} n'a pas pu être calculée",
  burstShown: "{done} vues sur {count} sont montrées.",
  burstShownOne: "1 vue sur {count} est montrée.",
  burstShownNone: "aucune vue n'est montrée.",
  timerCountdown: "Retardateur :",
  computingFrame: "Calcul de la vue",
  reviewPrev: "Vue précédente",
  reviewNext: "Vue suivante",
  reviewFrame: "Vue",
  // « Comparer », dans le défi SIT-V2-02 (version 1.0.133) : la photo gardée à l'autre focale, et le début de sa légende.
  reviewCompare: "Comparer",
  reviewCompared: "Photo à comparer",
  balanceTitle: "Équilibre au point visé",
  balanceLimits: "Limites et lecture",
  balanceToggle: "Indicateur d'équilibre : afficher ou masquer le détail",
  balanceDof: "zone nette :",
  balanceDog: "chien",
  balanceWalker: "promeneur",
  balanceSharp: "net, traînée sous la limite",
  balanceTrail: "traînée de",
  balanceTimesLimit: "fois la limite",
  balancePixels: "px sur la photo",
  balanceStill: "sujet visé immobile",
  // Expected hand shake (ui/balanceShake.ts).
  balanceShake: "bougé attendu au centre :",
  balanceShakeMean: "px en moyenne",
  balanceShakeOk: "sous le seuil de la norme",
  balanceShakeWarn: "au-delà du seuil de la norme",
  balanceShakeBad: "au-delà du flou acceptable",
  balanceTripod: "sur trépied",
  balanceRested: "appareil posé",
  balanceNoise: "bruit",
  balanceExcellent: "excellent",
  balanceAcceptable: "acceptable",
  balanceInsufficient: "insuffisant",
  balanceSnr: "signal/bruit",
  balanceNoiseUnknown: "bruit non mesuré",
  balanceClipped: "hautes lumières écrêtées au point visé",
  balanceNote:
    "Sommets du triangle : ouverture en haut, vitesse en bas à gauche, ISO en bas à droite. Point au centre : rien ne dépasse les limites. Il part vers l'ISO quand le bruit dépasse, vers la vitesse quand le sujet visé laisse une traînée ou quand le bougé attendu dépasse ; la profondeur de champ est indiquée sans jugement. Limites : flou acceptable égal à la diagonale du capteur divisée par 1500 (0,029 mm en plein format) ; rapport signal/bruit de 40:1 (excellent) et 10:1 (acceptable), pour une photo d'environ 21 cm de large vue à 25 cm. Approximations : le rapport signal/bruit ne compte que le vert, alors que la norme mêle luminosité et couleurs ; le bruit part de mesures de l'EOS\u00a0R50 qui comptent parfois déjà une réduction du bruit, sans qu'on sache de combien. Bougé attendu : celui d'une main moyenne d'après la norme CIPA (approximation), au centre de l'image. Sommet de la vitesse, pour ce bougé : vert sous le seuil de flou de la norme (20 µm sur un 24 × 36, soit 0,8 px sur la photo), orange au-delà, rouge au-delà du flou acceptable (1,2 px). C'est une moyenne : une photo en a plus ou moins, et le vert ne promet pas une photo nette ; le bulletin donne celui de la photo.",
  and: " et ",
  loupe: "Loupe",
  problemError: "Erreur",
  problemNoise: "Bruit du viseur indisponible sur cet appareil",
  problemDepthOfField: "Profondeur de champ du viseur indisponible sur cet appareil",
  problemLate: "Scène affichée avant d'être prête, éléments en attente",
  // Capacités de rendu en flottants (constat ARC-13 de l'audit, version 0.3.88 ; diagnosticModel.ts, floatRenderMessage) :
  // la ligne des problèmes, en haut du viseur, avec le détail floatRenderDetail, suivi de floatRenderFocus quand
  // textureFloatRender manque, la seule dont dépend la carte de profondeur de l'autofocus et de l'aperçu de la
  // profondeur de champ. Sans ces capacités, la photo sort presque noire, l'autofocus rend la distance du sol ou du
  // fond, et l'aperçu floute tout le cadre autant que sa partie la plus floue (essais : docs/outillage.md, « Rendu en
  // flottants : une exigence de l'appareil »).
  problemFloatRender: "Photo impossible sur cet appareil",
  floatRenderDetail:
    "son navigateur ne sait pas rendre l'image dans des textures en flottants ({caps} : non) ; le bouton « Déclencher » est désactivé.",
  floatRenderFocus:
    "La mise au point ne voit pas les sujets (elle se fait sur le sol ou le fond), et l'aperçu de la profondeur de champ floute tout le cadre, autant que sa partie la plus floue.",
  percent: "\u00a0%",
  // Infobulle du bouton « Loupe », et note de la fenêtre « Mise au point » après loupeNoteLead (constat INT-09 de
  // l'audit, version 0.4.7) : la loupe grossit autour du point de mise au point.
  loupeNoteLead: "Bouton « Loupe » :",
  loupeHelp: "Grossit l'image autour du point de mise au point, jusqu'à 100\u00a0% : un pixel de la page pour un photosite du capteur (sur un écran à haute densité, comme celui d'un téléphone, ce pixel en couvre plusieurs de l'écran).",
  reviewWhole: "Photo entière",
  reviewHint: "Touche la photo pour la voir à 100\u00a0% à cet endroit.",
  reviewInfo: "Infos",
  reviewInfoTitle: "Affichage de l'écran de revue : photo seule, histogrammes ou hautes lumières",
  reviewDisplayPhoto: "photo seule",
  reviewDisplayHistograms: "histogrammes",
  reviewDisplayHighlights: "hautes lumières",
  histogramOf: "Histogramme :",
  histogramLuminance: "Luminance",
  histogramRed: "Rouge",
  histogramGreen: "Vert",
  histogramBlue: "Bleu",
  clippedShare: "Pixels à la valeur maximale sur au moins une couche",
  clippedNone: "Aucun pixel à la valeur maximale",
  clippedNothingBlinks: "rien ne clignote",
  clippedOfImage: "de l'image",
  clippedOfPart: "de la partie affichée",
  clippedBlink: "Ces zones clignotent en noir sur la photo.",
  clippedStill: "Ces zones sont en noir sur la photo, sans clignoter : ton appareil demande de réduire les animations.",
  // Alerte des zones sous-exposées (version 1.0.135, ui/reviewInfo.ts) [sony-a7iii-switching-display-fr].
  crushedShare: "Pixels au noir complet sur au moins une couche (valeur 0)",
  crushedNone: "Aucun pixel au noir complet",
  crushedBlink: "Ces zones clignotent en blanc sur la photo.",
  crushedStill: "Ces zones sont en blanc sur la photo, sans clignoter : ton appareil demande de réduire les animations.",
  crushedSource: "Alerte reprise du guide du Sony A7 III, absente du manuel de l'EOS R50 ; seuil choisi par TutoPhoto, une approximation.",
  lessThan: "moins de",
  reviewInfoLimits: "Lecture et limites",
  reviewInfoNote:
    "Histogrammes : luminosité du pixel sur l'axe horizontal, plus sombre vers la gauche (0), plus claire vers la droite (255), et nombre de pixels sur l'axe vertical (manuels du Nikon Z 6 et du Sony A7 III). Ordre de leurs affichages : luminance, rouge, vert, bleu. Avec la loupe, tout porte sur la partie affichée, comme sur le Z 6. Approximations de TutoPhoto, car aucun manuel lu ne décrit le calcul d'un boîtier : 256 colonnes, une par valeur ; luminance = 0,2126 R + 0,7152 V + 0,0722 B, sur les valeurs de la photo (coefficients de la norme vidéo UIT-R BT.709) ; hauteur rapportée à la plus haute colonne, sans compter les colonnes 0 et 255 ; zone signalée quand au moins une couche vaut 255 (surexposée) ou 0 (sous-exposée) ; couleurs et rythme du clignotement. Avec les histogrammes, les zones surexposées clignotent en noir et les zones sous-exposées en blanc : c'est l'avertissement du guide du Sony A7 III, qui ne donne ni seuil, ni rythme, ni couleur. Aucun manuel des boîtiers du simulateur ne décrit ce clignotement : ceux du Sony A6000 et de l'EOS R50 ne documentent pas d'alerte à la lecture, et celui du Nikon Z 6 ne dit pas comment sa page « Hautes lumières » marque les zones, ni à quel seuil. Le bruit est tiré avant que la valeur soit bornée à 0 : à ISO élevé, les ombres d'une photo bien exposée peuvent être marquées en semis de points. Non simulés : les réglages d'image du boîtier (« Picture Control » sur le Z 6), que TutoPhoto n'applique pas à sa photo ; l'histogramme et les zébrures à la prise de vue. Nikon prévient que les histogrammes de l'appareil ne doivent servir que de référence. Limite de TutoPhoto : le ciel du parc est jusqu'à environ 7 fois moins lumineux qu'en vrai (2,8\u00a0IL), car sa photo est un JPG aux tons clairs comprimés. Quand le bulletin écrit «\u00a0Exposition : −0,2\u00a0IL\u00a0», il ne clignote pas ici ; à +0,2\u00a0IL, il peut clignoter. Dehors, un ciel couvert peut sortir blanc dans les deux cas.",
  // Diffraction (constat PHY-11 de l'audit) [wikipedia-airy-disk]
  // (https://en.wikipedia.org/w/index.php?title=Airy_disk&oldid=1369075623) : diamètre du premier anneau sombre
  // 2,44 × λ × N ; à f/22 (N = 22,63), 23 µm à 420 nm (le violet, longueur d'onde visible la plus courte d'après
  // l'article) et 31 µm à 560 nm (moyenne des longueurs d'onde visibles) ; photosite du capteur : 22,3 mm / 6018 ≈ 3,7 µm
  // (camera/bodies.ts, sensorPixels), d'où 23 / 3,7 ≈ 6,2 et 31 / 3,7 ≈ 8,4 photosites.
  // Calcul dans docs/camera-physique.md, « Photo calculée », limites. Espaces insécables (\u00a0) dans « Z 6 » et entre
  // les nombres et leur unité : « du Z » / « 6 » (Pixel 7 émulé) et « (31 » / « µm » (iPhone 14 émulé) se coupaient.
  lensNote:
    "Objectif virtuel : zoom de 18 à 200\u00a0mm ouvrant à f/1.4 sur toute la plage. Il n'existe pas ; il sert à couvrir les trois situations. Diffraction non simulée : à f/22, un point lumineux s'étale en une tache d'au moins 23\u00a0µm de diamètre (31\u00a0µm pour la longueur d'onde moyenne de la lumière visible), la largeur de 6 à 8 photosites du capteur ; TutoPhoto ne la dessine pas : ici, fermer le diaphragme ne fait perdre aucun piqué par diffraction.",
  sceneLabel: "Viseur : un parc en automne. Faire glisser pour tourner l'appareil.",
  loading: "Chargement de la scène…",
  loadingProgress: "{done} / {total} Mio reçus · {s} s",
  loadingPreparing: "fichiers reçus, préparation · {s} s",
  loadingMissing: "en attente : {files}",
  loadError: "La scène n'a pas pu être chargée.",
  loadErrorFile:
    "Un fichier de la scène n'a pas été reçu (élément concerné : {file}). Le viseur peut être incomplet, et les photos échouer. Vérifie ta connexion.",
  reload: "Recharger",
  contextLost: "Affichage 3D interrompu par le navigateur. Il peut reprendre seul ; sinon, recharge la page.",
  // Démarrage arrêté (version 0.4.4, demande de Julien du 22 novembre 2026 ; main.ts, startOrFail) : contexte WebGL
  // perdu dès la création du moteur ou pendant le démarrage, perdu pendant le chargement de la scène (version 0.4.15,
  // demande de Julien du 23 novembre 2026), ou autre exception, dont le détail est dans la ligne des problèmes. La
  // version du site et « Recharger » suivent le message.
  startContextLost:
    "Le simulateur n'a pas pu démarrer : le navigateur a perdu l'affichage 3D (contexte WebGL) dès l'ouverture de la page. Recharge la page.",
  startContextLostLoading:
    "Le simulateur n'a pas pu démarrer : le navigateur a perdu l'affichage 3D (contexte WebGL) pendant le chargement de la scène. Recharge la page.",
  startError: "Le simulateur n'a pas pu démarrer. Recharge la page.",
  // Où en était le chargement quand il s'est arrêté sur une perte du contexte (version 0.4.15) : après la version du
  // site, pour qu'une capture d'écran le dise ; {progress} est la progression du chargement, figée à l'arrêt.
  startProgress: "Chargement à ce moment : {progress}.",
  // The page cannot tell a browser without WebGL from one that turned it off, so the advice covers both (issue #290):
  // up-to-date browser [google-maps-3d-fr], restart [google-meet-webgl-fr], another browser and graphics driver
  // [khronos-get-webgl], hardware acceleration [google-maps-js-webgl-support]. The setting is described, not quoted:
  // no primary source read gives its current French name in Chrome.
  noWebgl:
    "Ce navigateur ne permet pas d'afficher la scène 3D (WebGL indisponible). Mets-le à jour, puis redémarre-le. Si rien ne change, essaie un autre navigateur. Sur un ordinateur, vérifie aussi que l'accélération matérielle est activée dans les paramètres du navigateur, et mets à jour le pilote de la carte graphique.",
  // Affichage de diagnostic, ouvert par « ?diagnostic » dans l'adresse (constat ARC-06 de l'audit, version 0.3.88 ;
  // diagnosticModel.ts, ui/diagnosticView.ts). Les capacités et l'extension gardent leur nom technique : c'est celui que
  // relèvent Julien et les testeurs, et que cite docs/outillage.md.
  diagTitle: "Diagnostic (moyennes sur 1 s)",
  diagWebgl: "WebGL {version} · {renderer}",
  diagDensity: "Densité : écran {screen}, viseur {density} · image de {width} × {height} px",
  diagFps: "Images par seconde : {fps}",
  diagFrame: "Durée d'une image, processeur : {frame} ms (textures de rendu : {targets} ms)",
  diagNoFrame: "Aucune image du viseur dans la dernière seconde (calcul d'une photo ou de la loupe, ou page cachée)",
  diagGpu: "Durée d'une image, processeur graphique : {gpu} ms",
  diagGpuWaiting: "Durée d'une image, processeur graphique : en attente d'une mesure",
  diagGpuMissing: "Durée d'une image, processeur graphique : non mesurée ({extension} absente)",
  diagGpuUnsupported: "Durée d'une image, processeur graphique : non mesurée (WebGL 1 sans horodatage, que Babylon.js 9.35.0 ne mesure qu'une fois)",
  diagCaps: "Rendu en flottants : {caps}",
  // Textures créées par Babylon.js, plus grand côté de texture que le processeur graphique accepte, et textures
  // allégées de « ?diagnostic=textures-legeres » (version 0.4.15).
  diagTextures: "Textures : {count}, environ {mio} Mio demandés · limite du processeur graphique : {max} px de côté",
  diagTexturesLowered:
    "Textures : {count}, environ {mio} Mio demandés · limite du processeur graphique : {max} px de côté, abaissée à {current} px pour le chargement",
  diagTexturesLost: "Textures relevées avant la perte du contexte WebGL, à la dernière réécriture qui la précède",
  diagTexturesUnread: "Textures : non relevées avant la perte du contexte WebGL · limite du processeur graphique : {max} px de côté",
  diagTexturesLight: "Textures allégées pour cet essai : images réduites à {size} px de côté au plus pendant le chargement",
  diagYes: "oui",
  diagNo: "non",
} satisfies Record<string, string>;

export type MessageKey = keyof typeof messages;

/**
 * Noms du manuel du Nikon Z 6, qu'affichait TutoPhoto jusqu'à la version 1.0.125 (git show v1.0.125:app/src/texts.ts) :
 * mise au point [nikon-z6-focus-fr] (« AF ponctuel », « AF continu », « Mode de zone AF », « AF point sélectif »,
 * « AF zone large (S) » et « (L) », « AF zone automatique ») et [nikon-z6-a5-fr] ; détection (réglage a4)
 * [nikon-z6-a4-fr] ; mode de déclenchement [nikon-z6-release-mode-fr] ; sélecteur de mode [nikon-z6-mode-dial-fr] ;
 * ISO auto [nikon-z6-iso-settings-fr] (« Contrôle de la sensibilité auto. », « Sensibilité maximale », « Vitesse
 * d'obturation minimale ») ; clignotement [nikon-z6-indicators-fr] (« Le sujet est trop clair ; la photo sera
 * surexposée. »). Les formes courtes (« AF-S · Point », « Zone S »…) sont celles de TutoPhoto jusqu'à la version 1.0.125.
 * Les cadences et les délais restent ceux de l'EOS R50 (camera/settings.ts) : les notes le disent.
 */
const nikonNames = {
  bodyNote:
    "TutoPhoto simule un seul boîtier, un hybride à capteur APS\u2011C, celui du Canon EOS\u00a0R50 : taille et définition du capteur, bruit, zone couverte par l'autofocus, cadences de la rafale. Les noms des modes et des menus sont ici ceux du manuel du Nikon Z\u00a06, au choix ci-dessous. Les réglages de départ, et la vitesse minimale de l'ISO auto, que le manuel de l'EOS\u00a0R50 ne décrit pas, viennent aussi du manuel du Z\u00a06. Ce que TutoPhoto simplifie est dit dans chaque fenêtre.",
  focusHint: "AF-C : touche le viseur pour choisir le point de mise au point ; la mise au point le suit.",
  focusHintSingle: "AF-S : touche le viseur pour faire le point ; la distance reste verrouillée jusqu'au toucher suivant.",
  afMode: "Mode de mise au point",
  afSingle: "AF-S : AF ponctuel",
  afContinuous: "AF-C : AF continu",
  afSingleShort: "AF-S",
  afContinuousShort: "AF-C",
  afSingleName: "AF ponctuel",
  afContinuousName: "AF continu",
  areaMode: "Mode de zone AF",
  areaPoint: "AF point sélectif",
  areaWideS: "AF zone large (S)",
  areaWideL: "AF zone large (L)",
  areaPointShort: "Point",
  areaWideSShort: "Zone S",
  areaWideLShort: "Zone L",
  areaAuto: "AF zone automatique",
  areaAutoShort: "Auto",
  detectionLegend: "Détect. visage-yeux AF zone auto",
  detFaceEye: "Détection visage/yeux activée",
  detFace: "Détection des visages activée",
  detAnimal: "Détection des animaux",
  detOff: "Désactivée",
  afHelp:
    "AF-S : toucher le viseur fait le point et verrouille la distance jusqu'au toucher suivant. AF-C : la mise au point suit le point choisi jusqu'au déclenchement. En zone large, TutoPhoto fait le point sur le sujet le plus proche dans la zone ; la taille des zones est choisie pour TutoPhoto. En zone automatique, l'appareil fait le point sur un œil ou un visage détecté, celui que tu touches, puis le suit ; sans visage, sur le sujet le plus proche, jusqu'à ce qu'un visage entre dans le cadre. Si aucun visage n'est détecté quand tu touches un sujet, l'appareil le garde tant que l'endroit touché est dans le cadre et qu'aucun visage n'y arrive ; sinon, il prend le visage détecté le plus proche du point touché. En AF-S et en zone automatique, le repère reste à l'endroit où la mise au point a été faite quand tu recadres : c'est une approximation de TutoPhoto. La distance ne change plus : si ton sujet bouge ou si tu te déplaces, touche de nouveau le viseur. Simplifications de TutoPhoto : les seuils de détection sont choisis pour TutoPhoto, « Désactivée » vise le sujet le plus proche, un sujet touché sans visage n'est pas suivi s'il se déplace, et ce qui passe devant l'endroit touché prend la mise au point. Noms du manuel du Nikon Z\u00a06 ; la zone couverte par l'autofocus reste celle de l'EOS\u00a0R50.",
  releaseTitle: "Mode de déclenchement",
  releaseCL: "Continu L",
  releaseCH: "Continu H",
  releaseCHX: "Continu H (étendu)",
  releaseCLShort: "Continu L",
  releaseCHShort: "Continu H",
  releaseCHXShort: "Continu H (étendu)",
  releaseNote:
    "Noms du manuel du Nikon Z\u00a06 ; cadences de l'EOS\u00a0R50, pas celles du Z\u00a06 : environ 3,0, 7,6 et 12 photos par seconde au maximum en Continu L, Continu H et Continu H (étendu), avec le mode d'obturation « 1 rideau élec. » de l'EOS\u00a0R50 (12 à 1/1000 s ou plus rapide, entre autres conditions) ; délais du retardateur de l'EOS\u00a0R50, 10 et 2 s. En rafale, maintiens le déclencheur appuyé : une vue par intervalle, jamais plus vite que la durée de pose ; en AF-C, la mise au point est refaite à chaque vue, en AF-S elle reste celle de la première. TutoPhoto calcule au plus 20 vues par rafale, pour le temps de calcul.",
  exposureModeLegend: "Sélecteur de mode",
  modeM: "M : Manuel",
  modeA: "A : Auto à priorité ouverture",
  modeS: "S : Auto à priorité vitesse",
  modeMShort: "M",
  modeAShort: "A",
  modeSShort: "S",
  autoIsoLegend: "Contrôle de la sensibilité auto.",
  autoIsoOn: "Activé",
  maxIso: "Sensibilité maximale",
  minShutter: "Vitesse d'obturation minimale (mode A)",
  tooBright: "le sujet est trop clair ; la photo sera surexposée",
  tooDark: "le sujet est trop sombre ; la photo sera sous-exposée",
  limitShutter: "La vitesse clignote avec l'indicateur d'exposition",
  limitAperture: "L'ouverture clignote avec l'indicateur d'exposition",
  exposureNote:
    "Noms du manuel du Nikon Z\u00a06. En A et en S, l'appareil choisit la vitesse ou l'ouverture ; hors de ses limites, elle clignote. Avec l'ISO auto, la correction d'exposition s'applique aussi en M ; sans lui, en M, elle ne déplace que l'indicateur. L'ISO auto va de ISO\u00a0100 à la sensibilité maximale, que TutoPhoto propose de ISO\u00a0400 à 6400, comme le réglage « Max. pour Auto » de l'EOS\u00a0R50 ; en A, il ne monte que si la vitesse passerait sous la vitesse d'obturation minimale. Limite de TutoPhoto : sa mesure de la lumière donne la même valeur où que tu vises. Toute la scène vaut 12,5\u00a0IL, une approximation à mi-chemin entre un ciel couvert lumineux (13) et un couvert épais (12), pas une mesure ; et tu ne peux pas choisir de mode de mesure. Non simulés : le flash, le mode\u00a0P, l'option « Automatique » de la vitesse minimale, les poses longues.",
} satisfies Partial<Record<MessageKey, string>>;

/**
 * Noms du manuel du Sony A6000 en français (version 1.0.128), lus le 7 décembre 2026 : sélecteur de mode
 * [sony-a6000-mode-dial-fr] (« A (Priorité ouvert.) », « S (Priorité vitesse) », « M (Exposition manuelle) ») ;
 * « Mode mise au point » [sony-a6000-focus-mode-fr] (« AF ponctuel », « AF continu » ; icônes « AF-S » et « AF-C ») ;
 * « Zone mise au point » [sony-a6000-focus-area-fr] (« Large », « Zone », « Centre », « Spot flexible ») ;
 * « Sourire/Dét. visage » [sony-a6000-face-detection-fr] (« OFF », « ON ») et « AF sur les yeux », une fonction de touche
 * [sony-a6000-eye-af-fr] ; « Entraînement » [sony-a6000-drive-fr] (« Prise de vue unique », « Prise d. v. en continu »,
 * « Retardateur ») et ses trois cadences [sony-a6000-continuous-fr] (« Prise de vue en continu : Hi », « Mid », « Lo » :
 * environ 11, 6 et 2,5 images par seconde) ; « ISO », « ISO AUTO », « ISO AUTO Maximum » [sony-a6000-iso-fr] ;
 * clignotement [sony-a6000-shutter-priority-fr], [sony-a6000-aperture-priority-fr], [sony-a6000-blinking-fr] (« Le
 * sujet est trop lumineux ou trop sombre pour effectuer la prise de vue avec les réglages actuels »),
 *   https://helpguide.sony.net/mig/Z001924A11/FR/contents/TP0000378612.html
 * Correspondances de TutoPhoto, dites dans les notes : « Spot flexible » pour le collimateur choisi, « Zone » (neuf zones
 * de mise au point dans le manuel) pour la plus grande des deux zones larges, « Large » pour la zone automatique ; la
 * petite zone large, sans équivalent, garde le nom de l'EOS R50, comme « Animaux » (le manuel de l'A6000 ne décrit pas
 * de détection des animaux). Les formes courtes (« Continu Hi »…) sont de TutoPhoto. Les cadences, les délais et la zone
 * couverte par l'autofocus restent ceux de l'EOS R50 (camera/settings.ts).
 */
const sonyNames = {
  bodyNote:
    "TutoPhoto simule un seul boîtier, un hybride à capteur APS\u2011C, celui du Canon EOS\u00a0R50 : taille et définition du capteur, bruit, zone couverte par l'autofocus, cadences de la rafale. Les noms des modes et des menus sont ici ceux du manuel du Sony A6000, au choix ci-dessous ; un réglage sans équivalent sur l'A6000 garde le nom de l'EOS\u00a0R50, et la fenêtre le dit. Les réglages de départ, et la vitesse minimale de l'ISO auto, que le manuel de l'EOS\u00a0R50 ne décrit pas, viennent du manuel du Nikon Z\u00a06. Ce que TutoPhoto simplifie est dit dans chaque fenêtre.",
  focusHint: "AF-C : touche le viseur pour choisir le point de mise au point ; la mise au point le suit.",
  focusHintSingle: "AF-S : touche le viseur pour faire le point ; la distance reste verrouillée jusqu'au toucher suivant.",
  afMode: "Mode mise au point",
  afSingle: "AF-S : AF ponctuel",
  afContinuous: "AF-C : AF continu",
  afSingleShort: "AF-S",
  afContinuousShort: "AF-C",
  afSingleName: "AF ponctuel",
  afContinuousName: "AF continu",
  areaMode: "Zone mise au point",
  areaPoint: "Spot flexible",
  areaWideS: "Élargir zone AF (nom de l'EOS\u00a0R50, sans équivalent sur l'A6000)",
  areaWideL: "Zone",
  areaPointShort: "Spot flexible",
  areaWideSShort: "Élargir",
  areaWideLShort: "Zone",
  areaAuto: "Large",
  areaAutoShort: "Large",
  detectionLegend: "Sourire/Dét. visage",
  detFaceEye: "ON, avec « AF sur les yeux »",
  detFace: "ON",
  detAnimal: "Animaux (nom de l'EOS\u00a0R50, sans équivalent sur l'A6000)",
  detOff: "OFF",
  afHelp:
    "AF-S : toucher le viseur fait le point et verrouille la distance jusqu'au toucher suivant. AF-C : la mise au point suit le point choisi jusqu'au déclenchement. En « Zone », et avec « Élargir zone AF », TutoPhoto fait le point sur le sujet le plus proche dans la zone ; la taille des zones est choisie pour TutoPhoto. En « Large », l'appareil fait le point sur un œil ou un visage détecté, celui que tu touches, puis le suit ; sans visage, sur le sujet le plus proche, jusqu'à ce qu'un visage entre dans le cadre. Si aucun visage n'est détecté quand tu touches un sujet, l'appareil le garde tant que l'endroit touché est dans le cadre et qu'aucun visage n'y arrive ; sinon, il prend le visage détecté le plus proche du point touché. En AF-S et en « Large », le repère reste à l'endroit où la mise au point a été faite quand tu recadres : c'est une approximation de TutoPhoto. La distance ne change plus : si ton sujet bouge ou si tu te déplaces, touche de nouveau le viseur. Correspondances de TutoPhoto : « Spot flexible » pour le collimateur que tu places, « Zone » pour la plus grande des deux zones ; la plus petite, « Élargir zone AF », et « Animaux » gardent les noms de l'EOS\u00a0R50 : l'A6000 n'en a pas d'équivalent, et son manuel ne décrit pas de détection des animaux. Sur l'A6000, « AF sur les yeux » est une fonction attribuée à une touche, que l'on tient appuyée ; TutoPhoto la tient pour active avec le choix « ON, avec AF sur les yeux », aussi en AF-C, comme l'EOS\u00a0R50. Non simulés : « Centre », « AF automatique », la détection de sourire. Simplifications de TutoPhoto : la détection ne compte qu'en « Large », ses seuils sont choisis pour TutoPhoto, « OFF » vise le sujet le plus proche, un sujet touché sans visage n'est pas suivi s'il se déplace, et ce qui passe devant l'endroit touché prend la mise au point. Noms du manuel du Sony A6000 ; la zone couverte par l'autofocus reste celle de l'EOS\u00a0R50.",
  releaseTitle: "Entraînement",
  releaseSingle: "Prise de vue unique",
  releaseCL: "Prise de vue en continu : Lo",
  releaseCH: "Prise de vue en continu : Mid",
  releaseCHX: "Prise de vue en continu : Hi",
  releaseCLShort: "Continu Lo",
  releaseCHShort: "Continu Mid",
  releaseCHXShort: "Continu Hi",
  releaseNote:
    "Noms du manuel du Sony A6000 ; cadences de l'EOS\u00a0R50, pas celles de l'A6000 (environ 2,5, 6 et 11 images par seconde) : environ 3,0, 7,6 et 12 photos par seconde au maximum en Lo, Mid et Hi, avec le mode d'obturation « 1 rideau élec. » de l'EOS\u00a0R50 (12 à 1/1000 s ou plus rapide, entre autres conditions) ; délais du retardateur de 10 et 2 s, les mêmes sur les deux boîtiers. Non simulés : « Retardateur (Cont.) » et les brackets. En rafale, maintiens le déclencheur appuyé : une vue par intervalle, jamais plus vite que la durée de pose ; en AF-C, la mise au point est refaite à chaque vue, en AF-S elle reste celle de la première. TutoPhoto calcule au plus 20 vues par rafale, pour le temps de calcul.",
  exposureModeLegend: "Sélecteur de mode",
  modeM: "M : Exposition manuelle",
  modeA: "A : Priorité ouvert.",
  modeS: "S : Priorité vitesse",
  modeMShort: "M",
  modeAShort: "A",
  modeSShort: "S",
  autoIsoLegend: "ISO",
  autoIsoOn: "ISO AUTO",
  maxIso: "ISO AUTO Maximum",
  minShutter: "Vitesse minimale de l'ISO auto (mode A), réglage du Nikon Z 6",
  tooBright: "le sujet est trop lumineux pour les réglages actuels ; la photo sera surexposée",
  tooDark: "le sujet est trop sombre pour les réglages actuels ; la photo sera sous-exposée",
  exposureNote:
    "Noms du manuel du Sony A6000. En A et en S, l'appareil choisit la vitesse ou l'ouverture ; hors de ses limites, elle clignote. Avec l'ISO auto, la correction d'exposition s'applique aussi en M ; sans lui, en M, TutoPhoto ne déplace que l'indicateur, comme le Nikon Z\u00a06. L'ISO auto va de ISO\u00a0100 à « ISO AUTO Maximum », que TutoPhoto propose de ISO\u00a0400 à 6400, comme le réglage « Max. pour Auto » de l'EOS\u00a0R50 ; « ISO AUTO Minimum » n'est pas proposé. En A, l'ISO auto ne monte que si la vitesse passerait sous la vitesse minimale, un réglage du Nikon Z\u00a06 que le manuel de l'A6000 ne décrit pas. Limite de TutoPhoto : sa mesure de la lumière donne la même valeur où que tu vises. Toute la scène vaut 12,5\u00a0IL, une approximation à mi-chemin entre un ciel couvert lumineux (13) et un couvert épais (12), pas une mesure ; et tu ne peux pas choisir de mode de mesure. Non simulés : le flash, le mode\u00a0P, la pose longue (BULB).",
} satisfies Partial<Record<MessageKey, string>>;

const spacedTable = (table: Partial<Record<MessageKey, string>>) =>
  Object.fromEntries(Object.entries(table).map(([key, text]) => [key, simulatorSpaces(text)])) as Partial<Record<MessageKey, string>>;
const spaced = spacedTable(messages) as Record<MessageKey, string>;
/** Every key of the table, for the test that reads all the texts. */
export const messageKeys = Object.keys(messages) as MessageKey[];
/** Noms propres à une marque, qui remplacent ceux de la table messages (Canon). */
const BRAND_NAMES: Record<NameBrand, Partial<Record<MessageKey, string>>> = {
  canon: {},
  nikon: spacedTable(nikonNames),
  sony: spacedTable(sonyNames),
};

/** Marque dont les noms sont affichés ; posée par setNameBrand, d'après le réglage names (main.ts). */
let nameBrand: NameBrand = "canon";

/** Choisit les noms affichés ; les textes déjà posés se refont ensuite (main.ts, applyTexts). */
export function setNameBrand(brand: NameBrand): void {
  nameBrand = brand;
}

export function t(key: MessageKey): string {
  return BRAND_NAMES[nameBrand][key] ?? spaced[key];
}

/**
 * Vrai si la chaîne est une clé de la table : pour les textes que la page du simulateur pose par l'attribut data-texte
 * (ui/pageTexts.ts, version 0.4.21), dont le compilateur ne voit pas les clés ; le test rapide de la page les contrôle
 * (tests/pageTexts.test.ts).
 */
export function isMessageKey(key: string): key is MessageKey {
  return Object.prototype.hasOwnProperty.call(spaced, key);
}
