# Spécification : balance des blancs (COU-02, COU-01)

Réduite le 12 décembre 2026 (version 1.0.134) à ce que la mise en œuvre demande, d'après la spécification du 12 novembre 2026 et son dossier de sources, relu à la source le 5 décembre 2026 ; textes complets, avec les formules, les révisions de Wikipedia et le comptage de Poly Haven : `git show 1a7a001:docs/specifications/balance-des-blancs.md` et `git show 1a7a001:docs/dossiers/balance-des-blancs.md`. Ces textes visaient le Nikon Z 6 ; ici, le seul boîtier simulé, l'EOS R50. Choix de la mise en œuvre : posés à Julien, réponses dans `docs/historique.md`.

**Attend le Sujet 40.** Reportée le 12 novembre 2026 à la demande de Julien, pour éviter la dette technique : la fonction serait écrite deux fois, pour le viseur et pour la photo, tant que leurs développements ne sont pas réunis.

## Périmètre

Le débutant choisit la balance des blancs et voit l'image se réchauffer ou se refroidir, dans le viseur et sur la photo. Renvoyés à plus tard : la mesure personnalisée (il faudrait une carte grise dans la scène), la correction ambre-bleu et magenta-vert, « Lumière fluo blanche » (aucune lumière fluorescente dans le parc), les deux variantes de l'automatique (le manuel ne les distingue que sous une lumière au tungstène), la balance créative (COU-04), la lumière mixte (COU-03).

## Sources

- **EOS R50**, page « Balance des blancs » ([canon-eos-r50-white-balance-fr](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0160.html)) : « La balance des blancs (WB) sert à rendre blanches les zones blanches. » Tableau « (Approx.) » : Auto (Priorité ambiance) et Auto (Priorité blanc) 3000–7000 K ; Lumière du jour 5200 K ; Ombragé 7000 K ; Nuageux, crépuscule, coucher de soleil 6000 K ; Lumière tungstène 3200 K ; Lumière fluo blanche 4000 K ; Flash réglé automatiquement (environ 6000 K sans flash qui transmet sa température) ; Personnalisé 2000–10000 K ; Température de couleur 2500–10000 K, « par paliers de 100K ». Le réglage par défaut n'est pas écrit ; l'illustration du menu montre « AWB ».
- **Correction** ([canon-eos-r50-wb-correction-fr](https://cam.start.canon/fr/C011/manual/html/UG-05_Shooting-1_0170.html)) : « Un niveau de correction bleu/ambre est égal à environ 5 mireds » ; l'étendue n'est pas écrite.
- **Aucune page lue ne décrit la méthode de la balance automatique.**
- **Formules** (Wikipedia, source secondaire, révisions du dossier) : chromaticité (x, y) du lieu de Planck (approximation de Kim et collègues, 1667–25 000 K) ; X = x / y, Y = 1, Z = (1 − x − y) / y ; matrice XYZ vers sRGB linéaire ([wikipedia-srgb](https://en.wikipedia.org/w/index.php?title=SRGB&oldid=1378992844)) ; balance par gains sur chaque couche.
- **La scène** : Poly Haven ne publie ni la température de la lumière du parc ni la balance de développement de la photo autumn_hockey ([polyhaven-autumn-hockey](https://polyhaven.com/a/autumn_hockey)). Son auteur, Greg Zaal, écrit développer ses photos d'extérieur de jour à 5400 K (article « How to Create High Quality HDR Environments », blog de Poly Haven, 2019 : « Sets white balance to 5400k – the standard I use on all outdoor day-time HDRIs. »), d'où l'hypothèse K_ref = 5400 K, non mesurée.

## Modèle

- La photo de la scène est déjà développée avec une balance K_ref ; TutoPhoto rejoue ce développement avec la température K du réglage.
- w(T) : couleur, en sRGB linéaire, d'un corps noir à la température T. Gains : g(K) = w(K_ref) / w(K), couche par couche, divisés par le gain du vert. L'image en lumière linéaire est multipliée par g(K), avant l'exposition, le bruit et la courbe.
- K = K_ref : gains (1 ; 1 ; 1), l'image d'aujourd'hui ; K plus bas : image plus bleue ; plus haut : plus orangée.
- Valeurs à retrouver par le code, à 0,001 près (lieu de Planck, K_ref = 5400 K) : g(6000 K) = (1,0725 ; 1 ; 0,8933) ; g(3200 K) = (0,616 ; 1 ; 2,314) ; g(5200 K) = (0,973 ; 1 ; 1,045) ; g(7000 K) = (1,171 ; 1 ; 0,775).
- Automatique : gains (1 ; 1 ; 1), la balance de la photo de la scène ; l'image par défaut ne change pas. Choix de TutoPhoto ; l'autre voie (neutraliser une carte grise de la scène) réchaufferait l'image par défaut.
- Approximation à dire : un boîtier applique ses gains dans l'espace de son capteur ; TutoPhoto en sRGB linéaire, exact pour les gris, approché pour les couleurs saturées.

## Interface

- Un bouton dans la rangée du panneau, « BB · Auto », qui dit le réglage en cours, et une fenêtre « Balance des blancs » : Auto (par défaut), Lumière du jour (5200 K), Ombragé (7000 K), Nuageux (6000 K), Lumière tungstène (3200 K), Flash (environ 6000 K, sans flash qui transmet sa température : TutoPhoto n'a pas de flash), Température de couleur, avec un curseur de 2500 à 10 000 K par pas de 100 K. Les noms suivent le réglage des noms (Canon, Nikon, Sony) là où une table existe.
- Une note : la source des réglages ; « température de la lumière de cette scène : estimée, non mesurée » ; l'automatique garde la balance de la photo de la scène.
- Viseur : gains appliqués quand l'aperçu général est en marche ; photo : toujours. Mémoire : avec les réglages du boîtier (`tutophoto.boitier`). Légende : la balance seulement si elle n'est pas automatique.
- Par défaut, rien ne change : ni le viseur, ni la photo, ni les défis.

## Code et essais

- `app/src/camera/whiteBalance.ts` (nouveau, testé) : w(T), g(K), réglages ; gains dans le développement partagé du Sujet 40 ; panneau, `index.html`, `texts.ts`, `style.css`, légende (`ui/shutter.ts`).
- Routine : par défaut, « BB · Auto » et couleur du viseur inchangée ; « Lumière tungstène », le rapport bleu sur rouge d'une zone multiplié par plus de 3 ; « Ombragé », le rapport rouge sur bleu multiplié par plus de 1,4 ; avec `--photo`, de même sur la photo, et la légende.
- Fiche COU-02 : section « Simulateur » ; exercice dans le parc : Auto, Nuageux, Ombragé, Lumière tungstène, et dire lequel rend le haut blanc de Sophia le plus neutre. COU-01 seulement si les pages lues suffisent.
