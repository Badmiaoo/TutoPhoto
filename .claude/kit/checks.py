"""claude-kit: play the checks a change needs, and say so in a commit the pull request carries.

    python3 .claude/kit/checks.py run [--base <ref>]
    python3 .claude/kit/checks.py verify [--base <ref>] [--head <ref>] [--contributor]
    python3 .claude/kit/checks.py full [--base <ref>] [--contributor]
    python3 .claude/kit/checks.py red [--base <ref>] [--head <ref>] [<test>...]

`.github/checks.json` declares the checks of a repository: their name, their command and when they
play (.claude/rules/workflows.md). `run` plays those the change needs, where the change is made,
and records them in the message of an empty commit, the last of the branch: the proof. `verify`
works out the same list and reads the proof: the package's workflow calls it on a pull request.
`full` prints the workflow that plays the whole suite when the change is a major version.

`red` asks whether a test of the change fails without it. It takes the test files the commits up
to the head add or modify, at the head, into a temporary worktree of the code the change started
from, and plays `tests.run` on them, or on the `<test>...` given. It exits 1 when everything passes
there; an error of the runner also exits 0, so read which one failed.

With `--contributor`, for a pull request whose author is not the owner of the repository, `verify`
asks for no proof where the base declares `full_for_contributors`: GitHub plays the checks. There `full`
prints nothing: the session that merges it starts the suite.

The declaration: `checks`, a list where each has a `name`, a `run` command, and may have `always`,
`paths` (patterns; one that starts with `!` leaves files out) and `full_only`; beside it `docs`
and `manifests`, two lists of patterns, `full`, the file name of a workflow, `tests`, an object
with `files` (patterns) and `run` (a command that takes test files at its end), and
`full_for_contributors`, a boolean that needs `full`.

The list comes from the declaration of the base, the branch the pull request aims at: a pull
request does not change what it must play. One that carries a declaration that cannot be read is
refused; where the base's cannot be read, a change answers to its own, whole, and so repairs it.
"""
from __future__ import annotations

import argparse
import json
import re
import shlex
import subprocess
import sys
import tempfile
import time
from pathlib import Path

DECLARATION = '.github/checks.json'
WORKFLOWS = '.github/workflows/'
PACKAGE_WORKFLOWS = '.github/workflows/kit-*.yml'
SOURCE_MARKER = '.claude-kit-source'
LEVELS = ('major', 'minor', 'patch', 'none')
NAME = re.compile(r'[\w.-]+')
TRAILER = re.compile(r'^Checks-(Tree|Level|Played):[ \t]*(.*)$', re.MULTILINE)
VERSION_LINE = re.compile(r'^\s*"?version"?\s*[=:]')
FAILURE_LINES = 30
RUN_AGAIN = 'Run `python3 .claude/kit/checks.py run`, then push its commit.'


class Stop(Exception):
    """An error that ends the run, with what to do."""


