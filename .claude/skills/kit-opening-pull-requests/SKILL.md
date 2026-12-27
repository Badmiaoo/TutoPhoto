---
name: kit-opening-pull-requests
description: Commits a verified change, pushes its branch and opens or updates a draft pull request on GitHub, with a description that says what changed, why and how it was verified, then answers whether the pull request can be merged and, in a cloud session, marks it ready and merges it. Use when asked to commit and push a change, to open, create or update a pull request, to write its description, to say whether a pull request is ready to merge, or to merge it.
---

# Opening a pull request

`.claude/reference/github.md` gives the calls; this skill gives the order. Outside a cloud session,
merging a pull request, marking it ready or closing it waits for the user's explicit request;
approving one waits for it everywhere (`core.md`, Confirm first).

## Before the pull request

1. Run skill `kit-verifying-commits`. A verdict `stopped` goes to the user before any commit.
2. Commit on your own branch, never on the default branch: one commit, one intent, an imperative
   subject, a body that says why. Branch and commit conventions come from
   `.claude/rules/project.md`; without any, name the branch after the change in a few words.
3. Run `git fetch origin <default branch>`, then
   `python3 .claude/kit/leaks.py --commits origin/<default branch>..HEAD`; the local branch of that
   name can be far behind, and would add commits that are not yours to the range. Once pushed, what
   a commit carries about a person stays in the history. On a finding, rewrite the commit; a later
   commit that removes it is not enough. Then push the branch. In a cloud session this needs no go;
   in a terminal, push when the user asked for it. A refused push says why in its `remote:` lines:
   read them, and change nothing on the remote to get through.

The checks of the change are played once it is complete, not at each push. It is not complete while
a review or a re-review you started has yet to return: a finding would add a commit, and the proof
is about one tree. Until then, run only the tests of what changed (skill `kit-verifying-commits`).
Then `python3 .claude/kit/checks.py run`, on a working tree that holds nothing uncommitted, plays
those the change needs (`.github/checks.json`) and, when all pass, records them in an empty commit,
the proof the package's workflow reads on the pull request. A check that fails is fixed in a new
commit, and the command runs again. A commit after the proof, a merge of the default branch
included, calls for a new run. Never write that commit by hand. A check the declaration marks
`full_only` is not played here: name it under "Not verified".

## The pull request

4. Look for an open pull request of the branch first: update it rather than open a second one.
5. Write the description in a file. Where the repository has a template
   (`.github/pull_request_template.md`, at the root or under `docs/`, any case), fill every section
   of it. Without one, use these sections:

   ```markdown
   ## What and why
   <what the change does, and the reason; the issue it closes as "Closes #<number>">

   ## How it was verified
   <each check run and its result line; each covered behaviour by name; the scope of the tests:
   those of the parts touched, or the whole suite>

   ## Not verified
   <what was not run, why, and the command that would verify it> | Nothing.

   ## For the reviewer
   <what a line's correctness depends on and the diff does not show; files a hook rewrote> | Nothing.
   ```

6. Before the title or the description is written anywhere, play the package's check on each, in a
   file of its own: `python3 .claude/kit/leaks.py --text <file>`. No job reads a draft: what a pull
   request makes public at once is checked here.
7. Open it as a draft, with a title in the form of a commit subject, then read it back: title,
   draft state, base branch, description. The description claims nothing the diff does not do.
8. Give the user its URL. In a terminal, say what is left for them: review, mark ready, merge.

Everything is corrected while the pull request is a draft: a push costs nothing there, and no
job runs. It is marked ready once, when it is complete: each event on a ready pull request
starts the package's check. A ready pull request takes one push, complete, to fix a red check;
its title and its description are not touched again. Only the pull request being merged is
brought up to date with the default branch, by the session that merges it: a waiting one is left
as it is, however many merges have passed it.

## Can it be merged?

