---
paths:
  - "**/*.md"
  - "**/{doc,docs}/**"
---
- Documentation says how to use, install and change the thing, and stays true: update it in the
  change that makes it false.
- A repository's documentation lives in the repository: `README.md` first, then `docs/` when more is
  needed, with images in `img/` and diagrams in `graph/`. None of these folders is created ahead.
- It states behaviour and its reason, and points to the source rather than copying a rule or a
  figure; measured durations, dated figures, counters and history go in the commit or the pull
  request, while a behavioural cadence ("every 5 minutes") stays.
- When a spec or a plan is delivered, fold what stays true into the living documentation and
  propose removing the rest: git keeps it.
