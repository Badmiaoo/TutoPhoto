"""claude-kit: say what a maintaining session treats next, and hold it for that session.

    python3 .claude/kit/queue.py
    python3 .claude/kit/queue.py --claim <thing>
    python3 .claude/kit/queue.py --wait <thing>
    python3 .claude/kit/queue.py --release <thing>
    python3 .claude/kit/queue.py --keep <thing>
    python3 .claude/kit/queue.py --list
    python3 .claude/kit/queue.py --count

A thing is the number of a pull request or of an issue, the name of an alert, `development`, or `merge`.

It reads the open alerts, pull requests and issues of the repository through `gh api`, REST only, as a
cloud session can, and prints the next thing to treat in a few lines: the session pays for those
lines, not for the lists (skill `kit-maintaining`).

The open alerts of the tab Security and quality come first, the most severe, then the oldest, those of
one cause together: the same package, the same rule, or no version that fixes them. One that an open
pull request of Renovate updates is passed over until its checks fail. A source that cannot be read is
named, never counted as empty, and what only the user can treat, a leaked secret, is counted for them.
An alert goes by its source and its number, as in `dependabot-12`: nothing printed or claimed names its
package, its file or its rule.

Pull requests come next, the oldest first. A draft and a bot's are skipped, and so is one that
waits for its author: the last request for changes a session made there, in a review that carries
MARKER, still stands on the last commit, and nobody answered since, in a comment or in the text of a
review. One that comes from a fork is the user's, and so are one whose branch has an unusual name
and one of the account the session posts with to which another account pushed, or may have, or that
touches `.claude/` or `.github/`: it is named and never treated. Another of that account is named
with the commit judged here, the only one to check out: a later push may be anyone's. Another
contributor's is named to be reviewed from its diff: nothing of its branch is checked out or run
before the user's yes, or before the passing review of a trusted one's (skill `kit-maintaining`). Then come the open issues nobody is assigned to and no open pull request
names: the oldest `quick-win`, else the oldest to size, alone, since a session takes one thing, else
the oldest `medium`, else the oldest `complex`. An issue that GitHub says is blocked by an open
issue is skipped, whatever its size, and listed as waiting for it. A NEEDS_INFO or a `complex` issue
whose last comment carries MARKER waits for an answer and is skipped too; on another issue, that
comment holds nothing back. A comment that ends with NOTE, on a line of its own with no MARKER after
it, asks nothing: it is passed over, there and on a pull request. The Dependency Dashboard of Renovate,
a page it keeps up to date, is skipped: any other issue of that bot is named. With nothing left, the work is
development, and the issues skipped for want of an answer are listed. The issue labelled REPORT
holds what the session reports to the user: it is named when it exists, and never treated. The issue labelled
SCAN reminds the user of the security scan: it is theirs alone, and skipped even where nobody is assigned to it.

Several sessions work at once, each on its own thing: in a cloud session, what the queue names is
claimed on the branch CLAIMS of origin, and what is claimed there is skipped. A claim is an empty
commit, a release another one; the last on a thing wins, and a claim counts for three hours, so
that a dead session blocks nothing. What waits for the user's answer is held by a claim that says
WAITING and counts for seven days: past that, the thing is named again with a line that says so, and
is held as a wait again, an issue even where a pull request that no session holds names it. What the
queue cannot name then, such as a draft, stays listed. No reason is ever written there. A push there
is never forced: of two sessions that write at once, one is refused, reads again and chooses again.
Development is claimed as a thing of its own, and so is `merge`, the turn to bring a pull request up to date and
merge it: its claim is refused while another one holds, so that sessions merge one at a time. A claim or a wait
on an alert holds those of its cause. Outside a cloud session nothing is written, since a push waits for the user's go.

What the user keeps for themselves is held by a claim that says WAITING and KEPT, with no end: it is
listed, never named. A claim or a wait ends it, a release does not: a session releases what it was
given, whatever the user answered.

`--list` says what waits for the user, past what a session could treat: a coordinator ends its chain
with it. It writes nothing, and refuses a checkout that is behind.

`--count` says how many sessions, one after the other, would each be given something, and names it by
kind. Development counts as one, only when nothing else is left and nobody holds it. Like `--list`,
it writes nothing and refuses a checkout that is behind.

It names nothing from a checkout that lacks the last commit of origin's default branch, since an
older version of it may not know what is claimed, and prints the command that updates it. `--claim`,
`--wait`, `--release` and `--keep` run from any checkout: a session's own branch is behind once it is
merged.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import secrets
import subprocess
import sys
import time
from functools import lru_cache
from typing import NamedTuple
from urllib.parse import quote

REPOSITORY = 'repos/{owner}/{repo}'  # gh fills the two placeholders from the remote
MARKER = '<!-- kit-maintaining -->'
NOTE = '<!-- kit-maintaining: note -->'
SIZES = ('quick-win', 'medium', 'complex')
NEEDS_INFO = 'needs-info'
REPORT = 'for-the-user'
SCAN = 'security-scan'  # the reminder scan-reminder.py opens: the same as its LABEL
GUARDED = ('.claude/', '.github/')
PLAIN_BRANCH = re.compile(r'\w[\w./#@+=,-]*')  # the session writes the name in its commands
REQUESTS = ('CHANGES_REQUESTED', 'DISMISSED')  # the states of a request for changes: it stands, or it was withdrawn
PAGE = 100
CLAIMS = 'refs/heads/claude/queue-claims'  # on origin, never checked out
DEVELOPMENT = 'development'
MERGE = 'merge'  # the turn to merge: the only claim refused while another holds
OPEN_PULLS = f'{REPOSITORY}/pulls?state=open&sort=created&direction=asc'
USERS = 'For the user, not to treat'
ASKED = 'Waiting for an answer to their last comment'
WAITING = 'waiting'  # after its thing, so that a queue.py without waits reads a claim
KEPT = 'kept'  # after WAITING, so that a queue.py without keeps reads a wait
ALERT = r'(?:dependabot|code-scanning)-\d+'  # no '#': an issue can have the same number
# A thing is '#<number>', an ALERT, DEVELOPMENT or MERGE.
ENTRY = re.compile(rf'(claim|release) (#\d+|{ALERT}|{DEVELOPMENT}|{MERGE})( {WAITING})?( {KEPT})?(?: |$)')
DEFAULT_BRANCH = re.compile(r'^ref: refs/heads/(\S+)\tHEAD\n([0-9a-f]+)\tHEAD$', re.MULTILINE)  # ls-remote --symref
CLAIM_SECONDS = 3 * 60 * 60
WAIT_SECONDS = 7 * 24 * 60 * 60
TRIES = 5
TO_TAKE = 'Things to take: {}.'
ALERTS = {'dependabot': 'dependabot/alerts?state=open', 'code-scanning': 'code-scanning/alerts?state=open'}
# Counted, never treated: only the user revokes a secret, and no answer of code quality was ever seen.
USERS_ALERTS = {'secret-scanning': 'secret-scanning/alerts?state=open&hide_secret=true',
                'code-quality': 'code-quality/findings?state=open'}
# The worst first: the levels of a weakness, then those of a rule of code scanning that has none.
SEVERITIES = ('critical', 'high', 'medium', 'low', 'error', 'warning', 'note')
RENOVATE = 'renovate[bot]'
DASHBOARD = 'Dependency Dashboard'  # the title Renovate gives it by default
RENOVATES = 'Alerts left to Renovate, and to the user where it does not merge'  # it merges no major update
NEXT_PAGE = re.compile(r'\?([^<>]*)>; rel="next"')
SUPERSEDED = ('skipped', 'cancelled')  # what a run says when another one of the same check stands for it
NOT_FAILED = (None, 'success', 'neutral', 'skipped')


class Stop(Exception):
    """An error that ends the run, with what to do."""


class Alert(NamedTuple):
    """An open alert a session can treat."""
    thing: str
    severity: str
    created: str
    cause: str  # what one change treats: never printed, it names the package or the rule
    package: str  # '' where no update fixes it


class Alerts(NamedTuple):
    """What the tab Security and quality holds."""
    things: list[str]  # all that are open, held or not
    causes: list[list[Alert]]  # what a session can take, the worst first, those of one cause together
    failing: dict[str, int]  # the pull request of Renovate that updates an alert and fails
    others: list[str]  # the lines on what is left to Renovate and to the user
    unread: list[str]  # the lines on what could not be read


class Claims(NamedTuple):
    """The head of CLAIMS, and what its entries say of each thing."""
    tip: str
    taken: set[str]  # a session treats it
    waiting: dict[str, int]  # held for the user's answer, since when
    overdue: dict[str, int]  # the same past WAIT_SECONDS: free again, and still unanswered
    kept: dict[str, int]  # the user keeps it for themselves, since when: a release leaves it

    @property
    def held(self) -> set[str]:
        """What no session is given: claimed, waiting for the user or kept by them."""
        return {*self.taken, *self.waiting, *self.kept}


def _run(command: list[str]) -> subprocess.CompletedProcess:
    """What `command`, given an empty input, answered."""
    try:
        return subprocess.run(command, input='', capture_output=True, text=True, check=False)
    except OSError as error:
        raise Stop(f'{command[0]} did not run ({error}): install it, or put it on the PATH.') from error


def _gh(path: str, *options: str) -> str:
    """What `gh api <path>` prints."""
    result = _run(['gh', 'api', path, *options])
    if result.returncode != 0:
        lines = (result.stderr or result.stdout).strip().splitlines()
        raise Stop(f'gh api {path} failed: {lines[-1] if lines else result.returncode}')
    return result.stdout


def _json(path: str, text: str) -> object:
    """The JSON that `text`, the answer of `path`, is."""
    try:
        return json.loads(text)
    except ValueError as error:
        raise Stop(f'gh api {path} did not answer JSON ({error}).') from error


def _api(path: str) -> object:
    """The JSON `gh api <path>` answers."""
    return _json(path, _gh(path))


def _said(result: subprocess.CompletedProcess) -> str:
    """What git answered, on one line, without its URLs: one can carry a token."""
    return re.sub(r"\w+://[^\s']+", '<url>', ' '.join(f'{result.stdout}\n{result.stderr}'.split()))


def _git(*args: str) -> str:
    """What `git <args>` prints; a failure ends the run."""
    result = _run(['git', *args])
    if result.returncode != 0:
        raise Stop(f'git {args[0]} failed: {_said(result)}')
    return result.stdout.strip()


def _tip() -> str:
    """The head of CLAIMS on origin, '' before the first claim."""
    return _git('ls-remote', 'origin', CLAIMS).partition('\t')[0]


def require_up_to_date() -> None:
    """Stop unless this checkout holds the last commit of origin's default branch."""
    # Asked of origin: a cloud clone records neither which branch is the default one nor that it moved.
    found = DEFAULT_BRANCH.search(_git('ls-remote', '--symref', 'origin', 'HEAD'))
    if found is None:
        raise Stop('origin names no default branch, so this checkout cannot be compared with it: nothing is '
                   'named or claimed. Give the repository a default branch, then run this again.')
    branch, tip = found.groups()
    # Exit 1: HEAD lacks the commit. Exit 128: the clone never fetched it. Both are behind.
    if _run(['git', 'merge-base', '--is-ancestor', tip, 'HEAD']).returncode != 0:
        raise Stop(f'this checkout is behind {branch}, the default branch of origin: nothing is named or '
                   f'claimed. Run `git fetch origin {branch} && git switch --detach FETCH_HEAD`, then run this again.')


