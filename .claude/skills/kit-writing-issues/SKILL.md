---
name: kit-writing-issues
description: Writes a GitHub issue to the package's minimal template - a "scope: action" title, then what was observed, what is expected and the acceptance criteria - shows it, and files it once the user agrees, or at once in a cloud session. Use when asked to write, draft, propose, create or reword an issue or a ticket, and when a finding wider than the current change deserves one.
---

# Writing an issue

Outside a cloud session, an issue is proposed, never filed unasked: show the text and wait for the
user's go. In a cloud session, file it once its text is written, and give its link (`core.md`,
Confirm first). An exploitable security weakness never goes in an issue (`CLAUDE.md`).

## What gets one

- What was met in real work, or what loses work or data on a command or an input someone would
  write.
- One issue per cause. A finding that has the cause of an open issue, or that the same change would
  fix, goes on that issue, as a comment or a criterion, and gets none of its own.
- A gap of a guard, a hook that refuses or asks, gets one only when a session met it in real work,
  or when a command written the ordinary way loses what nothing brings back. A command made up to
  get past the guard, by hand or at random, gets none: bash has no end of forms, and the guards are
  a second net. When the change at hand is about that guard, a line of its `CHANGELOG.md` section
  names the gap; else leave it out.
- An issue closed as not planned is not filed again, unless what its closing waits for has happened.

## The text

- Title: `<scope>: <action>`, the scope being the part of the repository concerned and the action
  starting with a verb, as in `installer: refuse a target that is not a git repository`.
- Body, in Markdown, in the language of the repository's other issues, else the user's:

  ```markdown
  ## Observed
  <what happens today, where it was seen (`path:line`, a command and its output), since when>

  ## Expected
  <what should happen instead, and why it matters>

  ## Acceptance criteria
  - [ ] <a check someone can run, with its expected result>
  ```

- Add `## Leads` only for a cause or a fix you can back with evidence, and `## Links` for the pull
  requests, issues or pages it depends on. No section stays empty.
- One issue, one subject. Each criterion can fail: "works well" is not one.
- No secret, token, personal data or internal host name in the text.

## Filing it

1. Search the issues for the same cause first, the closed ones included, and comment on the open
   one instead of a duplicate: outside a cloud session, propose the comment first.
2. Once the user agrees, or at once in a cloud session, write the body to a file and create the
   issue as `.claude/reference/github.md` says. Give back its number and URL.
3. A `TODO`, `FIXME` or `HACK` the change leaves carries that number: `# TODO(#123): ...`.
