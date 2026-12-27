---
paths:
  - ".github/workflows/**"
  - ".github/checks.json"
---
- Pin each action to a commit SHA, with its version in a comment on the same line: a tag can move.
- Declare `permissions` at the top of a workflow, with the least it needs; a job that needs more
  says so itself.
- A job that writes (a tag, a release, a deployment) runs only on the default branch.
- A workflow of a pull request runs once the pull request is ready, not while it is a draft, and
  a newer commit cancels the run of an older one (`concurrency` with `cancel-in-progress`): work
  in progress is pushed to a draft at no cost. Put the draft state in the name of the group
  (`${{ github.event.pull_request.draft }}`): else the run of a draft, which plays nothing, can
  cancel the run that starts when the pull request is marked ready, and nothing plays. No job
  runs on a draft: what a pull request makes public at once, its title and its description, is
  checked by the session before it writes them, and by the job once the pull request is ready.
- On a pull request, GitHub Actions plays no check of the project that a session has played where
  the change was made: a minute on a runner is billed. It runs the package's own workflow
  (`.github/workflows/kit-checks.yml`), which reads the proof that they were played. A bot's pull
  request, a fork's and, with `full_for_contributors`, a contributor's play the whole suite instead.
- `.github/checks.json` declares the checks of the project. `checks` lists them, each with its
  `name` and the command a session runs from the root of the repository (`run`). `always` plays
  it for every change; `paths` plays it, for a patch, only when a changed file matches one of its
  patterns, where `**` crosses directories, a pattern that starts with `!` leaves files out and
  an empty list matches nothing; `full_only` keeps it for the whole suite. Beside the list:
  `docs`, the paths that count as documentation with `docs/`, the Markdown files of the root,
  `LICENSE` and the package's own files; `manifests`, the files whose version number alone does
  not count as a change; `full`, the file name of the workflow that plays the whole suite;
  `tests`, an object with `files` (the patterns of the test files) and `run` (a command that takes
  test files at its end); `full_for_contributors`, `true` or `false`.
- `python3 .claude/kit/checks.py run` plays the checks a change needs, on a working tree that
  holds nothing uncommitted, and records them in the message of an empty commit, the last of the
  branch: the proof. Nothing else writes that commit, and a commit after it calls for a new run.
  The declaration that counts is the one of the base branch: a new check, or a changed command,
  is asked for from the next pull request. A declaration that cannot be read is refused in the
  pull request that carries it.
- What a change needs: the checks declared `always`; nothing more when it touches only the
  documentation and the version number; for a patch, the checks that name no `paths` and those
  whose `paths` it touches; all of them for a minor or a major version, and when it changes a
  manifest beyond its version number, a workflow of the project or the declaration. A check
  declared `full_only` (an image to build, a device, a service) never plays in a session. The
  package's own files, `.claude/` and its two workflows, change with an update of the package,
  which its own repository tests: they count as documentation.
  `.claude/kit/version-level.sh` gives the level.
- The whole suite, `full_only` checks included, runs on GitHub Actions in the workflow `full`
  names: by itself for a ready pull request of a bot, such as the monthly one of the dependencies,
  or from a fork, which no dispatch can play; for a major version, where the package's workflow
  launches it once the proof is read; and on demand (`workflow_dispatch`). Its `on` has
  `pull_request` and `workflow_dispatch`, and each of its jobs carries this condition, with
  `full_for_contributors` or without:
  `github.event_name == 'workflow_dispatch' || (github.event.pull_request.draft == false &&
  (github.event.pull_request.user.type == 'Bot' ||
  github.event.pull_request.head.repo.full_name != github.repository))`.
- A push to another contributor's pull request starts nothing there: the session that merges it
  starts the suite on its branch, once, on the commit it will merge (skill
  `kit-opening-pull-requests`). Until then, that pull request can show a green package check with no
  test played: it is merged by a session, or after the whole suite was seen green on its last commit.
  In a cloud session, the merge guard refuses the merge without that run, each of its jobs passed
  and none skipped.
- `full_for_contributors` needs `full`: the package's workflow then asks no proof of a pull
  request whose author is not the repository's owner. The base branch's value alone counts, so the
  key applies from the pull request after the one that adds it. It starts nothing by itself:
  without `workflow_dispatch` in the workflow, nobody can play those checks. In a repository an
  organization owns, no author is the owner: every pull request that is not a bot's counts as a
  contributor's.
- `python3 .claude/kit/checks.py red` plays, with `tests.run`, the test files a change adds or
  modifies on the code it started from. Exit 1: everything passes there, so no test run
  shows what the change does. Exit 0: something failed, or there was nothing to run; an error of
  the runner (a missing module, a file it cannot collect) exits 0 too and is no red test, so read
  which. Exit 2: the script could not run. It runs the change's code where it is called: in a
  session, never on a contributor's pull request.
- The merge runs no check again on the default branch: the pull request was judged on that code,
  brought up to date first. Only the version tag runs there.
- Only the pull request being merged is brought up to date, one at a time across sessions: a waiting
  one is left as it is, since each update of a ready one would play its checks again.
- A step that plays several checks reports each failure by its name, as an annotation
  (`::error title=<check>::<the end of its output>`), and goes on to the next: one run names
  every failure, and the annotation is what a session that cannot read the logs has.
- A secret comes from the repository's secrets, never from a file.
- The workflow of the whole suite runs the commands `.github/checks.json` declares, the same
  ones a session plays, and those of the `full_only` checks.