def read_claims() -> Claims:
    """The head of CLAIMS, and what is held there now."""
    claims = Claims(_tip(), set(), {}, {}, {})
    if not claims.tip:
        return claims
    _git('fetch', '--quiet', '--no-tags', 'origin', CLAIMS)
    last: dict[str, tuple[str, bool, int]] = {}
    claimed: set[str] = set()
    for line in _git('log', '--format=%ct %s', claims.tip).splitlines():  # the newest first: no merge there
        stamp, _, subject = line.partition(' ')
        entry = ENTRY.match(subject)
        if not entry:
            continue
        verb, thing, waits, kept = entry.groups()
        last.setdefault(thing, (verb, bool(waits), int(stamp)))
        # Its last claim says whether a thing is kept, whatever was released since.
        if verb == 'claim' and thing not in claimed:
            claimed.add(thing)
            if kept:
                claims.kept[thing] = int(stamp)
    now = time.time()
    for thing, (verb, waits, stamp) in last.items():
        if verb == 'release' or thing in claims.kept:
            continue
        if waits:
            (claims.waiting if now - stamp < WAIT_SECONDS else claims.overdue)[thing] = stamp
        elif now - stamp < CLAIM_SECONDS:
            claims.taken.add(thing)
    return claims


def write_entry(verb: str, thing: str, tip: str) -> bool:
    """Write a claim, a wait, a keep or a release above `tip`: False when another session wrote first."""
    # The token makes a claim a commit of its own: two sessions that write in the same second would
    # otherwise build the same one, and both pushes would pass.
    message = f'release {thing}'
    if verb != 'release':
        said = {'wait': f' {WAITING}', 'keep': f' {WAITING} {KEPT}'}.get(verb, '')
        message = f'claim {thing}{said} {secrets.token_hex(8)}'
    parents = ['-p', tip] if tip else []
    commit = _git('commit-tree', _git('mktree'), *parents, '-m', message)
    result = _run(['git', 'push', '--porcelain', 'origin', f'{commit}:{CLAIMS}'])
    if result.returncode == 0:
        return True
    if _tip() != tip:
        return False
    raise Stop(f'the {verb} of {thing} was not written: git push failed: {_said(result)}')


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


