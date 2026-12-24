# UX laws, buttons, forms, loading, errors, accessibility

To read before designing a screen, a form or an interaction, and for accessibility.

## Laws to apply

- Jakob and the mental model: take up the conventions the user already knows. A redesign breaks their bearings: limit it and accompany it.
- Hick: fewer options, faster decision. A single main button per screen, lighter menus.
- Miller and chunking: few elements at a time. Cut long tasks into steps and long numbers into groups.
- Fitts: big and close beats small and far. On mobile, the main action at the bottom, near the thumb.
- Von Restorff: make the only important element stand out.
- Aesthetics and usability: a careful interface seems easier to use.
- Progressive disclosure: common settings first, the rest on demand.
- Recognise rather than remember: show shortcuts and recent choices.
- Postel: accept varied input formats (spaces, dashes), give back a single format.

## Feedback and loading

- Show something in less than 400 ms after each action (Doherty threshold).
- Very short loading: no spinner.
- Skeleton when the structure of the content is known, with blocks at the dimensions of the final content. Choose it for clarity: studies contradict each other on perceived speed. `[verified S8, S9]`
- Say what is happening (« Vérification du paiement ») instead of « Chargement ». Only if it is true.
- Measurable duration: a progress bar, slow at first, faster at the end, never stuck at 99%, and always tied to the real progress. `[verified S10]`
- Optimistic update: show the result before the server's answer, with a visible rollback on failure. Not for a payment nor a permanent deletion.
- Anticipate: preload the next content, search while typing, send a file before the final click (and delete it if the user gives up).
- Short and light animations: a slow animation makes the app seem slow.

## Real performance

- Speed is a design decision. Deloitte study for Google: 0.1 s better on mobile, 8.4% more conversions in e-commerce. `[verified S11]`
- Images in WebP or AVIF, at the right dimensions, well under a megabyte. A single heavy image penalises the whole page.
- `loading="lazy"` below the fold only. The main image visible at loading stays in normal loading, with `fetchpriority="high"`. `[verified S12]`
- Run Lighthouse before delivery and fix the points it raises, Core Web Vitals included.

## Buttons

- Say what happens or what one gets: « Trouver ma taille », « Recevoir mon code », « Voir comment ça marche ». Avoid « Valider », « Commencer », « Cliquer ici », « Voir plus », « Découvrir ».
- « Acheter » stays the right word at the moment of paying. « En savoir plus » only as a secondary action.
- First person possible: « Composer mon pack ». Seen in the examples of a video, without proof of an effect. `[to test]`
- Urgency (« avant minuit », « avant rupture ») only if it is true.
- Call to action of a landing page bigger than what seems normal. Text about half the height of the button.

## Forms

- A visible label above each field: the placeholder disappears while typing.
- Validate a field right after the answer, not while typing, and show the error beside the field. Test of 2009 on 22 people: 22% more success. `[verified S13]`
- Ask for the strict minimum. Two useful questions then the email beat ten fields.
- Slider to explore without a precise value, input field when the value is known. Synchronise them if both needs exist. Aiming at exactly 15,000 with a slider is tedious, and so is typing a number just to try.
- Password: a show button, a strong password offered, common passwords blocked, no confirmation field and no list of rules in red.
- Password, finish: an outline that serves as a gauge, doubled by a text, and monospace characters so that nothing moves.
- Password, optional touches of character: frosted glass, a small character that looks away while typing. For playful brands only.
- Touch input: a touch area wider than the visual, the last character of the password visible for a moment.
- Confirm the sending with a message, and save long forms.
- Field left empty: show nothing, the error comes at the sending. Field corrected: remove the error as soon as the input is right, and put the cursor on the first field to redo. Reserve the place of the message: an error that pushes the button makes the click miss.
- Few possible choices: show them all (radio buttons, segments) rather than hide them in a list. No default choice when a mistake is costly, such as production or staging.

## Prevent errors

- Keep Delete away from Save.
- Undo afterwards rather than confirm before, when the action is reversible. The confirmation window stays for the rare cases where neither undoing nor holding suits.
- Irreversible action: a long hold or a slide rather than a confirmation window. It must work with the keyboard, with an alternative.
- Where neither undoing nor holding suits, ask for the confirmation in the page, beside the element, naming what will be lost.
- Never simulate a success. If nothing is connected behind a button, plan a connection point marked in the code, an honest message on the screen, and say it first to the user.

## Empty states and comfort

- Each empty state explains the situation and offers an action.
- An inventory to draw from according to the product, never adding everything:
  - Find one's way: search, mobile menu, fixed header, table of contents, back to top, recent pages
  - Read: dark mode, text size, progress and reading time, printable version, date of update
  - Act: copy and share buttons, keyboard shortcuts, hover effects, show the password, filters and sorting, comparison tables, floating contact
  - Lose nothing: automatic saving, save for later, offline access
  - Other: language selector, folding FAQ with search, simple cookie banner

## Accessibility

- Alternative text, contrast, forms and components usable with the keyboard, visible focus, clear labels.
- A single H1, ordered titles, a « aller au contenu » link, a breadcrumb as soon as the site has several levels.
- Touch targets of at least 24 x 24 px (WCAG 2.2 AA); aim bigger on mobile. `[verified S14]`
- Legal pages and consent planned from the mock-up: legal notice, terms of sale and of use, privacy, cookies, refunds. Obligations to have validated according to the activity and the country.
- Ask only for useful data, and check what third-party integrations send (video, map).
