"""PreToolUse hook on Bash: ask before a `gh api` call that writes a review on a pull request.

Approving a pull request waits for the user everywhere (core.md, Confirm first), and `gh api`
creates, submits, changes, dismisses or deletes a review on a `pulls/<number>/reviews` endpoint.
A permission rule matches the command as written and cannot tell a read from a write there:
`Bash(gh api *pulls/*/reviews*)` asked before every read too, and an ask rule prompts whatever an
allow rule or a hook says. This hook reads the method as gh decides it: the last `-X` or
`--method`, else POST once a field or a body is given (`-f`, `-F`, `--raw-field`, `--field`,
`--input`), else GET. A GET passes; any other method on a reviews endpoint is asked about.
`gh pr review` is the ask guard's (kit-ask-guard.py). A path is read decoded with its slashes merged
(`pulls/7//reviews`, `review%73`), as GitHub reads it. A command whose quotes do not close, as in
`# it's done`, cannot be split into commands: its quotes are dropped, and each `gh api` in it is
judged on every word that follows, to the end, where any field, body or method other than GET
counts as a write, since a later `-X GET` may belong to another command. The hook then reads more
rather than less: a read of the reviews with fields, or with a write elsewhere in such a command,
asks. In a cloud session (CLAUDE_CODE_REMOTE is `true`) nobody answers a question: there the hook
gives no decision, like the ask guard, and the session's permission mode decides.
"""
from __future__ import annotations

import importlib.util
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import unquote

REVIEWS = re.compile(r'(?:^|/)pulls/[^/?#]+/reviews(?:[/?#]|$)')
# The options of `gh api` that take a value (gh 2.89.0, `gh api --help`), short and long; `-i`
# takes none and can lead a cluster of short options (`-iXPOST`).
SHORT_VALUED = {'X': '--method', 'f': '--raw-field', 'F': '--field', 'H': '--header', 'q': '--jq',
                'p': '--preview', 't': '--template'}
SHORT_FLAGS = {'i'}
LONG_VALUED = {'--cache', '--field', '--header', '--hostname', '--input', '--jq', '--method',
               '--preview', '--raw-field', '--template'}
BODY = {'--raw-field', '--field', '--input'}
ASK = ("Writing a review on a pull request (creating, submitting, changing, dismissing or deleting "
       "it) waits for the user's go: approving a pull request is theirs (core.md, Confirm first).")


def _beside(name: str):
    """A hook script that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def options(args: list[str]) -> list[tuple[str, str]]:
    """(long name, value) of each option in the arguments of `gh api`, read as gh's flag parser
    reads them: `-X POST`, `-XPOST`, `-X=POST`, `--method POST` and `--method=POST` alike."""
    found: list[tuple[str, str]] = []
    index = 0
    while index < len(args):
        word = args[index]
        index += 1
        if word == '--':
            break
        if word.startswith('--'):
            name, equals, value = word.partition('=')
            if name in LONG_VALUED and not equals and index < len(args):
                value, index = args[index], index + 1
            found.append((name, value))
        elif word.startswith('-') and len(word) > 1:
            cluster = word[1:].lstrip(''.join(SHORT_FLAGS))
            name = SHORT_VALUED.get(cluster[:1])
            if name is None:
                continue
            value = cluster[1:].removeprefix('=')
            if not cluster[1:] and index < len(args):
                value, index = args[index], index + 1
            found.append((name, value))
    return found


def method(args: list[str]) -> str:
    """The HTTP method `gh api <args>` sends, in capitals."""
    found = options(args)
    given = [value for name, value in found if name == '--method']
    if given:
        return given[-1].upper()
    return 'POST' if any(name in BODY for name, _ in found) else 'GET'


def names_reviews(args: list[str]) -> bool:
    """Whether an argument names a reviews endpoint, as GitHub reads its path. Any argument counts,
    so that an option this hook does not know cannot hide the path."""
    return any(REVIEWS.search(re.sub('/+', '/', unquote(word))) for word in args)


def writes(args: list[str]) -> bool:
    """Whether `gh api <args>` sends a method other than GET to a reviews endpoint."""
    return method(args) != 'GET' and names_reviews(args)


def writes_review(words: list[str], guard) -> bool:
    """Whether the simple command `words` is a `gh api` call that writes a review."""
    start = guard.command_index(words)
    if start >= len(words) or Path(words[start]).name != 'gh' or words[start + 1:start + 2] != ['api']:
        return False
    return writes(words[start + 2:])


def writes_review_crudely(text: str, guard) -> bool:
    """Whether `text`, whose quotes do not close, may hold a `gh api` call that writes a review. Its
    quotes and backslashes are dropped and it is split at blanks and operators, a quoted `;` in a
    field included, so each `gh api` is judged on all the words after it. Those words may hold
    other commands, so no method there is taken for the one gh sends: any field, body or method
    other than GET counts as a write, and a `--`, which may come from a quoted value, does not end
    the options."""
    words = [word for word in re.split(r'[\s;&|()<>`]+', re.sub(r'[\'"\\]', '', guard._join_lines(text)))
             if word]
    return any(Path(word).name == 'gh' and words[index + 1:index + 2] == ['api']
               and names_reviews(words[index + 2:])
               and any(name in BODY or (name == '--method' and value.upper() != 'GET')
                       for name, value in options([arg for arg in words[index + 2:]
                                                   if arg != '--']))
               for index, word in enumerate(words))


def main() -> int:
    if os.environ.get('CLAUDE_CODE_REMOTE') == 'true':
        return 0
    try:
        command = json.load(sys.stdin)['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-review-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    guard = _beside('kit-git-guard.py')
    for text, _ in guard.texts(command):
        commands = guard.quoted_commands(text)
        if (writes_review_crudely(text, guard) if commands is None
                else any(writes_review(words, guard) for words in commands)):
            print(json.dumps({'hookSpecificOutput': {
                'hookEventName': 'PreToolUse', 'permissionDecision': 'ask',
                'permissionDecisionReason': ASK}}))
            return 0
    return 0


if __name__ == '__main__':
    sys.exit(main())