def _cursor_pages(path: str) -> list[dict]:
    """Every item of a list of alerts, which refuses `page`: the header `Link` alone gives what follows."""
    place, _, query = f'{REPOSITORY}/{path}'.partition('?')
    query = f'{query}&per_page={PAGE}'.lstrip('&')
    items: list[dict] = []
    while query:
        head, _, body = _gh(f'{place}?{query}', '-i').partition('\n\n')
        batch = _json(place, body)
        if not isinstance(batch, list):
            raise Stop(f'gh api {place} answered no list.')
        items += batch
        following = NEXT_PAGE.search(head)
        # Its query alone: the address may give the repository by its id, which the proxy does not know.
        query = following[1] if following else ''
    return items


def _alert(source: str, item: dict) -> Alert:
    """The alert that `item`, an answer of `source`, describes."""
    thing, created = f'{source}-{item["number"]}', item['created_at']
    if source == 'code-scanning':
        rule = item['rule']
        severity = rule.get('security_severity_level') or rule.get('severity') or ''
        return Alert(thing, severity, created, f'rule {rule["id"] or thing}', '')
    package, severity = item['dependency']['package'], item['security_advisory']['severity']
    if item['security_vulnerability']['first_patched_version'] is None:
        return Alert(thing, severity, created, 'no fix', '')
    return Alert(thing, severity, created, f'package {package["ecosystem"]} {package["name"]}', package['name'])


