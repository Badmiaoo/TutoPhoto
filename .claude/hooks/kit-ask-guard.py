"""PreToolUse hook on Bash and Workflow: ask before what waits for the user, outside a cloud session.

An ask rule prompts in every session and every mode, and no hook can lift it: "a matching ask rule
still prompts even when the hook returned "allow" or "ask"" (Anthropic, "Configure permissions",
precedence among rules, hooks and mods). A cloud session works alone, and nobody answers there. So
the commands below are not ask rules but this hook: outside a cloud session (CLAUDE_CODE_REMOTE is
not `true`) it asks before each of them; in one it gives no decision, and the session's permission
mode decides. It reads a command through wrappers, a path, `git -C` and git's other global options,
gh's repository option, quotes, a `bash -c` string and the substitutions of a quoted word, which a
rule matches only as written. An irreversible deletion, `gh repo delete` or a `gh api` call with
DELETE, stays an ask rule in settings.json: it asks in a cloud session too.
"""
from __future__ import annotations

import importlib.util
import json
import os
import sys
from pathlib import Path

GIT_SUBCOMMANDS = ('tag', 'rebase', 'pull')
# (program, its first positional words, the flags of which one must be given)
COMMANDS = (
    ('pre-commit', ('install',), ()),
    ('npm', ('install',), ('-g', '--global')),
    ('npm', ('i',), ('-g', '--global')),
    ('pipx', ('install',), ()),
    ('brew', ('install',), ()),
    ('gh', ('pr', 'review'), ()),
    ('gh', ('pr', 'close'), ()),
    ('gh', ('pr', 'reopen'), ()),
    ('gh', ('pr', 'ready'), ()),
    ('gh', ('issue', 'create'), ()),
    ('gh', ('issue', 'close'), ()),
    ('gh', ('run', 'rerun'), ()),
    ('gh', ('run', 'cancel'), ()),
    ('gh', ('workflow', 'run'), ()),
    ('gh', ('release',), ()),
)
TOOLS = ('Workflow',)
# gh takes its repository option anywhere, before the subcommand too, with the repository as the
# next word (`gh pr -R o/r close 7`): that word is no subcommand.
GH_REPOSITORY = ('-R', '--repo')


def _beside(name: str):
    """A hook script that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _positional(name: str, rest: list[str]) -> list[str]:
    """The words of `rest` that are neither options nor the repository given to gh's option."""
    found: list[str] = []
    value = False
    for word in rest:
        if not value and not word.startswith('-'):
            found.append(word)
        value = name == 'gh' and word in GH_REPOSITORY
    return found


def _asked(words: list[str], guard) -> str:
    """What the simple command `words` runs that waits for the user, as a short label, else ''."""
    start = guard.command_index(words)
    if any(Path(word).name == 'sudo' for word in words[:start]):
        return 'sudo'
    if start >= len(words):
        return ''
    name, rest = Path(words[start]).name, words[start + 1:]
    positional = _positional(name, rest)
    for program, leading, flags in COMMANDS:
        if (name == program and tuple(positional[:len(leading)]) == leading
                and (not flags or set(flags) & set(rest))):
            return ' '.join([program, *leading, *flags[:1]])
    return ''


def asked(command: str, cwd: Path, guard) -> list[str]:
    """The labels of what `command` runs, or runs inside itself, that waits for the user."""
    found: list[str] = []
    for text, _ in guard.texts(command):
        found += [f'git {call[0]}' for call in guard.git_calls(text, cwd)
                  if call[0] in GIT_SUBCOMMANDS]
        commands = guard.quoted_commands(text)
        if commands is None:  # a quote that does not close: read more rather than less
            commands = [words for words, _ in guard._crude_segments(text) if words]
        found += [label for label in (_asked(words, guard) for words in commands) if label]
    return list(dict.fromkeys(found))


def main() -> int:
    if os.environ.get('CLAUDE_CODE_REMOTE') == 'true':
        return 0
    try:
        event = json.load(sys.stdin)
        tool = event['tool_name']
        if tool in TOOLS:
            found = [tool]
        else:
            command = event['tool_input']['command']
            found = asked(command, Path(event.get('cwd') or '.'), _beside('kit-git-guard.py'))
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-ask-guard: no tool call in the hook input ({error!r})', file=sys.stderr)
        return 0
    if found:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'ask',
            'permissionDecisionReason': (
                f'Outside a cloud session, {", ".join(f"`{label}`" for label in found)} waits for '
                "the user's confirmation (core.md, Confirm first; kit-ask-guard)."),
        }}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
