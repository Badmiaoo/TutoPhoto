"""PreToolUse hook on Bash: send the terraform forms the permission rules miss to the form they match.

`Bash(terraform apply *)` asks before an apply, but a rule matches a command as written: it misses
`terraform -chdir=<dir> apply` and `/usr/bin/terraform apply`. This hook denies those, with the
command to run instead, so that the confirmation applies, bypass mode included. It reads the
command through wrappers, shell keywords, the strings and heredocs handed to a shell and each `$(...)`,
quoted, in an unquoted heredoc or neither. It also denies a question that the permission rules cannot see:
the subcommand behind `bash -c`, `eval`, `trap`, `env`, `exec`, `sudo` or `coproc`, or that `xargs` adds, is not
matched as written. What `ssh` runs on another machine is left alone: no rule matches it, so there is no form
to send it to.
"""
from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path

ASKED = {'apply', 'destroy', 'import', 'refresh', 'taint', 'untaint', 'force-unlock', 'test',
         'state'}
ASKED_WORKSPACE = {'new', 'delete'}


def _guard():
    path = Path(__file__).with_name('kit-git-guard.py')
    spec = importlib.util.spec_from_file_location('kit_git_guard', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def asked(words: list[str], guard) -> tuple[str | None, str, list[str]] | None:
    """(directory that `-chdir` gives, subcommand, words after it) when `words` run a terraform command that
    waits for a confirmation."""
    start = guard.command_index(words)
    if start >= len(words) or Path(words[start]).name != 'terraform':
        return None
    chdir, subcommand, rest = None, None, []
    for index, arg in enumerate(words[start + 1:], start + 1):
        if arg.startswith('-chdir='):
            chdir = arg.split('=', 1)[1]
        elif not arg.startswith('-'):
            subcommand, rest = arg, words[index + 1:]
            break
    if subcommand not in ASKED and not (
            subcommand == 'workspace' and rest[:1] and rest[0] in ASKED_WORKSPACE):
        return None
    return chdir, subcommand, rest


def refusal(words: list[str], guard, via: str = '') -> str | None:
    found = asked(words, guard)
    if found is None:
        return None
    start = guard.command_index(words)
    chdir, subcommand, rest = found
    plain = 'terraform ' + guard.shell_join([subcommand, *rest])
    if chdir is not None:
        return (f'Blocked: `-chdir` hides `terraform {subcommand}` from the permission rule that '
                f'asks before it. Run `cd {guard.shell_word(chdir)} && {plain}` instead, so that '
                'the confirmation applies.')
    if '/' in words[start]:
        return (f'Blocked: `{words[start]}` hides `terraform {subcommand}` from the permission '
                f'rule that asks before it. Run `{plain}` by its name, so that the confirmation '
                'applies.')
    hiding = guard.hiding_wrapper(words[:start]) or via
    if hiding:
        return (f'Blocked: `{hiding}` hides `terraform {subcommand}` from the permission rule '
                f'that asks before it. Run `{plain}` directly, as a command of its own (`cd` to '
                'the directory first if it needs one), so that the confirmation applies.')
    return None


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-terraform-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    guard = _guard()
    # A rule sees through a bare `xargs`, but not a subcommand that `xargs` adds.
    texts = guard.texts(command)
    seen = {found[1] for text, via in texts if via not in ('xargs', guard.REMOTE)
            for words in guard.quoted_commands(text) or [] if (found := asked(words, guard))}
    for text, via in texts:
        if via == guard.REMOTE:
            continue  # no rule asks about another machine: "run it directly" would act on this one
        for words in guard.quoted_commands(text) or []:
            found = asked(words, guard)
            if via == 'xargs' and found and found[1] in seen:
                continue
            reason = refusal(words, guard, via)
            if reason:
                print(json.dumps({'hookSpecificOutput': {
                    'hookEventName': 'PreToolUse', 'permissionDecision': 'deny',
                    'permissionDecisionReason': reason}}))
                return 0
    return 0


if __name__ == '__main__':
    sys.exit(main())
