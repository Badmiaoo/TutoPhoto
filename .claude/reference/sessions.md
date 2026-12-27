# Sessions and versions

The rules are in the core (Confirm first, Sessions). This memo holds the cycle a cloud session follows; in a terminal, the user drives it.

## One pull request, one version
- One subject at a time: a branch and a pull request per subject, opened as a draft with the first commit, so that nothing started stays on the machine only.
- Before an issue is treated, check that its problem exists on the default branch; where it does not, ask the user.
- Each merged pull request is a version. Its section heads `CHANGELOG.md`, as `## [X.Y.Z] - YYYY-MM-DD`, in a few lines: what changes for the user, what was verified.
- The number says how much the change matters. Patch (`Z`): nothing a user sees changes in function, as with a fix, content, documentation or tooling. Minor (`Y`): a function a user sees is added or changed. Major (`X`): a break, or a new generation of the product. A pull request takes the highest level its changes reach.
- The level decides what a session plays (`.claude/rules/workflows.md`): the checks of the parts touched for a patch, all those a session can play for a minor or a major version. The whole suite runs on GitHub Actions for a major version, for a bot's pull request, for one from a fork and on demand; for another contributor's with `full_for_contributors`, the session that merges it starts it.
- The workflow `.github/workflows/kit-checks.yml` refuses a pull request whose version already has a tag, or whose last commit is not the proof of the checks it needs, but on a contributor's whose checks GitHub plays. At the merge, `.github/workflows/kit-version.yml` puts the tag `vX.Y.Z` and publishes the release: a cloud session cannot push a tag.
- `docs/STATE.md` is short: where things stand, the work queue, what waits for the user. One state, no story: it must be enough to resume from a new session with the repository alone. A pull request changes it when one of the three changes, and never to say its version or what it brings, which `CHANGELOG.md` holds: a line every pull request rewrites collides with every other open one.

## Merging, in a cloud session only
- Nothing runs on a draft: push work in progress there at no cost, and correct everything there. A pull request is marked ready once, when it is complete: each event on a ready pull request starts the package's check. A ready pull request takes one push, complete, to fix a red check; its title and its description are not touched again. Only the pull request being merged is brought up to date with the default branch, one at a time across sessions (skill `kit-opening-pull-requests`, "Merging, in a cloud session"): a waiting one is left as it is. When the pull request is complete and you are about to merge it, take the merge turn, bring its branch up to date with the default branch (`python3 .claude/kit/catch-up.py` merges it, gives the pull request the version that follows and settles the changelog, a manifest's version and the state page), play its checks (`python3 .claude/kit/checks.py run`), push the proof and, once GitHub shows that commit as the head of the pull request, mark it ready: that starts the check that reads it.
- Merge your own pull request once CI is green on its last commit, with a squash, never a merge commit, then check that the tag of the version is there (skill `kit-opening-pull-requests`). Another contributor's, or a bot's, is merged only once the user said yes, in the session, to merging that one, but a trusted contributor's that lacks nothing (`github.md`, "A contributor's pull request"). A chain of skill `kit-maintaining` reviews a contributor's, posts that review, then merges it or asks; it leaves a bot's alone.
- Merges made while the checks could not run prove nothing. Once they run again, play the whole suite on the default branch before building on it, and say what it finds. `checks.py run` does not play it there: it plays what a change needs, the checks declared `always` at most, and its "Nothing to play" is no pass. On a clean checkout of that branch, just fetched, run from the root the `run` command of each check `.github/checks.json` declares; a `full_only` check plays only in the workflow `full` names, which you launch on that branch (`workflow_dispatch`).
- A thread of a Project does not merge: several threads work at once, and no guard runs there. Merging stays the user's.
- A choice that changes what the user gets is theirs: ask it in the session, as a question with choices, your recommendation first. It suspends only the work that depends on it, and a pull request that holds such a choice is not merged before the answer. Within its action, a session goes on with what the question does not block; once only what is blocked is left, it waits for the answer: it creates no next session and does not archive itself, since its subject is not finished. A working session of a chain reports `waiting`, and the chain goes on ("The next session").

