"""PreToolUse hook on Bash: keep the kit-reviewer subagent to what reads and what checks.

The reviewer reports; it changes nothing. A permission mode cannot promise that, so when the event
comes from that subagent (`agent_type` in the hook input) this hook lets through only the commands
of its list: the readers, the read forms of git and of `gh api`, the checks a review runs (pytest,
shellcheck), the commands of the checks the repository declares for a session in
`.github/checks.json`, and the test command it records in `.claude/rules/project.md`. Both files
are read on the remote's default branch, not in the change under review, which could otherwise
name what its own review runs. Any other command is refused, and so is a redirection to a file,
with the way to report it in the review.
Any other session passes. The list bounds what the reviewer types, not what a test it runs does;
the write commands of a sed or awk script are refused by pattern, not by parsing.
"""
from __future__ import annotations

import importlib.util
import json
import re
import shlex
import sys
from pathlib import Path

REVIEWER = 'kit-reviewer'
GIT_READS = {'status', 'diff', 'log', 'show', 'rev-parse', 'rev-list', 'ls-files', 'ls-tree',
             'blame', 'describe', 'cat-file', 'merge-base', 'shortlog', 'grep', 'diff-tree',
             'name-rev', 'for-each-ref', 'show-ref', 'whatchanged', 'range-diff', 'fetch',
             'ls-remote', 'check-ignore'}
API_BODY_FLAGS = {'-f', '-F', '--field', '--raw-field'}
# What reads a file or a stream. sed, awk, find, sort, uniq, yq and rg can also write or run a
# command: `_reader_writes` refuses those forms.
READERS = {'cat', 'head', 'tail', 'wc', 'ls', 'find', 'grep', 'rg', 'diff', 'sort', 'uniq', 'cut',
           'tr', 'jq', 'yq', 'stat', 'file', 'echo', 'printf', 'test', '[', 'sed', 'awk'}
# What only moves or informs the shell itself, and the words of its compound commands.
SHELL_ONLY = {'cd', 'pwd', 'true', 'false', ':', '[[', 'export', 'read', 'set', 'for', 'select',
              'case', 'esac', 'done', 'fi', '}'}
FIND_WRITES = {'-delete', '-ok', '-okdir', '-fprint', '-fprint0', '-fprintf', '-fls'}
FIND_RUNS = {'-exec', '-execdir'}
# A `w`, `W` or `e` command at the start of a sed command, after an optional address, and the
# `w` or `e` flag of a substitution.
_SED_ADDRESS = r'(?:\d+|\$|/[^/\n]*/)'
SED_WRITES = re.compile(
    rf'(?:^|[;{{}}\n])\s*(?:{_SED_ADDRESS}(?:,{_SED_ADDRESS})?)?\s*!?\s*[wWe](?:\s|$)'
    r'|s(?P<sep>[^\w\s\\])(?:\\.|(?!(?P=sep)).)*(?P=sep)(?:\\.|(?!(?P=sep)).)*(?P=sep)'
    r'[gpIiMm\d]*[we]')
# A print sent to a file or a command, a command run, a command read.
AWK_WRITES = re.compile(r'\bprintf?\b[^;}\n]*>|\bsystem\s*\(|\|\s*"|"\s*\|')
SAFE_TARGETS = {'/dev/null', '/dev/stdout', '/dev/stderr', '/dev/tty'}
REFUSED = ("Blocked: `{command}` is not on the reviewer's list of commands, and the reviewer "
           'changes nothing. If it only reads, say so in your review report; put a finding there '
           'too.')
REDIRECTED = ('Blocked: the reviewer writes no file, and this command redirects to `{target}`. '
              'Read the output as it comes, filtered with grep, head or tail, or send it to '
              '/dev/null.')
UNREADABLE = ("Blocked: this command does not read as shell words (a quote that does not close?), "
              "so the reviewer's hook cannot judge it. Write it again.")


