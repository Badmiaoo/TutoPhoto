"""claude-kit: bring the branch of a pull request up to date with the default branch.

    python3 .claude/kit/catch-up.py

Run on the branch, from a clean tree. It merges the default branch of origin and settles what
every pull request collides on, so that a session pays for no conflict a rule can settle
(.claude/reference/sessions.md):

- `CHANGELOG.md`: the section the branch adds goes back to the head, under the version that
  follows the default branch's at the level the branch gave it, dated today. Where the branch
  gave its version a link at the foot of the file (`[X.Y.Z]: <address>`), the new version gets
  that link, comparing it with the default branch's;
- a manifest that `.github/checks.json` declares and in which the branch changed its version
  only: the default branch's file, with the new version;
- `.claude/kit/VERSION`, the package's own number, when the branch set it to its version: the new
  version;
- `docs/STATE.md`, when both changed the same lines: the default branch's text. The lines the
  branch had added are printed, for the session to put back what still holds.

Any other conflict stops it: the merge is undone and the files are named. It commits the merge
and pushes nothing: play the checks (`checks.py run`), then push; on another contributor's pull request
whose checks GitHub plays (`full_for_contributors`), push without them, then start the workflow `full`
names on the branch.
"""
from __future__ import annotations

import datetime
import importlib.util
import re
import sys
from pathlib import Path

CHANGELOG = 'CHANGELOG.md'
STATE = 'docs/STATE.md'
PACKAGE_VERSION = '.claude/kit/VERSION'
HEADING = re.compile(r'^## \[(\d+)\.(\d+)\.(\d+)\][^\n]*$', re.MULTILINE)
LINK = re.compile(r'^\[(\d+\.\d+\.\d+)\]: (\S+)$', re.MULTILINE)
NUMBER = re.compile(r'\d+\.\d+\.\d+')
LINES_SHOWN = 20
WIDTH = 200

Version = tuple[int, int, int]


def _beside(name: str):
    """A script of the package that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


checks = _beside('checks.py')
Stop = checks.Stop


def _text(version: Version) -> str:
    return '.'.join(str(part) for part in version)


def _versions(log: str | None) -> list[Version]:
    """The versions of the sections of a changelog, the head first."""
    return [tuple(int(part) for part in found.groups()) for found in HEADING.finditer(log or '')]


def _bumped(version: Version, old: Version, new: Version) -> Version:
    """`version` raised at the level that leads from `old` to `new`."""
    if new[0] != old[0]:
        return (version[0] + 1, 0, 0)
    if new[1] != old[1]:
        return (version[0], version[1] + 1, 0)
    return (version[0], version[1], version[2] + 1)


def _section(log: str) -> str:
    """The section that heads a changelog, without its heading line."""
    first = HEADING.search(log)
    following = HEADING.search(log, first.end())
    return log[first.end():following.start() if following else len(log)]


def _linked(log: str, ours: str, old: Version, released: Version, new: Version) -> str:
    """`log` with the link of the new version, where the branch gave its own version one."""
    mine = next((found for found in LINK.finditer(ours) if found.group(1) == _text(old)), None)
    if mine is None:
        return log
    # The address names the version and the one before it, as in `compare/v1.2.3...v1.2.4`.
    address = NUMBER.sub(lambda number: _text(new if number.group() == _text(old) else released),
                         mine.group(2))
    line = f'[{_text(new)}]: {address}\n'
    first = LINK.search(log)
    if first is None:
        return log + ('' if log.endswith('\n') else '\n') + line
    return log[:first.start()] + line + log[first.start():]


def new_changelog(ours: str, fork: str | None, theirs: str) -> tuple[str, Version, Version]:
    """(the default branch's changelog headed by the branch's section, its new version, its old one)."""
    added = [version for version in _versions(ours) if version not in _versions(fork)]
    if len(added) != 1 or added[0] != _versions(ours)[0]:
        raise Stop(f'the branch adds {len(added)} sections to {CHANGELOG}, or not at its head: a pull '
                   'request is one version, whose section heads the file. Settle it by hand.')
    released = _versions(theirs)
    if not released:
        raise Stop(f'{CHANGELOG} has no "## [X.Y.Z] - YYYY-MM-DD" section on the default branch.')
    old = (_versions(fork) or [(0, 0, 0)])[0]
    new = _bumped(released[0], old, added[0])
    heading = f'## [{_text(new)}] - {datetime.date.today().isoformat()}'
    at = HEADING.search(theirs).start()
    log = theirs[:at] + heading + _section(ours) + theirs[at:]
    return _linked(log, ours, added[0], released[0], new), new, added[0]


def new_manifest(ours: str, fork: str, theirs: str, old: Version, released: Version,
                 new: Version) -> str | None:
    """The default branch's manifest with the new version, or None when its lines do not tell."""
    def holding(text: str, version: Version) -> list[int]:
        return [index for index, line in enumerate(text.splitlines())
                if line == _text(version) or checks.VERSION_LINE.match(line) and _text(version) in line]
    changed = len(holding(ours, old)) - len(holding(fork, old))
    lines = theirs.splitlines(keepends=True)
    slots = holding(theirs, released)
    if changed < 1 or len(slots) != changed:
        return None
    for index in slots:
        lines[index] = lines[index].replace(_text(released), _text(new))
    return ''.join(lines)


