# GitHub

How a session talks to GitHub. The rules are in the core (Confirm first); opening a pull request is in skill `kit-opening-pull-requests`, writing an issue in skill `kit-writing-issues`.

## In a cloud session
- `CLAUDE_CODE_REMOTE` is `true`. Git and GitHub calls go through a proxy that holds the credentials: `GH_TOKEN` is a placeholder, and only the repositories attached to the session answer.
- The proxy refuses GraphQL: `gh pr`, `gh issue` and `gh api graphql` fail with a 403. Use the built-in GitHub tools, or REST through `gh api repos/{owner}/{repo}/...`, where `gh` fills the two placeholders from the remote.
- A push updates branches only: the proxy rejects a tag and a branch deletion. The tag of a version is put at the merge by the workflow `.github/workflows/kit-version.yml`. The proxy does not limit which branch a push updates: never pushing to the default branch is your rule to keep, and branch protection is the repository's.
- The package's settings turn the session link off (`attribution.sessionUrl`). Where one still appears, in a commit message or at the foot of a pull request description, remove it: a link to a Claude session is private.
- The proxy also refuses some `actions/` paths, such as the settings of GitHub Actions, and the alerts of secret scanning: these stay the user's.
- Leave the author of a commit as git is configured. A hook or a tool that asks to rewrite it asks for a force-push: do not follow it.

## In a terminal
- `gh` works whole. Use the same REST calls anyway, so that a procedure reads the same in both places.
- With a fine-grained token on a private repository, `check-runs` needs the Checks permission; `actions/runs?head_sha=<sha>` answers with the Actions permission.

## A contributor's pull request
A cloud session of the repository's owner merges it without asking the user where all of this holds, and the merge guard asks otherwise, naming what is missing:
- the repository is a personal account's and the session acts as that account;
- the author is in `trusted_contributors`, a list of logins, of `.github/repository.json` on the default branch;
- the branch is in the repository;
- the owner's last review with the line `<!-- kit-review: passes -->` is on the last commit, and no request for changes stands;
- GitHub played the workflow `full` of `.github/checks.json` on that commit and each of its jobs passed, none skipped (no push starts it: the session does, "REST calls");
- no file of `.claude/` or `.github/` is touched, nor `CLAUDE.md` or `.pre-commit-config.yaml`; `.claude/kit/VERSION` aside;
- no workflow still runs on that commit: until then the guard refuses the merge, whatever the mode;
- the merge is the call of "REST calls", alone, with `sha`; in auto mode, no commit status fails and the repository is the session's.

The guard proves that a review was posted for that commit, not that it was a good one.

The review is skill `kit-reviewing-changes`, which reads the issue the pull request closes. It goes to the user, and no passing review is posted before their answer, where the pull request closes no issue, where the problem of the issue is not found on the default branch, or where it changes a behaviour the issue does not ask for.

The session of the owner posts it on every contributor's pull request, as a review of its last commit: `gh api repos/{owner}/{repo}/pulls/<number>/reviews -f event=COMMENT -f commit_id=<last commit> -F body=@<file>`. The file says whether the problem of the issue was found, what the pull request does in plain words, each behaviour it changes that the issue does not ask for, or that there is none, and each point of the issue with its evidence, then `<!-- kit-review: passes -->` alone on its line. Where something blocks, post `event=REQUEST_CHANGES` instead: it says the same, without that line.

To bring a trusted contributor's branch up to date, once its review passes and it touches none of the files above, and only to merge it: take the merge turn (`python3 .claude/kit/queue.py --claim merge`), check it out, run `python3 .claude/kit/catch-up.py`, push without playing its checks, and go back to the up-to-date default branch, whose guard then judges the merge. Start the workflow `full` names on its branch and wait for it, as step 3 of "Merging, in a cloud session" (skill `kit-opening-pull-requests`) says, its reading of what the branch changes first. The commit changed: post the review again where `git log --remerge-diff <reviewed commit>..<last commit> --not origin/<default branch>` shows nothing but the merge of the default branch and what `catch-up.py` settled in it; else review what is new first. A shallow clone hides commits there: `git fetch --unshallow origin` first.