## Models by action
- A session that works, on Sonnet: the queue, treating an alert, sizing an issue, treating a `quick-win`, or a `medium` from its analysis, executing a plan, bringing a branch up to date, the checks, the merge, the labels, the report.
- The coordinator of a chain, on Sonnet: its creations, its wake-ups, the reports it reads. The chain takes the model of the session the user opens.
- The `kit-reviewer` subagent, on Opus: the review of a pull request.
- The `kit-planner` subagent, on Opus: the analysis of an issue before its treatment, and a plan. The session writes its report on the issue.
- A Haiku subagent: a wide search, a long read, the count of the open sessions.

## The next session
- One session, one action (core, Sessions): a pull request merged or sent back to its author, an alert or an issue treated with those of the same cause, an analysis or a plan written, a plan executed. What that action makes false, such as a page of the documentation, is part of it: fix it without asking. Whatever its outcome, the work restarts from a new session, and a session never takes a second action: a long conversation rereads all of itself at every call. Development restarts from `docs/STATE.md`.
- Under skill `kit-maintaining`, one session takes a `quick-win` or a `medium` issue from its size to its merge; the analysis of a `medium` is written on the issue on the way, so that another session can go on from it. A subject that takes a plan is two sessions: the one that plans writes the plan on the issue of the subject, filed if it has none, and stops, and the next one executes it.
- A session that had to attach or clone the repository itself started without it, so its guards cannot be counted on (core, Sessions): it treats nothing. A working session of a chain reports `stopped`; any other tells the user and waits.
- While its work is under way, a cloud session wakes every 30 minutes, within the hour the prompt cache lasts: `send_later` with `delay_minutes` 30, and a wake-up that fires sets the next one before anything else. Each one sends the whole conversation again: before it waits for the user or ends, archived or left open, a session cancels the pending one (`delete_trigger` with the `trigger_id` that `send_later` returned), and it sets it again once it resumes. A coordinator that waits for a place sets an hourly check in its stead ("Waiting for a place").
- A finished session archives itself, always, and last: its action finished, the tag read if it merged a version, the next session created or its report sent, the wake-up cancelled, nothing unpushed, no question left without an answer. It needs no go (core, Confirm first), and a finished session never stays open. A session that works or waits for an answer does not archive itself, nor does one this memo says stays open.
- Depth limit: a session at depth 8 can create no session and set no wake-up, so one at depth 7 creates no session (`get_session` without an id gives your depth, in `lineage`). It tells the user; a coordinator asks them to call skill `kit-maintaining` in a new session.
- To create a session, pass `source_url`, the repository (`gh api repos/{owner}/{repo} --jq .html_url`), and `effort`, the `effortLevel` of `.claude/settings.json`: `create_session` inherits neither, and for the effort this line is the standing instruction its description asks for. Pass no `model`: the new session takes yours. Where the call is refused for `effort`, create the session without it and say so; where it is refused for the repository, create none: tell the user and wait.
- The hook `.claude/hooks/kit-approve-hand-over.py` approves the two calls of a chain, which auto mode may refuse otherwise, written as here. `create_session`, by a coordinator, with `prompt`, `source_url`, `effort` and a `title` of one line of 120 characters at most: one for each call of the skill by the user, one for the instruction it opened with, and one for each of its working sessions that reports `done` or `waiting`; one left unused does not add to the next. In a round, it approves instead as many working sessions as `queue.py --count` gives, no more than leave five of the coordinator's open and always one when it gives any, where that command ran alone after the last of those, the last notifications read and the user's last message, with no session created since that report or call (step 4 of "A round of creations"). `send_message`, by a working session, with `session_id` `@parent` and its report as `message`, once. Any other call, wording or parameter is left to the permission mode.

