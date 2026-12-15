---
name: kit-writing-shell
description: Writes and reviews shell scripts, bash or POSIX sh, so that no password or token reaches a command line and no failed psql, curl or jq call passes for a success, whatever the lines around it do. Use when writing, changing, reviewing or rereading a .sh file or a script with a bash or sh shebang, such as a CI job script, an entrypoint or a cron job.
---

# Shell scripts

Old scripts often carry the defects below. A line you add never copies one of them to match its
neighbours; the existing ones in a file you change are errors you cross (`core.md`, Scope).

## No secret on a command line

Any process on the host can read another's arguments in `/proc/<pid>/cmdline`, which is
world-readable; its environment is not. A password or token goes through the variable the client
reads, stdin or a file:

- psql: `PGPASSWORD` or `PGPASSFILE`, never a password in the connection string. Other clients
  have their own variable: use it rather than an option.
- curl: the header on stdin, never `--header "Authorization: ..."`:

  ```bash
  curl --silent --show-error --fail-with-body --header @- -o "$out" "$url" <<EOF
  Authorization: Bearer ${API_TOKEN}
  EOF
  ```

## A failed call stops the script or is reported

- These exit 0 on a failure unless told otherwise: `psql -f` without `-v ON_ERROR_STOP=1`, `curl`
  without `--fail-with-body` or `--fail`, and `jq -r '.field'`, which prints `null` for a missing
  field: write `'.field // empty'` and test for empty.
- In a script that does not stop by itself (no `set -e`), test each call where it runs:
  `if ! curl --fail-with-body ...; then echo "..." >&2; exit 1; fi`.

## Reviewing a script

Each item above is a finding wherever the diff adds it, even when the rest of the file does the
same: a secret on a command line opens access, and a call without its flag or its test is a failure
the run reports as a success (skill `kit-reviewing-changes`). The old lines are pre-existing.
