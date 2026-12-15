# Git

The rules are in `CLAUDE.md` and the core; the steps before a commit are in skill `kit-verifying-commits`, opening a pull request in skill `kit-opening-pull-requests`. This memo holds the tool behaviour behind them.

## Pushes, conflicts and other people's branches
- A refused push says why in its `remote:` lines: read them whole, not through `tail`.
- A pull request in conflict: merge the up-to-date default branch into your branch, change only the conflict, and push. Propose a rebase instead only when the repository asks for a linear history; the user decides.
- To fix someone else's pull request, create a branch from their up-to-date branch and open a pull request that targets their branch; push to their branch, or rewrite it, only with the user's explicit agreement.
- An `origin` URL can embed a token: print `git remote -v` only through `sed -E 's#//[^@]*@#//#g'`.
- `git add -p` does not work without a terminal: it stages blindly or nothing, with exit 0.

## pre-commit
- The installer puts a `.pre-commit-config.yaml` in a repository that has none: gitleaks, large files, merge conflicts, shebangs and shellcheck. It is the project's from then on.
- `pre-commit install` installs a git hook: ask before running it.
- `pre-commit run --files` skips without a word a deleted path and one it cannot find from the current directory: without a single "Passed", nothing was checked.
- Hooks fix the working tree, not the index: a pass that modifies a tracked file exits 1, the next one 0.
- `check-added-large-files` and `check-shebang-scripts-are-executable` judge only staged files: hence the `git add` of new files before pre-commit.
- A secret detector such as gitleaks reads the files it is handed, staged or not, and prints where a secret sits, never its value.
- `pre-commit run -a` also fixes debt in files the change does not touch: report that debt, do not commit it.

## What a machine needs
- pre-commit, gitleaks and shellcheck are installed by the package's preparation script, `.claude/kit/prepare.sh`: as the setup script of a cloud environment, or run by hand on a local Ubuntu. In a cloud session of one repository, a session-start hook installs what is still missing.
- A missing tool is not yours to install during a task: say which one, and what the check would have judged.