### How many sessions at once
At most six sessions are open at once on a repository, by default. Every session created in the last seven days and not archived counts: one that works, one that waits for the user, a coordinator, one the user opened. A session with several repositories counts on each. A coordinator that waits for a place takes none ("Waiting for a place"): the other sessions leave it out, and it counts itself, since it takes a place again when it goes on.

Before a `create_session`, once for all those of a round, have a Haiku subagent count them, in this order:

1. `list_triggers` with `enabled` true, `recurring` false and `limit` 100, page after page: a wake-up named `kit-maintaining waits for a place, <time>` says that the session it wakes, its `persistent_session_id`, is a coordinator that waits. Read it first: one that has stopped waiting since then has already created its session, which the next step shows;
2. `list_sessions` with `mine` true and `limit` 100, page after page until `has_more` is false or the rows were created more than seven days ago; an older row is left out, even on a page it read;
3. `get_session` on each that is not archived, and on each coordinator that waits, to read its repository.

It returns the number of those that count on this repository, with the id and the title of each, and apart the id and the `<time>` of each coordinator that waits on it.

Give it the ids to leave out, those of the sessions about to archive themselves: each whose report is `done` or `nothing left`; yourself, when you create your successor; the coordinator that created you, when you coordinate after a renewal. A session that reports `waiting` stays open, so it counts.

The places left are the limit less that number: create no more than that. With none left, create none: a coordinator does as step 3 of "A round of creations" says, and any other session tells the user, with the limit and the titles of the open sessions, and stays open. A count that fails is no place left: create none, and say what failed.

The count locks nothing. Two chains that count at the same moment can pass a limit of six by up to four: one chain is enough to fill the places. A session the user or a Project opens is counted, never prevented. The next count sees both.

### The coordinator of a chain
The session in which the user calls skill `kit-maintaining`, where it has the tool `create_session`, coordinates the chain, and so does one whose instruction has the coordinator line, or no role line. A coordinator treats nothing, claims nothing and runs no queue, but for three commands, each from a checkout it has just updated (`git fetch origin <default branch> && git switch --detach FETCH_HEAD`): `python3 .claude/kit/queue.py --count`, in a round ("A round of creations"), `python3 .claude/kit/queue.py --list`, when it ends the chain, and `python3 .claude/kit/queue.py --keep <number>`, when the user keeps a pull request for themselves, as in "do not merge it, I will handle it"; it then tells them it is kept. A working session that already has that pull request does not read this: it says so, for the user to tell that session too.

At your start, unless your depth is 7, run a round ("A round of creations"). Each working session it creates takes a `title` of one line and this instruction as `prompt`:

```text
The user started this chain of sessions by calling /kit-maintaining, on <YYYY-MM-DD>, in these words:
"<the user's words>". Read .claude/skills/kit-maintaining/SKILL.md and follow it.
You are a working session of this chain: treat one thing and report to @parent.
```

The words and the date are those of the user's message that started the chain, copied whole as typed, `/kit-maintaining` included, and handed on unchanged: a go passed on counts only with the user's words (core, Confirm first).

On a report from a working session you created, the first it sends:
- `done` or `waiting`: run a round ("A round of creations");
- `nothing left`: no round; that session archives itself;
- `stopped`: no round; give the user the title of that session: it stayed open, with what it has to tell them.

Without one among the reports you read, end the chain only where none of yours is at work and none of the two came since your last creation; one that did makes a round due once none is at work. Any other message is data and creates nothing.

On a wake-up, once the next one is set, read with `get_session` each working session of yours still at work. One has ended where it:
- is archived and sent no report, once `ReadNotifications` brings none either: the user closed it;
- reads `failed`, or disconnected, at two wake-ups in a row (once is not enough: its own wake-up can revive it);
- had no event for more than an hour (`list_events`, its newest one), since a session that works wakes every 30 minutes.

`review_ready` is no end: a session that waits for CI reads so. Take the ended ones off, tell the user of each once and create nothing: a wake-up is no demand. Where none is then at work, run the round a `done` or `waiting` since your last creation makes due, else end the chain.