def _git(root: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    result = subprocess.run(['git', *args], cwd=root, capture_output=True, text=True, check=False)
    if check and result.returncode != 0:
        lines = (result.stderr or result.stdout).strip().splitlines()
        raise Stop(f'git {args[0]} failed: {lines[-1] if lines else result.returncode}')
    return result


def _shown(root: Path, ref: str, path: str) -> str | None:
    """The content of `path` at `ref`, or None when `ref` does not hold it."""
    result = _git(root, 'show', f'{ref}:{path}', check=False)
    return result.stdout if result.returncode == 0 else None


def default_base(root: Path) -> str:
    found = _git(root, 'symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD', check=False)
    return found.stdout.strip() or 'origin/main'


def _patterns(value: object) -> bool:
    return isinstance(value, list) and all(isinstance(item, str) for item in value)


def declaration(root: Path, base: str) -> dict | None:
    """What `base` declares, or None when it declares nothing."""
    text = _shown(root, base, DECLARATION)
    if text is None:
        return None
    try:
        declared = json.loads(text)
    except ValueError as error:
        raise Stop(f'{DECLARATION} at {base} is not JSON ({error})') from error
    checks = declared.get('checks') if isinstance(declared, dict) else None
    if not isinstance(checks, list) or not all(isinstance(check, dict) for check in checks):
        raise Stop(f'{DECLARATION} at {base} needs a "checks" list of objects')
    names = [check.get('name') for check in checks]
    for check in checks:
        name = check.get('name')
        if not isinstance(name, str) or not NAME.fullmatch(name):
            raise Stop(f'{DECLARATION} at {base}: a check needs a "name" made of letters, digits, ".", "_" and "-"')
        if names.count(name) > 1:
            raise Stop(f'{DECLARATION} at {base}: two checks are named {name}')
        if not check.get('full_only') and not isinstance(check.get('run'), str):
            raise Stop(f'{DECLARATION} at {base}: the check {name} needs a "run" command')
        if 'paths' in check and not _patterns(check['paths']):
            raise Stop(f'{DECLARATION} at {base}: the "paths" of the check {name} are a list of path patterns')
    for key in ('docs', 'manifests'):
        if key in declared and not _patterns(declared[key]):
            raise Stop(f'{DECLARATION} at {base}: "{key}" is a list of path patterns')
    if 'full' in declared and not isinstance(declared['full'], str):
        raise Stop(f'{DECLARATION} at {base}: "full" is the file name of a workflow')
    if 'tests' in declared:
        tests = declared['tests']
        if not isinstance(tests, dict) or not _patterns(tests.get('files')) or not isinstance(tests.get('run'), str):
            raise Stop(f'{DECLARATION} at {base}: "tests" is an object with "files", a list of path patterns, '
                       'and "run", a command')
    contributors = declared.get('full_for_contributors', False)
    if not isinstance(contributors, bool):
        raise Stop(f'{DECLARATION} at {base}: "full_for_contributors" is true or false')
    if contributors and not declared.get('full'):
        raise Stop(f'{DECLARATION} at {base}: "full_for_contributors" needs "full", the workflow that plays '
                   'their checks')
    return declared


def answered(root: Path, base: str, head: str) -> tuple[dict | None, bool]:
    """The declaration the change at `head` answers to, and whether it plays all of it: the
    base's; its own, whole, when the base's cannot be read, so that a change can repair it. A
    change that carries a declaration that cannot be read stops here."""
    carried = declaration(root, head)
    try:
        return declaration(root, base), False
    except Stop:
        if carried is None:
            raise
        return carried, True


def _pattern(glob: str) -> re.Pattern:
    """A path pattern as a regular expression: `**` crosses directories, `*` and `?` stay in one."""
    parts, index = [], 0
    while index < len(glob):
        if glob.startswith('**/', index):
            parts.append('(?:.*/)?')
            index += 3
        elif glob.startswith('**', index):
            parts.append('.*')
            index += 2
        elif glob[index] == '*':
            parts.append('[^/]*')
            index += 1
        elif glob[index] == '?':
            parts.append('[^/]')
            index += 1
        else:
            parts.append(re.escape(glob[index]))
            index += 1
    return re.compile(''.join(parts))


def matches(patterns: list[str], path: str) -> bool:
    """Whether a pattern holds `path` and none that starts with `!` leaves it out."""
    wanted = [glob for glob in patterns if not glob.startswith('!')]
    left_out = [glob[1:] for glob in patterns if glob.startswith('!')]
    return any(_pattern(glob).fullmatch(path) for glob in wanted) \
        and not any(_pattern(glob).fullmatch(path) for glob in left_out)


def _packaged(root: Path, path: str) -> bool:
    """Whether `path` is a file of the package in a repository that installs it: it changes when
    the package is updated, and the package's own repository, where it is the code, tests it."""
    return not (root / SOURCE_MARKER).exists() \
        and (path.startswith('.claude/') or matches([PACKAGE_WORKFLOWS], path))


def _documentation(root: Path, declared: dict, path: str) -> bool:
    if path.startswith('docs/') or path == 'LICENSE' or ('/' not in path and path.endswith('.md')):
        return True
    return _packaged(root, path) or matches(list(declared.get('docs') or []), path)


def _without_version(path: str, text: str) -> object:
    """A manifest without its own version number: what is left tells a change of its content."""
    if path.endswith('.json'):
        try:
            content = json.loads(text)
        except ValueError:
            return text
        if isinstance(content, dict):
            content.pop('version', None)
            own = (content.get('packages') or {}).get('') if isinstance(content.get('packages'), dict) else None
            if isinstance(own, dict):
                own.pop('version', None)
        return content
    return [line for line in text.splitlines() if not VERSION_LINE.match(line)]


def _only_the_version(root: Path, base: str, head: str, path: str) -> bool:
    before, after = _shown(root, base, path), _shown(root, head, path)
    return before is not None and after is not None \
        and _without_version(path, before) == _without_version(path, after)


def level_of(root: Path, base: str) -> str:
    """The level of the version the working tree carries, as the package's script reads it."""
    script = Path(__file__).with_name('version-level.sh')
    result = subprocess.run(['bash', str(script), '--base', base], cwd=root, capture_output=True,
                            text=True, check=False)
    level = result.stdout.strip()
    if result.returncode != 0 or level not in LEVELS:
        raise Stop((result.stderr.strip().splitlines() or ['version-level.sh gave no level'])[-1])
    return level


def needed(root: Path, declared: dict, base: str, head: str, level: str, whole: bool = False) -> list[str]:
    """The names of the checks the change between `base` and `head` must play, in their order;
    all those a session plays when `whole`."""
    start = _git(root, 'merge-base', base, head).stdout.strip()
    listed = _git(root, 'diff', '--name-only', '-z', '--no-renames', start, head).stdout
    files = [path for path in listed.split('\0') if path]
    checks = [check for check in declared['checks'] if not check.get('full_only')]
    manifests = list(declared.get('manifests') or [])
    changed_manifests = [path for path in files if matches(manifests, path)
                         and not _only_the_version(root, start, head, path)]
    workflows = [path for path in files if path.startswith(WORKFLOWS) and not _packaged(root, path)]
    if whole or level in ('major', 'minor') or changed_manifests or workflows or DECLARATION in files:
        return [check['name'] for check in checks]
    code = [path for path in files if not matches(manifests, path) and not _documentation(root, declared, path)]
    if not code:
        return [check['name'] for check in checks if check.get('always')]
    return [check['name'] for check in checks
            if check.get('always') or 'paths' not in check
            or any(matches(list(check['paths']), path) for path in files)]


def proof_of(root: Path, commit: str) -> dict[str, str] | None:
    """What the message of `commit` says was played, or None when it is not a proof."""
    message = _git(root, 'log', '-1', '--format=%B', commit).stdout
    found = {key.lower(): value.strip() for key, value in TRAILER.findall(message)}
    return found if {'tree', 'played'} <= set(found) else None


def _tree(root: Path, commit: str) -> str:
    return _git(root, 'rev-parse', f'{commit}^{{tree}}').stdout.strip()


def _lacking(root: Path, names: list[str], head: str) -> str | None:
    """Why `head` does not prove that `names` were played, or None when it does."""
    proof = proof_of(root, head)
    if proof is None:
        return 'the last commit is not the proof of the checks.'
    if proof['tree'] != _tree(root, head):
        return 'the proof is about another tree: a change came after it.'
    played = [name.strip() for name in proof['played'].split(',')]
    missing = [name for name in names if name not in played]
    return f'the proof lacks {", ".join(missing)}.' if missing else None


def _dirty(root: Path, untracked: bool) -> list[str]:
    status = _git(root, 'status', '--porcelain', '--untracked-files=all' if untracked else '--untracked-files=no')
    return status.stdout.splitlines()


def run(root: Path, base: str) -> int:
    if _dirty(root, untracked=True):
        raise Stop('the working tree holds changes or new files that no commit has: commit them first, '
                   'the proof is about what is committed')
    declared, whole = answered(root, base, 'HEAD')
    if declared is None:
        print(f'No check is declared at {base} ({DECLARATION}): nothing to play.')
        return 0
    if whole:
        print(f'{DECLARATION} at {base} cannot be read: this change answers to its own, whole.')
    level = level_of(root, base)
    names = needed(root, declared, base, 'HEAD', level, whole)
    if not names:
        print('Nothing to play: this change touches only what no check reads.')
        return 0
    if _lacking(root, names, 'HEAD') is None:
        print(f'Already proved on this commit: {", ".join(names)}.')
        return 0
    commands = {check['name']: check['run'] for check in declared['checks'] if check['name'] in names}
    failed = []
    for name in names:
        started = time.monotonic()
        result = subprocess.run(['bash', '-c', commands[name]], cwd=root, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True, errors='replace', check=False)
        seconds = round(time.monotonic() - started)
        if result.returncode == 0:
            print(f'passed  {name} ({seconds} s)')
            continue
        failed.append(name)
        print(f'FAILED  {name} ({seconds} s, exit {result.returncode}): {commands[name]}')
        print('\n'.join('    ' + line for line in result.stdout.splitlines()[-FAILURE_LINES:]))
    if failed:
        print(f'Not proved: {", ".join(failed)} failed. Fix the change, commit, and run again.')
        return 1
    if _dirty(root, untracked=False):
        raise Stop('the checks changed files a commit holds: what passed is not what is committed. '
                   'Commit what they changed, or restore it, and run again')
    message = (f'checks: {len(names)} played, {len(names)} passed\n\n'
               f'Checks-Tree: {_tree(root, "HEAD")}\nChecks-Level: {level}\nChecks-Played: {", ".join(names)}\n')
    # The author of the commit it proves: a repository that sets the author of its commits keeps one.
    author = _git(root, 'log', '-1', '--format=%an <%ae>', 'HEAD').stdout.strip()
    _git(root, 'commit', '--quiet', '--allow-empty', f'--author={author}', '-m', message)
    print(f'Proved: {", ".join(names)}. The proof is the commit just made: push it with the branch.')
    return 0


def verify(root: Path, base: str, head: str, contributor: bool) -> int:
    declared, whole = answered(root, base, head)
    if declared is None:
        print(f'No check is declared at the base ({DECLARATION}): nothing to verify.')
        return 0
    if whole:
        print(f'{DECLARATION} at the base cannot be read: this change answers to its own, whole.')
    # Read before any excuse: it refuses a version that goes backwards, whoever wrote the change.
    level = level_of(root, base)
    # Only the base excuses a proof: a change cannot grant that to itself.
    if contributor and not whole and declared.get('full_for_contributors'):
        print(f'GitHub plays the checks of a contributor in {declared["full"]}: no proof is asked for.')
        return 0
    names = needed(root, declared, base, head, level, whole)
    if not names:
        print('This change touches only what no check reads: nothing to verify.')
        return 0
    lacking = _lacking(root, names, head)
    if lacking:
        print(f'This change needs {", ".join(names)}, and {lacking} {RUN_AGAIN}')
        return 1
    print(f'The proof covers what this change needs: {", ".join(names)}.')
    return 0


def _plays_contributors(root: Path, base: str) -> bool:
    """Whether `base` declares `full_for_contributors`; no where it cannot be read."""
    try:
        return bool((declaration(root, base) or {}).get('full_for_contributors'))
    except Stop:
        return False


def full(root: Path, base: str, contributor: bool) -> int:
    """Print the workflow that plays the whole suite, when the change is a major version and no
    session starts it for that contributor's pull request."""
    if contributor and _plays_contributors(root, base):
        return 0
    path = root / DECLARATION
    if path.is_file() and level_of(root, base) == 'major':
        try:
            workflow = json.loads(path.read_text(encoding='utf-8')).get('full')
        except (ValueError, AttributeError) as error:
            raise Stop(f'{DECLARATION} is not a JSON object ({error})') from error
        if isinstance(workflow, str) and workflow:
            print(workflow)
    return 0


def red(root: Path, base: str, head: str, names: list[str]) -> int:
    """1 when the tests of the change all pass on the code it started from, so none shows it."""
    # A full SHA: in the temporary worktree, `HEAD` is the merge base.
    commit = _git(root, 'rev-parse', '--verify', f'{head}^{{commit}}').stdout.strip()
    start = _git(root, 'merge-base', base, commit).stdout.strip()
    declared, whole = answered(root, base, commit)
    tests = (declared or {}).get('tests')
    if tests is None:
        print(f'No "tests" is declared at {base} ({DECLARATION}): nothing to run.')
        return 0
    if whole:
        print(f'{DECLARATION} at {base} cannot be read: this change answers to its own.')
    listed = _git(root, 'diff', '--name-only', '-z', '--no-renames', '--diff-filter=AMT', start, commit).stdout
    files = [path for path in listed.split('\0') if path and matches(tests['files'], path)]
    if not files:
        print(f'The commits up to {head} add or modify no test file ("tests" of {DECLARATION}): nothing to run.')
        return 0
    command = f'{tests["run"]} {shlex.join(names or files)}'
    with tempfile.TemporaryDirectory(prefix='kit-red-') as scratch:
        tree = Path(scratch) / 'tree'
        try:
            _git(root, 'worktree', 'add', '--quiet', '--detach', str(tree), start)
            # git writes the files: a symlink the base has on their way is replaced, never followed.
            _git(tree, 'checkout', '--quiet', commit, '--', *[f':(literal){path}' for path in files])
            result = subprocess.run(['bash', '-c', command], cwd=tree, stdout=subprocess.PIPE,
                                    stderr=subprocess.STDOUT, text=True, errors='replace', check=False)
        finally:
            _git(root, 'worktree', 'remove', '--force', str(tree), check=False)
    lines = result.stdout.splitlines()
    print(f'Without the change (at {start[:12]}), exit {result.returncode}: {command}')
    print('\n'.join('    ' + line for line in lines[-FAILURE_LINES:]))
    for line in lines:
        if line.startswith('FAILED '):
            print(f'failed  {line.removeprefix("FAILED ").split(" - ", 1)[0]}')
    if result.returncode == 0:
        print('Everything passes without the change: no test run here shows what it does.')
        return 1
    print('An error of the runner (a missing command or module, a file it cannot collect) is not a red test: '
          'read which one this is.')
    return 0


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(prog='checks.py', description='Play the checks a change needs, verify that '
                                     'they were, or see that a test of the change fails without it.')
    parser.add_argument('command', choices=['run', 'verify', 'full', 'red'],
                        help='run: play and prove; verify: read the proof; full: the workflow of a major version; '
                             'red: the tests of the change, without the change')
    parser.add_argument('tests', nargs='*', metavar='test',
                        help='red: what the runner is given instead of the test files of the change')
    parser.add_argument('--base', help='the branch the change aims at; the default branch of origin by default')
    parser.add_argument('--head', default='HEAD', help='verify, red: the last commit of the change')
    parser.add_argument('--contributor', action='store_true',
                        help='verify, full: the author of the pull request is not the owner of the repository')
    # Intermixed: a test named after an option is still a test.
    args = parser.parse_intermixed_args(argv)
    if args.tests and args.command != 'red':
        parser.error(f'{args.command} takes no test')
    try:
        top = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=False)
        if top.returncode != 0:
            raise Stop('not in a git repository')
        root = Path(top.stdout.strip())
        base = args.base or default_base(root)
        if args.command == 'run':
            return run(root, base)
        if args.command == 'verify':
            return verify(root, base, args.head, args.contributor)
        if args.command == 'red':
            return red(root, base, args.head, args.tests)
        return full(root, base, args.contributor)
    except Stop as error:
        print(f'checks.py: {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
