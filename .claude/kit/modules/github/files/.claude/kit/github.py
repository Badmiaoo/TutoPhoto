"""Compares the settings of a GitHub repository with the package's target, and sets them.

    python3 .claude/kit/github.py audit [<owner>/<repository>]
    python3 .claude/kit/github.py apply [<owner>/<repository>] [--go]

`audit` only reads. `apply` shows what it would set and sets it with `--go` only: it reads a setting,
writes it when it differs from the target, and reads it again. Without a name, the repository is the
one of the `origin` remote. The target is `.claude/kit/github-target.json`; what belongs to one
repository (its description, the checks its default branch requires, the people who have access) is
in `.github/repository.json` on its default branch.

GitHub does not offer every setting on every repository: what it declines for a plan or a visibility
is reported with its own message, and is not a failure. A file every repository of the package should
hold the same way, the hooks of `.pre-commit-config.yaml` and the rules of `renovate.json`, is compared
with the package's template: what it lacks is reported "by hand", and the run goes on to the end. The token comes from `GH_TOKEN`, else from
`GITHUB_TOKEN`, and is never printed; `GITHUB_API_URL` names another API than github.com's.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

TARGET_FILE = Path(__file__).resolve().parent / 'github-target.json'
PROJECT_FILE = '.github/repository.json'
KIT_WORKFLOW, KIT_CHECK = 'kit-checks.yml', 'kit-checks'
TRIES = 4
TRANSIENT = (429, 500, 502, 503, 504)
NO_ANSWER = 0
# What GitHub says when a plan or a visibility does not have a feature; the rest of a refusal is the token's.
NOT_OFFERED = re.compile(r'upgrade to|must be enabled|is not enabled|not available|not allowed for|not supported|'
                         r'advanced security|code security|secret protection', re.I)
MANIFESTS = ('package.json', 'pyproject.toml', 'requirements.txt', 'Pipfile', 'pom.xml', 'build.gradle',
             'build.gradle.kts', 'go.mod', 'Cargo.toml', 'Gemfile', 'composer.json', 'Dockerfile')
PINNED = re.compile(r'@[0-9a-f]{40}$')
ON_DEFAULT_BRANCH = {'ref_name': {'include': ['~DEFAULT_BRANCH'], 'exclude': []}}
OK, SET, UNAVAILABLE, REFUSED, MANUAL, FAILED = 'as targeted', 'to set', 'unavailable here', 'refused', 'by hand', 'failed'


def templates() -> Path | None:
    """The package's templates: beside this file once installed, higher up in the package's own repository."""
    for folder in Path(__file__).resolve().parents:
        if folder.name == 'kit' and (folder / 'templates' / 'renovate.json').is_file():
            return folder / 'templates'
    return None


def hook_ids(config: str) -> list[str]:
    return re.findall(r'^\s*- id:\s*([\w-]+)', config, re.M)


KIT_WORKFLOWS = ['.github/workflows/kit-*.yml']


def renovate_differences(config: Any, template: dict[str, Any], own: bool) -> list[str]:
    """What a Renovate file lacks of the package's template; what it adds of its own is left alone.
    In the package's own repository the rule that keeps Renovate off the package's workflows has no place."""
    if not isinstance(config, dict):
        return ['it is not a JSON object']
    found = []
    for key, value in template.items():
        if key == '$schema':
            continue
        if key == 'packageRules':
            for rule in value:
                kit = rule.get('matchFileNames') == KIT_WORKFLOWS
                if rule in (config.get(key) or []) or (own and kit):
                    continue
                found.append("the rule for the package's workflows" if kit
                             else f"the rule for {' and '.join(rule.get('matchUpdateTypes') or ['its own'])} updates")
        elif isinstance(value, dict):
            held = config.get(key)
            if not isinstance(held, dict) or any(held.get(name) != wanted for name, wanted in value.items()):
                found.append(key)
        elif isinstance(value, list):
            if any(item not in (config.get(key) or []) for item in value):
                found.append(key)
        elif config.get(key) != value:
            found.append(key)
    return found


class Stop(Exception):
    """An error that ends the run, with what to do."""


class GitHub:
    def __init__(self, api: str, token: str) -> None:
        self.api = api.rstrip('/')
        self.headers = {'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json',
                        'X-GitHub-Api-Version': '2022-11-28'}
        self.writes = 0
        self.needs = ''  # the permissions GitHub says the last refused call needs

    def call(self, method: str, path: str, body: Any = None) -> tuple[int, Any]:
        """The status and the decoded answer of one call; a transient failure is tried again."""
        data = None if body is None else json.dumps(body).encode('utf-8')
        headers = dict(self.headers, **({'Content-Type': 'application/json'} if data else {}))
        status, answer, wait = NO_ANSWER, None, 1.0
        # A POST creates: sent again after an answer that got lost, it would create twice.
        tries = 1 if method == 'POST' else TRIES
        for attempt in range(tries):
            request = urllib.request.Request(self.api + path, data=data, method=method, headers=headers)
            retry_after = None
            try:
                with urllib.request.urlopen(request, timeout=60) as response:
                    status, raw = response.status, response.read()
            except urllib.error.HTTPError as error:
                status, raw, retry_after = error.code, error.read(), error.headers.get('Retry-After')
                self.needs = error.headers.get('X-Accepted-GitHub-Permissions') or ''
            except (urllib.error.URLError, OSError) as error:
                status, raw = NO_ANSWER, json.dumps({'message': str(getattr(error, 'reason', error))}).encode()
            try:
                answer = json.loads(raw) if raw.strip() else None
            except ValueError:
                answer = {'message': ' '.join(raw.decode('utf-8', 'replace').split())[:200]}
            limited = status == 403 and 'rate limit' in message(answer).lower()
            if (status not in TRANSIENT + (NO_ANSWER,) and not limited) or attempt == tries - 1:
                break
            time.sleep(min(float(retry_after) if (retry_after or '').isdigit() else wait, 60.0))
            wait *= 2
        if method != 'GET' and 200 <= status < 300:
            self.writes += 1
        return status, answer

    def get(self, path: str) -> tuple[int, Any]:
        return self.call('GET', path)

    def every(self, path: str, key: str | None = None) -> tuple[int, Any]:
        """A list read to its last page: its status and its items, or the answer that stopped it."""
        items: list[Any] = []
        for page in range(1, 51):
            status, found = self.get(f'{path}{"&" if "?" in path else "?"}per_page=100&page={page}')
            rows = found.get(key) if key and isinstance(found, dict) else found
            if status != 200 or not isinstance(rows, list):
                return status, found
            items += rows
            if len(rows) < 100:
                break
        return 200, items


def uses_of(text: str) -> list[str]:
    """The actions and reusable workflows a workflow or an action names; a local one or an image is left out."""
    return [used for used in re.findall(r'^\s*-?\s*uses:\s*["\']?([^\s#"\']+)', text, re.M)
            if not used.startswith(('./', 'docker://'))]


def shown_as(value: Any) -> str:
    """A value as the report prints it."""
    if isinstance(value, dict):
        return ', '.join(f'{key} {shown_as(item)}' for key, item in value.items())
    if isinstance(value, (list, tuple)):
        return ', '.join(shown_as(item) for item in value) or 'none'
    return str(value)


def message(answer: Any) -> str:
    return str(answer.get('message') or '') if isinstance(answer, dict) else ''


def declined(status: int, answer: Any, needs: str = '') -> tuple[str, str]:
    """How a call GitHub did not take is reported: not offered here, refused to the token, or failed."""
    said = message(answer) or f'HTTP {status}'
    if status in (403, 429) and 'rate limit' in said.lower():
        return FAILED, f'GitHub\'s rate limit is reached ("{said}"): wait and run again'
    if status in (403, 404, 409, 422) and NOT_OFFERED.search(said):
        return UNAVAILABLE, f'GitHub answers "{said}"'
    if status in (401, 403):
        return REFUSED, f'the token is not allowed to (HTTP {status}: {said})' + (f'; it needs {needs}' if needs else '')
    return FAILED, f'HTTP {status}: {said}'


def refusal_of(answer: Any) -> str:
    """All GitHub says of a write it refused: its message and the errors beside it."""
    errors = (answer.get('errors') if isinstance(answer, dict) else None) or []
    return '; '.join(str(part) for part in [message(answer), *errors] if part)


def branch_ruleset(found: list[dict[str, Any]], name: str) -> dict[str, Any] | None:
    """The branch ruleset of that name in a list, whatever its case."""
    return next((r for r in found if (r.get('name') or '').lower() == name.lower() and r.get('target') == 'branch'), None)


def updates_differences(held: dict[str, Any], body: dict[str, Any]) -> list[str]:
    """How the ruleset of the branch's updates differs from the one to send; empty when it does not."""
    found = []
    if held.get('enforcement') != body['enforcement']:
        found.append(f'enforcement {held.get("enforcement")}')
    if (held.get('conditions') or {}).get('ref_name') != body['conditions']['ref_name']:
        found.append('it does not cover the default branch')
    rules = [rule.get('type') for rule in held.get('rules') or []]
    if rules != [rule['type'] for rule in body['rules']]:
        found.append(f'rules {", ".join(rules) or "none"}')
    actors = [{key: actor.get(key) for key in ('actor_type', 'actor_id', 'bypass_mode')}
              for actor in held.get('bypass_actors') or []]
    if len(actors) != len(body['bypass_actors']) or any(actor not in actors for actor in body['bypass_actors']):
        found.append('its bypass list differs')
    return found


