"""claude-kit: say what a maintaining session treats next.

    python3 .claude/kit/queue.py

It reads the open pull requests and issues of the repository through `gh api`, REST only, as a
cloud session can, and prints the next thing to treat in a few lines: the session pays for those
lines, not for the lists (skill `kit-maintaining`).

Pull requests come first, the oldest first. A draft and a bot's are skipped, and so is one that
waits for its author: the last review the session left there, which carries MARKER, requests
changes on the last commit and nobody answered since. One that comes from a fork, or that touches
`.claude/` or `.github/`, is the user's: it is named and never treated. Then come the open issues
nobody is assigned to and no open pull request names: the oldest `quick-win`, else those to size,
else the oldest `medium`, else the oldest `complex`. An issue whose last comment carries MARKER
waits for an answer and is skipped. With nothing left, the work is development. The issue labelled
REPORT holds what the session reports to the user: it is named when it exists, and never treated.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys

REPOSITORY = 'repos/{owner}/{repo}'  # gh fills the two placeholders from the remote
MARKER = '<!-- kit-maintaining -->'
SIZES = ('quick-win', 'medium', 'complex')
NEEDS_INFO = 'needs-info'
REPORT = 'for-the-user'
GUARDED = ('.claude/', '.github/')
PAGE = 100
TO_SIZE = 10


class Stop(Exception):
    """An error that ends the run, with what to do."""


def _api(path: str) -> object:
    """The JSON `gh api <path>` answers."""
    try:
        result = subprocess.run(['gh', 'api', path], capture_output=True, text=True, check=False)
    except OSError as error:
        raise Stop(f'gh did not run ({error}): install it, or put it on the PATH.') from error
    if result.returncode != 0:
        lines = (result.stderr or result.stdout).strip().splitlines()
        raise Stop(f'gh api {path} failed: {lines[-1] if lines else result.returncode}')
    try:
        return json.loads(result.stdout)
    except ValueError as error:
        raise Stop(f'gh api {path} did not answer JSON ({error}).') from error


def _pages(path: str) -> list[dict]:
    """Every item of a list endpoint, page after page."""
    items: list[dict] = []
    page = 1
    while True:
        batch = _api(f'{path}{"&" if "?" in path else "?"}per_page={PAGE}&page={page}')
        if not isinstance(batch, list):
            raise Stop(f'gh api {path} answered no list.')
        items += batch
        if len(batch) < PAGE:
            return items
        page += 1


def _marked(item: dict) -> bool:
    return MARKER in (item.get('body') or '')


def waits_for_author(pull: dict) -> bool:
    """Whether the session's last review of `pull` requests changes that nobody answered."""
    number = pull['number']
    ours = [review for review in _pages(f'{REPOSITORY}/pulls/{number}/reviews') if _marked(review)]
    if not ours or ours[-1]['state'] != 'CHANGES_REQUESTED':
        return False
    last = ours[-1]
    if last['commit_id'] != pull['head']['sha']:
        return False
    since = last['submitted_at']
    for kind in ('issues', 'pulls'):
        for comment in _pages(f'{REPOSITORY}/{kind}/{number}/comments?since={since}'):
            if comment['created_at'] > since and not _marked(comment):
                return False
    return True


def for_the_user(pull: dict) -> str:
    """Why `pull` is the user's to merge, else ''."""
    head = pull['head'].get('repo')
    if head is None or head['full_name'] != pull['base']['repo']['full_name']:
        return 'comes from a fork'
    for changed in _pages(f'{REPOSITORY}/pulls/{pull["number"]}/files'):
        for prefix in GUARDED:
            if changed['filename'].startswith(prefix):
                return f'touches {prefix}'
    return ''


def waits_for_an_answer(issue: dict) -> bool:
    """Whether the last comment of `issue` is the session's."""
    if not issue['comments']:
        return False
    last = _api(f'{REPOSITORY}/issues/{issue["number"]}/comments?per_page=1&page={issue["comments"]}')
    return bool(last) and _marked(last[-1])


def _labels(issue: dict) -> set[str]:
    return {label['name'] for label in issue['labels']}


def _named(pulls: list[dict]) -> set[int]:
    """The issues an open pull request names in its title or its description."""
    text = '\n'.join(f'{pull["title"]}\n{pull.get("body") or ""}' for pull in pulls)
    return {int(number) for number in re.findall(r'#(\d+)\b', text)}


def next_pull(pulls: list[dict]) -> tuple[dict | None, list[str]]:
    """(the oldest pull request to treat, the lines on those skipped on the way to it)."""
    waiting, users = [], []
    found = None
    for pull in pulls:
        if pull['draft'] or pull['user']['type'] == 'Bot':
            continue
        if waits_for_author(pull):
            waiting.append(f'#{pull["number"]}')
            continue
        reason = for_the_user(pull)
        if reason:
            users.append(f'#{pull["number"]} ({reason})')
            continue
        found = pull
        break
    lines = []
    if users:
        lines.append(f'For the user, not to treat: {", ".join(users)}.')
    if waiting:
        lines.append(f'Waiting for their author: {", ".join(waiting)}.')
    return found, lines


def next_issue(issues: list[dict]) -> str:
    """The line on the next issue to treat or the issues to size, else ''."""
    by_size: dict[str, list[dict]] = {size: [] for size in SIZES}
    to_size = []
    for issue in issues:
        labels = _labels(issue)
        if NEEDS_INFO in labels and waits_for_an_answer(issue):
            continue
        size = next((size for size in SIZES if size in labels), None)
        if size is None:
            to_size.append(issue)
        else:
            by_size[size].append(issue)
    if by_size['quick-win']:
        return _issue_line(by_size['quick-win'][0], 'quick-win')
    if to_size:
        numbers = ' '.join(f'#{issue["number"]}' for issue in to_size[:TO_SIZE])
        return f'Next: size these issues, the oldest {min(TO_SIZE, len(to_size))} of {len(to_size)}: {numbers}.'
    if by_size['medium']:
        return _issue_line(by_size['medium'][0], 'medium')
    for issue in by_size['complex']:
        if not waits_for_an_answer(issue):
            return _issue_line(issue, 'complex')
    return ''


def _issue_line(issue: dict, size: str) -> str:
    return f'Next: issue #{issue["number"]} "{issue["title"]}" ({size}).'


def main() -> int:
    try:
        pulls = _pages(f'{REPOSITORY}/pulls?state=open&sort=created&direction=asc')
        drafts = sum(pull['draft'] for pull in pulls)
        bots = sum(pull['user']['type'] == 'Bot' and not pull['draft'] for pull in pulls)
        found, lines = next_pull(pulls)
        if found is not None:
            print(f'Next: pull request #{found["number"]} "{found["title"]}" by '
                  f'{found["user"]["login"]}, branch {found["head"]["ref"]}.')
        else:
            named = _named(pulls)
            issues = [issue for issue in _pages(
                f'{REPOSITORY}/issues?state=open&assignee=none&sort=created&direction=asc')
                if 'pull_request' not in issue and issue['number'] not in named
                and REPORT not in _labels(issue)]
            print(next_issue(issues) or 'Next: development, from docs/STATE.md.')
            lines.append(f'Open issues nobody holds: {len(issues)}.')
        print(f'Open pull requests: {len(pulls)}, of which {drafts} draft and {bots} from a bot.')
        report = _pages(f'{REPOSITORY}/issues?state=open&labels={REPORT}')
        if report:
            lines.append(f'Report issue: #{report[0]["number"]}.')
        print('\n'.join(lines), end='\n' if lines else '')
    except Stop as error:
        print(f'queue.py: {error}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
