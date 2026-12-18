"""PreToolUse hook on Bash: run pre-commit before Claude commits, and answer for the git forms the
permission rules miss.

A permission rule matches a command as written, so `Bash(git push *)` misses `git -C /x push`
(settings-example, "Rules match the command and path as written"). This hook reads the command
through wrappers, shell keywords, git's global options, the string of a `bash -c` and the
`$(...)` of a quoted string; a quoted word, such as a commit message, is data and is never read
as a command. A git alias or a script that pushes stays out of its sight. It denies, with the form to use instead, a
`git -C <dir>` that moves before a command the rules ask about, so that the rule applies; it denies
`git add -p` (no terminal: it stages blind) and a push with `--no-verify`; it denies a tag, a
rebase or a pull that the rule cannot see, as in `bash -c` or behind `env`; it refuses a push to
the default branch and asks before any other push, except, in a cloud session, a plain push of the
branch the session is on; it asks before a commit message that skips CI, and refuses one that carries the proof of the checks. The permission rules allow the local forms
that can throw work away (`reset --hard`, `clean`, `checkout` and `restore` of paths, `branch -D`):
it asks before one of them when uncommitted changes, untracked files or commits no other ref holds
would go, and stays silent when nothing would. It runs before the whole command, so it
judges what a `git add` before the commit there stages, and refuses a commit that any other
command precedes: that command could change what the commit records.
"""
from __future__ import annotations

import json
import os
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

TIMEOUT_SECONDS = 540  # under the hook's own timeout in .claude/settings.json
GIT_OPTIONS_WITH_VALUE = {'-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path'}
WRAPPERS = {'env', 'sudo', 'command', 'exec', 'time', 'nice', 'nohup', 'timeout', 'xargs'}
SHELL_KEYWORDS = {'if', 'then', 'else', 'elif', 'while', 'until', 'do', '!', '{'}
# What may run before a commit in the same command: it changes neither the tree nor the index.
# `git add` changes the index; what it stages is judged with the commit.
HARMLESS_COMMANDS = {'true', ':', 'export'}
# The subcommands settings.json asks about, which `git -C <dir>` hides from the rule.
ASKED_BY_RULE = {'push', 'tag', 'rebase', 'pull'}
SHELLS = {'bash', 'sh', 'zsh', 'dash'}
# A shell reads a heredoc as script; so do `.` and `source`, whose `-c` is not a shell string.
SCRIPT_READERS = SHELLS | {'.', 'source'}
# The wrappers the permission rules strip before matching (timeout, time, nice, nohup and a bare
# xargs); any other hides the command behind it from a rule.
UNSTRIPPED_WRAPPERS = {'env', 'sudo', 'command', 'exec'}
SKIP_CI = re.compile(r'\[\s*(skip[\s_-]*ci|ci[\s_-]*skip)\s*\]', re.IGNORECASE)
# The trailer of the proof that the checks were played: `.claude/kit/checks.py run` alone writes it.
PROOF = re.compile(r'Checks-Tree:\s*[0-9a-f]{7,}', re.IGNORECASE)
MAX_SHELL_DEPTH = 3
TRANSPARENT_GIT = {'status', 'diff', 'log', 'show', 'rev-parse', 'rev-list', 'ls-files', 'fetch',
                   'branch', 'describe', 'push', 'commit', 'add', 'stage'}
INTERACTIVE_COMMIT = {'-p', '--patch', '--interactive'}
OPERATOR_CHARS = ';&|()<>\n`'
OUTPUT_TAIL_LINES = 40
REFUSED_CHAIN = ('Blocked: run `git commit` in a Bash command of its own, after staging (`cd` and '
                 'a `git add` of named paths may come first). This hook runs before the whole '
                 'command, so it cannot judge what an earlier part of it stages or writes.')


HEREDOC = re.compile(r"<<-?[ \t]*(['\"]?)(\w+)\1")


