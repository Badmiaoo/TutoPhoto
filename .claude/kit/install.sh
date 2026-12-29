#!/usr/bin/env bash
# install.sh: puts the claude-kit package into a repository, or brings it up to date there.
#
#   install.sh --to <repository> [--modules <a,b>] [--go] [--force]
#
# Run it by hand from a repository that carries the package: it copies the package's files into
# the target, removes those the package no longer ships, composes .claude/settings.json from the
# base, the modules asked for and the target's own .claude/settings.project.json
# (.claude/kit/settings.py), and creates .claude/rules/project.md, .pre-commit-config.yaml,
# renovate.json and SECURITY.md from their templates when the target has none: those are the project's from then on. It never commits or pushes, and touches no file that is not the package's.
# Without --go it shows what it would do. A file that sits where a package file goes, and that no
# earlier installation wrote, stops it: --force overwrites it. So does a .claude/settings.project.json
# that does more than add, which --force does not pass. Without --modules, the modules the
# target already has are kept; `--modules none` removes them all.
set -euo pipefail
command -v python3 > /dev/null || { echo 'install.sh: python3 is not on the PATH' >&2; exit 1; }
source_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
exec python3 - "$source_root" "$@" <<'PYTHON'
from __future__ import annotations

import argparse
import importlib.util
import subprocess
import sys
from pathlib import Path
from types import ModuleType

KIT = '.claude/kit'
MANIFEST = f'{KIT}/MANIFEST'
SETTINGS_SCRIPT = f'{KIT}/settings.py'
PROJECT_RULES = '.claude/rules/project.md'
# Put in a target that has none, from a template, and never touched again: target path, template,
# and the other files that mean the target already has its own.
STARTERS = ((PROJECT_RULES, 'templates/project.md', ()),
            ('.pre-commit-config.yaml', 'templates/pre-commit-config.yaml', ()),
            ('renovate.json', 'templates/renovate.json',
             ('renovate.json5', '.renovaterc', '.renovaterc.json', '.renovaterc.json5',
              '.github/renovate.json', '.github/renovate.json5', '.github/dependabot.yml')),
            ('SECURITY.md', 'templates/SECURITY.md', ('.github/SECURITY.md', 'docs/SECURITY.md')))
SOURCE_MARKER = '.claude-kit-source'


def stop(message: str) -> None:
    print(f'install.sh: {message}', file=sys.stderr)
    raise SystemExit(1)


