"""PreToolUse hook on Bash: judge a command that merges a pull request.

Merging waits for the user's explicit request, except in a cloud session, where Claude merges its
own pull request once CI is green on its last commit (core.md, Confirm first). A permission rule
can neither tell a cloud session from a terminal nor read a check: this hook does both. Outside a
cloud session it asks. In one, it reads the pull request and the checks of its last commit through
`gh api`, and refuses the merge when it is not a squash, when the pull request is not named by its
number or is still a draft, when not every run of that commit can be read, or while a check failed,
is still running or never ran. Whatever the mode, it asks about the merge it did not refuse, unless
the pull request is the repository owner's and the session acts as the owner, or a trusted
contributor's that lacks nothing (`not_the_owners`, `lacking`). In auto mode, it approves the merge it
neither refused nor asked about, when that merge is alone in its command and nothing makes the pull
request the user's to judge (`why_not_approved`): the classifier would ask about each one that no human
approved. There, a trusted contributor's that something makes theirs to judge is asked about.
It judges every merge the command runs, each on the repository it names, with `-R` or in its path: one that it cannot read there is refused. So is one that may go
elsewhere than where its checks are read: a command that sets `GH_HOST`, or one that holds a `cd`,
`pushd`, `popd`, `env -C`, `sudo -D` or `-R`, `GH_REPO` or `GIT_DIR`, or has `ssh` run the merge, and
leaves a merge's repository to gh, whatever their order.
What a sourced file sets is not seen. Each check, a job of a workflow for one event, is judged by
its most recent run on that commit, or by every run of it where a run names another pull request that
has the commit too. A check that was skipped judged nothing: checks that were all skipped count as
none, and where the repository has the package's workflow, `kit-checks`, which reads the proof that a
session played the checks, must have passed. A bot's pull request is apart: that job skips it by design.
Where the default branch declares `full_for_contributors`, the pull request of an author who is not the
owner also needs a passed run of the workflow `full` names: that job asks them no proof.

A REST merge is `pulls/<number>/merge`, or `merge-async`, which merges in the background. The latter
goes through only as `merge_action=direct_merge` with no `bypass_rules`: its `default` action, the
absent one, uses the merge queue of a branch that has one, and `merge_method` is for a direct merge
only. What a REST merge sends must be readable whole: a body in a file (`--input`), a query string, a
field the endpoint does not document, or a second word beside the path, which the shell may expand to
anything, is refused. A number the shell expands (`pulls/$N/merge`, `pulls/$(cat n)/merge`) is an
unknown one. A path it expands whole (`gh api "$URL"`) or at its end is not seen.

A command is read as written, and again with each process substitution (`<(...)`, `>(...)`) as a
command of its own, which ends the words of the one that holds it.
The git guard's `texts` adds the command that holds one with it as one word, its other words kept.
What any reading finds counts.

`gh api graphql` merges through a mutation that names the pull request by an id: no check of it can
be read, so outside a cloud session the hook asks and in one it refuses. It reads such a call as the
review guard does (kit-review-guard.py), and misses the same documents.

A command whose quotes do not close, as the guard reads them (`"${x:-"it's"}"`), cannot be split into
commands: it is read without its quotes, and a merge found there is asked about outside a cloud session and
refused in one, whatever its checks. So a merge that such a command only quotes counts too.
"""
from __future__ import annotations

import base64
import importlib.util
import itertools
import json
import os
import posixpath
import re
import subprocess
import sys
from collections.abc import Iterator
from functools import lru_cache
from pathlib import Path
from urllib.parse import unquote

MERGE_PATH = re.compile(r'pulls/([^/]+)/merge(-async)?$')
# The path of a repository whose checks can be read; gh fills `{owner}` and `{repo}` from the current one.
REPOSITORY = re.compile(r'repos/(?:[\w.-]+|\{owner\})/(?:[\w.-]+|\{repo\})')
CURRENT = 'repos/{owner}/{repo}'
# A word that moves a command: `GH_HOST` to another host, the others to the repository of another
# directory or name.
MOVE = re.compile(r'cd|pushd|popd|(?:GH_HOST|GH_REPO|GIT_DIR)(?:\+?=.*)?', re.DOTALL)
# The options of a wrapper that name the directory it runs in: `env -C dir`, `-iCdir`, `--chdir=dir`, and for
# `sudo` the directory (`-D`) or the root (`-R`, `--chroot`).
CHDIR_OPTIONS = {'env': re.compile(r'-[iv0]*C|--c'), 'sudo': re.compile(r'-[ABEHNPSbiknsv]*[DR]|--ch')}
# The options of `gh pr merge` (gh 2.89.0, `gh help pr merge`): the short ones, and those that take a value.
PR_SHORT = {'A': '--author-email', 'b': '--body', 'd': '--delete-branch', 'F': '--body-file', 'm': '--merge',
            'r': '--rebase', 'R': '--repo', 's': '--squash', 't': '--subject'}
