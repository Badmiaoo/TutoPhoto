"""PreToolUse hook on Bash: ask before a `gh api` call that writes a review on a pull request,
over REST or GraphQL, and before one that sends DELETE.

Approving a pull request waits for the user everywhere (core.md, Confirm first), and `gh api`
creates, submits, changes, dismisses or deletes a review on a `pulls/<number>/reviews` endpoint.
A permission rule matches the command as written and cannot tell a read from a write there:
`Bash(gh api *pulls/*/reviews*)` asked before every read too, and an ask rule prompts whatever an
allow rule or a hook says. This hook reads the method as gh decides it: the last `-X` or
`--method`, else POST once a field or a body is given (`-f`, `-F`, `--raw-field`, `--field`,
`--input`), else GET. A GET passes; any other method on a reviews endpoint is asked about.
`gh pr review` is the ask guard's (kit-ask-guard.py).

`gh api graphql` writes a review through a mutation, whatever the method. The hook asks when such a
call runs in a command that names a review mutation anywhere (an inline document, a variable set
there, a heredoc or an `echo` piped in), or reads with `-F key=@file` or `--input file` a file that
holds one or cannot be read. The file is read in each directory the call may run in, as the git guard
follows `cd`, `pushd`, `popd`, `eval`, the `-C` of `env` and the `-D` of `sudo` (kit-git-guard.py). A
document the command gets from elsewhere (a file piped in, a variable set before, `$(cat file)`) is not
seen. The merge guard reads its merge mutations the same way (kit-merge-guard.py).

A path is read decoded with its slashes merged (`pulls/7//reviews`, `review%73`), as GitHub reads
it. A command whose quotes do not close, as the guard reads them (`"${x:-"it's"}"`), cannot be split
into commands: its quotes are dropped, and each `gh` in it that an `api` follows is judged on every word
after it, to the end, where any field, body or method other than GET counts as a write, since a later
`-X GET` may belong to another command. The hook then reads more rather than less: a read of the reviews with fields, or
with a write elsewhere in such a command, asks. In a cloud session (CLAUDE_CODE_REMOTE is `true`) nobody answers a question: there the hook
gives no decision on a review, like the ask guard, and the session's permission mode decides.

A deletion may be irreversible, so a call that sends DELETE, on any endpoint, is asked about in a
cloud session too. The ask rules of settings.json see it as written only: this hook also sees
`-X delete`, `-iX DELETE`, another option before `api` and a string handed to a shell or to `ssh`. A
method the command takes from a variable (`-X "$M"`) is not seen.
"""
from __future__ import annotations

import importlib.util
import json
import os
import re
import sys
from collections.abc import Iterator
from pathlib import Path
from types import ModuleType
from urllib.parse import unquote

REVIEWS = re.compile(r'(?:^|/)pulls/[^/?#]+/reviews(?:[/?#]|$)')
# What the shell expands inside a word, innermost first, the parentheses it holds included.
EXPANSION = re.compile(r'\$\{[^{}]*\}|\$?\([^()]*\)|`[^`]*`')
# `/api/graphql` is the address of a GitHub Enterprise Server.
GRAPHQL = re.compile(r'(?:https?://[^/]+(?:/+api)?)?/*graphql/*(?:\?.*)?')
# The mutations of GitHub's GraphQL schema on a review itself, not on its comments or threads. No
# boundary before the name: in JSON or `$'...'`, the `n` of `\n` comes right before it.
REVIEW_MUTATION = re.compile(r'(?:add|submit|update|dismiss|delete)PullRequestReview\b')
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
ASK_DELETION = ("A `gh api` call that sends DELETE waits for the user's go, in a cloud session too: a "
                'deletion may be irreversible (core.md, Confirm first).')


