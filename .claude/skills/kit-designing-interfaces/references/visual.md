# Colour, typography, space, shapes, icons

To read before setting the colours, the texts and the grid of a screen.

## Colour

- Split in 60-30-10: 60% for the background, 30% for the surfaces (cards, panels) in a slightly lighter or darker shade of the background, 10% for the brand colour. White background for a light rendering, almost black for a more tech one.
- Keep the brand colour for what the user must touch. Spotify keeps it for Play, Pinterest for Save. Each colour has a role; a colour without a role is removed.
- Check by squinting: if several elements stand out by their colour, it is used in too many places.
- Build the identity with two mood colours and one accent. Examples: mandarin orange + forest green, bright yellow accent; onyx black + electric indigo, mint green accent; slate blue + navy blue, raspberry pink accent.
- Tint the greys slightly rather than use a pure grey. Keep the same hue across all the shades of a colour. On a coloured background, tint the text instead of using pure black.
- No gradient nor glow by default. If one is justified, avoid the grey in the middle by adding at 50% the colour that sits between the two on the colour wheel.
- Another solution for the gradient: interpolate in OKLCH, `linear-gradient(to right in oklch, a, b)`, available in recent browsers since June 2024. `[verified S1]`
- Purple is justified as a dark solid (plum, fig, aubergine) for a luxurious rendering, possibly with a butter yellow or a lime green. Avoid light purple, and never take it as the default colour: the purple gradient is a marker of AI. A cultural code, not a measure. The association with luxury comes from the time when the pigment, very rare, was reserved for sovereigns.
- Check the contrasts: 4.5:1 for body text, 3:1 for large text (24 px, or about 19 px in bold), icons and field borders (WCAG AA). `[verified S2, S3]`
- An illustration can have its own colours, as long as the colour of the buttons does not appear in it.

## Dark mode

- Very dark grey background, no pure black: Material Design recommends #121212. Pure white text on pure black creates a halo. `[verified S4]`
- Softened white text: 87% opacity for the main one, 60% for the secondary, 38% for the disabled (Material values). `[verified S5]`
- Soften the brand colours in dark mode, without going below the contrast thresholds.

## Typography

- Align long paragraphs left, never centred.
- Body text in normal weight: if everything is bold, nothing stands out.
- Line height tighter on titles than on body text.
- Labels in sentence case, without a capital on each word.
- Texts of different sizes on one line: align them on the baseline, not on the centre.
- Defects to fix in CSS:
  - Text that moves when it turns bold: reserve the width of the bold version
  - Text badly centred vertically: `text-box: trim-both cap alphabetic`, to set on the element that contains the text, without effect on a flex container
  - Underline that cuts the g and the y: `text-underline-offset`
  - `sub` and `sup` that distort the line height: `line-height: 0`
  - Titles that jump at each breakpoint: `clamp()`
  - Acronyms too present: small capitals
  - Straight quotes and apostrophes: switch to curly ones; in French, « » with non-breaking spaces
  - File names: truncate in the middle to keep the extension
  - Gaps between words in a narrow column: `hyphens: auto`, with the `lang` attribute on the page
  - Long titles that give uneven cards: `line-clamp`
- Table figures aligned right, with `font-variant-numeric: tabular-nums`.
- Without a remote font, a free font can be embedded in the file (woff2 in base64, reduced to the useful characters) if its licence allows it. Otherwise, a stack of system fonts chosen with care.

## Space and layout

- Let it breathe: do not fill every centimetre. Space is one of the most visible markers of premium.
- More space above a title than below, to attach it to its content.
- In a button or a card, more padding on the sides than at the top and bottom.
- Stacked texts: base the spacing on the height of the smallest.
- Group what goes together by proximity before adding a frame.
- A name, an identifier or an amount is not cut in the middle of a word. In a table, check the longest value in the narrowest column.

## Cards

- A card is justified when its content stands on its own: a product, a testimonial, a file. Otherwise, space and alignment are enough. No trio of icon cards by default.
- Never a card inside a card: flatten.

## Radii and shadows

- Nested radii: outer radius = inner radius + padding. Example: 24 + 16 = 40. The other way, inner radius = outer radius - padding, with 0 as a minimum.
- Corners with continuous curvature (squircle) as a progressive enhancement: `corner-shape: squircle` with a `border-radius`. Supported by Chrome and Edge since version 139 and by Safari since 27.3, not yet by stable Firefox: the classic rounded fallback must stay right. Interest: the classic radius goes at once from the straight line to the circle, and the eye perceives the jolt. `[verified S6]`
- Stack several small shadows rather than a single big one.

## Optical correction

- Centre by eye and not only by calculation: the Play triangle is shifted right to look centred.

## Icons and logo

- Real icons, of one family, in place of emojis.
- An icon is worth its acquired convention: use the expected symbol, and add a label as soon as there is a doubt.
- A new brand keeps its name beside the symbol. Reduce to the icon only where space is short (favicon, app icon). Nike and Starbucks kept theirs for decades: a brand simplifies once the public recognises the sign without reading, not to become known.

## Design system

- Define once colours, typography, spacing, radii, shadows, buttons and states (hover, focus, click, disabled), then code no isolated value any more.
- Keep the same identity over time; do not change style from one screen to another.
