// Espaces de la ponctuation française, pour les textes du simulateur (`texts.ts`), de l'activité de LUM-02, de l'accueil et
// des fiches (`scripts/build-pages.mjs`, sur le HTML fini).

/**
 * Espaces de la ponctuation française, posées ici pour tous les textes plutôt qu'écrites dans chacun : espace
 * insécable (U+00A0) avant « : » et à l'intérieur des guillemets, espace fine insécable (U+202F) avant « ; », « ? »
 * et « ! » (https://en.wikipedia.org/w/index.php?title=Non-breaking_space&oldid=1380511995, sections « Spacing punctuation in
 * French » et « Narrow non-breaking space », d'après le Lexique
 * des règles typographiques de l'Imprimerie nationale ; `data/sources.yaml`, wikipedia-non-breaking-space). Une ligne ne peut
 * plus commencer par la ponctuation (Sujet 13). Module à part pour que l'activité de LUM-02 s'en serve sans charger la table du simulateur (Sujet 14).
 */
export function frenchSpaces(text: string): string {
  return text
    .replace(/ :/g, "\u00a0:")
    .replace(/ ([;?!])/g, "\u202f$1")
    .replace(/« /g, "«\u00a0")
    .replace(/ »/g, "\u00a0»");
}

/**
 * Spaces of the simulator's texts: those of the punctuation, and the ones that keep a group on one line (issue #298), a
 * number or its placeholder with its unit, "ISO 100", a camera name, a mode and its letters. Apart from frenchSpaces, which
 * the build of the pages runs on finished HTML, where a number and a letter can be an attribute. The tables of `texts.ts` go through it when
 * they load, a text composed in `ui/` when it is written in the page.
 */
export function simulatorSpaces(text: string): string {
  return frenchSpaces(text)
    .replace(/([\d}]) (?=(?:mm|cm|µm|m|px|ms|s|d'IL|IL|Mio|vps|%)(?![\p{L}\p{N}'’]))/gu, "$1\u00a0")
    .replace(/\bISO (?=\d)/g, "ISO\u00a0")
    .replace(/\b(EOS(?= R?\d)|Z(?= 6\b)|A7(?= III\b)) /g, "$1\u00a0")
    .replace(/\b([Mm]odes?|[Ee]n|Zone|Continu) (?=(?:[A-Z]|Av|Tv|Lo|Mid|Hi)(?![\p{L}\p{N}'’]))/gu, "$1\u00a0");
}
