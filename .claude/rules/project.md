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
- Checks: `.github/checks.json` declares them, and `python3 .claude/kit/checks.py run` plays those a change needs and writes the proof the pull request carries: the checks of the référentiel always, the build and the fast tests for a change to `app/`.
- Before any pull request: `python3 .claude/kit/leaks.py --commits all --tree`.
- Whole suite: `routine.yml`, which plays the checks of the référentiel, the build, the fast tests, the pages and the scenario on the four profiles (desktop, Android, iPhone, WebGL 1): by hand, for a major version and for a bot's pull request.
- For a patch, `checks.py run` plays a change to `app/` on the desktop profile alone, on the iPhone profile too for a style sheet, and a change to `content/` or `data/` on the pages alone; a minor or a major version plays the four profiles. Say the results of the routine in the pull request, with what it does not emulate: the graphics processor and Safari's engine (`docs/outillage.md`).

## Gotchas
- A public repository: nothing personal goes in a file, a commit, a pull request or a comment (`docs/publication.md`): no e-mail address but a "noreply" one, no phone number or postal address, no link to a private resource, no local path that shows a user name. The exceptions are Julien's name as the author of commits and as the copyright holder in `LICENSE`. If something leaked, tell Julien at once: a secret is revoked at its issuer, and published history is not rewritten.
- Commits take their author from `main` (`--author="$(git log -1 --format='%an <%ae>' origin/main)"`), with `Co-Authored-By: Claude <noreply@anthropic.com>` as their only trailer.
- Identifiers are stable, never renumbered; a retired one goes to `data/referentiel/retired.yaml`.
- Check the licence of any dependency, model or scene before adding it (`docs/licences.md`): code under MIT, content and data under CC BY-SA 4.0, third-party 3D models and textures under CC0 or CC BY only, with author, origin and licence in the metadata of the scene.
- Tests with beginners do not block the work: keep `docs/tests-a-faire-faire.md`, the list of the tests Julien will have done, up to date.
- Before touching a part of the simulator, read the open issues labelled `defaut` that concern it.

## Where each piece of information lives
- In `.claude/rules/project-docs.md`, read when a page is touched.