def load_settings(source: Path) -> ModuleType:
    """The script that composes the settings, read by its path: `.claude/kit` on `sys.path` would
    put the package's `queue.py` before Python's own `queue`."""
    sys.dont_write_bytecode = True  # no __pycache__ in the repository the installer runs from
    spec = importlib.util.spec_from_file_location('kit_settings', source / SETTINGS_SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def desired_files(settings: ModuleType, source: Path, modules: list[str], target: Path) -> dict[str, bytes]:
    """Every file the package puts in `target` with these modules, the manifest aside."""
    files: dict[str, bytes] = {}
    for rel in (source / KIT / 'BASE').read_text(encoding='utf-8').split():
        files[rel] = (source / rel).read_bytes()
    for path in sorted((source / KIT).rglob('*')):
        rel = path.relative_to(source).as_posix()
        if path.is_file() and rel != MANIFEST and '__pycache__' not in path.parts:
            files[rel] = path.read_bytes()
    for name in modules:
        shipped = source / KIT / 'modules' / name / 'files'
        for path in sorted(shipped.rglob('*')):
            if path.is_file() and '__pycache__' not in path.parts:
                files[path.relative_to(shipped).as_posix()] = path.read_bytes()
    try:
        files[settings.SETTINGS] = settings.render(source, modules, target)
    except settings.Refused as refused:
        stop(str(refused))
    return files


def main() -> int:
    parser = argparse.ArgumentParser(prog='install.sh', add_help=False)
    parser.add_argument('source')
    parser.add_argument('--to')
    parser.add_argument('--modules')
    parser.add_argument('--go', action='store_true')
    parser.add_argument('--force', action='store_true')
    try:
        args = parser.parse_args()
    except SystemExit:
        print('usage: install.sh --to <repository> [--modules <a,b>] [--go] [--force]', file=sys.stderr)
        return 2
    if not args.to:
        print('usage: install.sh --to <repository> [--modules <a,b>] [--go] [--force]', file=sys.stderr)
        return 2
    source, target = Path(args.source).resolve(), Path(args.to).resolve()
    for needed in (f'{KIT}/BASE', SETTINGS_SCRIPT):
        if not (source / needed).is_file():
            stop(f'{source} does not carry the package: {needed} is missing')
    settings = load_settings(source)
    if not target.is_dir():
        stop(f'{target} is not a directory')
    top = subprocess.run(['git', '-C', str(target), 'rev-parse', '--show-toplevel'],
                         capture_output=True, text=True, check=False)
    if top.returncode != 0 or Path(top.stdout.strip()).resolve() != target:
        stop(f'{target} is not the root of a git repository')
    if (target / SOURCE_MARKER).exists():
        stop(f'{target} is the source of the package: it is edited there, not installed')

    old_modules, old_files = settings.read_manifest(target)
    available = sorted(p.name for p in (source / KIT / 'modules').glob('*') if p.is_dir())
    if args.modules is None:
        modules = old_modules
    else:
        modules = [] if args.modules == 'none' else [m for m in args.modules.split(',') if m]
    unknown = [name for name in modules if name not in available]
    if unknown:
        stop(f'unknown module: {", ".join(unknown)}; the package has: {", ".join(available) or "none"}')

    desired = desired_files(settings, source, modules, target)
    version = (source / KIT / 'VERSION').read_text(encoding='utf-8').strip()
    manifest = f'version {version}\nmodules {",".join(modules)}\n' + ''.join(
        f'{settings.digest(data)}  {rel}\n' for rel, data in sorted(desired.items()))
    desired[MANIFEST] = manifest.encode('utf-8')

    writes, foreign, edited = [], [], []
    for rel, data in sorted(desired.items()):
        path = target / rel
        if not path.exists():
            writes.append((rel, 'adds'))
            continue
        current = path.read_bytes()
        if current == data:
            continue
        if rel not in old_files and rel != MANIFEST:
            foreign.append(rel)
        elif rel in old_files and settings.digest(current) != old_files[rel]:
            edited.append(rel)
        writes.append((rel, 'updates'))
    retired = sorted(rel for rel in old_files if rel not in desired and (target / rel).exists())
    starters = [(rel, template) for rel, template, others in STARTERS
                if not any((target / name).exists() for name in (rel, *others))]

    if foreign and not args.force:
        listing = '\n'.join(f'  {rel}' for rel in foreign)
        stop('these files are in the way and no earlier installation wrote them:\n' + listing
             + '\nMove what they hold (project rules go in .claude/rules/project.md, settings in '
               f'{settings.LAYER}), or run again with --force to overwrite them.')
    if not writes and not retired and not starters:
        print(f'{target}: already up to date (version {version}, modules: {", ".join(modules) or "none"})')
        return 0
    for rel, verb in writes:
        note = ' (overwrites a file of yours)' if rel in foreign else ' (overwrites a local edit)' if rel in edited else ''
        print(f'  {verb:8} {rel}{note}')
    for rel in retired:
        print(f'  removes  {rel}')
    for rel, _ in starters:
        print(f'  adds     {rel} (from the template; yours from then on)')
    if not args.go:
        print(f'{target}: nothing was written. Run again with --go.')
        return 0
    for rel, _ in writes:
        path = target / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(desired[rel])
        if rel.endswith('.sh'):
            path.chmod(0o755)
    for rel in retired:
        (target / rel).unlink()
        parent = (target / rel).parent
        while parent != target and not any(parent.iterdir()):
            parent.rmdir()
            parent = parent.parent
    for rel, template in starters:
        path = target / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes((source / KIT / template).read_bytes())
    print(f'{target}: installed (version {version}, modules: {", ".join(modules) or "none"}).')
    print('Next: fill .claude/rules/project.md, commit and push, and load '
          f'{KIT}/prepare.sh as the setup script of the cloud environment.')
    return 0


sys.exit(main())
PYTHON
