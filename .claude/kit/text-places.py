"""pre-commit hook: refuse a text file that sits at no declared place.

A `.md` or `.txt` file is committed only at a place the repository declares
(.claude/rules/docs.md): the places below, and those the project adds with `--allow <glob>` in the
arguments of the hook, in .pre-commit-config.yaml.

    python3 .claude/kit/text-places.py [--allow <glob>]... <file>...

In a glob, `*` stays inside a folder and `**` crosses folders; case does not count. The exit code
is 1 when a file sits elsewhere, and its path is named.
"""
from __future__ import annotations

import re
import sys

PLACES = (
    'README.md', '**/README.md', 'CHANGELOG.md', 'CLAUDE.md', 'CONTRIBUTING.md', 'SECURITY.md',
    'CODE_OF_CONDUCT.md', 'LICENSE*', '**/LICENSE*', 'LICENCE*', '**/LICENCE*', 'LICENSES/**',
    'docs/**', '.claude/**', '.github/**',
    'requirements*.txt', '**/requirements*.txt', 'robots.txt', '**/robots.txt',
)
TEXT = ('.md', '.txt')


def pattern(glob: str) -> re.Pattern[str]:
    """The regular expression of a glob where `*` stays inside a folder and `**` crosses them."""
    parts = []
    for piece in re.split(r'(\*\*/|\*\*|\*|\?)', glob):
        if piece == '**/':
            parts.append('(?:.*/)?')
        elif piece == '**':
            parts.append('.*')
        elif piece == '*':
            parts.append('[^/]*')
        elif piece == '?':
            parts.append('[^/]')
        else:
            parts.append(re.escape(piece))
    return re.compile(''.join(parts), re.IGNORECASE)


def main(argv: list[str]) -> int:
    allowed, files = list(PLACES), []
    arguments = iter(argv)
    for argument in arguments:
        if argument == '--allow':
            glob = next(arguments, None)
            if glob is None:
                print('text-places: --allow needs a glob', file=sys.stderr)
                return 2
            allowed.append(glob)
        else:
            files.append(argument)
    places = [pattern(glob) for glob in allowed]
    stray = [path for path in files
             if path.lower().endswith(TEXT) and not any(place.fullmatch(path) for place in places)]
    if not stray:
        return 0
    print('These text files sit at no declared place:', file=sys.stderr)
    for path in stray:
        print(f'  {path}', file=sys.stderr)
    print('Put what they hold where it belongs (.claude/rules/docs.md): a decision, an issue, the '
          'state page, a page of docs/. A folder of content is declared with --allow <glob> in '
          'the text-places hook of .pre-commit-config.yaml.', file=sys.stderr)
    return 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