def _beside(name: str):
    """A hook script that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def arguments(args: list[str]) -> tuple[list[tuple[str, str]], list[str]]:
    """(long name, value) of each option in the arguments of `gh api`, read as gh's flag parser
    reads them: `-X POST`, `-XPOST`, `-X=POST`, `--method POST` and `--method=POST` alike; and the
    words that are neither an option nor its value."""
    found: list[tuple[str, str]] = []
    words: list[str] = []
    index = 0
    while index < len(args):
        word = args[index]
        index += 1
        if word == '--':
            words += args[index:]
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
        else:
            words.append(word)
    return found, words


def api_arguments(rest: list[str]) -> list[str] | None:
    """The arguments of `gh api` when `rest`, the words after `gh`, call it, else None."""
    for index, word in enumerate(rest):
        if word == 'api':
            return rest[:index] + rest[index + 1:]
        # gh takes the options of `api` before it too, each with its value.
        if not word.startswith('-') and not (index and rest[index - 1].startswith('-')):
            return None
    return None


def options(args: list[str]) -> list[tuple[str, str]]:
    """(long name, value) of each option in the arguments of `gh api`."""
    return arguments(args)[0]


def method(args: list[str]) -> str:
    """The HTTP method `gh api <args>` sends, in capitals."""
    found = options(args)
    given = [value for name, value in found if name == '--method']
    if given:
        return given[-1].upper()
    return 'POST' if any(name in BODY for name, _ in found) else 'GET'


def without_expansions(word: str) -> str:
    """`word` with each `${...}`, `$(...)` and pair of backticks as a `$`: what they hold is not the word's own."""
    found = 1
    while found:
        word, found = EXPANSION.subn('$', word)
    return word


def names_reviews(args: list[str]) -> bool:
    """Whether an argument names a reviews endpoint, as GitHub reads its path. Any argument counts,
    so that an option this hook does not know cannot hide the path. So does an endpoint that an
    expansion holds, since it may print it."""
    return any(REVIEWS.search(re.sub('/+', '/', unquote(text)))
               for word in args for text in (word, without_expansions(word)))


def writes(args: list[str]) -> bool:
    """Whether `gh api <args>` sends a method other than GET to a reviews endpoint."""
    return method(args) != 'GET' and names_reviews(args)


def document_files(args: list[str]) -> list[str]:
    """The files `gh api <args>` sends from: `--input <file>` and `-F key=@<file>`, stdin aside."""
    # `-f` sends the `@` as text: it reads no file.
    found: list[str] = []
    for name, value in options(args):
        field = value.partition('=')[2]
        if name == '--input':
            found.append(value)
        elif name == '--field' and field.startswith('@'):
            found.append(field[1:])
    return [path for path in found if path != '-']


def graphql_match(args: list[str], command: str, cwd: Path, guard: ModuleType,
                  mutation: re.Pattern[str]) -> str | None:
    """None when `gh api <args>` is no GraphQL call that may run `mutation`; '' when the command or
    a file it sends names it; else why such a file cannot be read, so that it may."""
    if not any(GRAPHQL.fullmatch(unquote(word)) for word in args):
        return None
    if mutation.search(command):
        return ''
    for path in document_files(args):
        target = guard._chdir(cwd, path)
        try:
            if not target.is_file():
                raise OSError('not a file')
            document = target.read_text(encoding='utf-8')
        except (OSError, UnicodeDecodeError) as error:
            return f'The GraphQL document {path!r} cannot be read ({error})'
        if mutation.search(document):
            return ''
    return None


def api_calls(text: str, cwd: Path, guard: ModuleType) -> list[tuple[Path, list[str]]] | None:
    """(directory, arguments) of each `gh api` call of `text`, run from `cwd`, once for each directory the
    moves before it may have left it in, as the git guard follows them; None when a quote does not close."""
    segments = guard._segments(text)
    if segments is None:
        return None
    found: list[tuple[Path, list[str]]] = []
    for words, places in guard._standing(segments, cwd):
        words = guard._given_back(words)
        places = guard.moved(places, words)  # the file is read there, and nowhere else
        start = guard.command_index(words)
        if start < len(words) and Path(words[start]).name == 'gh':
            args = api_arguments(words[start + 1:])
            if args is not None:
                found.extend((here, args) for here in places)
    return found