def _stage(root: Path, path: str, text: str) -> None:
    (root / path).write_text(text, encoding='utf-8')
    checks._git(root, 'add', '--', path)


def catch_up(root: Path) -> int:
    base = checks.default_base(root)
    default = base.removeprefix('origin/')
    branch = checks._git(root, 'rev-parse', '--abbrev-ref', 'HEAD').stdout.strip()
    if branch in (default, 'HEAD'):
        raise Stop(f'this is not the branch of a pull request ({branch}): switch to it first.')
    if checks._git(root, 'status', '--porcelain').stdout.strip():
        raise Stop('the tree is not clean: commit or stash first.')
    checks._git(root, 'fetch', '--quiet', 'origin', default)
    fork = checks._git(root, 'merge-base', 'HEAD', base).stdout.strip()
    if fork == checks._git(root, 'rev-parse', base).stdout.strip():
        print(f'Already up to date with {base}.')
        return 0
    ours, theirs = checks._shown(root, 'HEAD', CHANGELOG), checks._shown(root, base, CHANGELOG)
    versioned = ours is not None and theirs is not None
    if versioned:
        log, new, old = new_changelog(ours, checks._shown(root, fork, CHANGELOG), theirs)
    declared = checks.declaration(root, base) or {}
    touched = checks._git(root, 'diff', '--name-only', fork, 'HEAD').stdout.split('\n')
    manifests = [path for path in touched if path == PACKAGE_VERSION
                 or checks.matches(declared.get('manifests') or [], path)
                 and checks._only_the_version(root, fork, 'HEAD', path)] if versioned else []

    merge = checks._git(root, 'merge', '--no-commit', '--no-ff', base, check=False)
    conflicts = set(checks._git(root, 'diff', '--name-only', '--diff-filter=U').stdout.split())
    if merge.returncode != 0 and not conflicts:
        checks._git(root, 'merge', '--abort', check=False)
        lines = (merge.stderr or merge.stdout).strip().splitlines()
        raise Stop(f'git merge {base} failed: {lines[-1] if lines else merge.returncode}')
    settled = set()
    if versioned:
        _stage(root, CHANGELOG, log)
        settled.add(CHANGELOG)
        for path in manifests:
            text = new_manifest(*(checks._shown(root, ref, path) or '' for ref in ('HEAD', fork, base)),
                                old, _versions(theirs)[0], new)
            if text is not None:
                _stage(root, path, text)
                settled.add(path)
    dropped: list[str] = []
    if STATE in conflicts:
        checks._git(root, 'checkout', '--theirs', '--', STATE)
        checks._git(root, 'add', '--', STATE)
        settled.add(STATE)
        diff = checks._git(root, 'diff', '--unified=0', fork, 'HEAD', '--', STATE).stdout
        dropped = [line[1:] for line in diff.splitlines() if line.startswith('+') and not line.startswith('+++')]
    left = sorted(conflicts - settled)
    if left:
        checks._git(root, 'merge', '--abort')
        raise Stop(f'{", ".join(left)}: a conflict no rule settles. The merge is undone: merge {base} '
                   'by hand, or tell the author what collides.')
    version = f', as version {_text(new)}' if versioned else ''
    checks._git(root, 'commit', '--quiet', '-m', f'Bring {branch} up to date with {default}{version}')

    print(f'{branch} holds {base}{version}.')
    for path in sorted(settled - {CHANGELOG, STATE}):
        print(f'{path}: the version only, set to {_text(new)}.')
    if dropped:
        print(f'{STATE}: the text of {default} is kept. The branch had added:')
        for line in dropped[:LINES_SHOWN]:
            print(f'  {line[:WIDTH]}{"..." if len(line) > WIDTH else ""}')
        if len(dropped) > LINES_SHOWN:
            print(f'  and {len(dropped) - LINES_SHOWN} more lines: git diff {fork[:12]} HEAD^ -- {STATE}')
    print('Next: python3 .claude/kit/checks.py run, then push.')
    if declared.get('full_for_contributors'):
        print('On another contributor\'s pull request, push without it, then start '
              f'{declared.get("full")} on the branch: a push plays no test.')
    return 0


def main() -> int:
    root = Path(checks._git(Path.cwd(), 'rev-parse', '--show-toplevel').stdout.strip())
    return catch_up(root)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Stop as error:
        print(f'catch-up.py: {error}', file=sys.stderr)
        sys.exit(1)
