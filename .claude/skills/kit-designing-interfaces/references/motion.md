# Animations, gestures, sounds

To read before adding a transition, a gesture or a sound.

## Decide to animate

- Animate only what helps to understand (a change of state, an origin, a success), plus, on a public page, a single opening movement if it carries the idea of the page. Remove decorative loops.
- The more frequent an action, the less it is animated. An animation seen a hundred times a day annoys.
- Change blindness: animate what would go unnoticed, people do not see what they did not see move.
- One point of attention at a time, the rest is dimmed.
- Micro-interactions give the product its character: a transition between pages, a responsive button, a text that arrives at the right moment. Choose a few, not all.
- Always plan the version without movement, with `prefers-reduced-motion`.

## Starting values

- Curves: ease-out for an entrance, ease-in-out for a move on the screen. Curved paths rather than straight lines.
- Durations: 150 to 250 ms for a dropdown menu, 30 ms of offset between the lines of a list, exits about 20% shorter than entrances.
- Scales: pressed button at 0.97, popover starting at 0.95, moving element stretched by 12% at most.
- Overlap the old and the new state: the new one enters before the old one has finished leaving.
- Give weight to reveals and changes of colour: they must be noticed.

## Springs and bounces

- Yes for gestures and their limits (dragging, end of a list): a resistance feels natural, a dead stop looks like a bug.
- Yes for a rare moment, such as a success. No for menus, tabs and page transitions. The bounce goes slightly past the final position, then settles.
- Toggle: no bounce by default, it is a frequent action.

## Recipes

- Menu or popover: is born from the element that opens it and returns there, never from the centre.
- Icon that replaces another: cross-fade with a little scale and blur.
- Success: a small pulse rather than a plain « Enregistré ». Keep a text for screen readers.
- Element that opens: make it grow instead of replacing it, the eye does not lose it. Same `layoutId` for shared objects with Motion.
- Striking appearance: a mask that sweeps rather than a plain fade.
- Search icon that unrolls into a field; button that becomes a progress bar then comes back; skeleton that reveals itself as content.
- Rare effects, for a presentation page: liquid heart, magnetic button, bubble tilted by speed, pill whose back catches up with its front.
- Editorial lists on scroll: line that unfolds and reveals its content, diagonal sections with images set down in a slight scale, lines that extend horizontally, lines that stack, vertical opening with parallax.
- Editorial lists on hover: background that changes and image that appears, content that shifts to show a button, image under the cursor, folded line that reveals its details, images that grow. Plan the touch equivalent.
- Vocabulary to describe a movement: squash and stretch, anticipation, staging, pose to pose, follow-through, ease-in, ease-out, arcs, secondary action, timing, exaggeration, solid drawing, appeal.

## Gestures and mobile

- Read the intention: the speed and the distance of the finger are enough to tell two actions apart. Help more when the user hesitates.
- Do a lot with little, to the point that the design is no longer noticed. But an invisible gesture must never be the only access to a function.
- Adapt the control to the context: the iPhone shows two buttons when unlocked, a slide when locked, to avoid presses in the pocket.
- Do not break the system gestures: back from the left edge, back to the top by the status bar, shake to undo.
- After a first web draft, make a pass for mobile alone: gestures, transitions, feel.

## Sounds

- Rare on the web, so distinctive, but it surprises: a discreet sound, started only after an explicit action, with a setting to turn it off. `[verified S7]`
