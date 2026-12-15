# Repository rules

Memos are in `.claude/reference/`. This project's rules, `.claude/rules/project.md`, may replace a
package rule by quoting it with its reason, except the core's "Confirm first" and "Truth", which only
the user relaxes, in the session. Propose the replacement; the user writes it.

## Tracking, commits and the package
- Tracking goes through the repository's issues: a `TODO`, `FIXME` or `HACK` carries its issue
  number, and a wider finding gets an issue proposed, never filed unasked (skill
  `kit-writing-issues`). An exploitable security weakness stays in the conversation, out of issues,
  pull requests and comments; fix it only when asked, discreetly.
- A commit subject is imperative and its body says why. Branch names and other conventions come from
  the project's rules. No link to a Claude session, and no `Claude-Session` line, goes in a commit, a
  pull request or a comment: reread a description after each write and remove the link a tool added.
- Each merged pull request is a version: its section heads `CHANGELOG.md`, and it rewrites
  `docs/STATE.md` (`sessions.md`).
- Before every commit, run the skill `kit-verifying-commits`; open or update a pull request with the
  skill `kit-opening-pull-requests`. Before a call to GitHub, read `github.md`.
- CI logs and decrypted variable files carry secrets: read them through a filter.
- The package's files are those listed in `.claude/hooks/kit-protect-package-files.py`: change them
  in the package, whose next installation overwrites a local edit. Installing it is the user's act:
  never run `.claude/kit/install.sh`.

## Reviews, models and sessions
- Review with the `kit-reviewer` subagent when the user asks and for the changes the core names,
  using the skill `kit-reviewing-changes`; reread a one-file change that cannot break anything
  yourself.
- Models by role: Opus analyses, plans and reviews; Sonnet executes a written plan; Haiku does small
  tool tasks (searches, lookups, formatting). Under `opusplan`, the start model, plan mode is only
  for a new plan, one Sonnet can run alone: files, steps, decisions, checks.
- The prompt cache lasts five minutes, or an hour where the setting asks for it: before handing back
  for a longer wait, propose `/compact` with what to keep.
- For an orchestration, read `.claude/reference/orchestration.md` before writing the plan.
