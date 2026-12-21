# Sessions and versions

The rules are in the core (Confirm first, Sessions). This memo holds the cycle a cloud session follows; in a terminal, the user drives it.

## One pull request, one version
- One subject at a time: a branch and a pull request per subject, opened as a draft with the first commit, so that nothing started stays on the machine only.
- Each merged pull request is a version. Its section heads `CHANGELOG.md`, as `## [X.Y.Z] - YYYY-MM-DD`, in a few lines: what changes for the user, what was verified.
- The number says how much the change matters. Patch (`Z`): nothing a user sees changes in function, as with a fix, content, documentation or tooling. Minor (`Y`): a function a user sees is added or changed. Major (`X`): a break, or a new generation of the product. A pull request takes the highest level its changes reach.
- The level decides what a session plays (`.claude/rules/workflows.md`): the checks of the parts touched for a patch, all those a session can play for a minor or a major version. The whole suite runs on GitHub Actions for a major version, for a bot's pull request and on demand.
- The workflow `.github/workflows/kit-checks.yml` refuses a pull request whose version already has a tag, or whose last commit is not the proof of the checks it needs. At the merge, `.github/workflows/kit-version.yml` puts the tag `vX.Y.Z` and publishes the release: a cloud session cannot push a tag.
- `docs/STATE.md` is short: where things stand, the work queue, what waits for the user. One state, no story: it must be enough to resume from a new session with the repository alone. A pull request changes it when one of the three changes, and never to say its version or what it brings, which `CHANGELOG.md` holds: a line every pull request rewrites collides with every other open one.

## Merging, in a cloud session only
- The package's check does not run on a draft: push work in progress there at no cost. When the pull request is complete, bring its branch up to date with the default branch (`python3 .claude/kit/catch-up.py` merges it, gives the pull request the version that follows and settles the changelog, a manifest's version and the state page), play its checks (`python3 .claude/kit/checks.py run`), push the proof and mark it ready: that starts the check that reads it.
- Merge your own pull request once CI is green on its last commit, with a squash, never a merge commit, then check that the tag of the version is there (skill `kit-opening-pull-requests`). Another contributor's is merged only in a session the user started with skill `kit-maintaining`.
- Merges made while the checks could not run prove nothing. Once they run again, play the whole suite on the default branch before building on it, and say what it finds.
- A thread of a Project does not merge: several threads work at once, and no guard runs there. Merging stays the user's.
- A choice that changes what the user gets is theirs: ask it in the session, as a question with choices, your recommendation first. It suspends only the work that depends on it, and a pull request that holds such a choice is not merged before the answer.

## The next session
- One session, one action (core, Sessions): a pull request merged or sent back to its author, an issue sized, an issue treated, a plan written, a plan executed. Whatever its outcome, the work restarts from a new session, and a session never takes a second action: a long conversation rereads all of itself at every call. Development restarts from `docs/STATE.md`.
- An issue that takes an analysis before its treatment is two sessions, and a subject that takes a plan is two as well: the session that analyses or plans writes what it found on the issue of the subject, filed if it has none, and stops, and the next one treats it from there.
- If the user is there, tell them to run `/clear`. Otherwise create the next session yourself, with the same model, and the instruction to resume from `docs/STATE.md`, or, in a chain the user started with skill `kit-maintaining`, the instruction that skill gives.
- Each session sets an hourly wake-up, which does nothing while the work advances, and removes it at the end. A session that stops to wait for the user's answer removes it first, and sets it again once it resumes: the answer wakes the session, and each wake-up sends the whole conversation again.
- A finished session archives itself, always, and last: its action finished, the tag read if it merged a version, the next session created, the wake-up removed, nothing unpushed, no question left without an answer. It needs no go (core, Confirm first), and a finished session never stays open. A session that works or waits for an answer does not archive itself.
- Depth limit: a session at depth 8 can create no session and set no wake-up. The session at depth 7 has the next one created by the starting session of the chain, which it unarchives first; if that is refused, it asks the user.