def _rank(alert: Alert) -> tuple[int, str, str]:
    """The place of `alert`: the most severe first, then the oldest."""
    known = alert.severity in SEVERITIES
    return SEVERITIES.index(alert.severity) if known else len(SEVERITIES), alert.created, alert.thing


def _renovates(package: str, pulls: list[dict]) -> list[dict]:
    """The pull requests of Renovate whose table of updates has a row on `package`."""
    row = re.compile(rf'^\| *\[?{re.escape(package)}[\] |]', re.MULTILINE | re.IGNORECASE)
    return [pull for pull in pulls if pull['user']['login'] == RENOVATE and row.search(pull.get('body') or '')]


@lru_cache(maxsize=None)
def _fails(sha: str) -> bool:
    """Whether a check of commit `sha` failed: one that runs did not, nor one whose newest run passed."""
    place = f'{REPOSITORY}/commits/{sha}'
    newest: dict[str, tuple[bool, int, str | None]] = {}
    for run in _api(f'{place}/check-runs?per_page={PAGE}')['check_runs']:
        # A run that another one replaced says nothing while that other one is there.
        this = (run['conclusion'] not in SUPERSEDED, run['id'], run['conclusion'])
        if run['name'] not in newest or this[:2] > newest[run['name']][:2]:
            newest[run['name']] = this
    if any(conclusion not in NOT_FAILED for _, _, conclusion in newest.values()):
        return True
    return _api(f'{place}/status')['state'] in ('failure', 'error')


def read_alerts(pulls: list[dict], claims: Claims) -> Alerts:
    """The open alerts: what a session can take, what is left to others and what could not be read."""
    alerts: list[Alert] = []
    users, unread = [], []
    for source, path in {**ALERTS, **USERS_ALERTS}.items():
        try:
            items = _cursor_pages(path)
            if source in ALERTS:
                alerts += [_alert(source, item) for item in items]
            elif items:
                users.append(f'{len(items)} of {source}')
        except Stop as error:
            unread.append(f'Alerts not read, {source}: {str(error).rpartition(" failed: ")[2]}')
        except (KeyError, TypeError, AttributeError):
            unread.append(f'Alerts not read, {source}: GitHub gave them in a form this script does not know.')
    alerts.sort(key=_rank)
    held = {alert.cause for alert in alerts if alert.thing in {*claims.taken, *claims.waiting}}
    causes: dict[str, list[Alert]] = {}
    failing: dict[str, int] = {}
    with_another, renovates = [], []
    for alert in alerts:
        if alert.thing in claims.held:
            continue
        if alert.cause in held:
            with_another.append(alert.thing)
            continue
        updates = _renovates(alert.package, pulls) if alert.package else []
        going = [pull for pull in updates if not _fails(pull['head']['sha'])]
        if going:
            renovates.append(f'{alert.thing} (#{going[0]["number"]})')
            continue
        if updates:
            failing[alert.thing] = updates[0]['number']
        causes.setdefault(alert.cause, []).append(alert)
    return Alerts([alert.thing for alert in alerts], list(causes.values()), failing, [
        *_line('Alerts held with another of the same cause', with_another), *_line(RENOVATES, renovates),
        *_line('Alerts for the user, not to treat', users)], unread)


def _next_alert(cause: list[Alert], failing: dict[str, int], claims: Claims) -> tuple[str, str]:
    """(the alert that stands for those of `cause`, the line on it and on them)."""
    things = [alert.thing for alert in cause]
    # One whose wait ran out stands for its cause: it is held as a wait again, and its question asked again.
    thing = next((each for each in things if each in claims.overdue), things[0])
    severity = next(alert.severity for alert in cause if alert.thing == thing)
    line = f'Next: alert {thing} ({severity or "no severity"})'
    others = [each for each in things if each != thing]
    if others:
        line += f', with {", ".join(others)} of the same cause'
    line += '.'
    if thing in failing:
        line += f' Pull request #{failing[thing]} of Renovate updates it and fails its checks.'
    return thing, line


