"""PreToolUse hook on Bash: judge a command that merges a pull request.

Merging waits for the user's explicit request, except in a cloud session, where Claude merges its
own pull request once CI is green on its last commit (core.md, Confirm first). A permission rule
can neither tell a cloud session from a terminal nor read a check: this hook does both. Outside a
cloud session it asks. In one, it reads the pull request and the checks of its last commit through
`gh api`, and refuses the merge when it is not a squash, when the pull request is not named
by its number or is still a draft, or while a check failed, is still running or never ran. A check
that was skipped judged nothing: checks that were all skipped count as none.
"""
from __future__ import annotations

import importlib.util
import json
import os
import re
import subprocess
import sys
from pathlib import Path

MERGE_PATH = re.compile(r'pulls/(\d+)/merge$')
PASSED = {'success', 'neutral'}
GREEN = PASSED | {'skipped'}
ASK = ("Merging a pull request waits for the user's explicit request outside a cloud session "
       '(core.md, Confirm first).')
TIMEOUT_SECONDS = 20


def _beside(name: str):
    """A hook script that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def merges(words: list[str], guard) -> tuple[str | None, str] | None:
    """(pull request number, merge method) when `words` merge a pull request with gh, else None."""
    start = guard.command_index(words)
    if start >= len(words) or Path(words[start]).name != 'gh':
        return None
    rest = words[start + 1:]
    positional = [word for word in rest if not word.startswith('-')]
    if positional[:2] == ['pr', 'merge']:
        flags = set(rest)
        method = 'merge'
        # An automatic merge is one whatever method it names: it does not wait for this guard.
        if flags & {'--auto', '--admin'}:
            method = 'automatic'
        elif flags & {'--squash', '-s'}:
            method = 'squash'
        elif flags & {'--rebase', '-r'}:
            method = 'rebase'
        number = positional[2] if len(positional) > 2 and positional[2].isdigit() else None
        return number, method
    if positional[:1] == ['api']:
        for word in positional[1:]:
            found = MERGE_PATH.search(word.split('?')[0])
            if found:
                method = next((field.split('=', 1)[1] for field in rest
                               if field.startswith('merge_method=')), 'merge')
                return found.group(1), method
    return None


def _api(path: str, cwd: str):
    """The JSON `gh api <path>` returns, in the repository of `cwd`."""
    result = subprocess.run(['gh', 'api', path], capture_output=True, text=True, cwd=cwd,
                            timeout=TIMEOUT_SECONDS, check=False)
    if result.returncode != 0:
        lines = (result.stderr or result.stdout).strip().splitlines()
        raise RuntimeError(lines[-1] if lines else f'gh api exited {result.returncode}')
    return json.loads(result.stdout)


def refusal(number: str | None, method: str, cwd: str) -> str | None:
    """Why a cloud session may not run this merge, or None when CI is green on the last commit."""
    if method != 'squash':
        return ('Blocked: merge with a squash, never a merge commit, a rebase or an automatic '
                'merge (core.md, Confirm first).')
    if number is None:
        return 'Blocked: name the pull request by its number, so that its checks can be read.'
    try:
        pull = _api(f'repos/{{owner}}/{{repo}}/pulls/{number}', cwd)
        sha = pull['head']['sha']
        runs = _api(f'repos/{{owner}}/{{repo}}/commits/{sha}/check-runs', cwd)['check_runs']
    except (RuntimeError, OSError, subprocess.TimeoutExpired, ValueError, KeyError,
            TypeError) as error:
        return (f'Blocked: the checks of pull request {number} could not be read ({error}). '
                'Nothing is merged on a guess.')
    where = f'the last commit of pull request {number} ({sha[:7]})'
    if pull.get('draft'):
        return (f'Blocked: pull request {number} is still a draft, and checks do not run on a draft. '
                'Mark it ready, then wait for its checks.')
    failed = sorted(run['name'] for run in runs
                    if run.get('status') == 'completed' and run.get('conclusion') not in GREEN)
    running = sorted(run['name'] for run in runs if run.get('status') != 'completed')
    if failed:
        return f'Blocked: CI is red on {where}: {", ".join(failed)}.'
    if running:
        return f'Blocked: CI is still running on {where}: {", ".join(running)}. Wait for it.'
    if not any(run.get('conclusion') in PASSED for run in runs):
        return (f'Blocked: no check ran on {where}. A green CI is the go; without CI, merging '
                'waits for the user.')
    return None


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-merge-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    guard, log_filter = _beside('kit-git-guard.py'), _beside('kit-log-filter.py')
    found = None
    for text, _ in guard.texts(command):
        for stages in log_filter.pipelines(text, guard) or []:
            for words, _ in stages:
                found = found or merges(words, guard)
    if found is None:
        return 0
    if os.environ.get('CLAUDE_CODE_REMOTE') != 'true':
        decision, reason = 'ask', ASK
    else:
        decision, reason = 'deny', refusal(*found, event.get('cwd') or os.getcwd())
        if reason is None:
            return 0
    print(json.dumps({'hookSpecificOutput': {
        'hookEventName': 'PreToolUse', 'permissionDecision': decision,
        'permissionDecisionReason': reason}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