class Audit:
    """One repository: what is read, what is set, and the lines of the report."""

    def __init__(self, gh: GitHub, name: str, target: dict[str, Any], go: bool) -> None:
        self.gh, self.name, self.target, self.go = gh, name, target, go
        self.base = f'/repos/{name}'
        self.lines: list[tuple[str, str]] = []
        status, repo = gh.get(self.base)
        if status != 200 or not isinstance(repo, dict):
            raise Stop(f'{name} cannot be read (HTTP {status}: {message(repo)}): check the name and the token')
        self.repo = repo
        self.owner = name.split('/')[0]
        self.branch = repo.get('default_branch') or 'main'
        self.root = self.listing('')
        self.github_dir = self.listing('.github')
        self.workflows = [f for f in self.listing('.github/workflows') if f.endswith(('.yml', '.yaml'))]
        self.project = self.project_file()
        self.setup: Any = None
        self.scans = False

    # ---- reading helpers ----

    def contents(self, path: str) -> Any:
        """What the repository holds at a path, None when there is nothing. A refused or failed read
        ends the run: taken for an absence, it would turn off what the files justify."""
        status, found = self.gh.get(f'{self.base}/contents/{path}'.rstrip('/'))
        if status == 404:
            return None
        if status != 200:
            raise Stop(f'{path or "the root"} of {self.name} cannot be read (HTTP {status}: {message(found)}): '
                       'the token must read the contents of the repository')
        return found

    def listing(self, path: str) -> list[str]:
        found = self.contents(path)
        return [item.get('name', '') for item in found] if isinstance(found, list) else []

    def text(self, path: str) -> str | None:
        found = self.contents(path)
        if not isinstance(found, dict):
            return None
        return base64.b64decode(found.get('content') or '').decode('utf-8', 'replace')

    def project_file(self) -> dict[str, Any]:
        text = self.text(PROJECT_FILE)
        if text is None:
            return {}
        try:
            found = json.loads(text)
        except ValueError as error:
            raise Stop(f'{PROJECT_FILE} of {self.name} is not valid JSON ({error}): fix it and run again') from error
        if not isinstance(found, dict):
            raise Stop(f'{PROJECT_FILE} of {self.name} must hold a JSON object')
        return found

    # ---- the report ----

    def say(self, state: str, text: str) -> None:
        self.lines.append((state, text))

    def setting(self, label: str, current: Any, wanted: Any, write: Any, shown: Any = None, again: Any = None) -> None:
        """One setting: as targeted, or written (with --go) and read again with `again`, which
        returns what GitHub holds after the write. Without `again`, GitHub applies the write later."""
        if current == wanted:
            self.say(OK, f'{label}: {shown if shown is not None else shown_as(wanted)}')
            return
        change = f'{label}: {shown_as(current)} -> {shown_as(wanted)}'
        if not self.go:
            self.say(SET, change)
            return
        status, answer = write()
        if 200 <= status < 300:
            held = again() if again else wanted
            if held == wanted:
                self.say(SET, f'{change}, set')
            else:
                self.say(FAILED, f'{label}: GitHub took the write and still answers {shown_as(held)}')
        else:
            state, why = declined(status, answer, self.gh.needs)
            self.say(state, f'{label}: {why}')

    def read(self, label: str, path: str, paged: bool = False, key: str | None = None) -> Any:
        """The answer of a read, or None once the reason it was declined is reported."""
        status, answer = self.gh.every(self.base + path, key) if paged else self.gh.get(self.base + path)
        if 200 <= status < 300:
            return answer if answer is not None else {}
        if status == 404:
            # The repository itself was read: what is missing is the setting, on this GitHub.
            self.say(UNAVAILABLE, f'{label}: this GitHub does not have it (HTTP 404)')
            return None
        state, why = declined(status, answer, self.gh.needs)
        self.say(state, f'{label}: {why}')
        return None

    def enabled(self, path: str) -> bool:
        return bool((self.gh.get(self.base + path)[1] or {}).get('enabled'))

    def held(self, path: str, keys: Any) -> dict[str, Any]:
        """What GitHub holds at a path, for the keys of a setting."""
        found = self.gh.get(self.base + path)[1]
        return {key: (found or {}).get(key) for key in keys}

    # ---- the settings ----

    def repository(self) -> None:
        wanted = dict(self.target['repository'])
        described = self.project.get('description')
        if described:
            wanted['description'] = described
        elif not self.repo.get('description'):
            self.say(MANUAL, f'description: none; add "description" to {PROJECT_FILE}')
        changes = {}
        for key, value in wanted.items():
            if key not in self.repo:
                self.say(REFUSED, f'{key}: GitHub does not show it to this token; it needs the administration of the repository')
            elif self.repo[key] != value:
                changes[key] = value
            else:
                self.say(OK, f'{key}: {value}')
        if not changes:
            return
        shown = ', '.join(f'{key}: {self.repo[key]} -> {value}' for key, value in changes.items())
        if not self.go:
            self.say(SET, shown)
            return
        status, answer = self.gh.call('PATCH', self.base, changes)
        if 200 <= status < 300:
            # The answer of the write is the repository as GitHub now holds it.
            kept = [key for key, value in changes.items() if not isinstance(answer, dict) or answer.get(key) != value]
            if kept:
                self.say(FAILED, f'{", ".join(kept)}: GitHub took the write and did not change it')
            else:
                self.say(SET, f'{shown}, set')
        else:
            state, why = declined(status, answer, self.gh.needs)
            self.say(state, f'{shown}: {why}')

    def secret_scanning(self) -> None:
        found = self.repo.get('security_and_analysis')
        keys = {'secret_scanning': 'secret_scanning', 'push_protection': 'secret_scanning_push_protection',
                'non_provider_patterns': 'secret_scanning_non_provider_patterns'}
        wanted = [api for name, api in keys.items() if self.target['security'].get(name)]
        if not isinstance(found, dict) or not any(key in found for key in wanted):
            if wanted:
                self.say(UNAVAILABLE, 'secret scanning: GitHub does not offer it on this repository')
            return
        for key in wanted:
            current = (found.get(key) or {}).get('status')
            if current is None:
                self.say(UNAVAILABLE, f'{key}: GitHub does not offer it on this repository')
                continue
            if key == 'secret_scanning_non_provider_patterns' and current != 'enabled' \
                    and (self.repo.get('owner') or {}).get('type') == 'User':
                # GitHub takes the write there and leaves the setting disabled: it comes with a paid product.
                self.say(UNAVAILABLE, f'{key}: GitHub offers it to organizations that have Secret Protection')
                continue
            self.setting(key, current, 'enabled',
                         lambda key=key: self.gh.call('PATCH', self.base, {'security_and_analysis': {key: {'status': 'enabled'}}}),
                         again=lambda key=key: ((self.gh.get(self.base)[1].get('security_and_analysis') or {}).get(key) or {}).get('status'))

    def dependabot(self) -> None:
        security = self.target['security']
        status, _ = self.gh.get(f'{self.base}/vulnerability-alerts')
        if status in (204, 404):
            wanted = bool(security['dependabot_alerts'])
            self.setting('Dependabot alerts', status == 204, wanted,
                         lambda: self.gh.call('PUT' if wanted else 'DELETE', f'{self.base}/vulnerability-alerts'),
                         again=lambda: self.gh.get(f'{self.base}/vulnerability-alerts')[0] == 204)
        else:
            self.say(*declined(status, None)[:1], f'Dependabot alerts: HTTP {status}')
        found = self.read('Dependabot security updates', '/automated-security-fixes')
        if found is not None:
            wanted = bool(security['dependabot_security_updates'])
            self.setting('Dependabot security updates', bool(found.get('enabled')), wanted,
                         lambda: self.gh.call('PUT' if wanted else 'DELETE', f'{self.base}/automated-security-fixes'),
                         again=lambda: self.enabled('/automated-security-fixes'))

    def reporting(self) -> None:
        if not self.target['security'].get('private_vulnerability_reporting'):
            return
        if self.repo.get('visibility') != 'public':
            self.say(UNAVAILABLE, 'private vulnerability reporting: GitHub offers it on public repositories only')
            return
        found = self.read('private vulnerability reporting', '/private-vulnerability-reporting')
        if found is not None:
            self.setting('private vulnerability reporting', bool(found.get('enabled')), True,
                         lambda: self.gh.call('PUT', f'{self.base}/private-vulnerability-reporting'),
                         again=lambda: self.enabled('/private-vulnerability-reporting'))

    def code_scanning_read(self) -> None:
        """Whether code scanning is offered here: its default setup runs on GitHub Actions, which
        must be on before it is configured, and stays on where it is."""
        self.setup = self.read('code scanning', '/code-scanning/default-setup') \
            if self.target['security'].get('code_scanning') else None
        self.scans = self.setup is not None

    def code_scanning(self) -> None:
        wanted = self.target['security'].get('code_scanning')
        if not wanted:
            return
        found = self.setup
        if found is None:
            return
        current = (found.get('state'), found.get('query_suite'))
        self.setting('code scanning default setup', current, ('configured', wanted['query_suite']),
                     lambda: self.gh.call('PATCH', f'{self.base}/code-scanning/default-setup',
                                          {'state': 'configured', 'query_suite': wanted['query_suite']}),
                     shown=f'configured, {wanted["query_suite"]} suite')

    def actions(self) -> None:
        target = self.target['actions']
        found = self.read('GitHub Actions', '/actions/permissions')
        if found is None:
            return
        # Pages and code scanning's default setup run on GitHub Actions even with no workflow file in the repository.
        used = bool(self.workflows) or bool(self.repo.get('has_pages')) or self.scans
        if target.get('disabled_without_workflow') and not used:
            self.setting('GitHub Actions (no workflow)', bool(found.get('enabled')), False,
                         lambda: self.gh.call('PUT', f'{self.base}/actions/permissions', {'enabled': False}), shown='disabled',
                         again=lambda: self.enabled('/actions/permissions'))
            return
        wanted = {'enabled': True, 'allowed_actions': 'selected', 'sha_pinning_required': bool(target['sha_pinning_required'])}
        loose = self.unpinned() if wanted['sha_pinning_required'] and not found.get('sha_pinning_required') else []
        if loose:
            # Required now, it would fail every workflow that names an action by a tag.
            one = len(loose) == 1
            self.say(MANUAL, f'pinned actions: {len(loose)} reference{"" if one else "s"} in .github/workflows '
                             f'{"is" if one else "are"} not pinned to a commit ({", ".join(loose[:3])}): '
                             f'pin {"it" if one else "them"} with a pull request, then run again')
            wanted['sha_pinning_required'] = False
        current = {key: found.get(key) for key in wanted}
        self.setting('GitHub Actions', current, wanted,
                     lambda: self.gh.call('PUT', f'{self.base}/actions/permissions', wanted),
                     again=lambda: self.held('/actions/permissions', wanted))
        allowed = target['allowed']
        selected = {'github_owned_allowed': bool(allowed['github_owned']), 'verified_allowed': bool(allowed['verified']),
                    'patterns_allowed': [f'{self.owner}/*'] if allowed.get('owner') else []}
        if found.get('allowed_actions') == 'selected' or self.go:
            status, now = self.gh.get(f'{self.base}/actions/permissions/selected-actions')
            current = {key: (now or {}).get(key) for key in selected} if status == 200 else None
        else:
            current = None
        self.setting('allowed actions', current, selected,
                     lambda: self.gh.call('PUT', f'{self.base}/actions/permissions/selected-actions', selected),
                     again=lambda: self.held('/actions/permissions/selected-actions', selected))
        found = self.read('workflow token', '/actions/permissions/workflow')
        if found is not None:
            wanted = {'default_workflow_permissions': target['default_workflow_permissions'],
                      'can_approve_pull_request_reviews': bool(target['can_approve_pull_requests'])}
            self.setting('workflow token', {key: found.get(key) for key in wanted}, wanted,
                         lambda: self.gh.call('PUT', f'{self.base}/actions/permissions/workflow', wanted),
                         again=lambda: self.held('/actions/permissions/workflow', wanted))
        if self.repo.get('visibility') == 'public':
            found = self.read('fork pull request approval', '/actions/permissions/fork-pr-contributor-approval')
            if found is not None:
                wanted = {'approval_policy': target['fork_pr_approval']}
                self.setting('fork pull request approval', {'approval_policy': found.get('approval_policy')}, wanted,
                             lambda: self.gh.call('PUT', f'{self.base}/actions/permissions/fork-pr-contributor-approval', wanted),
                             again=lambda: self.held('/actions/permissions/fork-pr-contributor-approval', wanted))
        found = self.read('artifact and log retention', '/actions/permissions/artifact-and-log-retention')
        if found is not None:
            wanted = {'days': int(target['retention_days'])}
            self.setting('artifact and log retention', {'days': found.get('days')}, wanted,
                         lambda: self.gh.call('PUT', f'{self.base}/actions/permissions/artifact-and-log-retention', wanted),
                         again=lambda: self.held('/actions/permissions/artifact-and-log-retention', wanted))

    def unpinned(self) -> list[str]:
        """The actions the workflows name by anything else than a commit, and the pinned ones that
        call another by a tag: required pinning refuses both. A local action or an image is not one."""
        found: list[str] = []
        seen: set[str] = set()
        for name in self.workflows:
            for used in uses_of(self.text(f'.github/workflows/{name}') or ''):
                if used in seen:
                    continue
                seen.add(used)
                if not PINNED.search(used):
                    found.append(used)
                    continue
                found += [f'{used.split("@")[0]} calls {inner}' for inner in self.inner_unpinned(used)]
        return found

    def inner_unpinned(self, used: str) -> list[str]:
        """What a pinned action, or a reusable workflow, names itself by anything else than a commit.
        One that cannot be read is taken as sound: only GitHub can tell, when the workflow runs."""
        name, _, ref = used.partition('@')
        parts = name.split('/')
        if len(parts) < 2:
            return []
        inside = '/'.join(parts[2:])
        files = [inside] if inside.endswith(('.yml', '.yaml')) else [f'{inside}/action.yml'.lstrip('/'), f'{inside}/action.yaml'.lstrip('/')]
        for file in files:
            status, held = self.gh.get(f'/repos/{parts[0]}/{parts[1]}/contents/{file}?ref={ref}')
            if status == 200 and isinstance(held, dict):
                text = base64.b64decode(held.get('content') or '').decode('utf-8', 'replace')
                return [inner for inner in uses_of(text) if not PINNED.search(inner)]
        return []

    def releases(self) -> None:
        if not self.target['releases'].get('immutable'):
            return
        found = self.read('immutable releases', '/immutable-releases')
        if found is not None:
            self.setting('immutable releases', bool(found.get('enabled')), True,
                         lambda: self.gh.call('PUT', f'{self.base}/immutable-releases'),
                         again=lambda: self.enabled('/immutable-releases'))

    def pages(self) -> None:
        if not self.repo.get('has_pages') or not self.target['pages'].get('deploy_from_default_branch_only'):
            return
        site = self.read('Pages', '/pages')
        if site is None:
            return
        source = (site.get('source') or {}).get('branch')
        if site.get('build_type') == 'legacy' and source and source != self.branch:
            self.say(MANUAL, f'Pages is built from the branch {source}: move its source to {self.branch}, then run again')
            return
        policies = self.read('Pages deployment branches', '/environments/github-pages/deployment-branch-policies',
                             paged=True, key='branch_policies')
        if policies is None:
            return
        names = sorted(policy.get('name') for policy in policies)
        if names == [self.branch]:
            self.say(OK, f'Pages deploys from {self.branch} only')
            return
        if not self.go:
            self.say(SET, f'Pages deployment branches: {", ".join(names) or "any"} -> {self.branch}')
            return
        failures = []
        if self.branch not in names:
            status, answer = self.gh.call('POST', f'{self.base}/environments/github-pages/deployment-branch-policies',
                                          {'name': self.branch, 'type': 'branch'})
            if not 200 <= status < 300:
                failures.append(declined(status, answer, self.gh.needs))
        for policy in policies:
            if policy.get('name') != self.branch and not failures:
                status, answer = self.gh.call('DELETE', f'{self.base}/environments/github-pages/deployment-branch-policies/{policy.get("id")}')
                if not 200 <= status < 300:
                    failures.append(declined(status, answer, self.gh.needs))
        if failures:
            self.say(failures[0][0], f'Pages deployment branches: {failures[0][1]}')
        else:
            self.say(SET, f'Pages deployment branches: {", ".join(names) or "any"} -> {self.branch}, set')

    def ruleset(self) -> None:
        """The rulesets of the default branch: the target's rules, and who may update it."""
        main, updates = self.target['ruleset']['name'], self.target['updates_ruleset']['name']
        # An organization has no owner account to name; with no collaborator, nobody else is to be kept out.
        owner_only = bool(self.project.get('collaborators')) and (self.repo.get('owner') or {}).get('type') == 'User'
        label = f'rulesets {main} and {updates}' if owner_only else f'ruleset {main}'
        found = self.read(label, '/rulesets?includes_parents=false', paged=True)
        if found is None:
            return
        self.main_ruleset(found)
        if owner_only:
            self.updates_ruleset(found)

    def main_ruleset(self, found: list[dict[str, Any]]) -> None:
        target = self.target['ruleset']
        managed: list[dict[str, Any]] = []
        if target.get('deletion'):
            managed.append({'type': 'deletion'})
        if target.get('non_fast_forward'):
            managed.append({'type': 'non_fast_forward'})
        if target.get('pull_request'):
            managed.append({'type': 'pull_request', 'parameters': target['pull_request']})
        checks = list(self.project.get('required_checks') or [])
        # The package's own check is required wherever its workflow is: a repository cannot forget it.
        if KIT_WORKFLOW in self.workflows and KIT_CHECK not in checks:
            checks.append(KIT_CHECK)
        # Strict: the branch holds the default branch before the merge, so that what is merged is what the checks judged.
        strict = bool(target.get('strict_required_status_checks_policy'))
        if checks:
            managed.append({'type': 'required_status_checks', 'parameters': {
                'strict_required_status_checks_policy': strict,
                'required_status_checks': [{'context': check} for check in checks]}})
        existing = branch_ruleset(found, target['name'])
        body = {'name': target['name'], 'target': 'branch', 'enforcement': 'active',
                'conditions': ON_DEFAULT_BRANCH, 'rules': managed}
        if existing is None:
            self.setting(f'ruleset {target["name"]}', 'none', 'active on the default branch',
                         lambda: self.gh.call('POST', f'{self.base}/rulesets', body))
            return
        status, full = self.gh.get(f'{self.base}/rulesets/{existing.get("id")}')
        if status != 200 or not isinstance(full, dict):
            self.say(*declined(status, full))
            return
        now = full.get('rules') or []
        wanted = list(managed)
        required = next((rule for rule in now if rule.get('type') == 'required_status_checks'), None)
        if required and checks:
            # A check bound to the app that reports it stays bound to it.
            bound = {check.get('context'): check for check in (required.get('parameters') or {}).get('required_status_checks') or []}
            wanted[-1]['parameters']['required_status_checks'] = [bound.get(check, {'context': check}) for check in checks]
        if required and not checks:
            # Checks the repository requires and has not declared yet are not removed behind its back.
            self.say(MANUAL, f'ruleset {full.get("name")}: it requires checks that {PROJECT_FILE} does not declare; '
                             'add them to "required_checks", or remove them from the ruleset')
            wanted.append(required)
        differences = []
        if full.get('enforcement') != 'active':
            differences.append(f'enforcement {full.get("enforcement")}')
        if full.get('bypass_actors'):
            differences.append('someone can bypass it')
        if (full.get('conditions') or {}).get('ref_name') != body['conditions']['ref_name']:
            differences.append('it does not cover the default branch')
        for rule in wanted:
            held = next((r for r in now if r.get('type') == rule['type']), None)
            if held is None:
                differences.append(f'{rule["type"]} missing')
            elif rule['type'] == 'required_status_checks':
                parameters = held.get('parameters') or {}
                names = sorted(check.get('context') for check in parameters.get('required_status_checks') or [])
                if required is not rule and (names != sorted(checks)
                                             or parameters.get('strict_required_status_checks_policy') is not strict):
                    differences.append('required_status_checks differs')
            elif not covers(held.get('parameters'), rule.get('parameters')):
                differences.append(f'{rule["type"]} differs')
        # The ruleset is the target's: a rule the target does not name goes.
        differences += [f'{rule.get("type")} is not in the target' for rule in now
                        if rule.get('type') not in {r['type'] for r in wanted}]
        if not differences:
            self.say(OK, f'ruleset {full.get("name")}: active on the default branch')
            return
        body = dict(body, name=full.get('name'), rules=wanted, bypass_actors=[])
        self.setting(f'ruleset {full.get("name")}', ', '.join(differences), 'as targeted',
                     lambda: self.gh.call('PUT', f'{self.base}/rulesets/{existing.get("id")}', body))

    def ruleset_at(self, label: str, path: str) -> dict[str, Any] | None:
        """A ruleset read whole, or None once the reason it was not is reported."""
        status, found = self.gh.get(path)
        if status == 200 and isinstance(found, dict):
            return found
        state, why = declined(status, found, self.gh.needs)
        self.say(state, f'{label}: {why}')
        return None

    def updates_ruleset(self, found: list[dict[str, Any]]) -> None:
        """Only the owner, and Renovate where it is used, update the default branch, through a pull request."""
        target = self.target['updates_ruleset']
        label = f'ruleset {target["name"]}'
        owner = {'actor_type': 'User', 'actor_id': self.repo['owner']['id'], 'bypass_mode': target['bypass_mode']}
        actors = [owner]
        if 'renovate.json' in self.root or 'renovate.json' in self.github_dir:
            actors.append({'actor_type': 'Integration', 'actor_id': target['renovate_app_id'],
                           'bypass_mode': target['bypass_mode']})
        body = {'name': target['name'], 'target': 'branch', 'enforcement': 'active',
                'conditions': ON_DEFAULT_BRANCH, 'rules': [{'type': 'update'}], 'bypass_actors': actors}
        existing = branch_ruleset(found, target['name'])
        method, path, full = 'POST', f'{self.base}/rulesets', None
        change = f'{label}: none -> active on the default branch'
        if existing is not None:
            method, path = 'PUT', f'{path}/{existing.get("id")}'
            full = self.ruleset_at(label, path)
            if full is None:
                return
            # GitHub returns the list to a token with write access to the ruleset only: absent is not empty.
            if 'bypass_actors' not in full:
                self.say(REFUSED, f'{label}: GitHub does not show who can bypass it to this token; '
                                  'it needs the administration of the repository')
                return
            differences = updates_differences(full, body)
            if not differences:
                self.say(OK, f'{label}: active on the default branch')
                return
            change = f'{label}: {", ".join(differences)} -> as targeted'
        if not self.go:
            self.say(SET, change)
            return
        status, answer = self.gh.call(method, path, body)
        by_hand = ''
        if status == 422 and len(actors) > 1:
            # GitHub refuses an app that has no access to the repository: the branch is closed to the others without it.
            by_hand = (f'{label}: Renovate cannot bypass it (GitHub answers "{refusal_of(answer)}"): '
                       'give the Renovate app access to the repository, then run again')
            body = dict(body, bypass_actors=[owner])
            if full is not None and not updates_differences(full, body):
                self.say(MANUAL, by_hand)
                return
            status, answer = self.gh.call(method, path, body)
        if not 200 <= status < 300:
            state, why = declined(status, answer, self.gh.needs)
            self.say(state, f'{label}: {why}')
            return
        held = self.ruleset_at(label, path if method == 'PUT' else f'{path}/{(answer or {}).get("id")}')
        if held is None:
            return
        left = updates_differences(held, body)
        if left:
            self.say(FAILED, f'{label}: GitHub took the write and still answers {", ".join(left)}')
            return
        self.say(SET, f'{change}, set' + (' with the owner alone' if by_hand else ''))
        if by_hand:
            self.say(MANUAL, by_hand)

    def access(self) -> None:
        people = self.read('collaborators', '/collaborators?affiliation=direct', paged=True)
        if people is None:
            return
        now = sorted(p.get('login', '').lower() for p in people if p.get('login', '').lower() != self.owner.lower())
        declared = sorted(login.lower() for login in self.project.get('collaborators') or [])
        if now == declared:
            self.say(OK, f'collaborators: {len(now)} declared')
        else:
            self.say(MANUAL, f'collaborators: {len(now)} on GitHub, {len(declared)} declared in {PROJECT_FILE}: '
                             'declare them or remove the access')
        for hook in self.read('webhooks', '/hooks', paged=True) or []:
            config = hook.get('config') or {}
            if config.get('insecure_ssl') not in (0, '0') or not config.get('secret'):
                self.say(MANUAL, 'a webhook has no secret or does not check its certificate: fix it or delete it')
        for key in self.read('deploy keys', '/keys', paged=True) or []:
            if not key.get('read_only'):
                self.say(MANUAL, 'a deploy key can write: make it read-only or delete it')

    def labels(self) -> None:
        """The labels a maintaining session sorts the issues with: those missing are created, and
        the repository's other labels are its own."""
        wanted = self.target.get('labels') or {}
        found = self.read('labels', '/labels', paged=True) if wanted else None
        if found is None:
            return
        held = {str(label.get('name')).lower() for label in found}
        missing = [name for name in wanted if name.lower() not in held]
        if not missing:
            self.say(OK, f'labels: the {len(wanted)} of the package')
        for name in missing:
            path = f'{self.base}/labels'
            self.setting(f'label {name}', 'absent', 'present',
                         lambda name=name: self.gh.call('POST', path, {'name': name, 'description': wanted[name]}),
                         again=lambda name=name: 'present' if self.gh.get(f'{path}/{name}')[0] == 200 else 'absent')

    def files(self) -> None:
        target = self.target['files']
        if target.get('SECURITY.md'):
            present = 'SECURITY.md' in self.root or 'SECURITY.md' in self.github_dir or 'SECURITY.md' in self.listing('docs')
            self.say(OK if present else MANUAL, 'SECURITY.md' + ('' if present else ': missing; add it with a pull request'))
        wanted = target.get('LICENSE')
        if wanted:
            spdx = (self.repo.get('license') or {}).get('spdx_id')
            self.say(OK if spdx == wanted else MANUAL,
                     f'license: {spdx}' if spdx == wanted else f'license: {spdx or "none"}, the target is {wanted}; add it with a pull request')
        kit = templates()
        if target.get('gitleaks_pre_commit'):
            config = self.text('.pre-commit-config.yaml') if '.pre-commit-config.yaml' in self.root else None
            wanted = hook_ids((kit / 'pre-commit-config.yaml').read_text(encoding='utf-8')) if kit else ['gitleaks']
            missing = [hook for hook in wanted if hook not in hook_ids(config or '')]
            if config is None:
                self.say(MANUAL, "pre-commit hooks: no .pre-commit-config.yaml; add the package's with a pull request")
            elif missing:
                self.say(MANUAL, f"pre-commit hooks: {len(missing)} of the package's {'is' if len(missing) == 1 else 'are'} missing "
                                 f"({', '.join(missing)}); add {'it' if len(missing) == 1 else 'them'} with a pull request")
            else:
                self.say(OK, "pre-commit hooks: those of the package")
        if target.get('renovate'):
            file = 'renovate.json' if 'renovate.json' in self.root else '.github/renovate.json' if 'renovate.json' in self.github_dir else None
            other = any(name in self.root for name in ('renovate.json5', '.renovaterc', '.renovaterc.json')) or 'renovate.json5' in self.github_dir
            if file and kit:
                try:
                    config = json.loads(self.text(file) or '')
                except ValueError:
                    config = None
                template = json.loads((kit / 'renovate.json').read_text(encoding='utf-8'))
                lacks = renovate_differences(config, template, own='.claude-kit-source' in self.root)
                self.say(MANUAL if lacks else OK, f"Renovate: {file} differs from the package's template ({', '.join(lacks)}); align it with a pull request"
                         if lacks else "Renovate: as the package's template")
            elif file or other:
                self.say(OK, 'Renovate')
            elif any(name in self.root for name in MANIFESTS):
                self.say(MANUAL, 'Renovate: dependencies are declared and no Renovate file; add it with a pull request')

    def run(self) -> None:
        if self.repo.get('archived'):
            self.say(UNAVAILABLE, 'the repository is archived: GitHub does not let its settings change')
            return
        for step in (self.repository, self.secret_scanning, self.dependabot, self.reporting, self.code_scanning_read,
                     self.actions, self.code_scanning, self.releases, self.pages, self.ruleset, self.access, self.labels,
                     self.files):
            step()


