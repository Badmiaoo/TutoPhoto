# Checklist

To go through on the real rendering. Without a browser, go through it on the code and say so. In a review, sort the defects by impact: what blocks the action, what raises a doubt, what lacks finish.

## Three quick tests

1. **Squinting** (or a blurred capture): the title, the main action and the product stay distinct. If everything blends, work on size, space or accent. If too many things stand out, remove colour.
2. **Five seconds**: someone who discovers the screen can say what it is and what to do. If not, take the jargon out of the title and bring the product forward. When alone, read only the title, the button and the image: is that enough?
3. **Removal**: for each element, does the message hold without it? If so, remove it.

## Blocking

- [ ] One obvious main action per screen
- [ ] No dead link or button; what is not connected yet is reported, never simulated
- [ ] Contrast of 4.5:1 for text, 3:1 for icons and field borders
- [ ] Everything usable with the keyboard, with a visible focus
- [ ] A visible label on each field, the error shown beside the field
- [ ] Nothing overflows at 390 px, no horizontal scrolling, no word cut in two in a table or a button
- [ ] Empty, loading, error and success states planned
- [ ] No invented review, figure, logo or urgency; placeholders reported
- [ ] Leaving or cancelling is as simple as signing up

## Credibility

- [ ] The signs of `references/anti-ai.md` that are present are justified by the project, or else removed
- [ ] The buttons say what happens
- [ ] Nothing looks dated or abandoned (styles of another era, an old date, an empty block)
- [ ] Public page: the title speaks of the visitor's problem or result
- [ ] Public page: a real proof near the action, or its place marked
- [ ] Public page: a striking element drawn from the subject from the first screen
- [ ] The texts were reread against the writing habits of AI (end of `references/conversion.md`)

## Finish

The project's brand guidelines win over these points.

- [ ] Brand colour kept for what can be touched
- [ ] Outer radius = inner radius + padding
- [ ] No card inside a card
- [ ] Titles attached to their content, long texts aligned left
- [ ] Icons of one family, centring corrected by eye
- [ ] Short animations, coming from what triggers them, cut by `prefers-reduced-motion`
- [ ] Light images, main image not deferred
- [ ] Values of colour, space and radius taken from the project's design system or from `docs/design.md`, no isolated value
