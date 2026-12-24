"""PreToolUse hook on Bash: refuse a CI job log read without a filter.

A job log can print the secret values of its job: whatever Claude reads stays in the transcript,
which keeps every command and its output. The command must pipe the output into grep, rg, sed, awk,
jq, head, tail or wc, or write it to a file. What a `<(...)` prints is filtered when the command that
holds it is one of those, or when what that command writes is; a `>(...)` prints past that command's
redirections, so only a later filter of the pipeline catches it.

A command whose quotes do not close, as this hook reads them (`"${x:-"it's"}"`), is refused as soon as it
names a job log, filtered or not: its stages cannot be told apart.
"""
from __future__ import annotations

import importlib.util
import json
import re
import sys
from pathlib import Path

FILTERS = {'grep', 'egrep', 'fgrep', 'rg', 'sed', 'awk', 'jq', 'head', 'tail', 'wc'}
LOG_FLAGS = {'--log', '--log-failed'}
# The number, or what the shell expands into it, which can hold a blank or a `/`: `$(cat /tmp/id)`.
LOG_PATH = re.compile(r'actions/(?:jobs|runs)/(?:[^/\s]+(?:/attempts/[^/\s]+)?|[^/\s$`]*[$`](?s:.*))/logs')
OPERATOR_CHARS = ';&|()<>\n'
REFUSED = ('Blocked: this prints a CI job log whole, and it may hold secret values that would '
           'stay in the transcript. Run it again and filter with grep, sed, jq, head or tail, as in '
           '`gh run view 12 --log | grep -n ERROR`, or write it to a file and read the file '
           'through a filter.')
UNCLOSED = ("Blocked: a quote of this command does not close, or is one this hook does not follow, as in "
            '`"${x:-"it\'s"}"`, so what filters the CI job log it names cannot be read. Run it again without that '
            'quote.')