def _strip_heredocs(command: str) -> str:
    """`command` without the body of each heredoc, which is data for the command that reads it. The
    body stays when that command is a shell: it runs the lines."""
    lines, kept, closing = command.split('\n'), [], None
    for line in lines:
        if closing is not None:
            if line.strip() == closing:
                closing = None
                kept.append(line)
            continue
        kept.append(line)
        opened = next((found for found in HEREDOC.finditer(line)
                       if line[max(found.start() - 1, 0):found.start()] != '<'
                       and _opens_a_heredoc(line[:found.start()])), None)
        if opened and not any(_runs_a_shell(segment) for segment in re.split(r'[|;&(]', line)):
            closing = opened.group(2)
    return '\n'.join(kept)


def _opens_a_heredoc(before: str) -> bool:
    """Whether a `<<` that follows `before` is an operator: not inside quotes, not in a comment,
    not a shift in arithmetic. A heredoc in `"$(cat <<E` is judged from that `$(` on, since the
    quote around it is still open. Keeping the body of a doubtful one only makes the guard read
    more."""
    if '((' in before and before.rfind('))') < before.rfind('(('):
        return False  # `$((1<<2))`, `((x = 1<<2))`: an open arithmetic expression
    if '$(' in before:
        before = before[before.rfind('$(') + 2:]
    if re.search(r'(^|\s)#', before):
        return False
    try:
        shlex.split(before)
    except ValueError:
        return False
    return True


def _runs_a_shell(segment: str) -> bool:
    """Whether `segment` runs a shell, which executes a heredoc it reads."""
    words = _words(segment)
    start = command_index(words)
    return start < len(words) and (Path(words[start]).name in SHELLS
                                    or words[start] in SCRIPT_READERS)


def _join_lines(command: str) -> str:
    command = _strip_heredocs(command)
    command = re.sub(r'\\\r?\n', '', command)  # bash drops a backslash before a newline
    return re.sub(r'(?m)^[ \t]*#.*$', '', command)  # a comment line, whatever quotes it holds


def _words(segment: str) -> list[str]:
    try:
        return shlex.split(segment)
    except ValueError:
        return segment.split()


def _command_start(words: list[str]) -> int:
    start = 0
    while start < len(words) and (words[start] in SHELL_KEYWORDS
                                  or re.fullmatch(r'\w+=.*', words[start])):
        start += 1
    return start


def command_index(words: list[str]) -> int:
    """The index of the command `words` run, past assignments, keywords and wrappers with their
    options, assignments and durations (`timeout 60`, `env A=1`)."""
    start = _command_start(words)
    while start < len(words) and Path(words[start]).name in WRAPPERS:
        start += 1
        while start < len(words) and (words[start].startswith('-')
                                      or re.fullmatch(r'\w+=.*|\d+[smhd]?', words[start])):
            start += 1
    return start


def _chdir(here: Path, target: str) -> Path:
    # A variable the shell sets in the same command stays unexpanded, and the directory it names
    # does not exist: main() then judges the session's own.
    return here / os.path.expanduser(os.path.expandvars(target))


def hiding_wrapper(prefix: list[str]) -> str:
    """The name of the wrapper in `prefix`, the words before a command, that the permission rules
    do not strip before they match: `env`, `exec`, `sudo`, `command`, and `xargs` given options."""
    for index, word in enumerate(prefix):
        name = Path(word).name
        if name in UNSTRIPPED_WRAPPERS:
            return name
        if name == 'xargs' and any(arg.startswith('-') for arg in prefix[index + 1:]):
            return name
    return ''