PR_VALUED = {'--author-email', '--body', '--body-file', '--match-head-commit', '--repo', '--subject'}
# The shell readers take the `<` or `>` of a process substitution for a redirection, and drop the
# command it runs.
PROCESS_SUBSTITUTION = re.compile(r'[<>]\(')
# A REST merge whose words end with a `$` is cut there, so it is unread. Two, since a redirection before the
# substitution takes the first as its target. Between quotes, all of it stays in its word.
AS_A_COMMAND = '$ $ ; ( '
# The body fields GitHub's REST documentation gives for the two endpoints (read on 2026-12-22).
FIELDS = {'merge_method', 'commit_title', 'commit_message', 'sha'}
ASYNC_FIELDS = {'merge_action', 'bypass_rules'}
# The mutations of GitHub's GraphQL schema that merge a pull request, at once or once its checks or
# its queue let it. No boundary before the name: in JSON, the `n` of `\n` comes right before it.
MERGE_MUTATION = re.compile(r'(?:mergePullRequest|enablePullRequestAutoMerge|enqueuePullRequest)\b')
PASSED = {'success', 'neutral'}
GREEN = PASSED | {'skipped'}
KIT_WORKFLOW = '.github/workflows/kit-checks.yml'
ASK = ("Merging a pull request waits for the user's explicit request outside a cloud session "
       '(core.md, Confirm first).')
NO_GRAPHQL = ('Blocked: a GraphQL mutation names its pull request by an id, so its checks cannot be '
              'read. Merge with `gh api -X PUT repos/{owner}/{repo}/pulls/<number>/merge '
              '-f merge_method=squash`. A text that only quotes one goes in a file (`-F body=@<file>`, '
              '`git commit -F <file>`).')
NOT_SQUASH = ('Blocked: merge with a squash, never a merge commit, a rebase or an automatic '
              'merge (core.md, Confirm first).')
NOT_DIRECT = ('Blocked: an asynchronous merge goes through only as a direct squash that bypasses no '
              'rule: `-f merge_method=squash -f merge_action=direct_merge`, without `bypass_rules`. '
              'The `default` action uses the merge queue of a branch that has one.')
UNREAD = ('Blocked: what this merge sends cannot be judged. Name its path without a query string, with no '
          'other word beside it, put what a `$(...)` gives in a variable first, and give its fields with '
          '`-f` or `-F` instead of `--input`, by the names GitHub documents.')
NO_REPOSITORY = ('Blocked: name the repository of the pull request as `OWNER/REPO`, with `-R` or in the path '
                 '`repos/OWNER/REPO/pulls/<number>/merge`, or leave it to gh (`repos/{owner}/{repo}/...`), '
                 'and name no host, so that its checks can be read.')
ELSEWHERE = ('Blocked: a `cd`, `pushd`, `popd`, `env -C`, `sudo -D` or `-R`, `ssh`, `GH_HOST`, `GH_REPO` or `GIT_DIR` '
             'in this command may send this merge elsewhere, where the checks read here prove nothing. Run it '
             'without them; to merge in another repository, name it with `-R OWNER/REPO` or in the path '
             '`repos/OWNER/REPO/pulls/<number>/merge`.')
# What `merges` returns for a merge refused whatever its checks, with why.
REFUSED = {'asynchronous': NOT_DIRECT, 'unread': UNREAD}
UNCLOSED = ("Blocked: a quote of this command does not close, or is one this hook does not follow, as in "
            '`"${x:-"it\'s"}"`, so its merge cannot be judged. Run the merge in a command of its own, without that '
            'quote.')
# The only form the guard approves, that of github.md: an approval covers the whole command, so nothing else fits in it.
LONE_MERGE = re.compile(
    r"""gh api -X PUT (['"]?)(repos/(?:\{owner\}/\{repo\}|[\w.-]+/[\w.-]+))/pulls/(\d+)/merge\1"""
    r""" -f merge_method=squash -f sha=([0-9a-f]{40})(?: --jq (['"]?)\.\w+(?:, ?\.\w+)*\5)?""", re.ASCII)
# A pull request that touches these is the user's to merge (queue.py), a contributor's package version aside.
GUARDED = ('.claude/', '.github/')
# What a trusted contributor's pull request leaves alone to merge unasked: what a session obeys or runs.
PROTECTED_FILES = ('CLAUDE.md', '.pre-commit-config.yaml')
# Every version of the package's own repository changes it.
PACKAGE_VERSION = '.claude/kit/VERSION'
# The line of its own that a review's body holds to say the pull request passes (github.md).
PASSES = '<!-- kit-review: passes -->'
# What a Bash call may hold beside its command: any other field, such as a host, may run it elsewhere.
CALL_FIELDS = {'command', 'description', 'timeout'}
APPROVED = ("A squash of the owner's pull request, or of a trusted contributor's reviewed and tested on its last "
            'commit, with a green CI, in a cloud session (core.md, Confirm first).')