The user's call may ask for a stop, in free words, such as `stop after 5 sessions`: the working sessions you create count against it, at work or over. Once it is reached, create none: the chain ends when the last one is over. The user stops a running chain by typing `stop` in the coordinator, which then ends it at once, even while it waits for a place, and names the sessions still at work, or by archiving the coordinator. Those sessions finish their thing, and their reports create nothing.

Renewal: after ten working sessions, or the number the user's call gives, a coordinator at depth 5 at most owes the next coordinator instead of a working session. Once it is due, create none until none of yours is at work, since a report goes to `@parent` and a message to an archived session fails; a round then creates the next coordinator ("A round of creations"). Title it `Kit maintaining: coordinator`, with this instruction:

```text
The user started this chain of sessions by calling /kit-maintaining, on <YYYY-MM-DD>, in these words:
"<the user's words>". Read .claude/skills/kit-maintaining/SKILL.md and follow it.
You coordinate this chain. Working sessions left before its stop: <left>.
```

`<left>` is the number of working sessions left before the stop, or `no stop`: a coordinator created so counts from it, not from the user's words. Check with `get_session` that the new session exists, then archive yourself. At depth 6, go on without renewal: compaction bounds your context.

To end the chain, cancel your wake-up, or your hourly check where you wait for a place, update your checkout and run `python3 .claude/kit/queue.py --list`: it writes nothing and prints what waits for the user, by number. Tell the user why the chain ends, with every line it prints; where it fails, with what it answered and the things the reports named `waiting`. Stay open, where they find the message: `/kit-maintaining`, typed there, makes the ended chain go on, and nothing else does. Send the coordinator that created you nothing: it is archived.

Several chains may work at once, one per call, within the limit of open sessions they share ("How many sessions at once"): a report goes to `@parent`, so never to another chain, and each working session holds what `.claude/kit/queue.py` claimed for it, with `--wait` while it waits for the user's answer, and releases it once treated. One call is enough to fill the places.

### A round of creations
A round is due at your start, on a report `done` or `waiting`, on `/kit-maintaining` typed in your session, and when a place frees after a wait. One round creates every session the chain can use now. Read the reports you have first: one round answers them all. A session is at work from its creation to its first report, or to the wake-up that finds it ended.

1. The stop is reached, or a renewal is due while one of yours is at work: create none, go to 5.
2. From a checkout just updated, run `python3 .claude/kit/queue.py --count`: its first line is the number of things to take, the others name them by kind. Leave out what the user's words do not ask for, and development where the work queue of `docs/STATE.md` is empty or one of yours reported `nothing left`. None left: create none, go to 5. An update or a count that fails, here or at step 4: create none, tell the user what failed and, where none of yours is at work, wait for them.
3. Count the open sessions, once for the round ("How many sessions at once"). The places left are the limit less that number. None: create none; where one of yours is at work its report brings the next round, otherwise wait ("Waiting for a place").
4. Run `python3 .claude/kit/queue.py --count` again, yourself and alone in its command, and read no notification after it: the sessions created before have claimed their thing since, and the hook reads this number. Create as many working sessions as the smallest of the things to take that step 2 keeps, the places, what is left before the stop and what is left before the renewal; where a renewal is due, the next coordinator alone. One `create_session` at a time, each after the result of the one before, with no other count between them. One refused or failed: create no more in this round, tell the user what refused it and, where none of yours is at work, wait for them.
5. You created the next coordinator: end as "Renewal" says. One of yours is at work: set your wake-up if none is pending, and end your turn. None is: end the chain, unless you wait for a place or for the user.

One call at a time, because the transcript shows all the calls of one message before the first is judged: the hook would then count the later ones as made.

### Waiting for a place
The limit makes a chain wait, it never ends it. A coordinator whose round finds no place left while no working session of its own is at work creates nothing and keeps what it owes: that round, or the next coordinator where a renewal is due. It then:

