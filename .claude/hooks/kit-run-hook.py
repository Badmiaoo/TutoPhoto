"""Run a kit-* hook script of this installation against the repository `/cd` took the session to.

settings.json names its hooks under ${CLAUDE_PROJECT_DIR}, which keeps the directory the session
started in after `/cd` (and after a worktree is entered). This wrapper runs the script of the same
name that sits beside it, never one of the repository the `cwd` points to, which may be trusted
nowhere. It reads the `cwd` of the hook input, sets CLAUDE_PROJECT_DIR to that repository's top
level when it holds the installation (a `.claude/hooks/<script>` of its own), and hands the script
the input it read. In any other repository (a project that does not carry the package, a clone of
someone else's) CLAUDE_PROJECT_DIR stays the session's, as without this wrapper: the script then
judges that repository as another one. A directory outside any repository passes: its guards are
the permission rules. The scripts of ANYWHERE stand for permission rules, which apply in every
directory: they run there too, with the session's CLAUDE_PROJECT_DIR.

Usage: kit-run-hook.py <kit-script.py>
"""
from __future__ import annotations

import io
import json
import os
import re
import runpy
import subprocess
import sys
from pathlib import Path

NAME_PATTERN = re.compile(r'kit-[\w.-]+\.py')
GIT_TIMEOUT_SECONDS = 10
# They judge the command alone and replace permission rules: outside a repository, or in one git
# cannot read, skipping them would drop the question the rule asked.
ANYWHERE = frozenset({'kit-ask-guard.py', 'kit-review-guard.py'})


def toplevel(directory: Path) -> Path | None:
    if not directory.is_dir():
        return None
    try:
        result = subprocess.run(['git', 'rev-parse', '--show-toplevel'], cwd=directory,
                                capture_output=True, text=True, timeout=GIT_TIMEOUT_SECONDS,
                                check=False)
    except subprocess.TimeoutExpired as error:
        # Never let a hook that cannot run look like one that passed.
        print(f'kit-run-hook: git did not answer within {GIT_TIMEOUT_SECONDS} s in {directory} '
              '(a slow or hung file system?); run the command again.', file=sys.stderr)
        raise SystemExit(2) from error
    except OSError as error:
        print(f'kit-run-hook: cannot read the repository of {directory} ({error!r}); '
              'check that git is on the PATH.', file=sys.stderr)
        raise SystemExit(2) from error
    top = result.stdout.strip()
    return Path(top).resolve() if result.returncode == 0 and top else None


def main() -> int:
    name = sys.argv[1] if len(sys.argv) == 2 else ''
    if not NAME_PATTERN.fullmatch(name):
        print(f'kit-run-hook: {name!r} is not a kit-* hook script name; '
              'settings.json passes the file name only.', file=sys.stderr)
        return 2
    raw = sys.stdin.read()
    try:
        cwd = json.loads(raw).get('cwd') or os.getcwd()
    except (ValueError, AttributeError) as error:
        print(f'kit-run-hook: the hook input is not a JSON object ({error!r}).', file=sys.stderr)
        return 0
    top = toplevel(Path(cwd))
    script = Path(__file__).resolve().with_name(name)
    if not script.is_file() or (top is None and name not in ANYWHERE):
        return 0
    if top is not None and (top / '.claude/hooks' / name).is_file():
        os.environ['CLAUDE_PROJECT_DIR'] = str(top)
    sys.stdin = io.StringIO(raw)
    sys.argv = [str(script)]
    runpy.run_path(str(script), run_name='__main__')  # the script's sys.exit(...) ends this one
    return 0


if __name__ == '__main__':
    sys.exit(main())
