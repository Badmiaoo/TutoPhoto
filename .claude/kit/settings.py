"""Composes `.claude/settings.json`: the base settings of the package, those of the modules the
repository chose, then `.claude/settings.project.json`, the layer the repository owns.

    python3 .claude/kit/settings.py check
    python3 .claude/kit/settings.py compose

The layer only adds: `deny` and `ask` rules, hooks, plugins, and variables the package does not set.
Anything else is refused by its name, and so is a variable known to turn a guard aside, so that a
repository does not lose a guard of the package by mistake. It is no lock: a hook runs any command.
The installer composes the file with these functions. `compose` does it without an installation:
it writes `.claude/settings.json` and its line of the manifest, and nothing else. `check` writes
nothing and exits 1 where the file is not what the three compose, or where the layer is refused.
Both exit 2 where they cannot judge.
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import sys
from pathlib import Path

KIT = '.claude/kit'
MANIFEST = f'{KIT}/MANIFEST'
SETTINGS = '.claude/settings.json'
LAYER = '.claude/settings.project.json'
COMPOSE = f'python3 {KIT}/settings.py compose'
RULE_KINDS = ('deny', 'ask')
# The package sets none of these, and each is known to turn its guards aside: it takes a terminal for
# a cloud session, sends git or gh to another repository, has pre-commit or gitleaks pass over what
# they check, or has Claude Code leave the hooks out or wrap them.
GUARDED_VARIABLES = ('CLAUDE_CODE_REMOTE', 'CLAUDE_PROJECT_DIR',
                     'GH_HOST', 'GH_REPO', 'GIT_COMMON_DIR', 'GIT_DIR', 'GIT_WORK_TREE',
                     'GITLEAKS_CONFIG', 'GITLEAKS_CONFIG_TOML', 'SKIP',
                     'CLAUDE_CODE_SAFE_MODE', 'CLAUDE_CODE_SHELL_PREFIX', 'CLAUDE_CODE_SIMPLE')


class Refused(Exception):
    """The layer of a repository holds something it may not, or cannot be read."""


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def read_manifest(root: Path) -> tuple[list[str], dict[str, str]]:
    """The modules and the files (path to SHA-256) an earlier installation recorded in `root`."""
    path = root / MANIFEST
    if not path.is_file():
        return [], {}
    modules: list[str] = []
    files: dict[str, str] = {}
    for line in path.read_text(encoding='utf-8').splitlines():
        key, _, value = line.partition(' ')
        if key == 'modules':
            modules = [name for name in value.split(',') if name]
        elif key != 'version' and value:
            files[value.strip()] = key
    return modules, files


def compose(base: dict, fragments: list[dict]) -> dict:
    """The base settings with each module's permissions, hooks, variables and plugins added; any
    other key of a module, such as `statusLine`, is set as the module gives it."""
    result = copy.deepcopy(base)
    for fragment in fragments:
        for kind, rules in fragment.get('permissions', {}).items():
            target = result.setdefault('permissions', {}).setdefault(kind, [])
            target += [rule for rule in rules if rule not in target]
        for event, groups in fragment.get('hooks', {}).items():
            existing = result.setdefault('hooks', {}).setdefault(event, [])
            for group in groups:
                same = next((g for g in existing if g.get('matcher') == group.get('matcher')), None)
                if same is None:
                    existing.append(copy.deepcopy(group))
                else:
                    same['hooks'] += [hook for hook in group['hooks'] if hook not in same['hooks']]
        for key, value in fragment.items():
            if key in ('env', 'enabledPlugins'):
                result.setdefault(key, {}).update(value)
            elif key not in ('permissions', 'hooks'):
                result[key] = copy.deepcopy(value)
    return result


def read_layer(root: Path) -> dict:
    """The layer of the repository, empty where it has none."""
    try:
        layer = json.loads((root / LAYER).read_text(encoding='utf-8'))
    except FileNotFoundError:
        return {}
    except (OSError, ValueError) as error:
        raise Refused(f'{LAYER} cannot be read as JSON: {error}') from error
    if not isinstance(layer, dict):
        raise Refused(f'{LAYER} is not a JSON object')
    return layer


def _refused_permissions(value: object) -> list[str]:
    if not isinstance(value, dict):
        return ['`permissions` is not an object']
    refused = []
    for kind, rules in value.items():
        if kind not in RULE_KINDS:
            refused.append(f'`permissions.{kind}`: a layer adds `deny` and `ask` rules only')
        elif not isinstance(rules, list) or not all(isinstance(rule, str) for rule in rules):
            refused.append(f'`permissions.{kind}` is not a list of strings')
        else:
            refused += [f'`{rule}` in `permissions.{kind}`: a path that starts with `!` could reopen what the '
                        'package denies' for rule in rules if rule.partition('(')[2].lstrip().startswith('!')]
    return refused


def _refused_hooks(value: object) -> list[str]:
    if not isinstance(value, dict):
        return ['`hooks` is not an object']
    return [f'`hooks.{event}` is not a list of groups, each with its list `hooks`' for event, groups in value.items()
            if not isinstance(groups, list)
            or not all(isinstance(group, dict) and isinstance(group.get('hooks'), list)
                       and all(isinstance(hook, dict) for hook in group['hooks']) for group in groups)]


def _refused_env(value: object, package: dict) -> list[str]:
    if not isinstance(value, dict):
        return ['`env` is not an object']
    refused = []
    for name, content in value.items():
        if name in package:
            refused.append(f'`env.{name}`: the package sets it')
        elif name in GUARDED_VARIABLES:
            refused.append(f'`env.{name}`: it can turn the guards of the package aside')
        elif not isinstance(content, str):
            refused.append(f'`env.{name}` is not a string')
    return refused


def _refused_plugins(value: object, package: dict) -> list[str]:
    if not isinstance(value, dict):
        return ['`enabledPlugins` is not an object']
    refused = []
    for name, enabled in value.items():
        if name in package:
            refused.append(f'`enabledPlugins.{name}`: the package sets it')
        elif not isinstance(enabled, bool):
            refused.append(f'`enabledPlugins.{name}` is neither true nor false')
    return refused


def add_layer(package: dict, layer: dict) -> dict:
    """The settings of the package with the layer added after them. `Refused` names every key of
    the layer that is not an addition, not the first alone."""
    refused = []
    for key, value in layer.items():
        if key == 'permissions':
            refused += _refused_permissions(value)
        elif key == 'hooks':
            refused += _refused_hooks(value)
        elif key == 'env':
            refused += _refused_env(value, package.get('env', {}))
        elif key == 'enabledPlugins':
            refused += _refused_plugins(value, package.get('enabledPlugins', {}))
        else:
            refused.append(f'`{key}`: a layer holds `permissions`, `hooks`, `env` and `enabledPlugins` only')
    if refused:
        raise Refused(f'{LAYER} may only add to the settings of the package. Remove from it:\n'
                      + '\n'.join(f'  {line}' for line in refused))
    result = copy.deepcopy(package)
    for kind, rules in layer.get('permissions', {}).items():
        target = result.setdefault('permissions', {}).setdefault(kind, [])
        for rule in rules:
            if rule not in target:
                target.append(rule)
    for event, groups in layer.get('hooks', {}).items():
        # Groups of their own, even for a matcher the package has: its groups stay as they are.
        result.setdefault('hooks', {}).setdefault(event, []).extend(copy.deepcopy(groups))
    for key in ('env', 'enabledPlugins'):
        if layer.get(key):
            result.setdefault(key, {}).update(layer[key])
    return result


def render(package_root: Path, modules: list[str], repository: Path) -> bytes:
    """`.claude/settings.json` of `repository`, from the package in `package_root` and its own layer."""
    kit = package_root / KIT
    fragments = [json.loads(path.read_text(encoding='utf-8')) for path in
                 (kit / 'modules' / name / 'settings.json' for name in modules) if path.is_file()]
    base = json.loads((kit / 'settings.base.json').read_text(encoding='utf-8'))
    settings = add_layer(compose(base, fragments), read_layer(repository))
    return (json.dumps(settings, indent=2, ensure_ascii=False) + '\n').encode('utf-8')


def _check(root: Path) -> int:
    modules, _ = read_manifest(root)
    # Compared as JSON: a formatter may rewrite the file without changing a setting.
    expected = json.loads(render(root, modules, root))
    try:
        same = json.loads((root / SETTINGS).read_text(encoding='utf-8')) == expected
    except ValueError:
        same = False
    if same:
        print(f'{SETTINGS} is what the package and {LAYER} compose.')
        return 0
    if (root / MANIFEST).is_file():
        fix = f'Put what the repository adds in {LAYER}, run `{COMPOSE}` and commit the files it names.'
    else:
        fix = f'No installation is recorded here: {SETTINGS} must hold what {KIT}/settings.base.json holds.'
    print(f'{SETTINGS} is not what the package and {LAYER} compose. {fix}', file=sys.stderr)
    return 1


def _compose(root: Path) -> int:
    if not (root / MANIFEST).is_file():
        print(f'settings.py: no {MANIFEST} in {root}: the package was not installed there', file=sys.stderr)
        return 2
    modules, files = read_manifest(root)
    data = render(root, modules, root)
    path = root / SETTINGS
    current = path.read_bytes() if path.exists() else None
    recorded = files.get(SETTINGS)
    if current == data and recorded == digest(data):
        print(f'{SETTINGS}: already up to date.')
        return 0
    edited = current not in (None, data) and digest(current) != recorded
    path.write_bytes(data)
    # The manifest follows: an installation would else take the file for one edited by hand.
    lines = [line for line in (root / MANIFEST).read_text(encoding='utf-8').splitlines()
             if line.partition(' ')[2].strip() != SETTINGS]
    entries = sorted([*lines[2:], f'{digest(data)}  {SETTINGS}'], key=lambda line: line.partition('  ')[2])
    (root / MANIFEST).write_text('\n'.join([*lines[:2], *entries]) + '\n', encoding='utf-8')
    print(f'{SETTINGS}: composed{" (overwrites a local edit)" if edited else ""}. Commit it with {LAYER} '
          f'and {MANIFEST}.')
    print('The pull request that carries this change waits for the user\'s yes before its merge.')
    return 0


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(prog='settings.py', description='Compose or check .claude/settings.json.')
    parser.add_argument('action', choices=('check', 'compose'))
    action = parser.parse_args(argv).action
    root = Path(__file__).resolve().parents[2]
    try:
        return _check(root) if action == 'check' else _compose(root)
    except Refused as refused:
        print(f'settings.py: {refused}\nThen run `{COMPOSE}`.', file=sys.stderr)
        return 1
    except (OSError, ValueError) as error:
        print(f'settings.py: a file cannot be read or written: {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