def _git_call(words: list[str], start: int,
              here: Path) -> tuple[str, Path, list[str], list[str], str] | None:
    """(subcommand, directory, arguments, moves, hidden) when `words`, from `start`, run git;
    `moves` holds the `-C` values as written when they take git out of `here`, and `hidden` names
    what hides the command from a permission rule: a wrapper they do not strip, or a path."""
    hidden = ''
    if words[start] in WRAPPERS:
        # A wrapper's own options and their values, as in `env -C dir`, come before git.
        git_at = next((i for i in range(start + 1, len(words))
                       if Path(words[i]).name == 'git'), len(words))
        hidden = hiding_wrapper(words[start:git_at])
        start = git_at
    if start == len(words) or Path(words[start]).name != 'git':
        return None
    hidden = hidden or (words[start] if '/' in words[start] else '')
    directory, values = here, []
    rest = iter(words[start + 1:])
    for arg in rest:
        if arg in GIT_OPTIONS_WITH_VALUE:
            value = next(rest, None)
            if arg == '-C' and value is not None:
                directory = _chdir(directory, value)  # each -C applies to the one before
                values.append(value)
        elif not arg.startswith('-'):
            moved = os.path.normpath(directory) != os.path.normpath(here)
            return arg, directory, list(rest), values if moved else [], hidden
    return None


def _segments(command: str) -> list[tuple[list[str], str]] | None:
    """The simple commands of `command` as (words, '') and its operators as ([], operator), read
    with quotes respected and redirections dropped; None when a quote does not close. A command
    substitution inside quotes stays in its word: `substitutions` reads it."""
    lexer = shlex.shlex(_join_lines(command), posix=True, punctuation_chars=OPERATOR_CHARS)
    # shlex starts a comment at a '#' inside a word too, and would drop the arguments after it.
    lexer.whitespace, lexer.whitespace_split, lexer.commenters = ' \t\r', True, ''
    try:
        tokens = list(lexer)
    except ValueError:  # a quote that does not close
        return None
    found: list[tuple[list[str], str]] = []
    words: list[str] = []
    redirected = False
    for token in [*tokens, ';']:
        if not token or not all(char in OPERATOR_CHARS for char in token):
            if not redirected:
                words.append(token)
            redirected = False
            continue
        redirected = False
        if '<' in token or '>' in token:
            if words and words[-1].isdigit():  # the descriptor in 2>&1
                words.pop()
            redirected = True  # its target follows
            continue
        if words:
            found.append((words, ''))
        words = []
        found.extend(([], char) for char in token if char in '()')
        if not set(token) <= set('()'):
            found.append(([], ';'))
    return found


def _crude_segments(command: str) -> list[tuple[list[str], str]]:
    """What `_segments` gives when a quote does not close: the command split at every operator,
    quoted or not, so that the guard reads more than less."""
    parts = re.split(r'(&&|\|\||[;|&\n()`])', _join_lines(command))
    return [(_words(part), '') if i % 2 == 0 else ([], part) for i, part in enumerate(parts)]


def git_calls(command: str, cwd: Path) -> list[tuple[str, Path, list[str], list[str], bool, str]]:
    """(subcommand, directory, arguments, moves, preceded, hidden) for each git command `command`
    runs, in order; a quoted word is data, and the command substitutions inside it are in
    `substitutions`. `preceded` says that a command which may change the tree or the index, other
    than `git add`, runs before."""
    calls: list[tuple[str, Path, list[str], list[str], bool, str]] = []
    here, subshells, preceded = cwd, [], False
    segments = _segments(command)
    for words, operator in _crude_segments(command) if segments is None else segments:
        if not words:
            if operator == '(':
                subshells.append(here)
            elif operator == ')' and subshells:
                here = subshells.pop()
            continue
        start = _command_start(words)
        if start == len(words) or words[start].startswith('#'):
            continue
        if words[start] == 'cd':
            here = _chdir(here, words[start + 1] if start + 1 < len(words) else '~')
            continue
        call = _git_call(words, start, here)
        if call is None:
            preceded = preceded or words[start] not in HARMLESS_COMMANDS
            continue
        calls.append((*call[:4], preceded, call[4]))
        preceded = preceded or call[0] not in TRANSPARENT_GIT
    return calls


