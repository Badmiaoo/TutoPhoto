# This project's rules

This file is yours: installing the package never replaces it. Keep it short, since it loads in every
session. Delete these three lines and the sections you leave empty.

## Scope
- What this repository does, in one sentence, and what it does not do.

## Commands
- Tests: the command a session runs before a push, the fast checks.
- Full tests: the whole suite, which a minor or a major version runs.
- Linters: the command that runs them.

## Gotchas
- What a newcomer breaks without knowing.

## Where each piece of information lives
- One line per page of `docs/`: what it holds, and no other page holds it. The check
  `text-places` refuses a text file anywhere else; a folder of content is declared to it with
  `--allow` in `.pre-commit-config.yaml`.

## Package rules replaced
- The rule quoted, then the project's rule and its reason.
