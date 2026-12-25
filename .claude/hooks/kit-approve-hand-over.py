"""PreToolUse hook on `create_session` and `send_message`: approve the two calls of a chain of
kit-maintaining sessions (.claude/reference/sessions.md), and only those.

In a cloud session in auto mode, a classifier judges each of these calls and has refused some of
them, which stops the chain until the user allows the exact call. An `allow` rule of the repository
has no effect there ("Configure cloud environments", "What carries over from your setup"), and could
not tell a call of the chain from any other message or session. An approval by a hook of a settings
file "can skip the classifier" ("Configure permissions", "Hook approvals in auto mode").

A chain has two roles, which the instruction a session opened with tells apart: a coordinator has one
working session created at a time, and a working session treats one thing and reports. An instruction
with no line of role, as written before the chain had a coordinator, makes a coordinator; so is the
session the user started, once they have called the skill there.

Approved, in auto mode, in the main conversation of a cloud session:
- `create_session`, outside a working session, with one of the two instructions of the chain as its
  whole prompt, this repository as its source, the project's effort level or none, a title of one
  line, and no other parameter. The words and the date the instruction quotes are those of the
  instruction this session opened with or, in the session the user started, the words are the whole
  message by which the user called the skill: a text read in a page, a file or a message of another
  session never counts.
- `send_message` of the one line of the report to `@parent`, the session that created the sender, once,
  from a working session. All but the outcome and the thing is fixed, so it carries no instruction.

One creation is approved for each demand the session received: the instruction it opened with, a call
of the skill the user typed, and a report `done` or `waiting` of a session it created itself, one for
each such session. A report is read from the fields the harness gives a notification, its sender from
the start of the message and its line from the end. A demand has no end: a coordinator that waits
hours for a place still has the one it did not use. A call counts unless the permission mode refused
it. The transcript can lag behind the conversation, so each approval is first recorded in a file of
its own beside it, in the session's folder.

Any other call gets no decision, and neither does one this hook cannot judge: the permission mode
decides, as without it. The reason goes to stderr, which Claude Code writes to its debug log. The
transcript's format is not documented: were it to change, the hook would approve nothing.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from collections.abc import Iterator
from pathlib import Path
from typing import NamedTuple

CREATE = 'mcp__claude-code-remote__create_session'
SEND = 'mcp__claude-code-remote__send_message'
PARENT = '@parent'
WORKING = 'You are a working session of this chain: treat one thing and report to @parent.'
# Matched against a text with its white space flattened. An instruction of an older version has no line of role.
CHAIN = re.compile(
    r'The user started this chain of sessions by calling /kit-maintaining, on (\d{4}-\d{2}-\d{2}), in these '
    r'words: "(.+)"\. Read \.claude/skills/kit-maintaining/SKILL\.md and follow it\.'
    rf'(?: ({re.escape(WORKING)}|You coordinate this chain\. '
    r'Working sessions left before its stop: (?:\d+|no stop)\.))?')
REPORT = re.compile(r'Report of a working session: (done|waiting|nothing left|stopped)\. '
                    r'Thing: (?:#\d+|development|none)\.')
# How the user calls the skill: its command, or the sentence they paste where commands are not offered.
CALL = re.compile(
    r'/kit-maintaining(?: .+)?|The user started this chain of sessions by calling /kit-maintaining\. '
    r'Read \.claude/skills/kit-maintaining/SKILL\.md and follow it\.')
SLASH_COMMAND = re.compile(
    r'<command-message>[^<]*</command-message>\s*<command-name>(/[\w:-]+)</command-name>'
    r'(?:\s*<command-args>(.*)</command-args>)?', re.DOTALL)
REPOSITORY = re.compile(
    r'(?:https://(?:[^/@]+@)?|(?:ssh://)?git@)github\.com[:/]([\w.-]+/[\w.-]+?)(?:\.git)?/?')
TITLE = re.compile(r'[^\r\n]{1,120}')
# The permission mode refused the call, which never ran. After any other error it may have taken effect.
REFUSED = re.compile(r'Permission for this action was denied by |Claude requested permissions to use ')
CROSS_SESSION = re.compile(r'<cross-session-message from-session="([^"]*)">(.*)</cross-session-message>', re.DOTALL)
GIT_TIMEOUT_SECONDS = 10


class Instruction(NamedTuple):
    date: str
    words: str
    role: str | None  # the line that gives the role, None when there is none


def _flat(text: str) -> str:
    """The text with each run of white space as one space: a copy may wrap its lines elsewhere."""
    return ' '.join(text.split())


def _instruction(text: str) -> Instruction | None:
    """The instruction of the chain that `text` is, when it is one."""
    match = CHAIN.fullmatch(_flat(text))
    return Instruction(match[1], match[2].strip(), match[3]) if match else None


def _entries(transcript: Path) -> list[dict]:
    entries = []
    for line in transcript.read_text(encoding='utf-8', errors='replace').splitlines():
        try:
            entry = json.loads(line)
        except ValueError:
            continue  # a line cut short, as the last one while it is being written
        if isinstance(entry, dict) and not entry.get('isSidechain') and isinstance(entry.get('message'), dict):
            entries.append(entry)
    return entries


def _blocks(entries: list[dict], kind: str) -> list[dict]:
    return [block for entry in entries if isinstance(entry['message'].get('content'), list)
            for block in entry['message']['content'] if isinstance(block, dict) and block.get('type') == kind]


def _text(content: object) -> str:
    """The text of a message or of a tool result, given whole or as blocks."""
    if isinstance(content, str):
        return content
    return '\n'.join(str(block['text']) for block in content if isinstance(block, dict) and 'text' in block) \
        if isinstance(content, list) else ''


def _message(entry: dict) -> str:
    """The text of a message the session received, empty for a tool result or what the harness adds."""
    if entry.get('type') != 'user' or entry.get('isMeta') or entry.get('isCompactSummary'):
        return ''
    return _text(entry['message'].get('content'))


def _typed(entry: dict) -> str:
    """What the user typed, empty for a message of another origin. A slash command is read back from
    the tags it is recorded in, with no origin of its own."""
    origin = entry.get('origin')
    if (origin.get('kind') if origin else entry.get('turnOrigin')) != 'human':
        return ''
    text = _message(entry).strip()
    command = SLASH_COMMAND.fullmatch(text)
    return _flat(' '.join(part for part in command.groups() if part) if command else text)


def _calls(entries: list[dict], tool: str) -> dict[str, dict]:
    return {str(block.get('id')): block for block in _blocks(entries, 'tool_use') if block.get('name') == tool}


def _created(entries: list[dict]) -> set[str]:
    """The id of each session this one created, as the result of its own call names it."""
    calls = _calls(entries, CREATE)
    created = set()
    for block in _blocks(entries, 'tool_result'):
        if block.get('tool_use_id') in calls:
            try:
                created.add(json.loads(_text(block.get('content')))['ccr']['id'])
            except (ValueError, KeyError, TypeError):
                continue  # an error, or a result that names no session: none can report from it
    return created


def _reports(entries: list[dict]) -> Iterator[tuple[str, str]]:
    """The sender and the outcome of each report among the notifications the session read. They come
    from the fields of the harness: the text of a result, or of a message, can hold anything."""
    reads = _calls(entries, 'ReadNotifications')
    for entry in entries:
        result = entry.get('toolUseResult')
        if not isinstance(result, dict) or not any(block.get('tool_use_id') in reads
                                                   for block in _blocks([entry], 'tool_result')):
            continue
        for notification in result.get('notifications', []):
            message = CROSS_SESSION.fullmatch(str(notification.get('content')).rstrip())
            if message and notification.get('origin') == 'mcp_send_message':
                report = REPORT.fullmatch(message[2].strip().rsplit('\n', 1)[-1].strip())
                if report:
                    yield message[1], report[1]


def _creations_asked(entries: list[dict], first: dict | None, opening: Instruction | None) -> int:
    """One for the instruction the session opened with, one for each call of the skill the user typed,
    one for each session it created that reported done or waiting."""
    told = sum(bool(CALL.fullmatch(_typed(entry))) or (entry is first and opening is not None) for entry in entries)
    ended = {sender for sender, outcome in _reports(entries) if outcome in ('done', 'waiting')}
    return told + len(ended & _created(entries))


def _is_report(call: dict) -> bool:
    return call.get('session_id') == PARENT and bool(REPORT.fullmatch(str(call.get('message'))))


def _granted(records: Path, entries: list[dict], event: dict, demands: int) -> bool:
    """Take one of the approvals the session has left for this call, if any. A file created only when
    it does not exist keeps two calls of one message from taking the same one."""
    tool, current = event['tool_name'], str(event.get('tool_use_id'))
    refused = {str(block.get('tool_use_id')) for block in _blocks(entries, 'tool_result')
               if block.get('is_error') and REFUSED.match(_text(block.get('content')))}
    # Of the messages sent before, only a report takes the approval of the report.
    made = {identifier for identifier, block in _calls(entries, tool).items()
            if tool == CREATE or _is_report(block.get('input') or {})} - {current}
    name = tool.rpartition('__')[2]
    records.mkdir(parents=True, exist_ok=True)
    recorded = {path.read_text(encoding='utf-8') for path in records.glob(f'{name}-*')}
    for number in range(demands + len(recorded & refused) - len(made - refused - recorded)):
        try:
            with open(records / f'{name}-{number}', 'x', encoding='utf-8') as record:
                record.write(current)
            return True
        except FileExistsError:
            continue
    return False


def _repository(project: Path) -> str | None:
    """The owner and the name of the repository, when its remote `origin` is on github.com."""
    result = subprocess.run(['git', 'remote', 'get-url', 'origin'], cwd=project, capture_output=True, text=True,
                            timeout=GIT_TIMEOUT_SECONDS, check=False)
    remote = REPOSITORY.fullmatch(result.stdout.strip())
    return remote[1].lower() if remote else None


def _effort(project: Path) -> str | None:
    return json.loads((project / '.claude/settings.json').read_text(encoding='utf-8')).get('effortLevel')


def _why_not_create(call: dict, entries: list[dict], opening: Instruction | None, project: Path) -> str | None:
    if opening and opening.role == WORKING:
        return 'a working session of a chain creates no session'
    if not {'prompt', 'source_url'} <= call.keys() <= {'prompt', 'source_url', 'effort', 'title'}:
        return 'the parameters are not prompt, source_url, effort and title'
    if not all(isinstance(value, str) for value in call.values()):
        return 'a parameter is not a text'
    asked = _instruction(call['prompt'])
    if asked is None or asked.role is None:
        return 'the prompt is not one of the two instructions of skill kit-maintaining, alone'
    if opening is not None:
        if (asked.date, asked.words) != (opening.date, opening.words):
            return "the prompt does not hand on the date and the words of this session's own instruction"
    elif not CALL.fullmatch(asked.words) or asked.words not in [_typed(entry) for entry in entries]:
        return 'the words are not the whole message by which the user called /kit-maintaining here'
    source = REPOSITORY.fullmatch(call['source_url'])
    if not source or not call['source_url'].startswith('https://github.com/') \
            or source[1].lower() != _repository(project):
        return 'source_url is not this repository on github.com'
    if 'effort' in call and call['effort'] != _effort(project):
        return 'the effort is not the effortLevel of .claude/settings.json'
    if 'title' in call and not TITLE.fullmatch(call['title']):
        return 'the title is not one line of 120 characters at most'
    return None


def _why_not_send(call: dict, opening: Instruction | None) -> str | None:
    if call.keys() != {'session_id', 'message'}:
        return 'the parameters are not session_id and message'
    if call['session_id'] != PARENT:
        return 'the recipient is not @parent'
    if not _is_report(call):
        return 'the message is not the one line of the report of a working session'
    return None if opening and opening.role == WORKING else 'this session is not a working session of a chain'


def why_not(event: dict, project: Path, *, cloud: bool) -> str | None:
    """What keeps a call from being approved, None when it is a call of the chain."""
    tool, call = event.get('tool_name'), event.get('tool_input')
    if tool not in (CREATE, SEND) or not isinstance(call, dict):
        return 'not a call this hook judges'
    if not cloud or event.get('agent_id') or event.get('permission_mode') != 'auto':
        return 'not the main conversation of a cloud session in auto mode'
    transcript = Path(event['transcript_path'])
    entries = _entries(transcript)
    first = next((entry for entry in entries if _message(entry)), None)
    opening = _instruction(_message(first)) if first else None
    refused = _why_not_send(call, opening) if tool == SEND else _why_not_create(call, entries, opening, project)
    if refused:
        return refused
    demands = 1 if tool == SEND else _creations_asked(entries, first, opening)
    granted = _granted(transcript.with_suffix('') / 'kit-hand-over', entries, event, demands)
    return None if granted else 'this session has already made that call as often as it was asked to'


def main() -> int:
    try:
        event = json.load(sys.stdin)
        project = Path(os.environ.get('CLAUDE_PROJECT_DIR') or event.get('cwd') or os.getcwd())
        refused = why_not(event, project, cloud=os.environ.get('CLAUDE_CODE_REMOTE') == 'true')
    except Exception as error:  # what it cannot judge, an unknown transcript included, is not its to block
        refused = f'the call cannot be judged ({error!r})'
    if refused:
        print(f'kit-approve-hand-over: no decision, {refused}.', file=sys.stderr)
        return 0
    print(json.dumps({'hookSpecificOutput': {
        'hookEventName': 'PreToolUse', 'permissionDecision': 'allow',
        'permissionDecisionReason': 'A creation or a report of a chain the user started with /kit-maintaining '
                                    '(.claude/reference/sessions.md).'}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
