# This project's rules

This file is yours: installing the package never replaces it. Keep it short, since it loads in every
session: the check `project-weight` refuses it past about 1,500 tokens. Delete these three lines and
the sections you leave empty.

## Scope
- What this repository does, in one sentence, and what it does not do.

## Commands
- Checks: `.github/checks.json` declares them, each with its command and when it plays;
  `python3 .claude/kit/checks.py run` plays those a change needs.
- Whole suite: the workflow the declaration names (`full`). Condition of its jobs:
  `workflow_dispatch`, or a ready pull request of a bot or of a fork. A session starts it before it
  merges a contributor's.
- Linters: the command that runs them.

## Gotchas
- What a newcomer breaks without knowing.

## Where each piece of information lives
- One line per page of `docs/`: what it holds, and no other page holds it. The check
  `text-places` refuses a text file anywhere else; a folder of content is declared to it with
  `--allow` in `.pre-commit-config.yaml`.

## Package rules replaced
- The rule quoted, then the project's rule and its reason.
