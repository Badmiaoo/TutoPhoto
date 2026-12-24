"""PreToolUse hook on Bash and Workflow: ask before what waits for the user, outside a cloud session,
and before a `gh` command that destroys what nothing brings back, everywhere.

An ask rule prompts in every session and every mode, and no hook can lift it: "a matching ask rule
still prompts even when the hook returned "allow" or "ask"" (Anthropic, "Configure permissions",
precedence among rules, hooks and mods). A cloud session works alone, and nobody answers there. So
the commands below are not ask rules but this hook: outside a cloud session (CLAUDE_CODE_REMOTE is
not `true`) it asks before each of them; in one it gives no decision, and the session's permission
mode decides. It reads a command through wrappers, a path, `git -C` and git's other global options,
gh's repository option, quotes, a string or a heredoc handed to a shell or to `ssh`, the words `xargs` adds
and each `$(...)`, quoted, in an unquoted heredoc or neither, which a rule matches only as written.

What destroys for good asks in a cloud session too. This hook lists the `gh` subcommands that delete
(DELETIONS) and the options that make another command delete, or drop commits or changes (DELETING_OPTIONS).
`gh repo delete` and a `gh api` call with DELETE are ask rules of settings.json as well, and the review
guard asks before that call in the forms its rule misses (kit-review-guard.py).
"""
from __future__ import annotations

import importlib.util
import json
import os
import sys
from pathlib import Path

GIT_SUBCOMMANDS = ('tag', 'rebase', 'pull')
# The `gh` subcommands that delete what nothing brings back, asked about in every session, a cloud one
# included (core.md, Confirm first). `remove` and `cs` are gh's own aliases. What costs nothing to lose,
# such as a cache, is not listed.
DELETIONS = (
    'repo delete', 'repo autolink delete', 'repo deploy-key delete', 'issue delete', 'label delete',
    'release delete', 'release delete-asset', 'run delete', 'secret delete', 'secret remove',
    'variable delete', 'variable remove', 'gist delete', 'project delete', 'project item-delete',
    'project field-delete', 'codespace delete', 'cs delete', 'ssh-key delete', 'gpg-key delete',
)
# The options that delete, or drop commits or uncommitted changes (`--force`), on a command that otherwise
# loses nothing: asked about in every session too. `pr co` and `co` are gh's own aliases.
DELETING_OPTIONS = (
    ('issue comment', '--delete-last'), ('pr comment', '--delete-last'), ('release upload', '--clobber'),
    ('repo sync', '--force'), ('pr checkout', '--force'), ('pr checkout', '-f'), ('pr co', '--force'),
    ('pr co', '-f'), ('co', '--force'), ('co', '-f'),
)
# (program, its first positional words, the flags of which one must be given). The first that matches
# names the command, so the deletions come before `gh release`.
COMMANDS = (
    *(('gh', tuple(words.split()), ()) for words in DELETIONS),
    *(('gh', tuple(words.split()), (option,)) for words, option in DELETING_OPTIONS),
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
# The labels asked about in a cloud session too: nothing undoes them from the session.
EVERYWHERE = frozenset([*(f'gh {words}' for words in DELETIONS),
                        *(f'gh {words} {option}' for words, option in DELETING_OPTIONS)])
TOOLS = ('Workflow',)


def _beside(name: str):
    """A hook script that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _positional(name: str, rest: list[str]) -> list[str]:
    """The words of `rest` that are neither options nor, for gh, the value of one."""
    found: list[str] = []
    value = False
    for word in rest:
        if value:
            value = False
        elif not word.startswith('-'):
            found.append(word)
        else:
            # gh looks for its subcommand past the options before it, and takes the word after
            # `--name` or `-x`, written without `=`, for its value (`gh secret -e prod delete`).
            value = name == 'gh' and '=' not in word and (word.startswith('--') or len(word) == 2)
    return found


def _asked(words: list[str], guard) -> list[str]:
    """What the simple command `words` runs that waits for the user, as short labels."""
    start = guard.command_index(words)
    # `sudo` hides no command after it: a cloud session is asked about some of them, not about `sudo`.
    found = ['sudo'] if any(Path(word).name == 'sudo' for word in words[:start]) else []
    if start >= len(words):
        return found
    name, rest = Path(words[start]).name, words[start + 1:]
    positional = _positional(name, rest)
    # `--clobber=true` is `--clobber`, and `-fb mine` is `-f -b mine`.
    options = {word.partition('=')[0] for word in rest} | {word[:2] for word in rest}
    for program, leading, flags in COMMANDS:
        if (name == program and tuple(positional[:len(leading)]) == leading
                and (not flags or set(flags) & options)):
            found.append(' '.join([program, *leading, *flags[:1]]))
            break
    return found


def asked(command: str, cwd: Path, guard) -> list[str]:
    """The labels of what `command` runs, or runs inside itself, that waits for the user."""
    found: list[str] = []
    for text, _ in guard.texts(command):
        found += [f'git {call[0]}' for call in guard.git_calls(text, cwd, remote=True)
                  if call[0] in GIT_SUBCOMMANDS]
        commands = guard.quoted_commands(text)
        if commands is None:  # a quote that does not close: read more rather than less
            commands = [words for words, _ in guard._crude_segments(text) if words]
        found += [label for words in commands for label in _asked(words, guard)]
    return list(dict.fromkeys(found))


def reason(found: list[str], cloud: bool) -> str:
    """The question on the labels `found`, or '' when none of them is asked about here."""
    everywhere = [label for label in found if label in EVERYWHERE]
    elsewhere = [] if cloud else [label for label in found if label not in EVERYWHERE]
    sentences = []
    if everywhere:
        sentences.append(f"{_quoted(everywhere)} waits for the user's confirmation, in a cloud session too: "
                         'nothing undoes it from the session (core.md, Confirm first; kit-ask-guard).')
    if elsewhere:
        sentences.append(f"Outside a cloud session, {_quoted(elsewhere)} waits for the user's "
                         'confirmation (core.md, Confirm first; kit-ask-guard).')
    return ' '.join(sentences)


def _quoted(labels: list[str]) -> str:
    return ', '.join(f'`{label}`' for label in labels)


def main() -> int:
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
    question = reason(found, os.environ.get('CLAUDE_CODE_REMOTE') == 'true')
    if question:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'ask',
            'permissionDecisionReason': question}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