def quoted_commands(command: str) -> list[list[str]] | None:
    """The words of each simple command of `command`, read with quotes respected and redirections
    dropped; None when the command does not read that way."""
    segments = _segments(command)
    return None if segments is None else [words for words, _ in segments if words]


def substitutions(command: str) -> list[str]:
    """The text of each `$(...)` and backtick substitution held in a word of `command`, which runs
    although it sits inside quotes."""
    bodies: list[str] = []
    for words in quoted_commands(command) or []:
        for word in words:
            at = word.find('$(')
            while at >= 0:
                depth, end = 1, at + 2
                while end < len(word) and depth:
                    depth += {'(': 1, ')': -1}.get(word[end], 0)
                    end += 1
                bodies.append(word[at + 2:end - 1 if depth == 0 else end])
                at = word.find('$(', end)
            bodies.extend(re.findall(r'`([^`]*)`', word))
    return bodies


def quoted_commit_arguments(command: str) -> list[list[str]] | None:
    """The arguments of each `git commit` in `command`; None when the command does not read with
    its quotes respected."""
    commands = quoted_commands(command)
    if commands is None:
        return None
    found: list[list[str]] = []
    for words in commands:
        start = _command_start(words)
        call = _git_call(words, start, Path('.')) if start < len(words) else None
        if call is not None and call[0] == 'commit':
            found.append(call[2])
    return found


def _shell_strings(command: str) -> list[str]:
    """The strings that `bash -c`, `sh -c` and the like run in `command`, behind wrappers."""
    payloads: list[str] = []
    for words in quoted_commands(command) or []:
        start = command_index(words)
        if start >= len(words) or Path(words[start]).name not in SHELLS:
            continue
        for index, word in enumerate(words[start + 1:], start + 1):
            if re.fullmatch(r'-[a-z]*c[a-z]*', word) and index + 1 < len(words):
                payloads.append(words[index + 1])
                break
    return payloads


def texts(command: str) -> list[tuple[str, str]]:
    """(text, via) for `command` and for every string it runs inside itself: the strings of a
    `bash -c` (`via` is 'bash -c') and the substitutions of a quoted word, nested ones included
    down to MAX_SHELL_DEPTH. A rule matches `command` as written, so `via` tells the forms it
    cannot see."""
    found = [(command, '')]
    queue = [(command, '', 0)]
    while queue:
        text, via, depth = queue.pop(0)
        if depth >= MAX_SHELL_DEPTH:
            continue
        for child, how in [*((p, 'bash -c') for p in _shell_strings(text)),
                           *((b, via) for b in substitutions(text))]:
            if all(child != seen for seen, _ in found):
                found.append((child, how))
                queue.append((child, how, depth + 1))
    return found


def _repository(directory: Path) -> tuple[Path, Path] | None:
    """The top level and the common git directory of the repository holding `directory`."""
    if not directory.is_dir():
        return None
    result = _git(directory, 'rev-parse', '--show-toplevel', '--git-common-dir')
    lines = result.stdout.splitlines()
    if result.returncode != 0 or len(lines) != 2:
        return None
    return Path(lines[0]).resolve(), (directory / lines[1]).resolve()


