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
  pushed to a draft at no cost.
- The merge runs no check again on the default branch: the pull request was judged on that code,
  brought up to date first. Only the version tag runs there.
- A secret comes from the repository's secrets, never from a file.
- The check a pull request must pass runs the commands `.claude/rules/project.md` records, the
  same ones a session runs before a push.
