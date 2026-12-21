---
name: kit-maintaining
description: Maintains the repository in a cloud session, one thing at a time - the pull requests of other contributors first, then the open issues, then development. Use only when the user calls it by name - the call is their go for what it lists.
disable-model-invocation: true
model: sonnet
---

# Maintaining the repository

The user called this skill, or started with it the chain of sessions you belong to: in a cloud
session, that call is their go for the acts under "What the call allows", and for nothing else
(`core.md`, Confirm first). A session that was not started with it holds none of them. Every
review and comment you post here ends with the line `<!-- kit-maintaining -->`: the queue reads
it to know what waits for an answer.

## What comes next

Run `python3 .claude/kit/queue.py` and treat what its first line names. It reads the pull requests
and the issues for you: list none yourself. After a merge the work goes on in a new session;
after anything else, run the queue again.

## What the call allows

- On a pull request of another contributor whose branch is in the repository: reviewing it,
  bringing its branch up to date and pushing it, requesting changes, withdrawing your own request
  once it is answered, and merging it with a squash once the review does not block and CI is
  green.
- On an issue: a comment that asks what is missing, and the labels `quick-win`, `medium`,
  `complex` and `needs-info`.
- The issue labelled `for-the-user`: creating it and rewriting its text.

It allows no approval and no closing, and nothing on a pull request the queue gives to the user:
one from a fork, or one that touches `.claude/` or `.github/`.

## A pull request

1. Check out its branch (`git fetch origin <branch>`, `git switch <branch>`) and have the
   `kit-reviewer` subagent review it, from its description and its diff (skill
   `kit-reviewing-changes`).
2. A finding blocks, or a point of the review stays open after its pass at `max`: write the
   review in a file, friendly and in English: `@<author>` first, each blocking finding with its
   evidence and what would lift it, each open point with what would settle it, the marker last.
   Post it with
   `gh api repos/{owner}/{repo}/pulls/<number>/reviews -f event=REQUEST_CHANGES -F body=@<file>`.
   The queue skips the pull request until its author pushes or answers.
3. Nothing blocks and no point stays open: run `python3 .claude/kit/catch-up.py`, which merges
   the default branch and gives the pull request its new version. Of the lines of
   `docs/STATE.md` it prints, put back only what still holds. Play the checks
   (`python3 .claude/kit/checks.py run`) and push.
4. Withdraw a request for changes of yours that the author answered:
   `gh api -X PUT repos/{owner}/{repo}/pulls/<number>/reviews/<id>/dismissals -f message="Fixed in <sha>." -f event=DISMISS`.
5. Merge once CI is green on the last commit, as skill `kit-opening-pull-requests` says for your
   own pull request, from its step 4.

A conflict `catch-up.py` cannot settle, and a check that fails once the branch is up to date, are
findings that block: say them as in step 2, and push nothing.

## An issue

- To size: read each one (`gh api repos/{owner}/{repo}/issues/<number> --jq '.title, .body'`) and
  give it one label, with `gh api repos/{owner}/{repo}/issues/<number>/labels -f "labels[]=<label>"`.
  `quick-win`: one change in one place, no choice to make, one test proves it. `medium`: one
  subject over several files, with no choice that changes what the user gets. `complex`: more than
  one task, or a choice that is the user's.
- Unclear: comment what is missing, in the language of the issue, and label it `needs-info`. Once
  its author answers, the queue gives it back: give it its size, and leave `needs-info` on it.
- A `quick-win` or a `medium` is a subject like any other: its branch, its draft pull request
  whose description says `Closes #<number>`, its version (`.claude/reference/sessions.md`).
- A `complex` one: comment the plan and its cost on it (`.claude/reference/orchestration.md`) and
  leave it there. The go is the user's.

## What you report

A pull request the queue gives to the user, a pull request or an issue that looks obsolete, and
an issue that repeats another: change nothing there. Rewrite the issue the queue names as the
report, or create it with the title `maintenance: what waits for the user` and the label
`for-the-user`: one line per item, `#<number>: <what you saw and what you would do>`, the marker
last. Drop the lines that no longer hold.

## The next session

Create it as `.claude/reference/sessions.md` says, with this instruction and nothing more: "The
user started this chain of sessions by calling /kit-maintaining. Read
.claude/skills/kit-maintaining/SKILL.md and follow it."