def _marked(item: dict) -> bool:
    return MARKER in (item.get('body') or '')


def _noted(item: dict) -> bool:
    # The last of the two lines decides: a plan or a question may name or show the note line.
    ends = [line for line in (item.get('body') or '').splitlines() if line == NOTE or MARKER in line]
    return bool(ends) and ends[-1] == NOTE


def _answers(item: dict) -> bool:
    """Whether `item`, a comment or a review, says something that is not the session's."""
    # GitHub makes a review without a text for a comment on a line, which is read as a comment.
    return bool((item.get('body') or '').strip()) and not (_marked(item) or _noted(item))


def waits_for_author(pull: dict) -> bool:
    """Whether the session's last request for changes on `pull` stands, with no push and no answer since."""
    number = pull['number']
    # A pending review is not sent yet, and has no date: GitHub shows it to its own author.
    reviews = [review for review in _pages(f'{REPOSITORY}/pulls/{number}/reviews') if review['state'] != 'PENDING']
    requests = [review for review in reviews if _marked(review) and review['state'] in REQUESTS]
    if not requests or requests[-1]['state'] != 'CHANGES_REQUESTED':
        return False
    last = requests[-1]
    if last['commit_id'] != pull['head']['sha']:
        return False
    since = last['submitted_at']
    if any(review['submitted_at'] > since and _answers(review) for review in reviews):
        return False
    for kind in ('issues', 'pulls'):
        for comment in _pages(f'{REPOSITORY}/{kind}/{number}/comments?since={since}'):
            if comment['created_at'] > since and _answers(comment):
                return False
    return True


@lru_cache(maxsize=None)
def _account() -> str:
    """The login of the account the session posts with."""
    account = _api('user')
    if not isinstance(account, dict) or not account.get('login'):
        raise Stop('gh api user named no account.')
    return account['login']


def _by_another(pull: dict) -> bool:
    """Whether another account than the session's opened `pull`."""
    return pull['user']['login'] != _account()


def pushed_by_another(pull: dict) -> str:
    """Why `pull`, opened by the session's account, may hold what another one pushed to its branch, else ''."""
    # GitHub's record of the pushes, the newest first: the author a commit names is whoever wrote it there.
    # It is paged by a cursor, so `_pages` cannot read it.
    branch = quote(pull['head']['ref'], safe='/')
    record = _api(f'{REPOSITORY}/activity?ref=refs/heads/{branch}&per_page={PAGE}')
    if not isinstance(record, list):
        raise Stop(f'gh api {REPOSITORY}/activity answered no list.')
    pushes = [entry for entry in record if entry['activity_type'] != 'branch_deletion']
    if any((entry['actor'] or {}).get('login') != _account() for entry in pushes):
        return 'another account pushed to it'
    whole = (len(record) < PAGE and any(entry['activity_type'] == 'branch_creation' for entry in pushes)
             and any(entry['after'] == pull['head']['sha'] for entry in pushes))
    return '' if whole else 'who pushed to it is not known'


def guarded_folder(pull: dict) -> str:
    """The first folder of GUARDED where `pull` changes a file, else ''."""
    for changed in _pages(f'{REPOSITORY}/pulls/{pull["number"]}/files'):
        # A file moved out of the folder is missing there on that branch: its former name counts.
        for name in (changed['filename'], changed.get('previous_filename', '')):
            for prefix in GUARDED:
                if name.startswith(prefix):
                    return prefix
    return ''


def for_the_user(pull: dict) -> str:
    """Why `pull` is the user's to treat, else ''."""
    head = pull['head'].get('repo')
    if head is None or head['full_name'] != pull['base']['repo']['full_name']:
        return 'comes from a fork'
    if not PLAIN_BRANCH.fullmatch(pull['head']['ref']):
        return 'has an unusual branch name'
    if _by_another(pull):
        return ''
    pushed = pushed_by_another(pull)
    if pushed:
        return pushed
    folder = guarded_folder(pull)
    return f'touches {folder}' if folder else ''


def waits_for_an_answer(issue: dict) -> bool:
    """Whether the last comment of `issue`, notes aside, is the session's."""
    if not issue['comments']:
        return False
    comments = _pages(f'{REPOSITORY}/issues/{issue["number"]}/comments')
    said = [comment for comment in comments if not _noted(comment)]
    return bool(said) and _marked(said[-1])


def waits_for_another_issue(issue: dict) -> bool:
    """Whether an issue still open blocks `issue`: GitHub counts a closed one in `total_blocked_by` only."""
    return bool((issue.get('issue_dependencies_summary') or {}).get('blocked_by'))


