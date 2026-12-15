"""PreToolUse hook on Bash: refuse a CI job log read without a filter.

A job log can print the secret values of its job: whatever Claude reads stays in the transcript,
which keeps every command and its output. The command must pipe the output into grep, rg, sed, awk,
jq, head, tail or wc, or write it to a file.
"""
from __future__ import annotations

import importlib.util
import json
import re
import shlex
import sys
from pathlib import Path

FILTERS = {'grep', 'egrep', 'fgrep', 'rg', 'sed', 'awk', 'jq', 'head', 'tail', 'wc'}
LOG_FLAGS = {'--log', '--log-failed'}
LOG_PATH = re.compile(r'actions/(?:jobs|runs)/[^/\s]+/logs')
OPERATOR_CHARS = ';&|()<>\n'
REFUSED = ('Blocked: this prints a CI job log whole, and it may hold secret values that would '
           'stay in the transcript. Run it again and filter with grep, sed, jq, head or tail, as in '
           '`gh run view 12 --log | grep -n ERROR`, or write it to a file and read the file '
           'through a filter.')


def _guard():
    """The helpers of kit-git-guard.py, which sits beside this script."""
    path = Path(__file__).with_name('kit-git-guard.py')
    spec = importlib.util.spec_from_file_location('kit_git_guard', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def pipelines(command: str, guard) -> list[list[tuple[list[str], bool]]] | None:
    """Each pipeline of `command` as its stages: (words, output written to a file). None when the
    quotes do not close."""
    lexer = shlex.shlex(guard._join_lines(command), posix=True, punctuation_chars=OPERATOR_CHARS)
    lexer.whitespace, lexer.whitespace_split, lexer.commenters = ' \t\r', True, ''
    try:
        tokens = list(lexer)
    except ValueError:
        return None
    result: list[list[tuple[list[str], bool]]] = []
    stages: list[tuple[list[str], bool]] = []
    words: list[str] = []
    to_file = skip_next = closed = False
    for token in [*tokens, ';']:
        if skip_next:
            skip_next = False
            continue
        if token and not all(char in OPERATOR_CHARS for char in token):
            words.append(token)
            continue
        if '>' in token or '<' in token:
            if '>' in token and token != '>&' and not (words and words[-1] == '2'):
                to_file = True
            skip_next = True
            if words and words[-1].isdigit():
                words.pop()
            continue
        group_closed, closed = closed or words == ['}'], token == ')'
        if words == ['}']:
            words = []  # the end of a { group; }: what pipes it filters what it wrote
        if token in ('|', '|&') and not words and not stages and group_closed and result:
            stages = result.pop()  # `(cmd) | grep x`, `{ cmd; } | grep x`
        if words:
            stages.append((words, to_file))
        words, to_file = [], False
        if token not in ('|', '|&'):
            if stages:
                result.append(stages)
            stages = []
    return result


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


def unfiltered(command: str, guard) -> bool:
    for text, _ in guard.texts(command):
        for stages in pipelines(text, guard) or []:
            for index, (words, to_file) in enumerate(stages):
                if reads_a_trace(words, guard) and not to_file and not any(
                        is_filter(later, guard) for later, _ in stages[index + 1:]):
                    return True
    return False


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-log-filter: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    if unfiltered(command, _guard()):
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'deny',
            'permissionDecisionReason': REFUSED}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