def covers(now: Any, wanted: Any) -> bool:
    """Whether what GitHub holds says everything the target says; what GitHub adds is left alone."""
    if isinstance(wanted, dict):
        return isinstance(now, dict) and all(covers(now.get(key), value) for key, value in wanted.items())
    if isinstance(wanted, list):
        return isinstance(now, list) and all(any(covers(item, value) for item in now) for value in wanted) \
            and (not wanted or not isinstance(wanted[0], str) or sorted(now) == sorted(wanted))
    return now == wanted


def repository_of_origin() -> str:
    found = subprocess.run(['git', 'remote', 'get-url', 'origin'], capture_output=True, text=True, check=False)
    match = re.search(r'[:/]([^/:]+)/([^/]+?)(?:\.git)?/?$', found.stdout.strip())
    if found.returncode != 0 or not match:
        raise Stop('no repository named, and no "origin" remote to read it from: give <owner>/<repository>')
    return f'{match.group(1)}/{match.group(2)}'


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(prog='github.py', description='Audit or apply the GitHub settings of a repository.')
    parser.add_argument('command', choices=['audit', 'apply'])
    parser.add_argument('repository', nargs='?', help='<owner>/<repository>; the origin remote by default')
    parser.add_argument('--go', action='store_true', help='apply: write the settings that differ')
    # Intermixed: `apply --go <owner>/<repository>` reads the same as `apply <owner>/<repository> --go`.
    args = parser.parse_intermixed_args(argv)
    try:
        if args.go and args.command != 'apply':
            raise Stop('--go goes with apply')
        token = os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN')
        if not token:
            raise Stop('no token: set GH_TOKEN, with the administration of the repository to apply')
        try:
            target = json.loads(TARGET_FILE.read_text(encoding='utf-8'))
        except (OSError, ValueError) as error:
            raise Stop(f'{TARGET_FILE.name} cannot be read ({error})') from error
        name = args.repository or repository_of_origin()
        if not re.fullmatch(r'[\w.-]+/[\w.-]+', name):
            raise Stop(f'"{name}" is not <owner>/<repository>')
        gh = GitHub(os.environ.get('GITHUB_API_URL', 'https://api.github.com'), token)
        audit = Audit(gh, name, target, go=args.go)
        audit.run()
    except Stop as error:
        print(f'github.py: {error}', file=sys.stderr)
        return 2
    print(f'{name} ({audit.repo.get("visibility")}), default branch {audit.branch}')
    width = max(len(state) for state, _ in audit.lines)
    for state, text in audit.lines:
        print(f'  {state:<{width}}  {text}')
    counts = {state: sum(1 for s, _ in audit.lines if s == state) for state in (OK, SET, UNAVAILABLE, MANUAL, REFUSED, FAILED)}
    print('Summary: ' + ', '.join(f'{count} {state}' for state, count in counts.items() if count)
          + (f'; {gh.writes} written' if args.go else '; nothing written'))
    if counts[REFUSED] or counts[FAILED]:
        return 2
    remaining = counts[MANUAL] + (0 if args.go else counts[SET])
    return 1 if remaining else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
