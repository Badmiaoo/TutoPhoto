"""pre-commit hook: refuse project rules that weigh too much.

`.claude/rules/project.md` loads in every session, and in every subagent that reads the project's
instructions: each of its lines is paid at every call. The hook of .pre-commit-config.yaml hands
this script that file, and it refuses it past BUDGET_TOKENS.

    python3 .claude/kit/project-weight.py <file>...

The weight is an estimate, characters divided by CHARS_PER_TOKEN: the tokenizer of the current
models is not available offline. The exit code is 1 when a file is over the budget, with its
weight and where its lines can go, and 2 when a file cannot be read.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

CHARS_PER_TOKEN = 3.5
BUDGET_TOKENS = 1500


def main(argv: list[str]) -> int:
    heavy: list[tuple[str, int, int]] = []
    for name in argv:
        try:
            text = Path(name).read_text(encoding='utf-8')
        except (OSError, UnicodeDecodeError) as error:
            print(f'project-weight: cannot read {name} ({error}): check the path the hook hands it.',
                  file=sys.stderr)
            return 2
        if len(text) > BUDGET_TOKENS * CHARS_PER_TOKEN:
            heavy.append((name, math.ceil(len(text) / CHARS_PER_TOKEN), len(text)))
    if not heavy:
        return 0
    for name, tokens, characters in heavy:
        print(f'{name} weighs about {tokens} tokens ({characters} characters / {CHARS_PER_TOKEN}), '
              f'over the {BUDGET_TOKENS} every session may load.', file=sys.stderr)
    print('Keep there what holds for nearly every session. Move a rule for one part of the code to a '
          'rule with `paths` (.claude/rules/project-<part>.md), and a procedure to a memo '
          '(.claude/reference/project-<name>.md) or a skill.', file=sys.stderr)
    return 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