TIMEOUT_SECONDS = 20


class NotFound(RuntimeError):
    """GitHub answered that the path does not exist."""


def _beside(name: str):
    """A hook script that sits beside this one, loaded as a module."""
    path = Path(__file__).with_name(name)
    spec = importlib.util.spec_from_file_location(name.removesuffix('.py').replace('-', '_'), path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def merge_path(word: str, review) -> re.Match[str] | None:
    """The match of `MERGE_PATH` when `word` is the path of a REST merge, spelled in any way GitHub reads."""
    # Decoded, without its query, its fragment, its outer blanks and its empty, `.` and `..` segments.
    path = re.split('[?#]', review.without_expansions(word))[0]
    return MERGE_PATH.search(posixpath.normpath(unquote(path).strip()))


def rest_method(options: list[tuple[str, str]], words: list[str], asynchronous: bool, review) -> str:
    """'squash' when a REST merge given `options` and `words` sends a direct squash and nothing else, else
    what stands against it."""
    fields = [value.partition('=')[::2] for name, value in options if name in ('--raw-field', '--field')]
    known = FIELDS | ASYNC_FIELDS if asynchronous else FIELDS
    if (len(words) != 1 or '?' in review.without_expansions(words[0]) or any(name == '--input' for name, _ in options)
            or any(name not in known for name, _ in fields)):
        return 'unread'

    def values(key: str) -> set[str]:
        # Every value of a field counts: which one gh keeps is not for this guard to guess.
        return {value for name, value in fields if name == key}

    if values('merge_method') != {'squash'}:
        return 'merge'
    if asynchronous and (values('merge_action') != {'direct_merge'} or values('bypass_rules')):
        return 'asynchronous'
    return 'squash'


def pr_merge_arguments(rest: list[str]) -> list[str] | None:
    """The arguments of `gh pr merge` when `rest`, the words after `gh`, call it, else None."""
    args = list(rest)
    for name in ('pr', 'merge'):
        index = 0
        # Before a subcommand, gh skips the word after a `-x` or a `--name`, whatever the option, and no other.
        while index < len(args) and args[index].startswith('-'):
            index += 2 if re.fullmatch('-[^=]|--[^=]+', args[index]) else 1
        if args[index:index + 1] != [name]:
            return None
        del args[index]
    return args


def pr_arguments(args: list[str]) -> tuple[dict[str, str], list[str]]:
    """The last value of each option in the arguments of `gh pr merge`, by its long name, read as gh's
    flag parser reads them: `-R o/r`, `-Ro/r`, `-sR=o/r` and `--repo=o/r` alike; and the words that are
    neither an option nor its value."""
    options: dict[str, str] = {}
    others: list[str] = []
    words = iter(args)
    for word in words:
        if word == '--':
            others += words
        elif word.startswith('--'):
            name, equals, value = word.partition('=')
            options[name] = value if equals or name not in PR_VALUED else next(words, '')
        elif word.startswith('-') and len(word) > 1:
            cluster = word[1:]
            while cluster:
                name, cluster = PR_SHORT.get(cluster[0], cluster[0]), cluster[1:]
                if name in PR_VALUED and not cluster:
                    options[name] = next(words, '')
                elif name in PR_VALUED or cluster.startswith('='):
                    options[name], cluster = cluster.removeprefix('='), ''
                else:
                    options[name] = ''
        else:
            others.append(word)
    return options, others


def pr_method(options: dict[str, str]) -> str:
    """How a `gh pr merge` given `options` merges."""
    # An automatic merge is one whatever method it names: it does not wait for this guard.
    if options.keys() & {'--auto', '--admin'}:
        return 'automatic'
    # `--squash=false` is no squash, and gh takes one method only.
    return 'squash' if options.get('--squash') == '' and not options.keys() & {'--merge', '--rebase'} else 'merge'


def merges(words: list[str], guard, review) -> tuple[str, str | None, str] | None:
    """(repository path, pull request number, merge method) when `words` merge a pull request with gh,
    else None."""
    start = guard.command_index(words)
    if start >= len(words) or Path(words[start]).name != 'gh':
        return None
    rest = words[start + 1:]
    args = pr_merge_arguments(rest)
    if args is not None:
        given, others = pr_arguments(args)
        repository = f"repos/{given['--repo']}" if '--repo' in given else CURRENT
        return repository, others[0] if others and others[0].isdigit() else None, pr_method(given)
    args = review.api_arguments(rest)
    if args is None:
        return None
    options, others = review.arguments(args)
    found = next(filter(None, (merge_path(word, review) for word in others)), None)
    if found is None:
        return None
    # On another host, the repository of that name is another one.
    elsewhere = any(name == '--hostname' for name, _ in options)
    repository = '' if elsewhere else found.string[:found.start()].strip('/')
    number = found.group(1) if found.group(1).isdigit() else None
    # A process substitution (`AS_A_COMMAND`), or a `$(...)` whose end the git guard does not tell, ends the
    # words there and leaves a `$`: what follows is not read.
    if args[-1].endswith('$'):
        return repository, number, 'unread'
    return repository, number, rest_method(options, others, bool(found.group(2)), review)


def moves_of(text: str, guard) -> set[str]:
    """What may send a merge of `text` elsewhere: the names `MOVE` matches, and `cd` for an `env` or a
    `sudo` given a directory."""
    found: set[str] = set()
    # Split at unquoted backticks, unlike the pipelines: `r=`cd sub && ...`` changes directory.
    for words in guard.quoted_commands(text) or []:
        found |= {word.partition('=')[0].rstrip('+') for word in words if MOVE.fullmatch(word)}
        prefix = words[:guard.command_index(words)]
        wrappers = {Path(word).name for word in prefix}
        if any(name in wrappers and any(map(option.match, prefix)) for name, option in CHDIR_OPTIONS.items()):
            found.add('cd')
    return found


def crude_merge(text: str, guard, review) -> bool:
    """Whether `text`, whose quotes do not close, may merge a pull request with gh."""
    # Each `gh` keeps all the words after it: a later command counts too, so the guard reads more.
    words = review.crude_words(text, guard)
    for index, word in enumerate(words):
        if merges(words[index:], guard, review):
            return True
        after = words[index + 1:]
        plain = [other for other in after if not other.startswith('-')]
        # Without the quotes, an option can take the path or the subcommand for its value: any word may be it.
        if Path(word).name == 'gh' and (('pr', 'merge') in zip(plain, plain[1:])
                                        or 'api' in after and any(merge_path(other, review) for other in after)):
            return True
    return False


def graphql_merge(command: str, cwd: Path, guard, review) -> str | None:
    """None when no `gh api` call of `command` may merge through GraphQL, else what the review
    guard's `graphql_match` says of the first that may."""
    for directory, args, _ in review.gh_api_calls(command, cwd, guard):
        found = review.graphql_match(args, command, directory, guard, MERGE_MUTATION)
        if found is not None:
            return found
    return None


def _api(path: str, cwd: str):
    """The JSON `gh api <path>` returns, in the repository of `cwd`."""
    result = subprocess.run(['gh', 'api', path], capture_output=True, text=True, cwd=cwd,
                            timeout=TIMEOUT_SECONDS, check=False)
    if result.returncode != 0:
        lines = (result.stderr or result.stdout).strip().splitlines()
        error = NotFound if '(HTTP 404)' in result.stderr else RuntimeError
        raise error(lines[-1] if lines else f'gh api exited {result.returncode}')
    return json.loads(result.stdout)


@lru_cache(maxsize=None)
def _pull(repository: str, number: str, cwd: str) -> dict:
    """Pull request `number`, read once: the commit that is approved is the one whose checks were judged."""
    return _api(f'{repository}/pulls/{number}', cwd)


def _every(path: str, key: str, cwd: str) -> list[dict]:
    """The whole `key` list of a paginated answer; RuntimeError when not all of it can be read."""
    found: dict[int, dict] = {}
    separator = '&' if '?' in path else '?'
    for page in itertools.count(1):
        answer = _api(f'{path}{separator}per_page=100&page={page}', cwd)
        before = len(found)
        # By id: a run added between two pages shifts one already read onto the next.
        found |= {item['id']: item for item in answer[key]}
        if len(found) >= answer['total_count']:
            return list(found.values())
        if len(found) == before:
            raise RuntimeError(f'only {len(found)} of {answer["total_count"]} {key} read')


def _pages(path: str, cwd: str) -> Iterator[dict]:
    """Each item of a list GitHub gives by pages."""
    for page in itertools.count(1):
        items = _api(f'{path}?per_page=100&page={page}', cwd)
        yield from items
        if len(items) < 100:
            return


def latest_runs(runs: list[dict], workflows: list[dict]) -> list[dict]:
    """The most recent run of each check: an older red or cancelled run that a newer one of the same
    check superseded judges nothing (a new event cancels the run in progress, and a re-run adds
    one). A check is a job name in one workflow, for one event: two workflows, or a push and a pull
    request, may each have a job of the same name, and one must not hide the other's red run. A
    check no workflow ran, an app's, is its name alone. A skipped run judged nothing (a draft's),
    so any run that judged outranks it: it must not hide a red run before it. Among those, the
    newest has the latest `started_at`, then the highest `id`; a run with no `started_at` has not
    started, so it is the newest. This holds for the commit of one pull request (`sharing`)."""
    where = {workflow['check_suite_id']: (workflow['workflow_id'], workflow['event'])
             for workflow in workflows}
    newest: dict[tuple, tuple[tuple[bool, str, int], dict]] = {}
    for run in runs:
        key = (run.get('conclusion') != 'skipped', run.get('started_at') or '9999', run.get('id') or 0)
        check = (*where.get((run.get('check_suite') or {}).get('id'), (None, None)), run['name'])
        if check not in newest or key > newest[check][0]:
            newest[check] = (key, run)
    return [run for _, run in newest.values()]


def red(runs: list[dict]) -> list[str]:
    """The names of the checks that a run of `runs` failed."""
    return sorted({run['name'] for run in runs
                   if run.get('status') == 'completed' and run.get('conclusion') not in GREEN})


def sharing(runs: list[dict], pull: dict) -> list[int]:
    """The numbers of the pull requests other than `pull` that `runs` name. Open pull requests from one
    head commit share its runs, and each run was observed to name both, whichever it judged: the newer
    green run of one could hide the red run of the other. A pull request from a fork is not seen here:
    by GitHub's documentation, the runs of its branch name none. Nor is a red attempt that was run again
    in its check suite: GitHub lists the last attempt only."""
    # By id: a pull request of another repository may have the same number.
    return sorted({named['number'] for run in runs for named in run['pull_requests'] if named['id'] != pull['id']})


def kit_checks_lacking(repository: str, pull: dict, runs: list[dict], workflows: list[dict], cwd: str) -> bool:
    """Whether the package's workflow had to pass on the last commit of `pull` and did not. The repository
    has it when a run of it is on that commit, or else when the default branch holds its file: a commit that
    skips CI has no run at all."""
    if pull['user']['type'] == 'Bot':
        return False
    # GitHub's documentation shows a `path` that ends with `@<branch>`.
    suites = {workflow['check_suite_id'] for workflow in workflows
              if workflow['path'].partition('@')[0] == KIT_WORKFLOW}
    if suites:
        return not any(run.get('conclusion') == 'success' and (run.get('check_suite') or {}).get('id') in suites
                       for run in runs)
    try:
        _api(f'{repository}/contents/{KIT_WORKFLOW}', cwd)
    except NotFound:
        return False
    return True


def suite_lacking(workflow: str, runs: list[dict], workflows: list[dict]) -> bool:
    """Whether `workflow`, a file of .github/workflows, did not play on the commit of `runs` with each of its
    jobs passed. A run skipped whole, a draft's or a push to a contributor's pull request, played nothing: its
    jobs, a matrix one unexpanded, judge nothing."""
    suites = {run['check_suite_id'] for run in workflows
              if run['path'].partition('@')[0] == f'.github/workflows/{workflow}'
              and run.get('conclusion') != 'skipped'}
    played = [run for run in latest_runs(runs, workflows) if (run.get('check_suite') or {}).get('id') in suites]
    return not played or any(run.get('conclusion') != 'success' for run in played)


def untested(repository: str, pull: dict, runs: list[dict], workflows: list[dict], cwd: str) -> str | None:
    """The workflow that had to pass on the last commit of `pull` and did not. Where the default branch declares
    `full_for_contributors`, kit-checks asks no proof of an author who is not the owner and a push to their pull
    request starts no test: its green says nothing of them."""
    owner, author = pull['base']['repo']['owner']['login'], pull['user'].get('login')
    # An author that cannot be read is asked about (`not_the_owners`).
    if author is None or pull['user']['type'] == 'Bot' or author.lower() == owner.lower():
        return None
    try:
        declared = _declared(repository, '.github/checks.json', cwd)
        for_contributors, workflow = declared.get('full_for_contributors'), declared.get('full') or ''
    except (ValueError, KeyError, TypeError, AttributeError):
        # checks.py then asks a proof of a contributor too: kit-checks judged their tests.
        return None
    return workflow if for_contributors and suite_lacking(workflow, runs, workflows) else None


def refusal(repository: str, number: str | None, method: str, moves: set[str], cwd: str) -> str | None:
    """Why a cloud session may not run this merge, or None when CI is green on the last commit; `moves`
    is what `moves_of` found in its command."""
    if method != 'squash':
        return REFUSED.get(method, NOT_SQUASH)
    if number is None:
        return 'Blocked: name the pull request by its number, so that its checks can be read.'
    if not REPOSITORY.fullmatch(repository):
        return NO_REPOSITORY
    # A repository in braces is the one gh takes from the directory or `GH_REPO`.
    if 'GH_HOST' in moves or (moves and '{' in repository):
        return ELSEWHERE
    try:
        pull = _pull(repository, number, cwd)
        sha = pull['head']['sha']
        runs = _every(f'{repository}/commits/{sha}/check-runs', 'check_runs', cwd)
        workflows = _every(f'{repository}/actions/runs?head_sha={sha}', 'workflow_runs', cwd)
        # `latest_runs` is called for a shared commit too: it refuses a run without a name, which would crash below.
        others, latest = sharing(runs, pull), latest_runs(runs, workflows)
        runs = runs if others else latest
        unproved = kit_checks_lacking(repository, pull, runs, workflows, cwd)
        suite = untested(repository, pull, runs, workflows, cwd)
    except (RuntimeError, OSError, subprocess.TimeoutExpired, ValueError, KeyError, TypeError,
            AttributeError) as error:
        return (f'Blocked: the checks of pull request {number} could not be read ({error}). '
                'Nothing is merged on a guess.')
    where = f'the last commit of pull request {number} ({sha[:7]})'
    if pull.get('draft'):
        return (f'Blocked: pull request {number} is still a draft, and checks do not run on a draft. '
                'Mark it ready, then wait for its checks.')
    failed = red(runs)
    running = sorted({run['name'] for run in runs if run.get('status') != 'completed'})
    if failed:
        # Closing the other pull request lifts nothing where the latest run of a check is red too.
        hidden = '' if red(latest) else (
            f' Pull request {", ".join(map(str, others))} has this commit too, and a run does not say which one it '
            'judged: every run counts, an older one of the same check included. Push a new commit, or have the other '
            'pull request closed.')
        return f'Blocked: CI is red on {where}: {", ".join(failed)}.{hidden}'
    if running:
        return f'Blocked: CI is still running on {where}: {", ".join(running)}. Wait for it.'
    # Between two jobs, each check there is has completed: the one that waits has none yet, and a
    # contributor's tests could be read as passed. The owner's merge is left to `why_not_approved`.
    waiting = sorted({run.get('path', '?') for run in workflows if run.get('status') != 'completed'})
    if waiting and _contributed(pull):
        return f'Blocked: CI is still running on {where}: {", ".join(waiting)}. Wait for it.'
    if unproved:
        return (f'Blocked: kit-checks did not pass on {where}: it was skipped or never started, so nothing read '
                'the proof of its checks. Step 4 of "Merging, in a cloud session" (skill kit-opening-pull-requests) '
                'says how to start it.')
    if not any(run.get('conclusion') in PASSED for run in runs):
        return (f'Blocked: no check ran on {where}. A green CI is the go; without CI, merging '
                'waits for the user.')
    if suite is not None:
        return (f'Blocked: {suite} did not pass on {where} with each of its jobs, none skipped, and GitHub plays '
                'the checks of its author only there. '
                'Start it on the branch and wait for it, as step 3 of "Merging, in a cloud session" (skill '
                'kit-opening-pull-requests) says.')
    return None


@lru_cache(maxsize=None)
def _account(cwd: str) -> str:
    """The login of the account the session acts as."""
    return _api('user', cwd)['login'].lower()


def _declared(repository: str, path: str, cwd: str) -> dict:
    """The JSON object `path` holds on the default branch, empty when the file is not there."""
    try:
        answer = _api(f'{repository}/contents/{path}', cwd)
    except NotFound:
        return {}
    return json.loads(base64.b64decode(answer['content']))


def _contributed(pull: dict) -> bool:
    """Whether `pull` is in a repository of a personal account and was opened by another account than it."""
    owner = pull['base']['repo']['owner']
    return owner['type'] == 'User' and pull['user']['login'].lower() != owner['login'].lower()


def _changes_requested(reviews: list[dict]) -> bool:
    """Whether a request for changes stands: the last review of each person that says yes or no, since a
    comment changes neither."""
    verdicts = {review['user']['login']: review['state'] for review in reviews
                if review['state'] in ('APPROVED', 'CHANGES_REQUESTED', 'DISMISSED')}
    return 'CHANGES_REQUESTED' in verdicts.values()


def _protected(name: str) -> bool:
    return name != PACKAGE_VERSION and (name.startswith(GUARDED) or name in PROTECTED_FILES)


def lacking(repository: str, number: str, pull: dict, command: str, cwd: str) -> list[str]:
    """What keeps a contributor's pull request from merging without a question, nothing when all holds:
    the conditions of github.md, "A contributor's pull request"."""
    owner = pull['base']['repo']['owner']
    if owner['type'] != 'User' or _account(cwd) != owner['login'].lower():
        return ['this session does not act as the owner of the repository, a personal account']
    listed = _declared(repository, '.github/repository.json', cwd).get('trusted_contributors') or []
    if pull['user']['login'].lower() not in [login.lower() for login in listed]:
        return ['its author is not in `trusted_contributors` of .github/repository.json on the default branch']
    missing = []
    sha = pull['head']['sha']
    if (pull['head']['repo'] or {}).get('full_name') != pull['base']['repo']['full_name']:
        missing.append('the branch is not in the repository')
    # Only a merge that names the commit is refused by GitHub once a push has moved the branch.
    lone = LONE_MERGE.fullmatch(command.strip())
    if not lone or lone.group(4) != sha:
        missing.append('the merge is not the command of github.md, alone, with `-f sha=` the last commit')
    reviews = [*_pages(f'{repository}/pulls/{number}/reviews', cwd)]
    passed = [review['commit_id'] for review in reviews
              if review['state'] == 'COMMENTED' and review['user']['login'].lower() == owner['login'].lower()
              and any(line.strip() == PASSES for line in (review['body'] or '').splitlines())]
    if passed[-1:] != [sha]:
        missing.append('no passing review of the owner on the last commit')
    if _changes_requested(reviews):
        missing.append('a request for changes stands')
    workflow = _declared(repository, '.github/checks.json', cwd).get('full')
    if not workflow:
        missing.append('.github/checks.json on the default branch names no `full` workflow to play the tests')
    else:
        runs = _every(f'{repository}/commits/{sha}/check-runs', 'check_runs', cwd)
        workflows = _every(f'{repository}/actions/runs?head_sha={sha}', 'workflow_runs', cwd)
        if suite_lacking(workflow, runs, workflows):
            missing.append(f'GitHub did not play {workflow} on the last commit, or one of its jobs did not pass')
    files = [*_pages(f'{repository}/pulls/{number}/files', cwd)]
    if len(files) != pull['changed_files']:
        missing.append('not every changed file could be read')
    touched = sorted({name for changed in files
                      for name in (changed['filename'], changed.get('previous_filename', '')) if _protected(name)})
    if touched:
        missing.append(f'it touches {", ".join(touched[:3])}')
    return missing


def not_the_owners(repository: str, number: str, command: str, cwd: str) -> str | None:
    """Why the user is asked about pull request `number`, unless it is theirs, in a session of theirs, in a repository
    of theirs or of an organization, or a trusted contributor's that lacks nothing."""
    try:
        pull = _pull(repository, number, cwd)
        author, owner = pull['user']['login'], pull['base']['repo']['owner']
        # An organization opens no pull request: there, the account of the session stands for the owner.
        owners = {_account(cwd)} | ({owner['login'].lower()} if owner['type'] == 'User' else set())
        if owners == {author.lower()}:
            return None
    except (RuntimeError, OSError, subprocess.TimeoutExpired, ValueError, KeyError, TypeError, AttributeError) as error:
        return (f"Whether pull request {number} is the owner's could not be read ({error!r}): merge it only if you "
                'decided to.')
    asked = (f"Merging pull request {number} is yours to decide: it is {author}'s, and a session merges without a "
             "question only the owner's, or a trusted contributor's that lacks nothing, in the owner's session. "
             'Its CI is green.')
    try:
        missing = lacking(repository, number, pull, command, cwd)
    except (RuntimeError, OSError, subprocess.TimeoutExpired, ValueError, KeyError, TypeError, AttributeError) as error:
        return f'{asked} What it needs to merge unasked could not be read ({error!r}).'
    return f'{asked} Missing: {"; ".join(missing)}.' if missing else None


def _in_auto_mode(event: dict) -> bool:
    """Whether the call is one of the main conversation of a session in auto mode."""
    return event.get('permission_mode') == 'auto' and not event.get('agent_id')


def why_not_approved(event: dict, command: str, cwd: str) -> str | None:
    """Why the merge `command`, which `refusal` let through, is left to the permission mode; None when approved."""
    if not _in_auto_mode(event):
        return 'not the main conversation of a session in auto mode'
    if not event['tool_input'].keys() <= CALL_FIELDS:
        return 'the call holds more than a command'
    lone = LONE_MERGE.fullmatch(command.strip())
    if not lone:
        return 'the command is more than the merge as github.md writes it'
    _, repository, number, sha, _ = lone.groups()
    try:
        pull = _pull(repository, number, cwd)
        base, head = pull['base']['repo']['full_name'], pull['head']
        # The session's repository holds this guard. The shell may stand in another clone, and `kit-run-hook.py`
        # moves CLAUDE_PROJECT_DIR there when that clone has the package too.
        session = Path(__file__).resolve().parents[2]
        if base.lower() != _api(CURRENT, str(session))['full_name'].lower():
            return "the pull request is not in the session's repository"
        if head['sha'] != sha:
            return 'the commit it names is not the one whose checks were read'
        if (head['repo'] or {}).get('full_name') != base:
            return 'the pull request comes from a fork'
        # An external CI may report by a status, which is no check; without any, the state is `pending`.
        status = _api(f'{repository}/commits/{sha}/status', cwd)
        if status['total_count'] and status['state'] != 'success':
            return f'a commit status is {status["state"]}'
        # Between two jobs of a workflow, each check there is has completed.
        runs = _every(f'{repository}/actions/runs?head_sha={sha}', 'workflow_runs', cwd)
        if any(run['status'] != 'completed' for run in runs):
            return 'a workflow is still running'
        # A trusted contributor's files were judged already, the package's version aside (`lacking`).
        if not _contributed(pull):
            files = [*_pages(f'{repository}/pulls/{number}/files', cwd)]
            if len(files) != pull['changed_files']:
                return 'not every changed file could be read'
            for changed in files:
                if any(name.startswith(GUARDED)
                       for name in (changed['filename'], changed.get('previous_filename', ''))):
                    return f'the pull request touches {" or ".join(GUARDED)}'
        reviews = [*_pages(f'{repository}/pulls/{number}/reviews', cwd)]
        refused = _changes_requested(reviews)
    except (RuntimeError, OSError, subprocess.TimeoutExpired, ValueError, KeyError, TypeError, AttributeError) as error:
        return f'the pull request cannot be judged ({error!r})'
    return 'a request for changes stands' if refused else None


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-merge-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    guard, log_filter = _beside('kit-git-guard.py'), _beside('kit-log-filter.py')
    review = _beside('kit-review-guard.py')
    cwd = event.get('cwd') or os.getcwd()
    # Both readings, the command as written first: rewritten, it no longer shows that a text may be
    # run through a substitution.
    readings = dict.fromkeys((command, PROCESS_SUBSTITUTION.sub(AS_A_COMMAND, command)))
    found: list[tuple[str, str | None, str]] = []
    unclosed = False
    moves: set[str] = set()
    remote_moves: set[str] = set()
    for text, via in dict.fromkeys(pair for reading in readings for pair in guard.texts(reading)):
        pipelines = log_filter.pipelines(text, guard)
        if pipelines is None:
            unclosed = unclosed or crude_merge(text, guard, review)
            continue
        # What moves on the other machine sends no merge of this one elsewhere.
        (remote_moves if via == guard.REMOTE else moves).update(moves_of(text, guard))
        for stages in pipelines:
            for words, _ in stages:
                merge = merges(words, guard, review)
                if merge is not None:
                    found.append(merge)
                    if via == guard.REMOTE:
                        moves.add(via)
    if guard.REMOTE in moves:
        moves |= remote_moves
    answers = (graphql_merge(reading, Path(cwd), guard, review) for reading in readings)
    by_id = next((answer for answer in answers if answer is not None), None)
    if not found and by_id is None and not unclosed:
        return 0
    cloud = os.environ.get('CLAUDE_CODE_REMOTE') == 'true'
    decision = 'deny' if cloud else 'ask'
    if by_id is not None:
        reason = NO_GRAPHQL if cloud else ASK
        if by_id:
            reason += f' {by_id}, so it may merge one.'
    elif unclosed:
        reason = UNCLOSED if cloud else ASK
    else:
        # A merge the command names twice is judged once.
        reason = next(filter(None, (refusal(*merge, moves, cwd) for merge in dict.fromkeys(found))),
                      None) if cloud else ASK
        if reason is None:
            # An answer of the user to the question covers the whole command, each merge it names.
            asked = [why for repository, number, *_ in dict.fromkeys(found)
                     if (why := not_the_owners(repository, number, command, cwd))]
            if asked:
                decision, reason = 'ask', ' '.join(asked)
        if reason is None:
            left = why_not_approved(event, command, cwd)
            if not left:
                decision, reason = 'allow', APPROVED
            # `not_the_owners` read each of these pull requests: none of the reads below is a new one.
            elif _in_auto_mode(event) and any(_contributed(_pull(repository, number, cwd))
                                              for repository, number, *_ in found):
                decision, reason = 'ask', f'Merging this pull request is yours to decide: {left}.'
            else:
                print(f'kit-merge-guard: no approval, {left}.', file=sys.stderr)
                return 0
    print(json.dumps({'hookSpecificOutput': {
        'hookEventName': 'PreToolUse', 'permissionDecision': decision,
        'permissionDecisionReason': reason}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
