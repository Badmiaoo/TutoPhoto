# This project's rules

## Scope
- TutoPhoto: an open-source photo simulator, in French, for beginners with a DSLR or a mirrorless camera (no smartphone, compact or bridge). First for Julien, a beginner himself: a personal, free project, not a product. Synthetic 3D scenes; one park scene today.
- A static site on GitHub Pages, published at each merge to `main`; everything runs in the browser, on Babylon.js. What the site does: `docs/fonctionnel.md`; how it is made: `docs/architecture.md`, `docs/outillage.md`.
- The source of truth is `data/` (reference list, situations, sources, milestones). The frame: `docs/cadrage.md`; the state and the work queue: `docs/STATE.md`.
- Realistic but simple: keep the behaviour closest to the real one, without perfect fidelity or details a beginner will not see. Where no source settles a point, an approximation is allowed if the screen says it is one.
- One simulated camera body, with an APS-C sensor; a setting chooses the names displayed: Canon's by default, Nikon's or Sony's.
- What helps a beginner master their camera and the basics (exposure, focus, a little composition) comes first; editing, drones and underwater photography are out of scope.
- A fiche teaches what is sourced: every factual claim carries its source (author, date, link), entered in `data/sources.yaml`. Legal content is written country by country, from official texts.
- Documentation, the site and the issues are in French. Existing French comments stay as they are until a change rewrites them.

## Commands
- Tests: `python3 scripts/validate.py && (cd app && npm run build && npm test)`
- Before any pull request: `python3 scripts/check_public.py --commits all` and `python3 scripts/changelog.py check --base origin/main`. A change to `app/public/scenes/` also runs `python3 scripts/check_scenes.py`.
- Full tests: a run by hand of `routine.yml`, which plays the scenario on the four profiles (desktop, Android, iPhone, WebGL 1); the CI plays it for a minor or a major version.
- For a patch, the routine of the CI plays a change to `app/` on the desktop profile alone, and a change to `content/` or `data/` on "routine (pages)". Say its results in the pull request, with what it does not emulate: the graphics processor and Safari's engine (`docs/outillage.md`).

## Gotchas
- A public repository: nothing personal goes in a file, a commit, a pull request or a comment (`docs/publication.md`): no e-mail address but a "noreply" one, no phone number or postal address, no link to a private resource, no local path that shows a user name. The exceptions are Julien's name as the author of commits and as the copyright holder in `LICENSE`. If something leaked, tell Julien at once: a secret is revoked at its issuer, and published history is not rewritten.
- Commits take their author from `main` (`--author="$(git log -1 --format='%an <%ae>' origin/main)"`), with `Co-Authored-By: Claude <noreply@anthropic.com>` as their only trailer.
- Identifiers are stable, never renumbered; a retired one goes to `data/referentiel/retired.yaml`.
- Check the licence of any dependency, model or scene before adding it (`docs/licences.md`): code under MIT, content and data under CC BY-SA 4.0, third-party 3D models and textures under CC0 or CC BY only, with author, origin and licence in the metadata of the scene.
- Tests with beginners do not block the work: keep `docs/tests-a-faire-faire.md`, the list of the tests Julien will have done, up to date.
- Before touching a part of the simulator, read the open issues labelled `defaut` that concern it.

## Where each piece of information lives
One piece of information, one place; the other pages point to it.

| Information | Page |
| --- | --- |
| The frame: for whom, the goal, the scope, the rules of the simulation | `docs/cadrage.md` |
| What changed, version by version | `CHANGELOG.md` |
| The state, the work queue, what waits for Julien | `docs/STATE.md` |
| Julien's decisions, dated and quoted | `docs/historique.md` |
| What stays open or unsourced, and the known defects | the repository's issues, labels `question-ouverte` and `defaut` |
| The tests Julien will have done, and their results | `docs/tests-a-faire-faire.md` |
| What the site does for the beginner | `docs/fonctionnel.md` |
| How the site is made, and the physical model | `docs/architecture.md`, `docs/outillage.md`, `docs/camera-physique.md` |
| The simulator's coming functions | `docs/specifications/` |
| The format of the fiches and of the reference list | `docs/contenus.md`, `docs/lire-le-referentiel.md` |
