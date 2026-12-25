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
from collections.abc import Collection
from pathlib import Path

REVIEWER = 'kit-reviewer'
GIT_READS = {'status', 'diff', 'log', 'show', 'rev-parse', 'rev-list', 'ls-files', 'ls-tree',
             'blame', 'describe', 'cat-file', 'merge-base', 'shortlog', 'grep', 'diff-tree',
             'name-rev', 'for-each-ref', 'show-ref', 'whatchanged', 'range-diff', 'fetch',
             'ls-remote', 'check-ignore'}
# What reads a file or a stream. sed, awk, find, sort, uniq, yq, rg and file can also write or run a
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
# What the shell expands before a command runs: a variable, a `$(...)` or backticks, braces, a glob.
EXPANDED = re.compile(r'[$`*?\[]|\{.*(?:,|\.\.).*\}', re.DOTALL)
# GNU time writes the file `-o` or `--output` names, however the value is attached.
TIME_OUTPUT = re.compile(r'-[a-zA-Z]*o|--o')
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
        cluster = _letters(arg, 'XFfHpqt')  # `-iXDELETE`, `-fbody=x`
        if arg == '--input' or arg.startswith('--input='):
            return True
        if arg in ('--field', '--raw-field') or arg.startswith(('--field=', '--raw-field=')) or cluster[-1:] in ('f', 'F'):
            body = True
        attached = arg[len(cluster) + 1:].removeprefix('=') if cluster.endswith('X') else ''
        if attached:
            method = attached
        elif (arg == '--method' or cluster.endswith('X')) and index + 1 < len(args):
            method = args[index + 1]
        elif arg.startswith('--method='):
            method = arg.split('=', 1)[1]
    if method is not None and method.upper() != 'GET':
        return True
    # The document of `@file` cannot be read here.
    if 'graphql' in args and any('mutation' in arg.lower() or '=@' in arg for arg in args):
        return True
    return body and method is None and 'graphql' not in args


# The short letters and the long options that write, and those with which a name given to `branch` or `tag` is a
# pattern to list. With `-v`, `--sort` or `--format` alone, git creates that name.
BRANCH_WRITES = ('dDmMcCuf', ('--delete', '--move', '--copy', '--set-upstream-to', '--unset-upstream', '--force',
                              '--edit-description'))
BRANCH_LISTS = {'-l', '--list', '-a', '--all', '-r', '--remotes', '--show-current',
                '--contains', '--no-contains', '--merged', '--no-merged', '--points-at'}
CONFIG_READS = {'--get', '--get-all', '--get-regexp', '--get-urlmatch', '-l', '--list'}
TAG_WRITES = ('asudfmFve', ('--delete', '--force', '--annotate', '--sign', '--file', '--message', '--verify',
                            '--local-user', '--edit', '--cleanup', '--trailer'))
TAG_LISTS = {'-l', '--list', '-n', '--contains', '--no-contains', '--merged', '--no-merged', '--points-at'}
# Their value may be the next word, which is then no name and no option.
LISTING_VALUES = ('--sort', '--format')
# What takes a pattern to search for in `git log` and `git diff`.
PICKAXES = ('-S', '-G', '--grep')
# pytest takes these whole, and writes a file with them; `--basetemp` empties the folder it names.
PYTEST_WRITES = ('--basetemp', '--junitxml', '--junit-xml', '--log-file', '--debug')
# gawk: a program or a library from a file, a profile, a pretty print, a dump or a debugger.
AWK_WRITE_LONGS = ('--file', '--exec', '--include', '--load', '--pretty-print', '--profile', '--dump-variables',
                   '--debug')


def _letters(arg: str, valued: str = '') -> str:
    """The letters of `arg` read as a cluster of short options, up to the first of `valued`, which takes the rest
    as its value; '' when `arg` is no such cluster."""
    if not arg.startswith('-') or arg.startswith('--'):
        return ''
    end = next((at for at, letter in enumerate(arg[1:], 1) if letter in valued), len(arg))
    return arg[1:end + 1]


def _holds(args: list[str], guard, letters: str, longs: Collection[str] = (), valued: str = '') -> bool:
    """Whether `args` give one of the short `letters`, alone or in a cluster, or one of the `longs`, whole or cut
    short."""
    return any(set(letters) & set(_letters(arg, valued)) or guard._names(arg, *longs) for arg in args)


