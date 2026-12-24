---
name: kit-writing-tests
description: Use when writing, changing, reviewing or removing tests, when asked to test a change or to add a function with its tests. Says which code gets a unit test and which is only run, what never to mock, how to see a new test fail before trusting it, when a test is changed or removed, and what to record in a repository without a harness.
---

# Writing tests and verifying changes

`tests.md` says what gets a test. This skill says how to apply it, and what shows that a test
can fail. In a review, a new or changed behaviour that
decides, transforms or validates and has no test blocks, unless the pull request names it as
wiring or `.claude/rules/project.md` records the missing harness; any other gap against this
skill is a finding only where it lets a defect through unseen.

## Deciding or wiring

- Code is wiring when removing it would change how a call is made rather than what is decided.
  Run wiring yourself only when the run writes nothing outside the working tree; otherwise give
  the user the exact command and report the behaviour as not verified.
- When a decision is tangled with the call that feeds it - branching on an API's answer, an error
  code, a status - propose letting it take that answer as plain data, or the call as a parameter,
  and test it with answers you write. That is a change of its own: ask first; if declined, name
  the gap in the pull request.
- A stand-in is fine where the code takes its input - a parameter, a file under `tmp_path`, a git
  repository the test creates, an executable on `PATH` that answers as the tool would - and the
  assertion is on what the code decided from it. Patching a library (`mock.patch` on a client's
  module, a `MagicMock` standing for an SDK object) is mocking what we do not own: do not write that test,
  whatever the coverage target.

## A test that can fail

1. Use the project's framework and layout (`.claude/rules/project*.md`; the existing tests), never another.
   A test counts once the project's own command runs it: compare the count before and after.
   `python -m unittest discover` collects `TestCase` methods only, so a bare `def test_...()` that
   pytest runs is skipped there without a word.
2. Check each file a new test needs with `git check-ignore -v <path>`: an ignored file passes on
   your machine only.
3. Assert what a caller observes - a value returned, a file written, an error raised - not how
   the code got there. Write expected values as literals worked out from the specification -
   docstring, issue, a hand calculation - never with the code's own expression: a copied
   formula passes with the bug it copies.
4. See the tests of each new behaviour fail once, on an assertion: a bugfix's against the unfixed
   code; the others against a one-line mutation of the code under test - flip a comparison, drop
   a branch - undone by Edit right after, never by git; after the undo, `git diff` shows only your
   change. Still green: strengthen the test once; still green, report it instead of counting it.
   In a review, name the mutation and never apply it.
5. Shapes that pass vacuously: a loop or `parametrize` over a collection that can be empty (pytest
   skips an empty parameter set, a shell loop over nothing passes), so assert it is not empty where
   it is built; an assertion inside an `except`, or in a callback nothing calls;
   `pytest.raises(Exception)` or `assertRaises(Exception)`, which a typo's `TypeError` satisfies;
   an assertion on a mock's calls; a test without an assertion.
6. A test reads no clock, network or cloud account and needs no other test to run first: pass the date and
   the data in. Still flaky, or failing for another reason than its behaviour, after two
   rewrites: stop, and report it with both failures instead of adding it.

## Changing or removing a test

- A red test reports on the code until shown otherwise: fix the code. Change the test only when
  the behaviour it pins is no longer wanted, once the user confirms, and say so in the pull
  request.
- A green test whose subject is a library, the OS, a framework or its own mocks protects nothing.
  When your change touches its area, propose removing it; remove it once the user agrees, and name
  it in the pull request with what it claimed to cover - unless `.claude/rules/project*.md`
  records a decision to keep it.

## A repository without a harness

Propose the lines the `## Commands` section of `.claude/rules/project.md` lacks, and write them once
the user agrees. The reviewer's hook reads the test command there, as the first code span of an item
that starts with "Tests": one command, with no `&&` or pipe. A Python harness, when one is wanted,
starts with `unittest`: it adds no dependency.

```markdown
## Commands
- Tests: `<command>` | none automated.
- A change is verified by: <pre-commit on its paths | a build and a smoke test | ...>.
- Not covered, and why: <...> (<issue number>). Run by: <a session | the whole suite | a human only>.
```

## In the pull request

In the description's test section: each covered behaviour by name, one line each; what was not
verified, with the command that would verify it. The mutations go in your report to the user,
not in the description. Never a coverage percentage as evidence.
