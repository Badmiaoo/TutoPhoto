"""claude-kit: open the issue that reminds the user of the monthly security scan.

    python3 .claude/kit/scan-reminder.py              # says what it would do, writes nothing
    python3 .claude/kit/scan-reminder.py --execute

The workflow `.github/workflows/kit-security-scan.yml` runs the second once a week. It scans nothing and starts
no session. Its only memory is the issues that carry LABEL. An open one still waits for the user: no
other is opened. The day the last one was closed, whatever the reason given, is the day of the last
scan. One is opened where that day is more than DAYS days old, or where there is none: the repository
never had a reminder, or lost them.

The issue is assigned to the owner of the repository, whom GitHub then notifies. Where GitHub assigns
nobody, as in the repository of an organization, the issue stays and a warning says so: queue.py knows
LABEL too, and gives the reminder to no session.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

LABEL = 'security-scan'  # the same as SCAN in queue.py
ABOUT = 'Reminds the user of the security scan: the day it is closed counts as the day of the scan'
COLOR = 'd4c5f9'
TITLE = 'security: run the monthly scan'
BODY = Path(__file__).with_name('templates') / 'security-scan-reminder.md'
DAYS = 30


class Stop(Exception):
    """An error that ends the run."""


def _gh(path: str, *options: str) -> Any:
    """The JSON `gh api <path>` answers. No retry: the next weekly run is one, and a creation played
    twice would open two issues."""
    result = subprocess.run(['gh', 'api', path, *options], capture_output=True, text=True, check=False)
    if result.returncode != 0:
        lines = (result.stderr or result.stdout).strip().splitlines()
        raise Stop(f'gh api {path} failed: {lines[-1] if lines else result.returncode}')
    return json.loads(result.stdout)


def _create_label(labels: str) -> None:
    """Create LABEL where the repository does not have it."""
    try:
        _gh(f'{labels}/{LABEL}')
    except Stop as error:
        if 'HTTP 404' not in str(error):
            raise
        _gh(labels, '-f', f'name={LABEL}', '-f', f'color={COLOR}', '-f', f'description={ABOUT}')


def _assign(issue: str, owner: str) -> str:
    """Why GitHub did not assign `issue` to `owner`, else ''."""
    try:
        answer = _gh(f'{issue}/assignees', '-f', f'assignees[]={owner}')
    except Stop as error:
        return str(error)
    return '' if answer['assignees'] else f'GitHub does not assign an issue to {owner}'


def remind(repository: str, owner: str, execute: bool) -> list[str]:
    """What was done, or would be without `execute`, a line each."""
    issues = f'repos/{repository}/issues'
    # One page, the newest first: at one a month, it holds eight years.
    found = [issue for issue in _gh(f'{issues}?state=all&labels={LABEL}&per_page=100')
             if 'pull_request' not in issue]
    waiting = [issue['number'] for issue in found if issue['state'] == 'open']
    if waiting:
        return [f'The reminder #{waiting[0]} is still open: no other is opened.']
    last = max((issue['closed_at'] for issue in found), default='')
    if last:
        closed = datetime.strptime(last, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc)
        if datetime.now(timezone.utc) - closed <= timedelta(days=DAYS):
            return [f'The last scan counts from {last[:10]}, not more than {DAYS} days ago: nothing to open.']
    why = f'the last scan counts from {last[:10]}' if last else 'no scan is recorded'
    if not execute:
        return [f'Would open a reminder for {owner}: {why}. Nothing was written: --execute opens it.']
    _create_label(f'repos/{repository}/labels')
    # The label comes with the issue: without it, the next run would not know this one and open another.
    created = _gh(issues, '-f', f'title={TITLE}', '-F', f'body=@{BODY}', '-f', f'labels[]={LABEL}')
    number = created['number']
    lines = [f'Opened the reminder #{number}: {why}.']
    refused = _assign(f'{issues}/{number}', owner)
    if refused:
        lines.append(f'::warning title=security scan::#{number} is assigned to nobody ({refused}): '
                     'only those who watch the repository are told of it.')
    return lines


def main() -> int:
    parser = argparse.ArgumentParser(description='Open the issue that reminds the user of the security scan.')
    parser.add_argument('--execute', action='store_true', help='write on GitHub; without it, only say what would be')
    execute = parser.parse_args().execute
    try:
        print('\n'.join(remind(os.environ['GITHUB_REPOSITORY'], os.environ['GITHUB_REPOSITORY_OWNER'], execute)))
    except Stop as error:
        print(f'::error title=security scan::{error}')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