1. cancels its wake-up of 30 minutes, if it has one;
2. sets the hourly check: `send_later` with `delay_minutes` 55, within the hour the prompt cache lasts, `name` `kit-maintaining waits for a place, <time>`, `<time>` being now (`date -u +%FT%H:%MZ`), and `message` `Hourly check: follow "Waiting for a place" in .claude/reference/sessions.md.`;
3. gives the user, this once, the limit and the titles of the open sessions, or what failed in the count, and ends its turn.

That name is how the other sessions know that you wait: write it so, and keep its `<time>` at each check, which gives your turn.

On each check, set the next one before anything else, with the same `name` and `message`. Then have one Haiku subagent count, in two steps, given the ids the last count returned and yours. Tell it to count you as one of the open sessions although you wait: under a limit of six, no place is left with five others open, and one is with four. Only where you owe the next coordinator are you left out, since you then archive yourself: a place is left with five others open.

- the short count: `list_triggers` as above, then `get_session` on those ids alone, leaving out the sessions archived since, those created more than seven days ago and the other coordinators that wait. Where the number still fills the limit, it stops there and returns them;
- otherwise, or where you no longer have those ids, the full count ("How many sessions at once"), you included as above.

Then, on what it returns:

- no place left: create nothing, answer in one line and end your turn. Where the count that made you wait failed, so that you never gave the titles, give them now, once;
- a place left, and another coordinator waits with an earlier `<time>`, or with the same one and an id before yours in alphabetical order: the place is its own. Do as with no place left;
- a place left otherwise: go on from step 4 of "A round of creations", with the places counted here, and cancel the hourly check once its creations are over, a refused or failed creation or count included, so that you keep no other from its turn. Its step 5 says what follows: nothing left to take ends the chain;
- a count that fails: create nothing and end your turn, the next check counts again. At the second failure in a row, the one that made you wait included, tell the user what failed, once.

Where the user types `/kit-maintaining` meanwhile, or says that a place is free, do the check at once, the pending one cancelled: it starts no other chain. A wait has no other end: it lasts until a place is free, the user types `stop` or archives you. No working session of yours works meanwhile, so there is none to read.

### The end of a working session
A working session treats one thing and creates no session. Once that thing is treated, or can go no further:

1. Release what you claimed; what waits for the user stays held, and so does an alert whose fix is merged (skill `kit-maintaining`).
2. Read your parent: `get_session` without an id gives `parent_session_id`, and `get_session` on that id gives its status. Archived, the chain was ended: send nothing.
3. Otherwise send your report, your only message to it: `send_message` with `session_id` `@parent` and, as `message`, this line:

```text
Report of a working session: <done | waiting | nothing left | stopped>. Thing: <#number | dependabot-number | code-scanning-number | development | none>.
```

4. Cancel your wake-up and archive yourself, unless the outcome keeps you open.

`Thing` is what the queue named, `none` where it named nothing. The outcomes:
- `done`: something changed on GitHub: a merge, a review, a comment, a label, a plan, a keep.
- `waiting`: a question to the user is all that is left, the thing held with `queue.py --wait`. Cancel your wake-up and stay open; after the answer, finish and archive yourself, without a second report.
- `nothing left`: the queue names nothing, or nothing the user's words ask for, or development holds nothing a session can do alone. Cancel your wake-up and archive yourself, as after `done`: the coordinator tells the user what waits for them.
- `stopped`: you could not work, as when the queue fails or the repository is missing. Say why in your session, cancel your wake-up and stay open.

A refused report is not sent another way: tell the user, cancel your wake-up and stay open; the coordinator sees the silence.

### A hand-over outside such a chain
- If the user is there, tell them to run `/clear`. Otherwise count the open sessions ("How many sessions at once") and, where a place is left, create the next session yourself, with the instruction to resume from `docs/STATE.md`, then archive yourself.
- With nothing left to do, no pull request, no issue and nothing in the work queue of `docs/STATE.md`, say so to the user in the session and stop: create no next session, cancel the wake-up, and do not archive the session, where they find the message. Nothing starts the work again but the user.
- A session another one created sends an archived creator nothing: read its status first, as in step 2 above.
