"""PostToolUse hook: run `terraform fmt` on the Terraform file Claude has just written or edited.

A file that does not parse is reported back to Claude. Without terraform on PATH the hook does
nothing; pre-commit's terraform_fmt still runs before the commit.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

SUFFIXES = ('.tf', '.tfvars')
TIMEOUT_SECONDS = 50  # under the hook's own timeout in .claude/settings.json


def main() -> int:
    try:
        file_path = json.load(sys.stdin)['tool_input']['file_path']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-terraform-fmt: no file_path in the hook input ({error!r})', file=sys.stderr)
        return 0
    if not str(file_path).endswith(SUFFIXES):
        return 0
    terraform = shutil.which('terraform')
    if terraform is None:
        print('kit-terraform-fmt: terraform is not on PATH', file=sys.stderr)
        return 0

    # An absolute path cannot be read as an option.
    target = str(Path(file_path).absolute())
    try:
        result = subprocess.run([terraform, 'fmt', '-list=false', '-no-color', target],
                                capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        print(f'kit-terraform-fmt: terraform fmt timed out on {target}', file=sys.stderr)
        return 0
    if result.returncode != 0:
        # Exit 2 on PostToolUse shows stderr to Claude; the edit itself has already happened.
        print(f'terraform fmt failed on {target}:\n{result.stderr.strip()}', file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
