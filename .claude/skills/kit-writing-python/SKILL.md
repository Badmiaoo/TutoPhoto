---
name: kit-writing-python
description: Holds the Python Claude writes or changes to the package's conventions, lines added to an older file included - annotations, encodings, the options and dry run of a script that deletes or writes to a remote system, and retries around SDK calls. Use when writing or changing Python code, such as a script, a handler, a module, a CLI option, or a call to a cloud or API client.
---

# Python

`CLAUDE.md`, the rules of `.claude/rules/` and skill `kit-writing-tests` hold for Python as
written. The code around a change is not the standard: what you add or rewrite follows this skill
even in a file written the old way, and the lines you leave alone keep their style (`core.md`,
Scope). Where `.claude/rules/project.md` says otherwise, it wins.

## Code you write

- Annotate each parameter and the return with builtin generics and `|`, as in
  `dict[str, bool | None]`: never `Dict`, `List`, `Set`, `Optional` or `Union` from `typing`, even
  where the file imports them. Only where the project's rules, the runtime the code is deployed on
  or the image's `FROM` names a Python older than 3.10 does `|` in an annotation need
  `from __future__ import annotations` at the top of the module.
- Text I/O names its encoding: `open(path, encoding="utf-8")`, `path.read_text(encoding="utf-8")`.
- A docstring is one line saying what the caller gets: no `Args:` or `Returns:` block repeating
  the annotations.
- No option, parameter or environment variable the request does not need: a value the request
  fixes, such as 90 days, is a constant.
- A client that already retries throttling and transient errors, as cloud SDKs do, gets more
  attempts through its own configuration, where the client is created. Never wrap its calls in a
  loop, a sleep or a retry helper, even one the file already uses: each of its tries repeats all of
  the client's attempts.

## A script that deletes or writes

A script that deletes, or writes to a remote system, is a dry run unless given `--execute`: without
it, it logs each change it would make and makes none. A scheduled job passes `--execute`.

## In a review

None of this is a finding by itself: skill `kit-reviewing-changes` says what blocks, and an
annotation, a docstring or an option never does on its own.