def _git(cwd: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(['git', *args], cwd=cwd, capture_output=True, text=True,
                          stdin=subprocess.DEVNULL, env={**os.environ, 'GIT_EDITOR': 'true'},
                          check=False)


def _committed_files(directory: Path, root: Path, args: list[str] | None) -> list[str]:
    """The paths, from the repository root, whose content the commit records, as git's own dry
    run lists them; every tracked change when the dry run cannot tell."""
    if args is not None and not INTERACTIVE_COMMIT & set(args):
        dry = _git(directory, 'commit', '--dry-run', '--porcelain', '-z', *args)
        if dry.returncode in (0, 1) and not dry.stderr.strip():
            return _staged_paths(dry.stdout)
    changed = _git(root, 'diff', '--name-only', '--diff-filter=d', 'HEAD')
    if changed.returncode != 0:
        # No HEAD yet: judge what is staged.
        changed = _git(root, 'diff', '--name-only', '--diff-filter=d', '--cached')
    return [line for line in changed.stdout.splitlines() if line]


def _status_entries(porcelain: str) -> list[str]:
    """The `XY path` entries of a `--porcelain -z` status, the original path of a rename dropped."""
    entries = []
    fields = iter(porcelain.split('\0'))
    for entry in fields:
        if len(entry) < 4:
            continue
        if 'R' in entry[:2] or 'C' in entry[:2]:
            next(fields, None)
        entries.append(entry)
    return entries


def _staged_paths(porcelain: str) -> list[str]:
    """What the index side of a `--porcelain -z` status holds, deletions left out."""
    return [entry[3:] for entry in _status_entries(porcelain) if entry[0] not in ' ?!D']


def _added_files(directory: Path, root: Path, args: list[str]) -> list[str] | None:
    """What `git add <args>`, run in `directory`, stages from the repository at `root`; None when
    the command does not tell."""
    repository = _repository(directory)
    if repository is None or repository[0] != root:
        return None
    tracked_only, everything, pathspecs = False, False, []
    rest = iter(args)
    for arg in rest:
        if arg == '--':
            pathspecs.extend(rest)
        elif arg in ('-A', '--all'):
            everything = True
        elif arg in ('-u', '--update'):
            tracked_only = True
        elif arg in ('-v', '--verbose'):
            continue
        elif arg.startswith('-') or re.search(r'''[$`{~"'\\]''', arg):
            return None  # an option this does not read, or a word the shell rewrites
        else:
            pathspecs.append(arg)
    if not (everything or tracked_only or pathspecs):
        return None  # its paths come from elsewhere, as through xargs
    status = _git(directory, 'status', '--porcelain', '-z', '--untracked-files=all', '--',
                  *pathspecs)
    if status.returncode != 0:
        return None
    return [entry[3:] for entry in _status_entries(status.stdout)
            if (entry[:2] == '??' and not tracked_only) or entry[1] not in ' D?!']


def _judge_commit(directory: Path, project: Path, args: list[str] | None, preceded: bool,
                  adds: list[tuple[Path, list[str]]]) -> int:
    repository = _repository(directory)
    if repository is None:
        return 0  # not a repository: git itself will refuse the commit
    own = _repository(project)
    if own is None or own[1] != repository[1]:
        return 0  # another repository: its pre-commit configuration is not this project's to run
    root = repository[0]
    if not (root / '.pre-commit-config.yaml').is_file():
        return 0
    added = [_added_files(add_directory, root, add_args) for add_directory, add_args in adds]
    if preceded or None in added:
        print(REFUSED_CHAIN, file=sys.stderr)
        return 2
    paths = _committed_files(directory, root, args) + [p for files in added for p in files]
    paths = sorted({p for p in paths if (root / p).exists()})
    if not paths:
        return 0

    pre_commit = shutil.which('pre-commit')
    if pre_commit is None:
        print('Blocked: pre-commit is not installed, and the hooks must pass before a commit. '
              'Install it with `.claude/kit/prepare.sh`, then commit again.', file=sys.stderr)
        return 2
    try:
        result = subprocess.run([pre_commit, 'run', '--files', *paths], cwd=root,
                                capture_output=True, text=True, timeout=TIMEOUT_SECONDS,
                                check=False)
    except subprocess.TimeoutExpired:
        print(f'Blocked: pre-commit did not finish within {TIMEOUT_SECONDS} s.', file=sys.stderr)
        return 2
    if result.returncode != 0:
        tail = '\n'.join((result.stdout + result.stderr).splitlines()[-OUTPUT_TAIL_LINES:])
        print('Blocked: pre-commit failed on the files of this commit. Fix what it reports, '
              '`git add` the files a hook rewrote, and commit again.\n' + tail, file=sys.stderr)
        return 2
    return 0


def _arg_given(args: list[str], long: str, short: str = '') -> bool:
    """Whether the options before any `--` hold `long`, or the short flag `short` alone or in a
    cluster such as `-Ap`."""
    for arg in args:
        if arg == '--':
            return False
        if arg == long or (short and re.fullmatch(r'-[a-zA-Z]*' + short + r'[a-zA-Z]*', arg)):
            return True
    return False


def shell_word(value: str) -> str:
    """`value` as a shell word: quoted, but for a `~` or a `$` that the shell must still expand."""
    return value if value.startswith('~') or '$' in value else shlex.quote(value)


def shell_join(words: list[str]) -> str:
    return ' '.join(shell_word(word) for word in words)


def _redirect(moves: list[str], subcommand: str, args: list[str]) -> str:
    cds = ' && '.join(f'cd {shell_word(move)}' for move in moves)
    return (f'Blocked: `git -C` hides `git {subcommand}` from the rule or the check that guards '
            f'it. Run `{cds} && git {shell_join([subcommand, *args])}` instead, so that '
            'the confirmation applies.')


def _plural(count: int, noun: str) -> str:
    return f'{count} {noun}' + ('' if count == 1 else 's')


def _split_args(args: list[str],
                valued: tuple[str, ...] = ()) -> tuple[list[str], list[str], list[str] | None]:
    """(options, words before `--`, words after it or None) of a git subcommand's arguments; the
    value that follows an option of `valued` is dropped with it."""
    head, paths = args, None
    if '--' in args:
        head, paths = args[:args.index('--')], args[args.index('--') + 1:]
    options, words, skip = [], [], False
    for arg in head:
        if skip:
            skip = False
        elif arg.startswith('-'):
            options.append(arg)
            skip = arg in valued
        else:
            words.append(arg)
    return options, words, paths


def _changed(directory: Path, paths: list[str], whole: bool) -> int:
    """The tracked files under `paths` (all of them when empty) that hold uncommitted changes:
    every one when `whole`, else those changed in the work tree, which a restore from the index
    overwrites."""
    result = _git(directory, 'status', '--porcelain', '--untracked-files=no',
                  *(['--', *paths] if paths else []))
    return sum(1 for line in result.stdout.splitlines()
               if len(line) > 3 and (whole or line[1] != ' '))


# The value an option of these subcommands takes as a separate word.
VALUED_OPTIONS = {'checkout': ('-b', '-B', '--orphan'), 'restore': ('-s', '--source'),
                  'clean': ('-e', '--exclude')}


def _lost_work(subcommand: str, directory: Path, args: list[str]) -> str:
    """What `git <subcommand> <args>` would throw away in `directory`, in words; '' when nothing
    would go, or when git cannot tell: the command then fails by itself."""
    if subcommand not in ('reset', 'clean', 'checkout', 'restore', 'branch'):
        return ''
    if _repository(directory) is None:
        return ''
    options, words, paths = _split_args(args, VALUED_OPTIONS.get(subcommand, ()))
    flags = set(options)
    short = ''.join(option[1:] for option in options if not option.startswith('--'))
    lost: list[str] = []

    def uncommitted(targets: list[str], whole: bool) -> None:
        changed = _changed(directory, targets, whole)
        if changed:
            lost.append(f'uncommitted changes in {_plural(changed, "file")}')

    def commits(revisions: list[str], holder: str) -> None:
        count = _git(directory, 'rev-list', '--count', *revisions).stdout.strip()
        if count.isdigit() and count != '0':
            lost.append(f'{_plural(int(count), "commit")} that {holder}')

    if subcommand == 'reset' and '--hard' in flags:
        uncommitted([], whole=True)
        target = words[0] if words else 'HEAD'
        commits([f'{target}..HEAD', '--not', '--remotes'], 'no remote holds')
    elif subcommand == 'clean' and 'n' not in short and '--dry-run' not in flags:
        forced = 'f' in short or '--force' in flags or _git(
            directory, 'config', '--get', '--type=bool', 'clean.requireForce'
        ).stdout.strip() == 'false'
        would = _git(directory, 'clean', '--dry-run',
                     *(arg for arg in args if arg not in ('-i', '--interactive')))
        removed = sum(line.startswith('Would remove ') for line in would.stdout.splitlines())
        if forced and removed:
            lost.append(_plural(removed, 'untracked path'))
    elif subcommand == 'checkout' and not {'-p', '--patch'} & flags:
        is_commit = bool(words) and _git(directory, 'rev-parse', '--verify', '--quiet',
                                         f'{words[0]}^{{commit}}').returncode == 0
        # Paths after `--`, a first word that is no commit (`git checkout .`), or paths after one.
        targets = paths if paths is not None else words[1:] if is_commit else words
        if targets or {'-f', '--force'} & flags:
            uncommitted(targets, whole=is_commit or not targets)
    elif subcommand == 'restore' and not {'-p', '--patch'} & flags:
        staged, worktree = bool({'-S', '--staged'} & flags), bool({'-W', '--worktree'} & flags)
        source = any(option in ('-s', '--source') or option.startswith('--source=')
                     for option in options)
        targets = paths if paths is not None else words
        if targets and (worktree or not staged):  # --staged alone unstages: the content stays
            uncommitted(targets, whole=staged or source)
    elif subcommand == 'branch' and ('D' in short or (
            ('d' in short or '--delete' in flags) and ('f' in short or '--force' in flags))):
        for name in words:
            commits([f'refs/heads/{name}', '--not', f'--exclude=refs/heads/{name}', '--all'],
                    f'only `{name}` holds')
    return ' and '.join(lost)


# Options of `git push` that take their value as the next word.
PUSH_VALUE_OPTIONS = {'-o', '--push-option', '--repo', '--receive-pack', '--exec'}
# Options that make a push more than an update of the named branches.
PUSH_WIDE = {'--force', '--force-with-lease', '--force-if-includes', '--delete', '--tags',
             '--follow-tags', '--mirror', '--all', '--branches', '--prune'}
FALLBACK_DEFAULT_BRANCHES = {'main', 'master'}


def _default_branches(directory: Path) -> set[str]:
    """The remote's default branch, or the two usual names when the clone does not record it."""
    head = _git(directory, 'symbolic-ref', '--quiet', '--short',
                'refs/remotes/origin/HEAD').stdout.strip()
    return {head.split('/', 1)[1]} if '/' in head else set(FALLBACK_DEFAULT_BRANCHES)


def _push_targets(directory: Path, args: list[str]) -> tuple[list[str], bool]:
    """The branches a push updates, and whether it is a plain update of the current branch alone:
    no force, deletion, tags or other branch."""
    words, wide, skip = [], False, False
    for arg in args:
        if skip:
            skip = False
        elif arg in PUSH_VALUE_OPTIONS:
            skip = True
        elif arg.startswith('--'):
            wide = wide or arg.split('=', 1)[0] in PUSH_WIDE
        elif arg.startswith('-') and len(arg) > 1:
            wide = wide or bool(set(arg[1:]) & {'f', 'd'})
        else:
            words.append(arg)
    current = _git(directory, 'rev-parse', '--abbrev-ref', 'HEAD').stdout.strip()
    targets = []
    for refspec in words[1:] or ['HEAD']:
        if refspec.startswith('+'):
            wide, refspec = True, refspec[1:]
        source, colon, destination = refspec.partition(':')
        if colon and not source:
            wide = True  # `:branch` deletes it
        name = destination or source
        targets.append(current if name in ('HEAD', '@') else name.removeprefix('refs/heads/'))
    return targets, not wide and all(target == current for target in targets)


def judge(command: str, cwd: Path) -> tuple[list[str], list[str]]:
    """(denials, questions) for the git commands of `command`, of the shell strings in it and of
    the substitutions in its quoted words."""
    denials, questions = [], []
    for text, via in texts(command):
        calls = git_calls(text, cwd)
        for subcommand, directory, args, moves, _, hidden in calls:
            hidden = hidden or via
            if moves and subcommand in ASKED_BY_RULE:
                denials.append(_redirect(moves, subcommand, args))
            elif hidden and subcommand in ASKED_BY_RULE and subcommand != 'push':
                denials.append(f'Blocked: `{hidden}` hides `git {subcommand}` from the permission '
                               'rule that asks before it. Run '
                               f'`git {shell_join([subcommand, *args])}` directly, as a command '
                               'of its own, so that the confirmation applies.')
            if subcommand in ('add', 'stage') and (_arg_given(args, '--patch', 'p')
                                                   or _arg_given(args, '--interactive', 'i')):
                denials.append('Blocked: `git add -p` and `-i` need a terminal and stage blind '
                               'here. Name the paths: `git add <path>`.')
            if subcommand == 'push' and _arg_given(args, '--no-verify'):
                denials.append('Blocked: a push with `--no-verify` skips the hooks that guard '
                               'the remote. Fix what the hook reports, then push without it.')
            if subcommand == 'push' and not moves:
                where = directory if directory.is_dir() else cwd
                targets, plain = _push_targets(where, args)
                protected = sorted(set(targets) & _default_branches(where))
                if protected:
                    denials.append(f'Blocked: this pushes to the default branch `{protected[0]}`. '
                                   'Push your own branch and open a pull request instead '
                                   '(core.md, Confirm first).')
                elif not (plain and os.environ.get('CLAUDE_CODE_REMOTE') == 'true'):
                    questions.append('A push publishes the work: confirm the branch and the remote '
                                     '(kit-git-guard).')
            lost = _lost_work(subcommand, directory if directory.is_dir() else cwd, args)
            if lost:
                questions.append(f'`git {subcommand}` would discard {lost}: confirm, or commit '
                                 'or stash it first (kit-git-guard).')
        # The raw text, not the arguments: a message spans lines, and a heredoc holds its body.
        if any(call[0] == 'commit' for call in calls) and SKIP_CI.search(text):
            questions.append('This commit message skips CI ([skip ci]): confirm '
                             'that no job should run for it (kit-git-guard).')
        if any(call[0] == 'commit' for call in calls) and PROOF.search(text):
            denials.append('Blocked: this commit message carries the proof that the checks were '
                           'played. Only `python3 .claude/kit/checks.py run` writes it '
                           '(workflows.md).')
    return denials, questions


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-git-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    cwd = Path(event.get('cwd') or '.')
    project = Path(os.environ.get('CLAUDE_PROJECT_DIR') or cwd)
    denials, questions = judge(command, cwd)
    if denials:
        return _decide('deny', denials)
    calls = git_calls(command, cwd)
    arguments = quoted_commit_arguments(command)
    if arguments is None or len(arguments) != sum(call[0] == 'commit' for call in calls):
        arguments = None  # judge every tracked change
    commits, adds = 0, []
    for subcommand, directory, args, _, preceded, _ in calls:
        where = directory if directory.is_dir() else cwd
        if subcommand in ('add', 'stage'):
            adds.append((where, args))
        elif subcommand == 'commit':
            quoted = arguments[commits] if arguments is not None else None
            commits += 1
            refused = _judge_commit(where, project, quoted, preceded, adds)
            if refused:
                return refused
    if questions:
        return _decide('ask', questions)
    return 0


def _decide(decision: str, reasons: list[str]) -> int:
    print(json.dumps({'hookSpecificOutput': {
        'hookEventName': 'PreToolUse',
        'permissionDecision': decision,
        'permissionDecisionReason': ' '.join(dict.fromkeys(reasons)),
    }}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
