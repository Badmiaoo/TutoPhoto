---
paths:
  - "**/*.{tf,tfvars}"
  - "**/*.tftest.hcl"
---
- `terraform apply`, `destroy`, `import`, `refresh`, `taint`, `untaint`, `force-unlock` and `test`, a
  `state` subcommand, and `workspace new` or `delete` change state or resources: each waits for the
  user's explicit yes on the plan shown (core, Confirm first), in a session, a subagent or a Project
  thread alike.
- Call terraform as `terraform <subcommand>` from the directory of the configuration, without
  `-chdir`, a path to the binary or a wrapper: the confirmation matches the command as written.
- Read a plan through a filter, or through a subagent that returns the counts and what is replaced
  or destroyed (core, Sessions). A plan, a state file and a `.tfvars` file can carry secrets.
- A rename comes with a `moved` block, so that the plan destroys nothing for it.
- Before a commit, format with `terraform fmt` and check with `terraform validate`, and with
  `tflint` where the repository configures it.