def _beside(name: str):
    """The module of the script `name`, which sits beside this one."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(path.stem.replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def pipelines(command: str, guard,
              sinks: frozenset[str] = frozenset()) -> list[list[tuple[list[str], bool]]] | None:
    """Each pipeline of `command` as its stages: (words, output written to a file, a `sinks` word
    included), those that an expansion runs last. None when the quotes do not close."""
    tokens = guard.tokens(command, OPERATOR_CHARS)
    if tokens is None:
        return None
    expanded: list[list[tuple[list[str], bool]]] = []
    result: list[list[tuple[list[str], bool]]] = []
    stages: list[tuple[list[str], bool]] = []
    words: list[str] = []
    to_file = closed = False
    redirection: bool | None = None  # its target comes next: whether it takes the output
    for token, is_operator in [*tokens, (guard.Word(';'), True)]:
        # A quoted expansion that gives a word is a text of its own for the guards (`texts`), not one that
        # gives a target.
        for body in token.runs if redirection is None else (*token.runs, *token.quoted):
            inside = pipelines(guard.Settled(body), guard, sinks)
            if inside is None:
                return None
            expanded += inside
        if redirection is not None:
            if token.startswith(guard.SUBSTITUTED):
                words.append(token)
                to_file = to_file or (redirection and token in sinks)
            else:
                to_file = to_file or redirection
            redirection = None
            continue
        if not is_operator:
            words.append(token)
            continue
        if '>' in token or '<' in token:
            redirection = '>' in token and token != '>&' and not (words and words[-1] == '2' + guard.DESCRIPTOR_MARK)
            if words and words[-1].endswith(guard.DESCRIPTOR_MARK):
                words.pop()
            continue
        group_closed, closed = closed or words == ['}'], token == ')'
        if words == ['}']:
            words = []  # the end of a { group; }: what pipes it filters what it wrote
        if token in ('|', '|&') and not words and not stages and group_closed and result:
            stages = result.pop()  # `(cmd) | grep x`, `{ cmd; } | grep x`
        if words:
            stages.append((guard._bodies_apart(words)[-1], to_file))
        words, to_file = [], False
        if token not in ('|', '|&'):
            if stages:
                result.append(stages)
            stages = []
    others = [[(other, to_file), *stages[index + 1:]] for stages in result
              for index, (words, to_file) in enumerate(stages) for other in guard.shifted(words)]
    return [[(guard._given_back(words), to_file) for words, to_file in stages]
            for stages in result + others] + expanded


def _executable(words: list[str], guard) -> int:
    """The index of the command a stage runs, past assignments, keywords and wrappers."""
    return guard.command_index(words)


def reads_a_trace(words: list[str], guard) -> bool:
    start = _executable(words, guard)
    if start >= len(words):
        return False
    name, rest = Path(words[start]).name, words[start + 1:]
    if name != 'gh':
        return False
    if 'run' in rest and LOG_FLAGS & {word.split('=', 1)[0] for word in rest}:
        return True  # gh run view <id> --log, --log-failed
    return 'api' in rest and any(LOG_PATH.search(word) for word in rest)


def is_filter(words: list[str], guard) -> bool:
    start = _executable(words, guard)
    return start < len(words) and Path(words[start]).name in FILTERS


def unclosed_refusal(text: str, guard) -> str | None:
    """Why `text`, whose quotes do not close, is refused, None when it prints no job log whole."""
    words = _beside('kit-review-guard.py').crude_words(text, guard)
    named = any(reads_a_trace(words[index:], guard) for index in range(len(words)))
    return UNCLOSED if named else None


def text_refusal(text: str, guard, filtered: bool = False,
                 sinks: frozenset[str] = frozenset()) -> str | None:
    """Why `text` is refused as it stands, None when it prints no job log whole or is `filtered`."""
    found = pipelines(text, guard, sinks)
    if found is None:
        return unclosed_refusal(text, guard)
    for stages in found:
        for index, (words, to_file) in enumerate(stages):
            if reads_a_trace(words, guard) and not filtered and not to_file and not any(
                    is_filter(later, guard) for later, _ in stages[index + 1:]):
                return REFUSED
    return None


def filtering(held: list[tuple[str, str, str]], guard) -> frozenset[str]:
    """The words of the `>(...)` in `held` that filter all they are given, or write it to a file."""
    return frozenset(word for opener, body, word in held if opener == '>(' and filters_its_input(body, guard))


def filters_its_input(body: str, guard) -> bool:
    """Whether all that is written into `>(body)` is filtered, or written to a file."""
    reduced, held = guard.as_words(body)  # cut from a text whose comments are gone already
    sinks = filtering(held, guard)
    found = pipelines(guard.Settled(reduced), guard, sinks)
    if not found or len(found) != 1:  # another command of the body may print what the first leaves
        return False
    leaks = {word for opener, _, word in held if opener in ('>(', '')} - sinks  # '': no end found
    return any(is_filter(words, guard) or to_file and not leaks.intersection(words)
               for words, to_file in found[0])


def filtered_bodies(reduced: str, held: list[tuple[str, str, str]], guard, filtered: bool,
                    sinks: frozenset[str]) -> dict[str, bool]:
    """Per process substitution word of `reduced`, whether what it runs writes to a filter or a file."""
    openers = {word: opener for opener, _, word in held}
    found: dict[str, bool] = {}
    for stages in pipelines(reduced, guard, sinks) or []:
        for index, (words, to_file) in enumerate(stages):
            piped = filtered or any(is_filter(later, guard) for later, _ in stages[index + 1:])
            named = re.findall(rf'{guard.SUBSTITUTED}\d+', ' '.join(words))
            # A `>(...)` of the holder may print what the holder reads.
            leaks = any(openers.get(word) in ('>(', '') and word not in sinks for word in named)
            for word in named:
                if openers.get(word) == '<(':  # its holder reads it
                    caught = piped or is_filter(words, guard) or to_file and not leaks
                else:  # a `>(...)` writes where its holder did before its redirections
                    caught = piped and openers.get(word) == '>('
                found[word] = found.get(word, True) and caught
    return found


def refusal(command: str, guard) -> str | None:
    """Why `command` is refused, None when it prints no job log whole."""
    queue, seen = [(command, False)], set()
    while queue:
        item, caught = queue.pop()
        for text, _ in guard.texts(item, processes=False):
            # A string that `item` runs inside itself is judged by itself.
            filtered = caught and text == item
            if (text, filtered) in seen:
                continue
            seen.add((text, filtered))
            # Heredoc bodies and comments go first, and once: a `)` there would end a `$(...)` early.
            joined = guard._join_lines(text)
            # Two readings: with a process substitution left as written, which a comment that holds
            # its opener cannot mislead, and with it as one word.
            plain, expansions = guard.as_words(joined, ('$(', '${', '`'))
            reduced, held = guard.as_words(joined)
            plain, reduced = guard.Settled(plain), guard.Settled(reduced)
            sinks = filtering(held, guard)
            for form, taken in ((text, frozenset()), (plain, frozenset()), (reduced, sinks)):
                reason = text_refusal(form, guard, filtered, taken)
                if reason:
                    return reason
            onward = filtered_bodies(reduced, held, guard, filtered, sinks)
            # What an expansion or a process substitution runs.
            queue += [(guard.Settled(body), False) for _, body, _ in expansions]
            queue += [(guard.Settled(body), onward.get(word, False)) for _, body, word in held]
            for form in (plain, reduced):  # the strings it hands to a shell
                if form != text:
                    queue += [(child, False) for child, _ in guard.texts(form, processes=False)[1:]]
    return None


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-log-filter: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    reason = refusal(command, _beside('kit-git-guard.py'))
    if reason:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'deny',
            'permissionDecisionReason': reason}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
