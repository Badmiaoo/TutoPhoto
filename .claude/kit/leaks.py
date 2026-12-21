"""Refuses what a pull request should not carry. About a person: an e-mail address, a phone number,
a link to a private resource, a local path that shows a user name. And a secret: a private key, a
key or a token of a known format, a password or a secret written in clear.

    python3 .claude/kit/leaks.py --commits <base>..<head> | all
    python3 .claude/kit/leaks.py --tree
    python3 .claude/kit/leaks.py --pull-request <the JSON file of the GitHub event>
    python3 .claude/kit/leaks.py --text <a file that is not in git>

`--commits` reads what each commit of the range adds, its message, and the name and the address of
its author and of its committer: what a commit adds and a later one removes stays in the history.
A merge is read too: what its resolution wrote, which neither parent has. A path is read in the
commit that introduces it, by adding its file or by renaming one to it. `all` is the whole history
of the current branch. `--tree` reads the path and the text of every file git tracks.
`--pull-request` reads the title and the description, which are not in git. `--text` reads a file
that is not in git either, such as the description a session is about to write: no job reads a
draft. They can be given together. gitleaks, in the same job, looks for secrets with its own rules: a password written in
clear, which it does not know, is read here.

A file is read when it is a text: one with no null byte, in the tree and in a commit alike. An
image, an archive or a PDF is not, whatever git prints for it; a text an attribute of the
repository calls binary is. The history is read with git 2.41 or later.

An address is accepted when it is a "noreply" one, or belongs to a domain reserved for examples or
to one that leads nowhere outside a machine (`.local`, `.localhost`). A file that locks the versions
of dependencies, such as `package-lock.json`, is not read: it carries the addresses of their authors,
and nobody writes it by hand.
Anything else that must stay is written, one per line, in `.github/leaks-allowed.txt`. What a
commit already published carries cannot be taken back: `.github/leaks-known.txt` lists it, one line
per commit, place (`identity`, `message` or `added`) and kind, and the check passes over it.

A finding is reported by its place and its kind, never by its text: the log of a run can be public.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ALLOWED_FILE = '.github/leaks-allowed.txt'
KNOWN_FILE = '.github/leaks-known.txt'
PLACES = ('identity', 'message', 'added')
EMAIL_KIND = 'e-mail address'
# A GitHub "noreply" address chosen before 18 July 2017 has no number before the login.
ALLOWED_EMAIL = re.compile(
    r'^(noreply@anthropic\.com|noreply@github\.com|([0-9]+\+)?[A-Za-z0-9-]+(\[bot\])?@users\.noreply\.github\.com'
    r'|[^@]+@(example\.(com|org|net)|localhost|[^@]+\.(invalid|example|test|local|localhost)))$',
    re.IGNORECASE,
)
# An address starts where its run of characters does: tried from each position of a long run with no
# `@`, such as a line of a data file, the pattern read the rest of the run each time, in a time that
# grows with the square of its length. It finds the same addresses.
EMAIL = re.compile(r'(?<![A-Za-z0-9._%+\[\]-])[A-Za-z0-9._%+\[\]-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
PATTERNS = [
    # The header of a PGP private key block is one too.
    ('private key', re.compile(r'-----BEGIN [A-Z0-9 ]*PRIVATE KEY( BLOCK)?-----')),
    ('GitHub token', re.compile(r'\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b')),
    ('AWS key', re.compile(r'\b(AKIA|ASIA)[0-9A-Z]{16}\b')),
    ('Google key', re.compile(r'\bAIza[0-9A-Za-z_-]{35}\b')),
    ('Slack token', re.compile(r'\bxox[abposr]-[A-Za-z0-9-]{10,}\b')),
    ('Anthropic or OpenAI key', re.compile(r'\bsk-(ant-|proj-)?[A-Za-z0-9_-]{20,}\b')),
    ('Stripe key', re.compile(r'\b(sk|rk)_live_[0-9A-Za-z]{20,}\b')),
    ('JSON web token', re.compile(r'\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b')),
    # The name of what is assigned, then a value of eight characters or more between quotes.
    ('secret written in clear', re.compile(
        r'(?i)\b(password|passwd|pwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token|mot[_ ]de[_ ]passe)'
        r'\s*[:=]\s*["\'][^"\'\s]{8,}["\']')),
    ('phone number', re.compile(r'(?<![\w.+-])(?:\+33[\s.]?|0)[1-9](?:[\s.-]?\d{2}){4}(?![\w-])')),
    ('phone number', re.compile(r'(?<![\w.])\+\d{1,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4}(?![\w.])')),
    # The identifier of a Claude session written alone, without its address, is a link to it.
    ('link to a private resource', re.compile(
        r'https?://(claude\.ai/(artifact|chat|project|share)/|claude\.ai/code/(session_|artifact/)'
        r'|docs\.google\.com/|drive\.google\.com/'
        r'|(www\.)?dropbox\.com/(s|sh|scl)/|([\w-]+\.)?notion\.(so|site)/)\S*'
        r'|\bsession_[A-Za-z0-9]{10,}')),
    ('local path with a user name', re.compile(
        r'(?:/Users/|/home/(?!user\b|runner\b)|[A-Za-z]:\\Users\\)[A-Za-z0-9._-]+')),
]
# `@@ -a,b +c,d @@` for a commit with one parent, `@@@ -a,b -c,d +e,f @@@` for a merge of two: one `@` more
# than the commit has parents, and as many columns of marks before each row.
HUNK = re.compile(r'^(@@+) [^@]*?\+(\d+)(?:,\d+)? \1')
# Written by a package manager from what the dependencies declare about themselves.
LOCK_FILES = {'package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lock', 'composer.lock',
              'Gemfile.lock', 'Cargo.lock', 'poetry.lock', 'uv.lock', 'Pipfile.lock', 'go.sum'}


def is_lock(path: str) -> bool:
    return path.rsplit('/', 1)[-1] in LOCK_FILES


class Stop(Exception):
    """An error that ends the run, with what to do."""


def git(*args: str) -> str:
    done = subprocess.run(['git', *args], capture_output=True, check=False)
    if done.returncode != 0:
        # The command, not an option given before it.
        command = next((arg for arg in args if not arg.startswith('-') and '=' not in arg), args[0])
        raise Stop(f'git {command} failed: {done.stderr.decode("utf-8", "replace").strip()}')
    return done.stdout.decode('utf-8', 'replace')


def allowed_texts(root: Path) -> set[str]:
    file = root / ALLOWED_FILE
    if not file.is_file():
        return set()
    lines = file.read_text(encoding='utf-8').splitlines()
    return {line.strip() for line in lines if line.strip() and not line.lstrip().startswith('#')}


def kinds(text: str, allowed: set[str]) -> list[str]:
    """The kinds of what a text should not carry, each once, in the order they are found."""
    found: list[str] = []
    for match in EMAIL.finditer(text):
        if not ALLOWED_EMAIL.match(match.group(0)) and match.group(0) not in allowed and EMAIL_KIND not in found:
            found.append(EMAIL_KIND)
    for kind, pattern in PATTERNS:
        if kind not in found and any(match.group(0) not in allowed for match in pattern.finditer(text)):
            found.append(kind)
    return found


def known_history(root: Path) -> set[tuple[str, str, str]]:
    """What published commits carry and the repository accepts: (commit, place, kind)."""
    file = root / KNOWN_FILE
    known: set[tuple[str, str, str]] = set()
    if not file.is_file():
        return known
    for number, line in enumerate(file.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        parts = line.split(None, 2)
        if len(parts) != 3 or not re.fullmatch(r'[0-9a-f]{40}', parts[0]) or parts[1] not in PLACES:
            raise Stop(f'{KNOWN_FILE}, line {number}: expected "<the 40 characters of a commit> '
                       f'<{" | ".join(PLACES)}> <kind>"')
        known.add((parts[0], parts[1], parts[2].strip()))
    return known


def diff_path(text: str, prefix: str = 'b/') -> str:
    """The path a row of a patch names (`+++ b/...`, `rename to ...`): git adds a tab after a path with a
    space, and quotes a path with a character it escapes even when told not to escape the others."""
    text = text.removesuffix('\t')
    if len(text) > 1 and text.startswith('"') and text.endswith('"'):
        text = text[1:-1]
    return text.removeprefix(prefix)


def header_path(row: str) -> str:
    """The path of `diff --git a/P b/P` when both sides name the same file, or of `diff --cc P` for a
    merge: the only row that names a file git prints no `+++` for, a binary one or an empty one."""
    if not row.startswith('diff --git '):
        return diff_path(row.split(' ', 2)[2], '') if row.count(' ') >= 2 else ''
    sides = row[len('diff --git '):]
    half = len(sides) // 2
    if len(sides) % 2 == 0 or sides[half] != ' ':
        return ''
    left, right = sides[:half], sides[half + 1:]
    for quote in ('', '"'):
        if left.startswith(quote + 'a/') and right.startswith(quote + 'b/') and left[len(quote) + 2:] == right[len(quote) + 2:]:
            return diff_path(right)
    return ''


def texts_of(blobs: set[str]) -> dict[str, str | None]:
    """What a reader sees of each object git stores, None for one that is not a text, in one call."""
    order = sorted(blobs)
    if not order:
        return {}
    batch = subprocess.run(['git', 'cat-file', '--batch'], input=''.join(f'{blob}\n' for blob in order).encode(),
                           capture_output=True, check=False)
    if batch.returncode != 0:
        raise Stop(f'git cat-file failed: {batch.stderr.decode("utf-8", "replace").strip()}')
    data, at, texts = batch.stdout, 0, {}
    for blob in order:
        end = data.index(b'\n', at)
        head = data[at:end].split()
        if len(head) != 3 or head[1] != b'blob':
            raise Stop(f'git does not have the object {blob[:10]}, so a file of the history is not read; '
                       'fetch the whole history and run again')
        size = int(head[2])
        texts[blob], at = text_of(data[end + 1:end + 1 + size]), end + 1 + size + 1
    return texts


def of_commits(revisions: str, allowed: set[str], known: set[tuple[str, str, str]]) -> list[str]:
    # Each finding with the object it was read in, for a line of a file: whether that object is a text
    # is known at the end, in one call for all of them.
    findings: list[tuple[str, str]] = []
    revision = 'HEAD' if revisions == 'all' else revisions

    def found(commit: str, place: str, where: str, kind: str, blob: str = '') -> None:
        if (commit, place, kind) not in known:
            findings.append((f'commit {commit[:10]}, {where}: {kind}', blob))

    # Nothing the repository or whoever runs this has configured may change what git prints, or the
    # check reads less without saying so. A path is printed as it is, not escaped: an escaped path is
    # not recognised, and nothing of its file is read. The first commit is compared with an empty
    # tree. The attributes are read from an empty tree: a text file an attribute calls binary is
    # printed as a text.
    fixed = ('-c', 'core.quotePath=false', '-c', 'log.showRoot=true')
    no_attributes = '--attr-source=' + git('hash-object', '-t', 'tree', '/dev/null').strip()

    # The paths each commit introduces: added, or renamed to, which without the detection of renames
    # is a removal and an addition. `-c` gives a merge one letter for each parent, and `-z` the paths
    # as they are. A path is read where it appears, not again in each commit that changes its file.
    introduced: dict[str, list[str]] = {}
    commit, status = '', None
    for token in git(*fixed, 'log', '--no-show-signature', '-z', '--format=%x01%H', '-c', '--name-status', '--no-renames',
                     revision).split('\0'):
        if (head := re.fullmatch(r'\n?\x01([0-9a-f]{40,64})\n?', token)):
            commit, status = head.group(1), None
        elif status is None:
            status = token.strip('\n') or None
        else:
            if commit and set(status) == {'A'}:
                introduced.setdefault(commit, []).append(token)
            status = None

    # One reading of the history: %x01 before each commit, %x00 between its fields, %x02 after its
    # message. `--cc` gives a merge its combined patch: without it a merge has a header and no patch,
    # and what its resolution wrote is not read. `-M` keeps a renamed file from being read again.
    log = git(no_attributes, *fixed, 'log', '--unified=0', '--no-color', '-p', '--cc', '-M', '--full-index', '--no-ext-diff',
              '--no-textconv', '--no-show-signature', '--src-prefix=a/', '--dst-prefix=b/',
              '--format=%x01%H%x00%an%x00%ae%x00%cn%x00%ce%x00%B%x02', revision)
    binaries: list[tuple[str, str, str]] = []
    for entry in re.split(r'(?:^|\n)\x01(?=[0-9a-f]{40,64}\x00)', log):
        header, mark, patch = entry.partition('\x02')
        if not mark:
            continue
        commit, author, author_email, committer, committer_email, message = header.split('\x00', 5)
        for who, name, address in (('author', author, author_email), ('committer', committer, committer_email)):
            if not ALLOWED_EMAIL.match(address) and address not in allowed:
                found(commit, 'identity', who, EMAIL_KIND)
            for kind in kinds(name, allowed):
                found(commit, 'identity', f'name of the {who}', kind)
        for kind in kinds(message, allowed):
            found(commit, 'message', 'message', kind)
        for path in introduced.get(commit, []):
            for kind in kinds(path, allowed):
                found(commit, 'added', f'path {path}', kind)
        # A row of a hunk starts with one mark for each parent. The commit adds a row when every mark
        # is `+`: for a merge, a row neither parent has. A row with `+` for one parent only comes from
        # the other, and is read in the commit that wrote it. A row with a `-` is not in the result.
        path, blob, line, parents, in_hunk = '', '', 0, 1, False
        for row in patch.split('\n'):
            if row.startswith('diff '):
                path, blob, in_hunk = header_path(row), '', False
            elif (hunk := HUNK.match(row)):
                parents, line, in_hunk = len(hunk.group(1)) - 1, int(hunk.group(2)), True
            elif not in_hunk:
                if row.startswith('index '):
                    # `index a..b`, or `index a,b..c` for a merge: the last object is the commit's.
                    blob = row.split()[1].split('..')[-1]
                elif row.startswith(('rename to ', 'copy to ')):
                    path = diff_path(row.split(' ', 2)[2], '')
                elif row.startswith('+++ ') and row != '+++ /dev/null':
                    path = diff_path(row[4:])
                elif row.startswith('Binary files ') and blob.strip('0') and path and not is_lock(path):
                    binaries.append((commit, path, blob))
            elif path:
                marks, text = row[:parents], row[parents:]
                if len(marks) < parents or marks.strip('+- ') or '-' in marks:
                    continue
                if marks == '+' * parents and not is_lock(path):
                    for kind in kinds(text, allowed):
                        found(commit, 'added', f'{path}:{line}', kind, blob)
                line += 1
    # A file is read in a commit as it is read in the tree: when it is a text for this check, with no
    # null byte anywhere. git decides on the first 8,000 bytes, so it prints as a text a PDF whose
    # first null byte comes later, and as binary a text whose version before was binary: the first is
    # not read, the second is read whole in its new version.
    texts = texts_of({blob for _, blob in findings if blob} | {blob for _, _, blob in binaries})
    for commit, path, blob in binaries:
        for number, text in enumerate((texts[blob] or '').splitlines(), 1):
            for kind in kinds(text, allowed):
                found(commit, 'added', f'{path}:{number}', kind)
    return [finding for finding, blob in findings if not blob or texts[blob] is not None]


def text_of(data: bytes) -> str | None:
    """What a reader sees of a file, None for a file that is not a text: an image, a PDF, an archive."""
    if b'\0' in data:
        return None
    try:
        return data.decode('utf-8')
    except UnicodeDecodeError:
        text = data.decode('latin-1')
        controls = sum(1 for char in text if char < ' ' and char not in '\t\n\r\f')
        return None if controls * 100 > len(text) else text


def of_tree(root: Path, allowed: set[str]) -> list[str]:
    findings: list[str] = []
    for path in filter(None, git('ls-files', '-z').split('\0')):
        findings += [f'path {path}: {kind}' for kind in kinds(path, allowed)]
        file = root / path
        if not file.is_file() or is_lock(path):
            continue
        text = text_of(file.read_bytes())
        if text is None:
            continue
        # A file of data can hold millions of lines: the patterns read it whole, and only the lines
        # where one of them matched are read one by one.
        starts = sorted({match.start() for pattern in [EMAIL, *(p for _, p in PATTERNS)] for match in pattern.finditer(text)})
        number, read, last = 1, 0, 0
        for start in starts:
            number += text.count('\n', read, start)
            read = start
            if number == last:
                continue
            last = number
            end = text.find('\n', start)
            line = text[text.rfind('\n', 0, start) + 1:len(text) if end < 0 else end]
            findings += [f'{path}:{number}: {kind}' for kind in kinds(line, allowed)]
    return findings


def of_pull_request(event_file: str, allowed: set[str]) -> list[str]:
    try:
        event = json.loads(Path(event_file).read_text(encoding='utf-8'))
    except (OSError, ValueError) as error:
        raise Stop(f'{event_file} cannot be read as the JSON of a GitHub event ({error})') from error
    pull_request = event.get('pull_request') if isinstance(event, dict) else None
    if not isinstance(pull_request, dict):
        raise Stop(f'{event_file} is not the event of a pull request')
    findings = [f'title of the pull request: {kind}' for kind in kinds(pull_request.get('title') or '', allowed)]
    return findings + [f'description of the pull request: {kind}'
                       for kind in kinds(pull_request.get('body') or '', allowed)]


def of_text(text_file: str, allowed: set[str]) -> list[str]:
    try:
        lines = Path(text_file).read_text(encoding='utf-8').splitlines()
    except (OSError, UnicodeDecodeError) as error:
        raise Stop(f'{text_file} cannot be read as a text ({error})') from error
    return [f'{text_file}:{number}: {kind}' for number, line in enumerate(lines, 1) for kind in kinds(line, allowed)]


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(prog='leaks.py', description='Refuse what a pull request should not carry about a person.')
    parser.add_argument('--commits', metavar='<base>..<head>', help='the commits to read; "all" for the whole history')
    parser.add_argument('--tree', action='store_true', help='read every file git tracks')
    parser.add_argument('--pull-request', metavar='<file>', help='the JSON file of the GitHub event of a pull request')
    parser.add_argument('--text', metavar='<file>', help='a text that is not in git, such as a description to write')
    args = parser.parse_args(argv)
    try:
        if not args.commits and not args.pull_request and not args.tree and not args.text:
            raise Stop('nothing to read: give --commits <base>..<head>, --tree, --pull-request <file>, '
                       '--text <file>, or several')
        root = Path(git('rev-parse', '--show-toplevel').strip())
        allowed = allowed_texts(root)
        findings = of_pull_request(args.pull_request, allowed) if args.pull_request else []
        findings += of_text(args.text, allowed) if args.text else []
        findings += of_commits(args.commits, allowed, known_history(root)) if args.commits else []
        findings += of_tree(root, allowed) if args.tree else []
    except Stop as error:
        print(f'leaks.py: {error}', file=sys.stderr)
        return 2
    for finding in findings:
        print(finding)
    if findings:
        print(f'{len(findings)} to remove, or to write in {ALLOWED_FILE} if it must stay. What a commit added stays '
              f'in the history: rewrite the commit, do not add one that removes it; once published, list it in {KNOWN_FILE}.')
        return 1
    print('Nothing private.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