def _own_words(args: list[str], guard, longs: Collection[str] = (), letters: str = '') -> list[str]:
    """`args` without each next word that an option takes as its value: one of `longs`, or a letter of `letters`
    that ends a cluster. That word is no option, whatever it starts with."""
    # A long option cut short takes a value this cannot follow: none is then skipped for a long one.
    if any(guard._names(arg, *longs) and '=' not in arg and arg not in longs for arg in args):
        longs = ()
    kept, skip = [], False
    for arg in args:
        if skip:
            skip = False
            continue
        kept.append(arg)
        cluster = _letters(arg, letters)
        skip = arg in longs or (len(cluster) == len(arg) - 1 and cluster[-1:] in set(letters))
    return kept


def _attached(args: list[str], guard, letter: str, long: str, valued: str) -> list[str]:
    """The values written in the same word as the option `-<letter>` or `long`."""
    return ([arg.partition(letter)[2] for arg in args if _letters(arg, valued).endswith(letter)]
            + [arg.partition('=')[2] for arg in args if guard._names(arg, long)])


def _git_option(subcommand: str, args: list[str], guard) -> str:
    """The option with which a git command that reads writes a file or runs a program; '' when it has none."""
    options = args[:args.index('--')] if '--' in args else args
    if subcommand == 'grep':  # it has no `--output`, and `-e` or `-f` takes the next word
        opens = _holds(_own_words(options, guard, letters='ef'), guard, 'O', ('--open-files-in-pager',), 'efABCm')
        return '-O' if opens else ''
    for before, arg, after in zip(['', *options], options, [*args[1:], '']):
        # `-S --output` with no file name after it searches for that word.
        if arg.partition('=')[0] == '--output' and not (arg == '--output' and before in PICKAXES and after in ('', '--')):
            return '--output'
    if subcommand in ('fetch', 'ls-remote') and _holds(options, guard, '', ('--upload-pack', '--exec')):
        return '--upload-pack'
    # Tags deleted or overwritten, or the branch's configuration written. `--prune` alone is ordinary.
    if subcommand == 'fetch':
        return next((arg for arg in options if _holds([arg], guard, 'Pf', ('--force', '--set-upstream'), 'jo')
                     or len(arg) > len('--prune') and guard._names(arg, '--prune-tags')), '')
    return ''


def _lists_only(args: list[str], guard, writes: tuple[str, tuple[str, ...]], lists: set[str]) -> bool:
    """Whether `git branch` or `git tag` given `args` creates, changes and deletes nothing."""
    own = _own_words(args, guard, LISTING_VALUES)
    names = [arg for arg in own if not arg.startswith('-')]
    flags = {arg.split('=', 1)[0] for arg in own if arg.startswith('-')}
    return not _holds(own, guard, *writes, valued='n') and (not names or bool(flags & lists))


def _is_git_read(subcommand: str, args: list[str], guard) -> bool:
    """Whether `git <subcommand> <args>` only reads, for the subcommands that do both."""
    positional = [a for a in args if not a.startswith('-')]
    if subcommand == 'branch':
        return _lists_only(args, guard, BRANCH_WRITES, BRANCH_LISTS)
    if subcommand == 'remote':
        return not positional or positional[0] in ('show', 'get-url')
    if subcommand == 'stash':
        return positional[:1] in (['list'], ['show'])
    if subcommand == 'config':
        # `git config <name>` alone reads; a value after the name writes.
        return bool({a.split('=', 1)[0] for a in args} & CONFIG_READS) or (
            len(positional) == 1 and len(args) == 1)
    if subcommand == 'tag':
        return _lists_only(args, guard, TAG_WRITES, TAG_LISTS)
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
                if inner is not None:
                    return f'find {arg} {inner}'
    elif name == 'sed':
        if _holds(args, guard, 'i', ('--in-place',), 'efil'):
            return 'sed -i'
        given = scripts + _attached(args, guard, 'e', '--expression', 'efil')
        if _holds(args, guard, 'f', ('--file',), 'efil') or any(map(SED_WRITES.search, given)):
            return 'sed with a script file or a w or e command'
    elif name == 'awk':
        valued = 'FveEfilopdDLW'
        given = scripts + _attached(args, guard, 'e', '--source', valued)
        own = _own_words(args, guard, ('--field-separator', '--assign'), 'Fv')
        if (_holds(own, guard, 'fEilopdDW', AWK_WRITE_LONGS, valued) or 'inplace' in args
                or any(map(AWK_WRITES.search, given))):
            return 'awk with a script file, an output to a file or a command'
    elif name == 'sort':
        if _holds(args, guard, 'o', ('--output',), 'okSTt'):
            return 'sort -o'
        if _holds(args, guard, '', ('--compress-program',)):
            return 'sort --compress-program'
    elif name == 'uniq' and len(scripts) + args.count('-') > 1:  # `-` is the input, then a file is the output
        return 'uniq <input> <output>'
    elif name == 'yq' and _holds(args, guard, 'is', ('--inplace', '--in-place', '--split-exp', '--split-exp-file'),
                                 'opI'):
        return 'yq -i'
    elif name == 'file' and _holds(args, guard, 'C', ('--compile',), 'mFePf'):
        return 'file -C'
    elif name == 'rg':
        return next((f'rg {a}' for a in (arg.split('=', 1)[0] for arg in args) if a in ('--pre', '--hostname-bin')), None)
    return None