def _labels(issue: dict) -> set[str]:
    return {label['name'] for label in issue['labels']}


def _is_dashboard(issue: dict) -> bool:
    return issue['title'] == DASHBOARD and (issue['user'] or {}).get('login') == RENOVATE


def _named(pulls: list[dict]) -> set[int]:
    """The issues an open pull request names in its title or its description."""
    text = '\n'.join(f'{pull["title"]}\n{pull.get("body") or ""}' for pull in pulls)
    return {int(number) for number in re.findall(r'#(\d+)\b', text)}


def _open_to_a_session(pull: dict) -> bool:
    return not pull['draft'] and pull['user']['type'] != 'Bot'


def next_pull(pulls: list[dict], claimed: set[str]) -> tuple[dict | None, list[str], list[str]]:
    """(the oldest pull request to treat, those that are the user's and those waiting for their author)."""
    waiting, users = [], []
    found = None
    for pull in pulls:
        if not _open_to_a_session(pull) or f'#{pull["number"]}' in claimed:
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
    return found, users, waiting


def _line(label: str, things: list[str]) -> list[str]:
    """The line that lists `things` under `label`, or no line."""
    return [f'{label}: {", ".join(things)}.'] if things else []


def _size(issue: dict) -> str:
    """The first label of SIZES that `issue` carries, '' when it is still to size."""
    labels = _labels(issue)
    return next((size for size in SIZES if size in labels), '')


def next_issue(issues: list[dict]) -> tuple[str, str, list[str]]:
    """(the next issue to treat or to size, the line on it, []), else ('', '', those that wait for an answer)."""
    by_size: dict[str, list[dict]] = {size: [] for size in SIZES}
    to_size, waiting = [], []
    for issue in issues:
        if NEEDS_INFO in _labels(issue) and waits_for_an_answer(issue):
            waiting.append(issue['number'])
            continue
        size = _size(issue)
        if not size:
            to_size.append(issue)
        else:
            by_size[size].append(issue)
    if by_size['quick-win']:
        return _issue_line(by_size['quick-win'][0], 'quick-win')
    if to_size:
        issue = to_size[0]
        line = (f'Next: size issue #{issue["number"]} "{issue["title"]}", the oldest of '
                f'{len(to_size)} to size.')
        return f'#{issue["number"]}', line, []
    if by_size['medium']:
        return _issue_line(by_size['medium'][0], 'medium')
    for issue in by_size['complex']:
        if not waits_for_an_answer(issue):
            return _issue_line(issue, 'complex')
        waiting.append(issue['number'])
    return '', '', [f'#{number}' for number in sorted(waiting)]


def _issue_line(issue: dict, size: str) -> tuple[str, str, list[str]]:
    return f'#{issue["number"]}', f'Next: issue #{issue["number"]} "{issue["title"]}" ({size}).', []


def _day(stamp: int) -> str:
    return time.strftime('%Y-%m-%d', time.gmtime(stamp))


def _issues(pulls: list[dict], claims: Claims) -> tuple[list[dict], list[dict]]:
    """(the open issues nobody is assigned to, those of them that `pulls` do not hide)."""
    named = _named(pulls)
    listed = [issue for issue in _pages(
        f'{REPOSITORY}/issues?state=open&assignee=none&sort=created&direction=asc')
        if 'pull_request' not in issue]
    # A wait that ran out is asked again: only a pull request a session holds still hides its issue.
    held_named = _named([pull for pull in pulls if f'#{pull["number"]}' in claims.held])
    hidden = {number for number in named if number in held_named or f'#{number}' not in claims.overdue}
    return listed, [issue for issue in listed
                    if issue['number'] not in hidden and not {REPORT, SCAN} & _labels(issue)
                    and not _is_dashboard(issue)]


def _held_lines(claims: Claims, open_things: list[str], thing: str = '') -> list[str]:
    """The lines on what waits for the user, what they keep and the issue that reports to them."""
    lines = []
    unanswered = {**claims.waiting, **claims.overdue}
    waits = [f'{each} (since {_day(unanswered[each])})'
             for each in [*open_things, DEVELOPMENT] if each in unanswered and each != thing]
    if waits:
        lines.append(f'Waiting for the user\'s answer: {", ".join(waits)}.')
    kept = [f'{each} (since {_day(claims.kept[each])})'
            for each in [*open_things, DEVELOPMENT] if each in claims.kept]
    if kept:
        lines.append(f'Kept by the user, not to treat: {", ".join(kept)}.')
    report = _pages(f'{REPOSITORY}/issues?state=open&labels={REPORT}')
    if report:
        lines.append(f'Report issue: #{report[0]["number"]}.')
    return lines


