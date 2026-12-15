- Before an `aws` call that creates, changes, deletes or invokes, check the account and the region
  (`aws sts get-caller-identity`, the profile in use), show the exact command and wait for the
  user's explicit yes (core, Confirm first). A read needs none.
- Read the output of `aws logs` through a filter: a log stream can print secrets.
- A list call returns one page unless told otherwise: page it, or say that you read one page.
- Never print or write credentials, session tokens or what `~/.aws` holds.
