---
name: kit-verifying-commits
description: Runs the checks a repository requires before a commit - pre-commit on the paths a change touches, then the tests of what the change touches - with a bound on retries, and hands back to the user any check that cannot pass. Use before every commit, a change to docs or tests included, when asked to check a change before it is committed, and when asked to run pre-commit or the tests on a change.
---

# Verify a change

Two checks, in this order: pre-commit on your paths, then the tests of what you changed. Each
has a bound below. When you reach it, or meet a failure your change did not cause, stop and hand
back with the report at the end. Fix your change, never the check.

## pre-commit

A repository without a `.pre-commit-config.yaml` has no pre-commit check: say so in the report and
go to the tests.

Your paths are the files your change creates, modifies or deletes, as
`git status --porcelain --untracked-files=all` prints them: relative to the repository root, so
run from there; without the option, a new directory shows as its name alone, and pre-commit
judges nothing in it. The Bash tool starts at the root (`core.md`, Sessions); if an earlier command
moved it, run `cd <absolute root path>` as a command of its own first.

1. `git add` the files you created: hooks such as `check-added-large-files` and
   `check-shebang-scripts-are-executable` judge only indexed files.
2. Run `pre-commit run --files <paths>` as a command of its own, with a 10-minute `timeout`. No
   `cd "$(...)"` before it and no `echo $?` after it: either makes it need approval, and the Bash
   tool reports a non-zero exit itself. A run moved to the background goes on: never start another
   beside it. Never `-a`: it rewrites files outside your change.
3. Read the output, not only the exit code:
   - No `Passed` line means nothing was judged: paths read from another directory, a list passed
     as one word, or deletions only. Say so in the report.
   - `files were modified by this hook`: see the next section, then run once more.
   - A failure in what you wrote: fix it, then run again.
   - A secret detector failed: what it names is a secret until the user says otherwise. Take it out
     of your change and tell the user, who replaces it if it was real. Mark a false positive the
     way the detector documents (`gitleaks:allow` in a comment at the end of the line, for
     gitleaks) only once they agree.
4. Stop and hand back when:
   - a hook fails or rewrites files twice in a row the same way, or a third run still fails;
   - the failure does not come from your change: a missing or broken tool (pre-commit, a linter or
     a detector the configuration calls), a hook environment that cannot be fetched, a network,
     proxy or credential error, a timeout, or an error in a file you did not change, which is the
     repository's debt. Repair nothing in the environment (`.claude/reference/git.md` says what a
     machine needs), and leave `.pre-commit-config.yaml` alone even when a hook's message suggests
     editing it.

The commit hook runs pre-commit again on what `git commit` records and refuses the commit while it
fails: each refusal counts as one more run.

## Files a hook rewrote

A formatting hook can work on a whole directory, and so rewrite files you did not touch.

- A rewrite joins your change: stage the file after the hook ran, or commit by path. The commit
  hook judges the working tree, but `git commit` without paths records the index, which still
  holds the copy from before the hook.
- Name every file a hook changed that you did not write, in the report and in the pull request.

## Tests

In a repository that declares its checks (`.github/checks.json`), run before the commit the tests
of what you changed, with the command the declaration gives: the whole list plays once, when the
change is complete, with `python3 .claude/kit/checks.py run` (skill `kit-opening-pull-requests`).
Without a declaration, run the tests with the command `.claude/rules/project.md` records; without
one, say that no harness is recorded and run nothing you would have to guess.

- Not run here, and named in the report: a recorded suite or test that needs a service, the
  network, credentials, a cloud account or a built image, such as smoke and integration tests.
  The verdict is then `stopped`: the user decides whether to commit. A check that
  `.github/checks.json` marks `full_only` is named too, and does not stop: the project has already
  decided that no session plays it (skill `kit-opening-pull-requests`).
- A failure your change causes: fix your change and run again, twice at most. Any other failure,
  from a missing credential, service or tool or in code you did not touch, goes back to the user
  at once.

## Report

Fill this in whether you stopped or everything passed:

```
Paths: <n> - <paths>
pre-commit: <k> run(s); last: exit <code>, <p> Passed, <f> Failed, <s> Skipped; <hook id: first error line> | no configuration
Rewritten by hooks: <path: in the commit | left out, why> | none
Tests: <command>: <result> | not run: <suite, why>
Verdict: passed | stopped: <what the user must decide or do>
```
