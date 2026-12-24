---
paths:
  - "/*.md"
  - "**/README.md"
  - "**/{doc,docs}/**"
---
- Documentation says how to use, install and change the thing, and stays true: update it in the
  change that makes it false.
- A repository's documentation lives in the repository: `README.md` first, then `docs/` when more is
  needed, with images in `img/` and diagrams in `graph/`. None of these folders is created ahead.
- It states behaviour and its reason, and points to the source rather than copying a rule or a
  figure; measured durations, dated figures, counters and history go in the commit or the pull
  request, while a behavioural cadence ("every 5 minutes") stays.
- A text file has a declared place or is not committed: `README.md`, `CHANGELOG.md`, the pages of
  `docs/` that the table of `.claude/rules/project.md` lists, `.claude/`, and the folders the
  project declares to the check `text-places` in `.pre-commit-config.yaml`. That check refuses a
  `.md` or `.txt` file anywhere else.
- Before a new page, find the page that already holds the subject and change it: one piece of
  information, one place. A new page gets its line in that table in the same change.
- What a session learns goes where it belongs, not into a file of its own: a decision to the issue
  of its subject, in the user's words (`core.md`, Sessions), a task or a finding to an issue
  (skill `kit-writing-issues` says which), the state to `docs/STATE.md`, a lesson to a rule once
  the user agrees, the reason for a change to its commit and its pull request.
- Create no decisions page unasked. Where `.claude/rules/project.md` lists one, it gets one line
  per decision: what was decided, and the link of the issue that holds it.
- No memory folder, no dated report, no copy of a page, no plan left behind: a report is given in
  the conversation, in the pull request or in an issue.
- When a spec or a plan is delivered, fold what stays true into the living documentation and
  remove the rest in the pull request that delivers it: git keeps it.