def _guard():
    path = Path(__file__).with_name('kit-git-guard.py')
    spec = importlib.util.spec_from_file_location('kit_git_guard', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _api_writes(args: list[str]) -> bool:
    """Whether `gh api` writes: a body (`-f`, `-F`, `--input`) makes gh POST unless the method
    is given as GET, and a GraphQL document that holds a mutation writes whatever the method."""
    method, body = None, False
    for index, arg in enumerate(args):
        if arg == '--input' or arg.startswith('--input='):
            return True
        if arg in API_BODY_FLAGS or arg.startswith(('--field=', '--raw-field=')):
            body = True
        if arg in ('-X', '--method') and index + 1 < len(args):
            method = args[index + 1]
        elif arg.startswith('--method='):
            method = arg.split('=', 1)[1]
        elif arg.startswith('-X') and len(arg) > 2:
            method = arg[2:]
    if method is not None and method.upper() != 'GET':
        return True
    if 'graphql' in args and any('mutation' in arg.lower() for arg in args):
        return True
    return body and method is None and 'graphql' not in args


BRANCH_WRITES = {'-d', '-D', '--delete', '-m', '-M', '--move', '-c', '-C', '--copy', '-u',
                 '--set-upstream-to', '--unset-upstream', '-f', '--force', '--edit-description'}
BRANCH_LISTS = {'-l', '--list', '-a', '--all', '-r', '--remotes', '--show-current', '-v', '-vv',
                '--contains', '--no-contains', '--merged', '--no-merged', '--points-at'}
CONFIG_READS = {'--get', '--get-all', '--get-regexp', '--get-urlmatch', '-l', '--list'}
TAG_WRITES = {'-a', '-s', '-u', '-d', '--delete', '-f', '--force', '-m', '-F', '--annotate', '--sign',
              '--file', '--message', '-v', '--verify'}
TAG_LISTS = {'-l', '--list', '-n', '--contains', '--no-contains', '--merged', '--no-merged',
             '--points-at', '--sort', '--format', '--column'}


def _is_git_read(subcommand: str, args: list[str]) -> bool:
    """Whether `git <subcommand> <args>` only reads, for the subcommands that do both."""
    positional = [a for a in args if not a.startswith('-')]
    if subcommand == 'branch':
        flags = {a.split('=', 1)[0] for a in args if a.startswith('-')}
        return not flags & BRANCH_WRITES and (not positional or bool(flags & BRANCH_LISTS))
    if subcommand == 'remote':
        return not positional or positional[0] in ('show', 'get-url')
    if subcommand == 'stash':
        return positional[:1] in (['list'], ['show'])
    if subcommand == 'config':
        # `git config <name>` alone reads; a value after the name writes.
        return bool({a.split('=', 1)[0] for a in args} & CONFIG_READS) or (
            len(positional) == 1 and len(args) == 1)
    if subcommand == 'tag':
        flags = {a.split('=', 1)[0] for a in args if a.startswith('-')}
        return not flags & TAG_WRITES and (not positional or bool(flags & TAG_LISTS))
    if subcommand == 'reflog':
        return not positional or positional[0] in ('show', 'exists')
    if subcommand == 'worktree':
        return positional[:1] == ['list']
    return False


def _default_branch_file(guard, cwd: Path, path: str) -> str:
    """The text of `path` on the remote's default branch; '' when it cannot be read."""
    head = guard._git(cwd, 'symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD')
    refs = [head.stdout.strip()] if head.returncode == 0 and head.stdout.strip() else []
    for ref in [*refs, 'origin/master', 'origin/main']:
        shown = guard._git(cwd, 'show', f'{ref}:{path}')
        if shown.returncode == 0:
            return shown.stdout
    return ''


def tests_in(text: str) -> list[list[str]]:
    """The words of each test command the project rules `text` record: the first code span of an
    item of its Commands section that starts with "Tests". A span that chains commands matches
    nothing: the hook judges one simple command at a time."""
    section = re.search(r'^## Commands[ \t]*\n(.*?)(?=^## |\Z)', text, re.MULTILINE | re.DOTALL)
    found: list[list[str]] = []
    for item in re.split(r'^- ', section.group(1), flags=re.MULTILINE)[1:] if section else []:
        span = re.match(r'Tests?\b[^`]*`([^`\n]+)`', item)
        try:
            found.extend([shlex.split(span.group(1))] if span else [])
        except ValueError:  # a quote that does not close
            continue
    return found


def checks_in(text: str, guard) -> list[list[str]]:
    """The words of each simple command of the checks the declaration `text` gives to a session:
    a `run` that chains commands gives each of them, and a check kept for the whole suite none."""
    try:
        declared = json.loads(text)
    except ValueError:  # no declaration, or one that does not read
        return []
    checks = declared.get('checks') if isinstance(declared, dict) else None
    found: list[list[str]] = []
    for check in checks if isinstance(checks, list) else []:
        run = check.get('run') if isinstance(check, dict) else None
        if not isinstance(run, str) or check.get('full_only'):
            continue
        for part, _ in guard.texts(run):
            for words in guard.quoted_commands(part) or []:
                start = guard.command_index(words)
                if start < len(words) and Path(words[start]).name not in SHELL_ONLY:
                    found.append(words[start:])
    return found


def recorded_tests(guard, cwd: Path) -> list[list[str]]:
    """The commands of the checks `.github/checks.json` declares and the test commands of
    `.claude/rules/project.md`, as the remote's default branch holds them."""
    return (checks_in(_default_branch_file(guard, cwd, '.github/checks.json'), guard)
            + tests_in(_default_branch_file(guard, cwd, '.claude/rules/project.md')))


def _short_options(args: list[str]) -> str:
    return ''.join(arg[1:] for arg in args if arg.startswith('-') and not arg.startswith('--'))


def _reader_writes(name: str, args: list[str], guard, tests: list[list[str]]) -> str | None:
    """The form, as words, when a command of READERS is given something that writes or runs."""
    scripts = [arg for arg in args if not arg.startswith('-')]
    if name == 'find':
        for index, arg in enumerate(args):
            if arg in FIND_WRITES:
                return f'find {arg}'
            if arg in FIND_RUNS:
                end = next((i for i in range(index + 1, len(args)) if args[i] in (';', '+')),
                           len(args))
                inner = refused(args[index + 1:end], guard, tests)
                if inner:
                    return f'find {arg} {inner}'
    elif name == 'sed':
        if 'i' in _short_options(args) or any(a.split('=', 1)[0] == '--in-place' for a in args):
            return 'sed -i'
        if '-f' in args or any(SED_WRITES.search(script) for script in scripts):
            return 'sed with a script file or a w or e command'
    elif name == 'awk':
        if '-f' in args or 'inplace' in args or any(AWK_WRITES.search(s) for s in scripts):
            return 'awk with a script file, an output to a file or a command'
    elif name == 'sort' and ('o' in _short_options(args)
                             or any(a.split('=', 1)[0] == '--output' for a in args)):
        return 'sort -o'
    elif name == 'uniq' and len(scripts) > 1:
        return 'uniq <input> <output>'
    elif name == 'yq' and {'-i', '--inplace', '--in-place', '-s', '--split-exp'} & set(args):
        return 'yq -i'
    elif name == 'rg' and any(a.split('=', 1)[0] == '--pre' for a in args):
        return 'rg --pre'
    return None


def _check_refused(name: str, args: list[str]) -> str | None:
    """The form, as words, when a check is asked for more than checking; '' when `name` is none."""
    words = [arg for arg in args if not arg.startswith('-')]
    verb = words[0] if words else ''
    if name == 'pytest' or name == 'shellcheck':
        return None
    if re.fullmatch(r'python[\d.]*', name):
        for index, arg in enumerate(args):
            if arg == '-m':
                return None if args[index + 1:index + 2] == ['pytest'] else f'{name} -m'
            if arg == '-c' or not arg.startswith('-'):
                break
        return f'{name} without `-m pytest`'
    if name == 'pre-commit':
        # Its hooks rewrite files in place (skill kit-reviewing-changes).
        return f'pre-commit {verb}'.strip()
    return ''


def refused(words: list[str], guard, tests: list[list[str]]) -> str | None:
    """The command, as written, when `words` run something that is neither on the reviewer's list
    nor one of `tests`, the test commands the repository records, with or without more arguments."""
    start = guard.command_index(words)
    if any(Path(word).name == 'sudo' for word in words[:start]):
        return 'sudo'
    if start >= len(words) or any(words[start:start + len(test)] == test for test in tests):
        return None
    name, args = Path(words[start]).name, words[start + 1:]
    if name in SHELL_ONLY:
        return None
    if name == 'git':
        call = guard._git_call(words, start, Path('.'))
        if call is not None and call[0] not in GIT_READS and not _is_git_read(call[0], call[2]):
            return f'git {call[0]}'
        return None
    if name == 'gh':
        positional = [a for a in args if not a.startswith('-')]
        if positional[:1] == ['api']:
            return 'gh api' if _api_writes(args) else None
        return ' '.join(['gh', *positional[:2]])
    if name in READERS:
        return _reader_writes(name, args, guard, tests)
    check = _check_refused(name, args)
    return name if check == '' else check


def file_redirections(text: str, guard) -> list[str] | None:
    """The targets of the output redirections of `text`, the devices and the descriptors aside;
    None when a quote does not close."""
    lexer = shlex.shlex(guard._join_lines(text), posix=True,
                        punctuation_chars=guard.OPERATOR_CHARS)
    lexer.whitespace, lexer.whitespace_split, lexer.commenters = ' \t\r', True, ''
    try:
        tokens = list(lexer)
    except ValueError:
        return None
    targets = []
    for index, token in enumerate(tokens):
        if not token or '>' not in token or not all(c in guard.OPERATOR_CHARS for c in token):
            continue
        target = tokens[index + 1] if index + 1 < len(tokens) else ''
        duplicates = token.endswith('&') and (target.isdigit() or target == '-')  # 2>&1, >&-
        if not duplicates and target not in SAFE_TARGETS:
            targets.append(target or token)
    return targets


def judge(command: str, guard, tests: list[list[str]]) -> str | None:
    """Why the reviewer may not run `command`; None when every command in it is on the list or is
    one of `tests`."""
    for text, _ in guard.texts(command):
        targets, commands = file_redirections(text, guard), guard.quoted_commands(text)
        if targets is None or commands is None:
            return UNREADABLE
        if targets:
            return REDIRECTED.format(target=targets[0])
        for words in commands:
            found = refused(words, guard, tests)
            if found:
                return REFUSED.format(command=found)
    return None


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-reviewer-readonly: no command in the hook input ({error!r})',
              file=sys.stderr)
        return 0
    if event.get('agent_type') != REVIEWER:
        return 0
    guard = _guard()
    reason = judge(command, guard, recorded_tests(guard, Path(event.get('cwd') or '.')))
    if reason:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'deny',
            'permissionDecisionReason': reason}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