def choose(claims: Claims) -> tuple[str, list[str]]:
    """What to treat next, '' when nothing is left to take, and the lines that say it."""
    pulls = _pages(OPEN_PULLS)
    drafts = sum(pull['draft'] for pull in pulls)
    bots = sum(pull['user']['type'] == 'Bot' and not pull['draft'] for pull in pulls)
    taken = [f'#{pull["number"]}' for pull in pulls
             if _open_to_a_session(pull) and f'#{pull["number"]}' in claims.taken]
    alerts = read_alerts(pulls, claims)
    taken = [*(each for each in alerts.things if each in claims.taken), *taken]
    open_things = [*alerts.things, *(f'#{pull["number"]}' for pull in pulls)]
    # Nothing is read past the alert to treat, nor past the pull request.
    found, users, authors = (None, [], []) if alerts.causes else next_pull(pulls, claims.held)
    lines = [*_line(USERS, users), *_line('Waiting for their author', authors)]
    if alerts.causes:
        thing, first = _next_alert(alerts.causes[0], alerts.failing, claims)
    elif found is not None:
        thing = f'#{found["number"]}'
        first = (f'Next: pull request #{found["number"]} "{found["title"]}" by '
                 f'{found["user"]["login"]}, branch {found["head"]["ref"]}')
        first += (": review it from its diff, without checking out its branch before skill kit-maintaining allows it."
                  if _by_another(found) else f': check it out only at the commit {found["head"]["sha"]}.')
    else:
        listed, issues = _issues(pulls, claims)
        # Those a pull request names too: a wait on one of them is still the user's to see.
        open_things += [f'#{issue["number"]}' for issue in listed]
        free = [issue for issue in issues if f'#{issue["number"]}' not in claims.held]
        taken += [f'#{issue["number"]}' for issue in issues if f'#{issue["number"]}' in claims.taken]
        blocked = [f'#{issue["number"]}' for issue in free if waits_for_another_issue(issue)]
        thing, first, waiting = next_issue([issue for issue in free if not waits_for_another_issue(issue)])
        if not thing and DEVELOPMENT in claims.held:
            first = 'Nothing left to take: development is claimed by another session.'
        elif not thing:
            thing, first = DEVELOPMENT, 'Next: development, from docs/STATE.md.'
        lines.append(f'Open issues nobody holds: {len(free)}.')
        if blocked:
            lines.append(f'Waiting for another open issue: {", ".join(blocked)}.')
        # One whose wait ran out is on the line of the waits below.
        lines += _line(ASKED, [each for each in waiting if each not in claims.overdue])
    if taken:
        lines.append(f'Claimed by another session: {", ".join(taken)}.')
    lines += _held_lines(claims, open_things, thing)
    head = [first]
    if thing in claims.overdue:
        head.append(f'It waited for the user\'s answer since {_day(claims.overdue[thing])} and none is recorded: '
                    'ask the user again before you settle or merge anything.')
    return thing, [*head, f'Open pull requests: {len(pulls)}, of which {drafts} draft and {bots} from a bot.',
                   *lines, *alerts.others, *alerts.unread]


def what_waits() -> list[str]:
    """What waits for the user, a line for each kind, read past what a session could treat."""
    require_up_to_date()
    claims = read_claims()
    pulls = _pages(OPEN_PULLS)
    alerts = read_alerts(pulls, claims)
    listed, issues = _issues(pulls, claims)
    # One at a time: `next_pull` and `next_issue` stop at the first thing to treat.
    users = [each for pull in pulls for each in next_pull([pull], claims.held)[1]]
    asked = [each for issue in issues
             if f'#{issue["number"]}' not in claims.held and not waits_for_another_issue(issue)
             for each in next_issue([issue])[2] if each not in claims.overdue]
    things = [*alerts.things, *(f'#{each["number"]}' for each in [*pulls, *listed])]
    waits = [*_line(USERS, users), *_line(ASKED, asked), *_held_lines(claims, things), *alerts.others]
    return [*(waits or ['Nothing waits for the user.']), *alerts.unread]


def what_can_be_taken() -> list[str]:
    """How many sessions, one after the other, would be given something, and what, a line for each kind."""
    require_up_to_date()
    claims = read_claims()
    pulls = _pages(OPEN_PULLS)
    alerts = read_alerts(pulls, claims)
    # One at a time, as in `what_waits`, so that what `next_pull` and `next_issue` decide is followed.
    takeable = [f'#{pull["number"]}' for pull in pulls if next_pull([pull], claims.held)[0]]
    # Held before the issues are read: a wait that ran out on an issue they name is not a second thing.
    claims.taken.update(takeable)
    by_size: dict[str, list[str]] = {size: [] for size in ('quick-win', '', 'medium', 'complex')}
    for issue in _issues(pulls, claims)[1]:
        if f'#{issue["number"]}' not in claims.held and not waits_for_another_issue(issue):
            thing = next_issue([issue])[0]
            if thing:
                by_size[_size(issue)].append(thing)
    count = len(alerts.causes) + len(takeable) + sum(map(len, by_size.values()))
    lines = [*_line('Alerts', [_next_alert(cause, alerts.failing, claims)[0] for cause in alerts.causes]),
             *_line('Pull requests', takeable)]
    for size, things in by_size.items():
        lines += _line(f'Issues, {size or "to size"}', things)
    if not count and DEVELOPMENT not in claims.held:
        count, lines = 1, ['Development: docs/STATE.md.']
    return [TO_TAKE.format(count), *lines, *alerts.others, *alerts.unread]


