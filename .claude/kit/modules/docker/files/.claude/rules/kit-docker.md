---
paths:
  - "**/Dockerfile*"
  - "**/*.Dockerfile"
---
- Pin what a Dockerfile fetches: each tool by a version in an `ARG` or `ENV` whose name ends in
  `_VERSION`, so that an update is one line, and an image tag on evidence rather than on its name:
  check when it was pushed and what it holds, or build a fresh one.
- A file fetched from the network outside a package manager is checked in the `RUN` that fetches
  it: `sha256sum -c` against the checksum its publisher releases, or `gpgv` against a pinned key.
  Where the publisher releases neither, pin its SHA-256 per architecture in an `ARG`. An unchecked
  download elsewhere in the file is no precedent for a new one.
- No key, token or password lands in a layer, even where other Dockerfiles of the repository write
  one. `RUN --mount=type=secret` keeps the secret itself out of the image, not what the command
  writes from it: a key copied to `~/.ssh`, an `.npmrc` or a token in a clone URL stays readable by
  anyone who can pull the image. Read the secret in the command that uses it, and hand it to the
  tool on stdin (skill `kit-writing-shell`). A key a job needs at runtime comes from the job.
- An image is tested by a build and a smoke test of what it is for (skill `kit-writing-tests`).