Answer from what GitHub says, read now: the checks of the head commit (each name with its
conclusion; a check still running is not a pass), whether the branch conflicts with its base, the
reviews asked for and given, and whether it is still a draft. Say what blocks, in one line each.
Where GitHub plays the checks of its author (step 3 below), the package's check is green with no test
played: it blocks until a run of the workflow `full` names has passed on the last commit.
Outside the case below, never merge on your own conclusion.

## Merging, in a cloud session

Only there, never in a thread of a Project, and only your own pull request, or another
contributor's once the user said yes, in this session, to merging that one, or a trusted
contributor's that lacks nothing (`.claude/reference/github.md`, "A contributor's pull request").

One pull request is merged at a time, across sessions. Once no choice of the user is open in yours,
and before its branch is brought up to date, take the turn:
`python3 .claude/kit/queue.py --claim merge`. Refused, another session is merging: leave the pull
request as it is and try again later. Release it (`--release merge`) once the merge is read back,
and as soon as you stop short of it, as on a red check or a question to the user. Where the merge
guard will ask the user about the merge, release it just before the call, since the answer can
outlast it: a merge that GitHub then refuses, its branch overtaken, takes the turn again. A turn you
claimed more than three hours ago has lapsed: do not release it, it may be another session's.

1. Its description is up to date, `CHANGELOG.md` is headed by the section of its version,
   `docs/STATE.md` says the state as it will be, its branch holds the up-to-date default branch,
   and its last commit is the proof of its checks, pushed (`python3 .claude/kit/checks.py run`).
   Where that command says there is nothing to play, it makes no commit: the change carries no
   proof, and none is waited for. Nor does another contributor's, where its author is not the
   repository's owner and the default branch's `.github/checks.json` declares
   `full_for_contributors`: do not play its checks, GitHub does (step 4).
2. No choice that is the user's waits for an answer in it.
3. Once `gh api repos/{owner}/{repo}/pulls/<number> --jq .head.sha` answers the commit you
   pushed, mark it ready: the checks do not run on a draft, and start now. Marked ready in the
   same command as the push, the check can judge the commit before it.
   Where GitHub plays the checks of its author (the default branch's `.github/checks.json` declares
   `full_for_contributors`, and the author is neither the owner nor a bot: in an organization's
   repository, you too), no push starts them. After your last push to the pull request, or on its
   last commit where you push none, start the workflow `full` names, once, and wait for it
   (`.claude/reference/github.md`, "REST calls"); a run of it already passed on that commit counts.
   Before you start it, read what the branch changes
   (`git diff --name-only origin/<default branch>...<head>`): where it holds a file of `.github/`, or
   a script that workflow runs on the default branch, the run is the branch's own version, with the
   repository's token and secrets, so ask the user first. A branch of a fork cannot be started there:
   GitHub plays it at each push.
4. CI is green on its last commit: every check completed, none failed, at least one passed, and
   the package's check (`.github/workflows/kit-checks.yml`) passed unless a bot opened the pull
   request. Where GitHub plays the checks of its author (step 3), the workflow `full` names has also
   passed on that commit; where the pull request changes `.github/` or a script that workflow runs,
   that run is its own version's and proves nothing alone: say so when you ask for the user's yes.
   A check still running is waited for; a skipped check judged nothing.
   The package's check absent or only skipped on the last commit of a ready pull request three
   minutes after it was marked ready or pushed: it did not start on this commit. Where the branch conflicts with its
   base, on which GitHub starts no workflow, leave it ready and, the merge turn taken, push it up to
   date (`python3 .claude/kit/catch-up.py`, then `checks.py run`, which is not run where GitHub plays
   a contributor's checks); else return
   your own pull request to draft and take step 3 again, once. A run of an earlier commit, played
   again, judges that commit again. Still without it, merging waits for the user.
5. Merge it with a squash, never a merge commit, naming its last commit so that a branch that
   moved is refused, and read the result back: merged, on the default branch.
6. Check that the tag of the version is there, then end as `.claude/reference/sessions.md` says
   under "The next session".