def take_next(cloud: bool) -> list[str]:
    """The lines on the next thing, which a cloud session claims before it reads them."""
    require_up_to_date()
    for _ in range(TRIES):
        # The claims are read before GitHub: what another session claims or releases from here on
        # refuses the push below, and the choice is made again.
        claims = read_claims()
        thing, lines = choose(claims)
        if not thing:
            return lines
        if not cloud:
            return [*lines, 'Not claimed: outside a cloud session, a claim is a push, which waits for your go.']
        # A wait that ran out stays a wait: a session that dies before it asks again must not lose it.
        if write_entry('wait' if thing in claims.overdue else 'claim', thing, claims.tip):
            return lines
    raise Stop(f'other sessions wrote on {CLAIMS} {TRIES} times in a row: run this again.')


def hold(verb: str, thing: str) -> str:
    """Claim `thing`, hold it for the user's answer or for the user, or release it: the line that says so."""
    for _ in range(TRIES):
        claims = read_claims()
        # A session that writes first moves the branch: the push below is refused, and this is read again.
        if thing == MERGE and verb == 'claim' and MERGE in claims.taken:
            raise Stop('the merge turn is claimed already: go on if you claimed it less than three hours ago and did '
                       'not release it. Else another session holds it: leave your pull request as it is, without '
                       'bringing it up to date, and try later.')
        if verb == 'release' and thing in claims.kept:
            return f'{thing} is kept by the user, and a release leaves it so: only --claim or --wait ends that.'
        if verb == 'release' and thing not in {*claims.taken, *claims.waiting, *claims.overdue}:
            return f'{thing} is not claimed: nothing to release.'
        if write_entry(verb, thing, claims.tip):
            said = {'claim': 'Claimed', 'wait': 'Waiting for the user', 'keep': 'Kept by the user',
                    'release': 'Released'}[verb]
            line = f'{said}: {thing}.'
            if thing in claims.kept and verb != 'keep':
                line += (f' The user kept it since {_day(claims.kept[thing])}: unless they gave it back, '
                         'run this again with --keep.')
            return line
    raise Stop(f'other sessions wrote on {CLAIMS} {TRIES} times in a row: run this again.')


def _thing(word: str) -> str:
    """The thing a command line names."""
    number = word.removeprefix('#')
    if number.isdecimal():
        return f'#{int(number)}'
    if word in (DEVELOPMENT, MERGE) or re.fullmatch(ALERT, word):
        return word
    raise argparse.ArgumentTypeError(f'{word!r} is neither a number, nor an alert such as `dependabot-12`, '
                                     f'nor `{DEVELOPMENT}` or `{MERGE}`')


def main() -> int:
    parser = argparse.ArgumentParser(description='Say what a maintaining session treats next, and claim it.')
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--claim', type=_thing, metavar='THING',
                        help='claim a thing the queue did not name, or claim it again')
    action.add_argument('--wait', type=_thing, metavar='THING',
                        help='hold for seven days what waits for the answer of the user')
    action.add_argument('--release', type=_thing, metavar='THING', help='release what is treated')
    action.add_argument('--keep', type=_thing, metavar='THING',
                        help='leave to the user, with no end, what they keep for themselves')
    action.add_argument('--list', action='store_true', help='say what waits for the user, and write nothing')
    action.add_argument('--count', action='store_true',
                        help='say how many things sessions can take, and write nothing')
    args = parser.parse_args()
    cloud = os.environ.get('CLAUDE_CODE_REMOTE') == 'true'
    asked = {verb: thing for verb, thing in vars(args).items() if thing}
    if MERGE in (args.wait, args.keep):
        parser.error('the merge turn is only claimed and released: release it before you wait for the user')
    try:
        if args.list:
            print('\n'.join(what_waits()))
        elif args.count:
            print('\n'.join(what_can_be_taken()))
        elif not asked:
            print('\n'.join(take_next(cloud)))
        elif cloud:
            print(hold(*next(iter(asked.items()))))
        else:
            raise Stop('nothing written: outside a cloud session, a claim is a push, which waits for your go.')
    except Stop as error:
        print(f'queue.py: {error}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