def crude_words(text: str, guard: ModuleType) -> list[str]:
    """The words of `text`, whose quotes do not close, read without them."""
    # Quotes and backslashes are dropped and the text is split at blanks and operators, a quoted `;`
    # in a field included, so that no quoted value cuts a command off from its words.
    return [word for word in re.split(r'[\s;&|()<>`]+', re.sub(r'[\'"\\]', '', guard._join_lines(text)))
            if word]


def crude_api_calls(text: str, guard: ModuleType) -> list[list[str]]:
    """The words after each `gh` of `text`, whose quotes do not close, that an `api` follows."""
    # Each one keeps all the words after it: without its quotes, a value before `api` may be several
    # words. A `--` may come from a quoted value, so it does not end the options.
    words = crude_words(text, guard)
    found: list[list[str]] = []
    for index, word in enumerate(words):
        after = words[index + 1:]
        if Path(word).name == 'gh' and 'api' in after:
            at = after.index('api')
            found.append([arg for arg in after[:at] + after[at + 1:] if arg != '--'])
    return found


def writes_crudely(args: list[str]) -> bool:
    """Whether the words after a `gh api`, read without their quotes, may write a review."""
    # They may hold other commands, so no method there is taken for the one gh sends: any field,
    # body or method other than GET counts as a write.
    return names_reviews(args) and any(name in BODY or (name == '--method' and value.upper() != 'GET')
                                       for name, value in options(args))


def deletes(args: list[str], crude: bool) -> bool:
    """Whether `gh api <args>` sends DELETE, or may when `crude`, its words read without their quotes."""
    if crude:
        return any(name == '--method' and value.upper() == 'DELETE' for name, value in options(args))
    return method(args) == 'DELETE'


def gh_api_calls(command: str, cwd: Path, guard: ModuleType) -> Iterator[tuple[Path, list[str], bool]]:
    """(directory, arguments, read without its quotes) of each `gh api` call `command` runs, itself
    or in a string it hands to a shell: once for each directory it may run in."""
    for text, _, here in guard.placed_texts(command, cwd):
        calls = api_calls(text, here, guard)
        if calls is None:
            # And where a wrapper takes a command that names `gh`: it moves that one, not the shell.
            run_in = tuple(there for words, stands in guard._standing(guard._all_segments(text), here)
                           for there in guard.moved(stands, guard._given_back(words))
                           if re.search(r'\bgh\b', ' '.join(words)))
            places = dict.fromkeys([*guard._places(text, here), *guard._existing(run_in, here)])
            yield from ((directory, args, True) for args in crude_api_calls(text, guard) for directory in places)
        else:
            yield from ((directory, args, False) for directory, args in calls)


def review_reason(command: str, cwd: Path, guard: ModuleType) -> str | None:
    """Why `command` is asked about for a review it may write, or None."""
    for directory, args, crude in gh_api_calls(command, cwd, guard):
        if writes_crudely(args) if crude else writes(args):
            return ASK
        found = graphql_match(args, command, directory, guard, REVIEW_MUTATION)
        if found is not None:
            return f'{ASK} {found}, so it may write one.' if found else ASK
    return None


def deletion_reason(command: str, cwd: Path, guard: ModuleType) -> str | None:
    """Why `command` is asked about for a deletion it may send, or None."""
    calls = gh_api_calls(command, cwd, guard)
    return ASK_DELETION if any(deletes(args, crude) for _, args, crude in calls) else None


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-review-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    cwd, guard = Path(event.get('cwd') or os.getcwd()), _beside('kit-git-guard.py')
    cloud = os.environ.get('CLAUDE_CODE_REMOTE') == 'true'
    reason = (None if cloud else review_reason(command, cwd, guard)) or deletion_reason(command, cwd, guard)
    if reason:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'ask',
            'permissionDecisionReason': reason}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