## Dependency updates
- Renovate opens one pull request a month for the minor and patch updates, and merges it once its checks pass. A security fix does not wait for that day: Renovate ignores `schedule` for it. A major update waits for the user in the Dependency Dashboard. A pull request whose checks fail waits for someone: treat it when the user asks, or when it blocks your task. Where it holds the fix of an alert, skill `kit-maintaining` says what a session of its chain does.
- Measure before judging: on the update's branch, which Renovate keeps up to date with the default branch, reproduce the failure, find which update causes it, and count what breaks (the step, the errors, the files). A failure that comes from a download or a runner is run again once before anything else.
- A small fix goes on the update's own branch: it touches only what the update broke, changes nothing the user gets, and the checks that failed prove it. Say in the pull request that it now needs a merge by hand: Renovate does not merge a branch someone else changed.
- Anything larger is a migration: propose an issue that says what breaks, as measured, and, once the user agrees, file it and hold that one update back with a rule in `renovate.json`, so that the others of the month still come. Closing the monthly pull request would drop them all: Renovate does not reopen an update that was closed; its dashboard recreates it.
- A dependency kept back on purpose says why where it is kept: a `description` on its rule in `renovate.json`.

## REST calls
- The default branch: `gh api repos/{owner}/{repo} --jq .default_branch`.
- The open pull request of a branch: `gh api "repos/{owner}/{repo}/pulls?head={owner}:<branch>&state=open"`.
- Read a pull request: `gh api repos/{owner}/{repo}/pulls/<number>`; its diff with `-H "Accept: application/vnd.github.diff"`.
- Open a draft: `gh api repos/{owner}/{repo}/pulls -f title="<title>" -f head="<branch>" -f base="<default branch>" -F draft=true -F body=@<file>`.
- Update one, while it is a draft: `gh api -X PATCH repos/{owner}/{repo}/pulls/<number> -F body=@<file>`, then read it back. The description of a ready pull request is not touched: the edit starts the package's check.
- Mark a draft ready: GitHub's REST API cannot. In a cloud session, the proxy takes `gh api -X POST repos/{owner}/{repo}/pulls/<number>/ccr/ready_for_review`, as a real session recorded in December 2026; the built-in GitHub tools do it too. In a terminal: `gh pr ready <number>`.
- Return a pull request to draft, in a cloud session: the same call, its path ending in `ccr/convert_to_draft`.
- Merge, in a cloud session and once CI is green: `gh api -X PUT repos/{owner}/{repo}/pulls/<number>/merge -f merge_method=squash -f sha=<last commit>`. With `sha`, GitHub refuses the merge if the branch moved since the checks. The merge guard reads the checks first. Run it alone, exactly in this form, `sha` in full, at most a `--jq .merged` after it: in auto mode, in a session that acts as the repository's owner, the guard then approves the merge of the owner's pull request, where any other form is left to the classifier, which can ask the user. So is one from a fork, one that touches `.claude/` or `.github/`, and one with a request for changes that stands. About anyone else's pull request, a contributor's or a bot's, it asks the user in every mode, but a trusted contributor's that lacks nothing ("A contributor's pull request"), and so it does about every merge in a session that acts as another account.
- Start the workflow `full` names on a branch of the repository: `gh api -X POST repos/{owner}/{repo}/actions/workflows/<file>/dispatches -f ref=<branch>`, which answers nothing; its run is then in `gh api "repos/{owner}/{repo}/actions/runs?head_sha=<sha>&event=workflow_dispatch"`. It plays the workflow file of that branch.
- The checks of a commit: `gh api repos/{owner}/{repo}/commits/<sha>/check-runs`, reading each `name`, `status` and `conclusion`. Why a job did not start, or what a failing step reported: `gh api repos/{owner}/{repo}/check-runs/<id>/annotations`; the logs of a job are not always within reach.
- Run the failed jobs of a run you started again: `gh api -X POST repos/{owner}/{repo}/actions/runs/<run id>/rerun-failed-jobs`, the run found by `gh api "repos/{owner}/{repo}/actions/runs?head_sha=<sha>"`.
- The tag and the release of a version: `gh api repos/{owner}/{repo}/git/ref/tags/v<version>` and `gh api repos/{owner}/{repo}/releases/tags/v<version>`.
- Create an issue: `gh api repos/{owner}/{repo}/issues -f title="<title>" -F body=@<file>`.
- A text goes in a file passed with `-F body=@<file>`, never inline: quoting breaks it, and a command line is readable.
- A job log, `gh api repos/{owner}/{repo}/actions/jobs/<id>/logs`, can carry secrets: read it through a filter, never whole.
