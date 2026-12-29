"""PreToolUse hook: refuse an edit to a file that belongs to the claude-kit package.

The next installation of the package overwrites a local edit, so the change belongs in the package,
or in the project's own rules, .claude/rules/project.md. The package's own source folder,
recognised by its marker file, is let through.
"""
from __future__ import annotations

import fnmatch
import json
import os
import subprocess
import sys
from pathlib import Path

SETTINGS = '.claude/settings.json'
# fnmatch's `*` also matches `/`, so a trailing `*` covers a whole subtree: the kit-* names are
# reserved for what the package ships.
MANAGED = (
    'CLAUDE.md',
    SETTINGS,
    '.claude/rules/core.md',
    '.claude/rules/code.md',
    '.claude/rules/tests.md',
    '.claude/rules/docs.md',
    '.claude/rules/style.md',
    '.claude/rules/workflows.md',
    '.claude/rules/kit-*',
    '.claude/reference/git.md',
    '.claude/reference/github.md',
    '.claude/reference/orchestration.md',
    '.claude/reference/review-patterns.md',
    '.claude/reference/sessions.md',
    '.claude/reference/kit-*',
    '.claude/skills/kit-*',
    '.claude/agents/kit-*',
    '.claude/hooks/kit-*',
    '.claude/hooks/.gitignore',
    '.github/workflows/kit-*',
    '.claude/kit/*',
)
SOURCE_MARKER = '.claude-kit-source'


def is_managed(rel_path: str) -> bool:
    return any(fnmatch.fnmatchcase(rel_path, pattern) for pattern in MANAGED)


def _repository(path: Path) -> tuple[Path, Path] | None:
    """The top level and the common git directory of the repository holding `path`."""
    directory = path
    while not directory.is_dir() and directory != directory.parent:
        directory = directory.parent
    try:
        result = subprocess.run(['git', '-C', str(directory), 'rev-parse', '--show-toplevel',
                                 '--git-common-dir'], capture_output=True, text=True, timeout=4,
                                check=False)
    except (OSError, subprocess.TimeoutExpired):
        return None
    lines = result.stdout.splitlines()
    if result.returncode != 0 or len(lines) != 2:
        return None
    return Path(lines[0]).resolve(), (directory / lines[1]).resolve()


def judged_root(path: Path, project: Path) -> Path:
    """The top level of the worktree holding `path` when it belongs to the project's repository,
    else the project: after Claude enters a worktree, CLAUDE_PROJECT_DIR still names the main
    checkout (worktrees, "Hook paths don't follow the worktree")."""
    held = _repository(path)
    if held is None or held[0] == project:
        return project
    own = _repository(project)
    return held[0] if own is not None and own[1] == held[1] else project


def main() -> int:
    try:
        event = json.load(sys.stdin)
        file_path = event['tool_input']['file_path']
    except (ValueError, KeyError, TypeError) as error:
        # Not an edit this hook can judge; the permission rules still apply.
        print(f'kit-protect-package-files: no file_path in the hook input ({error!r})',
              file=sys.stderr)
        return 0

    project = Path(os.environ.get('CLAUDE_PROJECT_DIR') or event.get('cwd')
                   or os.getcwd()).resolve()
    path = Path(file_path)
    if not path.is_absolute():
        path = Path(event.get('cwd') or project) / path
    path = path.resolve()
    root = judged_root(path, project)
    if (root / SOURCE_MARKER).is_file():
        return 0
    try:
        rel_path = path.relative_to(root).as_posix()
    except ValueError:
        return 0

    if is_managed(rel_path):
        layer = (' The hooks, the deny and ask rules, the plugins and the variables of this project '
                 'go in .claude/settings.project.json, when the user asks for them: then run '
                 '`python3 .claude/kit/settings.py compose` and commit the files it names.'
                 if rel_path == SETTINGS else '')
        print(f'Blocked: {rel_path} belongs to the claude-kit package, whose next installation '
              'overwrites a local edit. To change the file for every project, change it in the '
              'package; to change a rule for this project only, write a project rule in '
              f'.claude/rules/project.md.{layer}', file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
