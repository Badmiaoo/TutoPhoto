# EXP-11 · Régler sans posemètre

## Explication

Une cellule n'est pas toujours là, et, pour certaines scènes à la répartition de lumière inhabituelle, s'en servir peut être difficile ; mais la lumière naturelle, comme celle de bien des scènes éclairées artificiellement, est prévisible, si bien qu'une table donne souvent l'exposition avec une précision raisonnable ([Wikipedia, « Exposure value », révision 1352562239](https://en.wikipedia.org/w/index.php?title=Exposure_value&oldid=1352562239), source secondaire, relue le 29 novembre 2026).

**La règle du f/16 au soleil.** Par beau soleil, pour un sujet en plein soleil, ouvre à f/16 et prends une vitesse égale à l'inverse de la sensibilité : à ISO 100, 1/100 s, ou 1/125 s quand c'est la vitesse la plus proche de l'appareil. Pour la même exposition, on ouvre d'un cran et on raccourcit la pose de moitié : 1/250 s à f/11 équivaut à 1/125 s à f/16 ([Wikipedia, « Sunny 16 rule », révision 1382475636](https://en.wikipedia.org/w/index.php?title=Sunny_16_rule&oldid=1382475636), source secondaire, lue le 29 novembre 2026). La règle repose sur la lumière que reçoit le sujet, pas sur celle qu'il renvoie : « As the rule is based on incident light, rather than reflected light as with most camera light meters, very bright or very dark subjects are compensated for » (même source). C'est pourquoi un sujet très clair ou très sombre, qui trompe la cellule (MES-03), ne la trompe pas.

**La table.** Kodak donne une ouverture par rangée pour son film TRI-X 400, à 1/500 s ([Kodak Alaris, fiche technique F-4017, « KODAK PROFESSIONAL TRI-X 320 and 400 Films », octobre 2021](https://kodakprofessional.com/sites/default/files/wysiwyg/film/f4017_trix_320400.pdf), page 2, lue le 29 novembre 2026). La fiche n'écrit pas « ISO » : la sensibilité de 400 vient du nom du film et de la ligne « Film Speed 400 » de l'appareil jetable qui en est chargé, page 1 ; l'article « Sunny 16 rule » parle de « ISO 400 Tri-X film ». À ISO 100, quatre fois moins sensible, il faut quatre fois plus de lumière : la même ouverture à 1/125 s. Wikipedia donne pour chaque rangée l'indice de lumination à ISO 100 (même article qu'au début). Dans la liste, l'ouverture de Kodak, puis l'indice de Wikipedia :
- sable clair ou neige au soleil (« Bright/Hazy Sun on Light Sand or Snow ») : f/22 ; 16 IL ;
- soleil, ombres nettes (« Bright or Hazy Sun, Distinct Shadows ») : f/16 ; 15 IL, à peu près la valeur de la règle du f/16 ;
- soleil voilé, ombres douces (« Weak, Hazy Sun (Soft Shadows) ») : f/11 ; 14 IL ;
- couvert lumineux, sans ombres (« Cloudy Bright (No Shadows) ») : f/8 ; 13 IL ;
- couvert épais, ou ombre ouverte, un sujet à l'ombre du soleil mais éclairé par une grande étendue de ciel clair (« Heavy Overcast, Open Shade ») : f/5.6 ; 12 IL pour l'un et l'autre.

Le calcul, avec la formule du simulateur, EV₁₀₀ = log₂(N²/t) − log₂(S/100) : f/16 à 1/500 s et ISO 400 donnent log₂(256 × 500) − log₂(4), soit 16,97 − 2 ≈ 15, la valeur de Wikipedia ; f/16 à 1/125 s et ISO 100, log₂(256 × 125) ≈ 14,97, la même. La neige ou le sable clair demandent un cran de moins que le soleil ordinaire, f/22 au lieu de f/16, dans les deux tables.

L'article « Sunny 16 rule » donne une table voisine, à la vitesse de la règle, mais pas tout à fait la même : f/4 pour l'ombre ouverte ou le coucher de soleil, là où Kodak donne f/5.6 pour l'ombre ouverte, un cran de différence.

**Quand ces règles cessent de marcher.**
- **Heure du jour** : la table de Kodak vaut pour des sujets moyens éclairés de face, de deux heures après le lever du soleil à deux heures avant son coucher ; Wikipedia dit de même pour le soleil direct.
- **Sujet qui n'est pas éclairé de face** : pour un sujet proche à contre-jour, Kodak conseille f/8 au lieu de f/16 à la même vitesse, deux crans de plus ; Wikipedia, en règle approximative, un cran de plus pour un éclairage de côté et deux à contre-jour. La table de l'article « Sunny 16 rule » n'ajoute qu'un cran à contre-jour, alors que l'article rapporte aussi les deux crans de Kodak : les sources lues divergent.
- **Intérieur et nuit** : la table de Wikipedia donne d'autres valeurs, et sur une plage de plusieurs IL : de 5 à 7 pour un intérieur de maison, de 7 à 8 pour une rue la nuit avec ses vitrines. La règle du f/16, faite pour la lumière du jour, ne s'y applique pas.
- **Toujours** : ces valeurs sont des repères à manier avec prudence ; elles sont arrondies à l'IL entier, et laissent de côté bien des facteurs que détaillent les guides d'où elles viennent (Wikipedia).

## Simulateur

TutoPhoto n'a pas le mode « cellule cachée » que prévoit la fiche du référentiel : l'indicateur d'exposition reste affiché. Pour t'exercer sans lui, ne le regarde pas avant d'avoir lu le bulletin.

Dans la fenêtre « Exposition », ouverte en touchant le bouton de l'indicateur (« M · −0,2 IL »), choisis « M : Exposition manuelle » et décoche « AUTO » sous « Sensibilité ISO » : tu fixes l'ouverture, la vitesse et l'ISO toi-même, et l'appareil ne rattrape rien. Après chaque photo, la première ligne du bulletin, « Exposition », donne l'écart en IL entre la lumière que la photo a reçue et une exposition correcte de la scène : positif, la photo est surexposée ; négatif, sous-exposée. En M, avec la correction d'exposition à zéro, l'indicateur montre le même écart. Quand le point visé est écrêté, la ligne du bruit le dit (« hautes lumières écrêtées »).

Le parc n'a qu'une lumière : 12,5 IL pour ISO 100, la même où que tu vises. C'est une valeur déclarée, à mi-chemin des rangées « Typical scene, cloudy bright (no shadows) » (13) et « Typical scene, heavy overcast » (12) de la table de Wikipedia, faute de savoir laquelle décrit la photo à 360° du parc, prise par ciel couvert (voir SIT-01), dont la luminance n'est pas publiée. D'après la documentation du simulateur, les personnages et les objets y sont probablement environ deux fois trop clairs par rapport au fond photo, ce qui est établi par le calcul, pas mesuré dans un rendu. L'heure, le soleil, la neige, l'intérieur et la nuit ne sont pas simulés : seules les rangées du ciel couvert peuvent s'y essayer.

## Exercice

La fiche du référentiel propose d'exposer trois scènes sans posemètre ; le parc n'a qu'une lumière, l'exercice est adapté : trouve la rangée de la table qui lui convient. Dans la fenêtre « Exposition », choisis M, décoche l'ISO auto et laisse la correction à « ±0,0 IL » ; règle ISO 100 et 1/100 s, la vitesse de la règle à ISO 100. Puis, sans regarder l'indicateur, prends une photo à l'ouverture de chaque rangée et lis l'exposition sur le bulletin :
- sable clair ou neige au soleil, f/22 ;
- soleil, ombres nettes, f/16 ;
- soleil voilé, ombres douces, f/11 ;
- couvert lumineux, f/8 ;
- couvert épais ou ombre ouverte, f/5.6 ;
- ombre ouverte ou coucher de soleil de l'article « Sunny 16 rule », f/4.

Quelle rangée approche le mieux la lumière du parc ?

Le calcul, avec les formules du simulateur : sur ses échelles au tiers de cran, les valeurs exactes sont des puissances de 2. f/22 vaut 2^4,5 ≈ 22,6 ; f/11, 2^3,5 ≈ 11,3 ; f/5.6, 2^2,5 ≈ 5,66 ; f/16, f/8 et f/4 valent 16, 8 et 4 ; 1/100 s vaut 2^(−20/3) s, environ 1/102 s. À ISO 100, EV₁₀₀ = log₂(N²) + 20/3 : 15,67 à f/22, 14,67 à f/16, 13,67 à f/11, 12,67 à f/8, 11,67 à f/5.6, 10,67 à f/4. L'écart est 12,5 moins cette valeur : −3,2 ; −2,2 ; −1,2 ; −0,2 ; +0,8 ; +1,8 IL.

Mesuré le 28 décembre 2026 dans le site construit, au cadrage de départ, au 50 mm, la mise au point au centre du cadre, à cinq instants de la scène : le bulletin donne ces six valeurs, et l'indicateur les mêmes. Sur l'écran de revue, bouton « Infos », affichage « hautes lumières » (MES-07) : aucun pixel n'est à la valeur maximale à f/22 et à f/16 ; moins de 0,1 % de l'image à f/11, de 1,5 à 1,8 % à f/8, de 3,9 à 4,7 % à f/5.6 et de 7,4 à 8,8 % à f/4. Le point visé peut être écrêté dès f/5.6, selon ce que touche le centre du cadre. Le promeneur et le chien traversent le cadre : tes parts de pixels écrêtés seront voisines, pas identiques ; l'écart d'exposition, lui, ne dépend que des réglages.

Réponse : les deux rangées du ciel couvert encadrent le parc ; à 1/100 s, f/8, couvert lumineux, est la plus proche (−0,2 IL), et f/5.6, couvert épais, surexpose de 0,8 IL. Le parc étant déclaré à mi-chemin de ces deux rangées, à 1/125 s elles se tromperaient toutes deux d'un demi-IL (f/8 et 1/125 s font 13,0 sur les échelles du simulateur, f/5.6 et 1/125 s 12,0) ; à 1/100 s, la pose plus longue d'un tiers de cran avantage f/8. La rangée du plein soleil sous-expose de 2,2 IL : une table ne vaut que pour la lumière qu'il fait vraiment.
