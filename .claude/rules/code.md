---
paths:
  - "**/*.{py,sh,zsh,ps1,js,ts,tsx,go,java,tf}"
  - "**/*policy*.json"
---
- Fail fast and visibly: each error and empty result names its cause and what to do; handle an
  error, or log it with context and re-raise it. Logs say what was done, on what and how many,
  without full URLs or field values, which can carry tokens.
- A script is idempotent, and a destructive one shows what it would do, acting only on an explicit
  option. A network call retries a bounded number of times on transient errors only, honouring
  `Retry-After` and covering read errors.
- What varies (environment, version, target list, account) comes from a variable or a discovery; a
  single stable value stays a named constant. With no way to discover it, ask before hard-coding.
- Until something is deployed or used by others, write only its final state: no migration, backward
  compatibility, staged switch or dead code; git keeps the history.
- Parse structured formats (JSON, YAML, XML, XLSX) with their parser, and decide on a defined field
  rather than on free text or a person's name.
- Least privilege: a wildcard (`*`) in an access policy, or a wider scope or role, comes with its
  reason.
- A comment says why, in a line or two, where a reader would trip, and points to the doc instead of
  restating it; history, counts and the conversation go in the commit.
- While working, run the tests the change touches and those importing it; the full suite runs at
  the milestone the project's instructions name, else before a push or a merge, one suite at a time.
- Before building, look for what exists (a native feature, a pattern of the repository, a known
  library) and propose it first. Choose the simplest solution that meets the real need, with no
  layer, option or guard for an unseen case, and say when a request breaks a convention.
- Fix a failure at its root cause, with tests, jobs and hooks at full strength (no skipped test,
  job allowed to fail, `--no-verify` or `SKIP=`); a fallback that triggers shows as an error.
- Get the user's agreement before changing an interface others depend on (exported function, data
  contract, schema, endpoint, module variables and outputs), or a dependency or its version.
