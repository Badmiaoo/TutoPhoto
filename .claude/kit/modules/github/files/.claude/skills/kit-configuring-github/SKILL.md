---
name: kit-configuring-github
description: Says how the settings of the repository on GitHub are read and changed - the package's target and what is the repository's own, the tool that compares them (audit) and the one that writes them (apply, the user's act), a setting GitHub refuses, and what the audit reports by hand. Use when asked how the repository is configured on GitHub, before changing a setting, a ruleset, a label, a required check or a collaborator, and when reading what the tool reports.
---

# The settings of the repository on GitHub

- The settings of the repository on GitHub follow the package's target, `.claude/kit/github-target.json`.
  What is this repository's own is in `.github/repository.json`: its `description`, the `required_checks`
  of its default branch, its `collaborators`, and the `trusted_contributors` whose pull requests a
  session may merge unasked (`github.md`, "A contributor's pull request"). The check of the package's own workflow,
  `.github/workflows/kit-checks.yml`, is required wherever that file is, without being declared.
  `.github/repository.json` is read on the default branch: a pull request that changes
  `required_checks` is judged by the list it replaces.
  The target also names the labels a maintaining session sorts the issues with (skill
  `kit-maintaining`): the tool creates those that are missing and leaves the others.
- `python3 .claude/kit/github.py audit` reads the settings and says which differ from the target. It
  writes nothing: run it whenever the question is how the repository is configured.
- `python3 .claude/kit/github.py apply --go` writes the settings that differ. It is the user's act,
  from a terminal, with a token that administers the repository: show the audit, and wait for the
  user's explicit yes (core, Confirm first). In a cloud session the proxy refuses at least the settings
  of GitHub Actions (`github.md`).
- A setting GitHub does not offer on this repository, for its plan or its visibility, is reported
  with GitHub's own message: never work around it.
- A setting changed on GitHub's site is set back by the next `apply`. To change one for good, change
  the target in the package, or `.github/repository.json` for what is this repository's own.
- A second ruleset of the default branch, `Main updates`, is set where the repository belongs to a
  personal account and declares `collaborators`: only the owner, and Renovate where there is a
  `renovate.json`, update the branch, both through a pull request only, and the checks of `Main`
  still apply to them. Other accounts and GitHub Actions can no longer merge. GitHub reads a pull
  request as `blocked` (`mergeable_state`), the owner's included: the owner's merge through the REST
  API (`github.md`) passes, `gh pr merge` asks for `--admin`, which the merge guard refuses in a
  cloud session and asks about in a terminal, and a merge from GitHub's page is not tried. To undo
  it, set that ruleset's enforcement to "disabled" in the repository's settings; the next
  `apply --go` sets it back while a collaborator is declared.
- Where the Renovate app has no access to the repository, `apply` sets that ruleset with the owner
  alone and reports Renovate "by hand": give the app access, then run again.
- What `audit` reports "by hand" is a file to add or to align with a pull request (`SECURITY.md`, a
  license, the hooks of `.pre-commit-config.yaml` and the rules of `renovate.json`, compared with the
  package's templates) or an access to declare: propose it, do not apply it unasked. Such a line never
  stops the run: every repository is read to the end.