def _pytest_writes(args: list[str]) -> str | None:
    """The form, as words, when pytest is given an option that writes a file or empties a folder."""
    return next((f'pytest {name}' for name in (arg.partition('=')[0] for arg in args) if name in PYTEST_WRITES), None)


def _check_refused(name: str, args: list[str]) -> str | None:
    """The form, as words, when a check is asked for more than checking; '' when `name` is none."""
    words = [arg for arg in args if not arg.startswith('-')]
    verb = words[0] if words else ''
    if name == 'pytest':
        return _pytest_writes(args)
    if name == 'shellcheck':
        return None
    if re.fullmatch(r'python[\d.]*', name):
        for index, arg in enumerate(args):
            if arg == '-m':
                return _pytest_writes(args[index + 2:]) if args[index + 1:index + 2] == ['pytest'] else f'{name} -m'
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
    # Judged with an option's value or an expanded duration read as such, then as the command: words cut
    # at a `<(`, or short of what bash drops (`{fd}<x`), make the first reading name the wrong one.
    command = guard.command_index(words)
    # Where the guard reads a command crudely, the quotes are gone: in `coproc rm '{' a`, `rm` then passes for
    # the name of a coprocess, so a name is judged too.
    named = [at for at in range(1, command)
             if words[at - 1] == 'coproc' and guard._names_a_coprocess(words[at:])]
    for start in dict.fromkeys((*named, command, guard.command_index(words, values=False))):
        found = _refused_from(words, start, guard, tests)
        if found is not None:
            return found
    return None


def _refused_from(words: list[str], start: int, guard, tests: list[list[str]]) -> str | None:
    """`refused` for the command read at `start`."""
    if any(Path(word).name == 'sudo' for word in words[:start]):
        return 'sudo'
    # From the first wrapper on, a word the shell expands may become two, the second one the command:
    # `env -u A$X cat f` with X='Y rm' runs rm.
    if any(EXPANDED.search(word) for word in words[guard._command_start(words):start]):
        return ' '.join(words[:start + 1])
    timed = next((at for at, word in enumerate(words[:start]) if Path(word).name == 'time'), start)
    if any(TIME_OUTPUT.match(word) for word in words[timed + 1:start]):
        return 'time -o'
    if start >= len(words):
        return None
    for test in tests:
        if words[start:start + len(test)] == test:  # what the record holds is the project's choice, what follows is not
            return _pytest_writes(words[start + len(test):]) if any(Path(word).name == 'pytest' for word in test) else None
    # So may the name itself: `$X/cat` with X='rm f' runs rm.
    if words[start] not in ('[', '[[') and EXPANDED.search(words[start]):
        return words[start]
    # A name such as `/` has no last part: it is judged as written.
    name, args = Path(words[start]).name or words[start], words[start + 1:]
    if name in SHELL_ONLY:
        return None
    if name == 'git':
        call = guard._git_call(words, start, Path('.'))
        if call is None:
            return None
        subcommand, given = call[0], call[2]
        if subcommand not in GIT_READS and not _is_git_read(subcommand, given, guard):
            return f'git {subcommand}'
        option = _git_option(subcommand, given, guard)
        return f'git {subcommand} {option}' if option else None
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
    tokens = guard.tokens(text)
    if tokens is None:
        return None
    targets: list[str] = []
    for index, (token, is_operator) in enumerate(tokens):
        given = index and tokens[index - 1][1] and set(tokens[index - 1][0]) & set('<>')
        for body in (*token.runs, *token.quoted) if given else token.runs:
            inside = file_redirections(guard.Settled(body), guard)
            if inside is None:
                return None
            targets += inside
        if not is_operator or '>' not in token:
            continue
        target = tokens[index + 1][0].rstrip(guard.DESCRIPTOR_MARK) if index + 1 < len(tokens) else ''
        target = target.translate(guard.SPELLED)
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
            if found is not None:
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
