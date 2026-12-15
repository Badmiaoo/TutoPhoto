# Code review patterns

This memo holds the patterns to look for in a review, by family. What blocks a merge, what is never
reported, the report format and when the reviews stop are in skill `kit-reviewing-changes`, which
the `kit-reviewer` subagent loads at start: in a review, the skill wins. What the skill never
reports (naming, style, comments, a false statement aside) is not reported here either.

No CI job runs it: it serves the reviews done in a session. The reviewer's role and the report
format are in the agent and the skill, and the universal rules elsewhere (a secret in
`core.md`, a silent failure in `code.md`, a `TODO` without an issue number in `CLAUDE.md`): do not repeat them here.

## Patterns to look for

### Correctness and safety
- Logic errors, off-by-one, wrong conditions, inverted checks
- Silent failures: errors swallowed, exit codes ignored, exceptions caught
  and discarded
- Race conditions, missing atomicity, non-idempotent operations that should be
- Edge cases not handled: empty input, null/None, empty list, zero, negative values
- Destructive operations (delete, overwrite, drop) without guards or confirmation
- Shell: pipe subshells losing variable state, unquoted variables causing word
  splitting, `set -e` not set, `sed`/`awk` patterns breaking on special chars
  in input values

### Security
- Secrets, tokens, passwords, or API keys hardcoded or logged in clear text
- `.env` files or files containing real credentials present in the diff
- Inputs from external sources (API, env vars, user input) used without
  validation or escaping
- Overly broad permissions (`*` on resources, excessive rights, world-readable files)
- Missing authentication/signature validation on incoming webhook or API calls

### Dead and useless code
- Commented-out code blocks left in
- Variables declared and never used
- Functions defined and never called
- Conditions that are always true or always false
- Unused imports
- Fallback values or default branches that can never be reached

### Completeness and consistency
- Error handling added in some places but missing in equivalent ones
- A pattern introduced only partially (e.g. some resources tagged, others not)
- Missing rollback or cleanup path when a multi-step operation can partially fail
- Dependency on something not created or configured in this pull request, with no
  documented prerequisite
- Tests missing for new behaviors
- Documentation not updated when behavior changes (README, API docs, --help)
- Lock file changes not committed alongside dependency changes
- Pull request description absent or incomplete

### Robustness
- Hardcoded values that should be variables (URLs, paths, limits, timeouts)
- Timeouts and retries absent on network calls or external API calls
- No handling of rate limits or transient failures for external services
- Operations that are not idempotent but should be (infra code, migration scripts)
