// Non-breaking spaces of the simulator's texts (`texts.ts`), of the activity of LUM-02, of the home page and of the fiches
// (`scripts/build-pages.mjs`, on the finished HTML).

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

/** A unit that stays with the number before it, not the first letters of a longer word. "µ" is written U+00B5 or U+03BC. */
const UNIT = "(?:mm|cm|[\\u00b5\\u03bc]m|m|px|ms|s|d'IL|IL|Mio|vps|%)(?![\\p{L}\\p{N}'’])";
const NUMBER_UNIT = new RegExp(`([\\d}]) (?=${UNIT})`, "gu");
// In finished HTML: a link or a code, a tag, else the space between a number and its unit, which bold can separate.
const HTML_NUMBER_UNIT = new RegExp(`<(a|code)\\b[^>]*>.*?</\\1>|(\\d(?:</?strong>)?) (?=(?:</?strong>)?${UNIT})|<[^>]*>`, "gsu");

/**
 * Spaces of the pages, on their finished HTML: those of the punctuation, and the one between a number and its unit (issue
 * #448). Tags and their attributes, links and code keep the latter as written: a source's title is its author's.
 */
export function pageSpaces(html: string): string {
  return frenchSpaces(html).replace(HTML_NUMBER_UNIT, (whole, _tag, number?: string) => (number === undefined ? whole : `${number}\u00a0`));
}

/**
 * Spaces of the simulator's texts: those of the punctuation, and the ones that keep a group on one line (issue #298), a
 * number or its placeholder with its unit, "ISO 100", a camera name, a mode and its letters. Apart from pageSpaces, which
 * the build of the pages runs on finished HTML, where a number and a letter can be an attribute. The tables of `texts.ts` go through it when
 * they load, a text composed in `ui/` when it is written in the page.
 */
export function simulatorSpaces(text: string): string {
  return frenchSpaces(text)
    .replace(NUMBER_UNIT, "$1\u00a0")
    .replace(/\bISO (?=\d)/g, "ISO\u00a0")
    .replace(/\b(EOS(?= R?\d)|Z(?= 6\b)|A7(?= III\b)) /g, "$1\u00a0")
    .replace(/\b([Mm]odes?|[Ee]n|Zone|Continu) (?=(?:[A-Z]|Av|Tv|Lo|Mid|Hi)(?![\p{L}\p{N}'’]))/gu, "$1\u00a0");
}
