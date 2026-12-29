---
name: kit-writing-instructions
description: Holds the instruction files of Claude Code to what makes them followed and cheap - what earns a line in a file every session reads, what goes in a path-scoped rule, a memo, a skill or a hook, how a permission rule or a hook is tried on its variants, and how a change is judged by an isolated run. Use when writing or changing CLAUDE.md, a rule, a memo, a skill, an agent, a hook, a command or the settings of Claude Code, and when reviewing such a change.
---

# Instruction files

- Each line of an instruction file prevents an error seen in practice and holds for nearly every
  session, in plain words without emphasis. A rule for one part of the code goes in a path-scoped
  rule, a procedure in a memo or a skill, and a rule file meant for every project names no
  particular team, tool or repository.
- What has to hold every time goes in a hook, a deny or ask rule, or a test. Try each pattern on
  its variants: a Bash rule matches the command as written (`git -C . push` escapes
  `Bash(git push *)`), a Read deny leaves a script that opens the file free, and a PreToolUse hook
  judges the command before it runs.
- A hook, a `deny` or `ask` rule, a plugin or a variable of one repository goes in its
  `.claude/settings.project.json`, never in `.claude/settings.json`, which the package composes. The
  file holds `permissions.deny`, `permissions.ask`, `hooks`, `env` and `enabledPlugins`, and only
  adds: what the package sets, an `allow` rule and a path that starts with `!` are refused. Then run
  `python3 .claude/kit/settings.py compose` and commit the files it names. Write it only when the
  user asks: a hook runs in their terminal and can approve a call. The pull request says that it
  changes this file, and is merged, in a cloud session too, only on their yes.
- What has to hold in a Project thread is written in a rule or a skill: the thread reads neither the
  repository's hooks, nor its permission rules, nor its `env` block.
- Judge a change by an isolated `claude -p` run rather than by rereading, and start from
  Anthropic's page on the practice. `--setting-sources project,local`, `--strict-mcp-config` and
  `blockReadsOutsideWorkingDirectories` keep the workstation's own configuration out; a throwaway
  HOME loses a login stored there. `--permission-mode`, `--allowedTools` and `--max-turns` bound
  what the run may do, and `--output-format json` gives a result a script can read.
- Put the trial repository outside the session's scratchpad, in a folder of its own from
  `mktemp -d /var/tmp/trial.XXXXXX`: Claude Code loads no instruction file from a scratchpad,
  neither `CLAUDE.md` nor `.claude/rules/`, and the output of the run does not say so. Give each
  run `--debug-file <log>`, then play `grep -F '[CLAUDE.md] not loading' <log>` before trusting
  it: a line it prints names a place left unread, and such a run judged nothing.
- Before merging, run `/doctor prompt-audit`. `/doctor` also proposes cuts in a checked-in
  `CLAUDE.md`, and `/skill-doctor` lists the skills that go unused and what they cost.
