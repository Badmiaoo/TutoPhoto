---
paths:
  - ".github/workflows/**"
---
- Pin each action to a commit SHA, with its version in a comment on the same line: a tag can move.
- Declare `permissions` at the top of a workflow, with the least it needs; a job that needs more
  says so itself.
- A job that writes (a tag, a release, a deployment) runs only on the default branch.
- The checks of a pull request run once it is ready, not while it is a draft, and a newer commit
  cancels the run of an older one (`concurrency` with `cancel-in-progress`): work in progress is
  pushed to a draft at no cost. Put the draft state in the name of the group
  (`${{ github.event.pull_request.draft }}`): else the run of a draft, which plays nothing, can
  cancel the run that starts when the pull request is marked ready, and no check plays. A check of what a pull request makes public at once, such as a
  leak in its description, runs on a draft too.
- Every ready pull request runs the fast checks (lint, types, build, unit tests) and, of the slow
  tests (a browser, a device matrix, a container), those of the parts it touches, on one
  configuration, with a small core that always runs. A file the map of parts does not know, or one
  many parts share, plays the core widely rather than nothing.
- The whole suite, every slow test on every configuration, runs for a minor or a major version and
  on demand (`workflow_dispatch`), never for a patch. `.claude/kit/version-level.sh` gives the level.
- The merge runs no check again on the default branch: the pull request was judged on that code,
  brought up to date first. Only the version tag runs there.
- A step that plays several checks reports each failure by its name, as an annotation
  (`::error title=<check>::<the end of its output>`), and goes on to the next: one run names
  every failure, and the annotation is what a session that cannot read the logs has.
- A secret comes from the repository's secrets, never from a file.
- The check a pull request must pass runs the commands `.claude/rules/project.md` records, the
  same ones a session runs before a push.
