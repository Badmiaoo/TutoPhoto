"""PreToolUse hook on Bash: run pre-commit before Claude commits, and answer for the git forms the
permission rules miss.

A permission rule matches a command as written, so `Bash(git push *)` misses `git -C /x push`
(settings-example, "Rules match the command and path as written"). This hook reads the command
through wrappers, shell keywords, git's global options, the strings handed to a shell (`bash -c`,
`eval`, `trap`, a here-string, a heredoc that a shell, `su` or `ssh` reads, the command that `ssh` is
given, what `echo` or `printf` prints into a pipe, into a process substitution or into the `$(...)` of
such a string, the string that `xargs -I` fills with the lines it reads), the command that `xargs`
completes with words printed the same way, and the commands that a process substitution, a `$(...)`
or a heredoc whose delimiter has no quotes runs, but one between single quotes or behind a backslash,
which the shell does not run; the words after a `$(...)` are still those of its command, and a quoted
word, such as a commit message, is data and is never read as a command. Each command is judged in the
directory that the `cd`, `pushd` and `popd` before it give; one that may run without such a move, as
after `||` or a pipe, is judged in the directory before it as well, one in or after an `if`, a `case` or a
loop wherever a branch, a condition or the pass before may leave the shell, and one behind an `env -C` or a
`sudo -D` both where the shell stands and where that leads. A variable in a move, a `-C` or a `--git-dir` leads to each
value that the command itself writes for it, by an assignment or by the words of a `for`. A `cd` that
names where the shell already stands, as `cd "$(pwd)"`, is followed, but in a command that may hand a shell a
text; after one that fails, or that the shell alone can tell, a command is judged where the shell stood
before it too. A git alias or a script that
pushes stays out of its sight. It denies, with the form to use instead, a push that `git -C`, `--git-dir` or
`GIT_DIR` takes to another place, so that it is judged where it runs; it denies `git add -p` (no terminal: it
stages blind) and a push with `--no-verify`; it refuses a push to the default branch and asks before any other push,
except, in a cloud session, a plain push of the branch the session is on, of branches that the clone knows or that
the command creates with `checkout -b` or `switch -c` (to a remote of the clone, and a `claude/` one unless the clone
records the default branch), and a dry run whose first word says so, unless `xargs` adds to it words that this hook
cannot read. In a cloud session, it also refuses a deletion on the remote,
which the proxy of the session rejects. A variable in a push is read when the command writes its value
once, before anything else can change it. Only the other machine knows the branch of a push that `ssh` runs: one that
names the default branch is refused, any other is asked about, with a `-C` or in a cloud session too. It
asks before a commit message that skips CI, and refuses one that carries the proof of the checks. The
permission rules allow the local forms that can throw work away (`reset --hard`, `clean`, `checkout` and
`restore` of paths, `branch -D`): outside a cloud session, it asks before one of them when uncommitted changes,
untracked files or commits no other ref holds would go, and stays silent when nothing would, or when `ssh` runs
it. In a cloud session it says nothing of them: the work there is the session's own, and nobody is there to
answer. It counts them
where the command stands and in the repository that `--git-dir`, `--work-tree`, `GIT_DIR` or `GIT_WORK_TREE` names,
the last value of a variable that the command sets for others, as by `export`, included. To count
them in another repository than the one it is installed in, it has git leave aside the filters, the hooks,
the file monitor and the remote that the settings there, and in its submodules, name: a file that only its
filter gives back as it was counts as changed, a renamed one as two, and it asks when git cannot count that
way. It runs before
the whole command, so it judges what a `git add` before the commit there stages, and refuses a
commit that any other command precedes: that command could change what the commit records. A commit is held to
pre-commit in the repository that `--git-dir` or its own `GIT_DIR` names too, not in one that an `export` names. It
also refuses a commit that a string or a heredoc handed to a shell, `env -S`, a
`$(...)` between double quotes or words that `xargs` adds run, which it cannot hold to pre-commit; one
that `ssh` runs is the other machine's.
"""
from __future__ import annotations

import hashlib
import heapq
import json
import math
import os
import re
import shlex
import shutil
import subprocess
import sys
from collections.abc import Callable, Collection, Iterable, Iterator
from functools import lru_cache, reduce
from itertools import dropwhile, product, takewhile
from pathlib import Path
from typing import NamedTuple

TIMEOUT_SECONDS = 540  # under the hook's own timeout in .claude/settings.json
GIT_OPTIONS_WITH_VALUE = {'-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path'}
# What names the repository that git works on, wherever it stands: an option, or the variable it wins over.
REPOSITORY_OPTIONS = {'--git-dir': 'GIT_DIR', '--work-tree': 'GIT_WORK_TREE'}
REPOSITORY_VARIABLE = re.compile(r'(GIT_DIR|GIT_WORK_TREE)\+?=(.*)', re.DOTALL)
WRAPPERS = {'env', 'sudo', 'command', 'exec', 'time', 'nice', 'nohup', 'timeout', 'xargs'}
SHELL_KEYWORDS = {'if', 'then', 'else', 'elif', 'while', 'until', 'do', '!', '{', 'coproc'}
# The word or operator that opens a compound command, and the one that closes it.
BLOCKS = {'if': 'fi', 'while': 'done', 'until': 'done', 'for': 'done', 'select': 'done',
          'case': 'esac', '{': '}', '(': ')', '$(': '$)', '`': '`'}
# What the `time` of the shell takes after its options, where the program of that name takes a command.
TIMED = {*SHELL_KEYWORDS, *BLOCKS, '[[', 'function', 'time'}
# The operator of a command read again without the word that turned out to be none (`shifted`).
SHIFTED = 'shifted'
# The builtins that change the directory of the shell, and what may stand before one and leaves it in that
# shell, unlike `env` or `exec`.
MOVES = {'cd', 'pushd', 'popd'}
SAME_SHELL = {'builtin', 'command', 'time'}
# The places a command may leave the shell in can double with each move it may skip: past this many
# the guard refuses the command rather than run past its timeout.
MAX_PLACES = 1024
REFUSED_PLACES = ('Blocked: too many directories this command may run in for the git guard to follow. '
                  'Split it, or write each step as a subshell, `(cd <dir> && ...)`.')
# A variable that a word names, and a value that the command itself writes for one: a text without expansion.
VARIABLE = re.compile(r'\$(?:(\w+)|\{(\w+)\})')
WRITTEN_VALUE = re.compile(r'([A-Za-z_]\w*)=([^$`]+)', re.DOTALL)
DECLARES = {'export', 'declare', 'local', 'readonly', 'typeset'}
# Each value of a variable gives one more directory to follow: past this many for one command, none is.
MAX_VALUES = 64
# A word that assigns before a command: `x=1`, `x+=1`, `x[0]=1`. Its value may span several lines.
ASSIGNMENT = re.compile(r'\w+(?:\[.*\])?\+?=.*', re.DOTALL)
# What a wrapper takes for a variable even where no shell would, as in `env a.b=1`. `sudo` runs a path that
# holds a `=` when it starts with `/` or follows `--`: a `/` before the `=` is read as a command there.
WRAPPER_ASSIGNMENT = {'env': re.compile(r'.*=.*', re.DOTALL), 'sudo': re.compile(r'[^/=]+=.*', re.DOTALL)}
# A duration in the forms `timeout` reads: `60`, `1.5m`, `.5`, `1e1`, `0x10`, `0x1.8p3`, `inf`.
DURATION = re.compile(r'\+?(?:0x(?:[\da-f]+(?:\.[\da-f]*)?|\.[\da-f]+)(?:p[+-]?\d+)?'
                      r'|(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|inf(?:inity)?)[smhd]?', re.IGNORECASE)
# The options of each wrapper whose value is the next word, as (short letters, long names): from `--help`
# (coreutils 9.4, findutils 4.9.0, sudo 1.9.15), `help exec`, coreutils' NEWS (`env -a`, `--env0-from`), the
# manual pages of GNU time and sudo, and those of the BSD `env` and `xargs`. `env -S` is left out: its
# string stays where the command is, and `texts` reads it.
VALUE_OPTIONS = {
    'env': ('CLPUau', ('--argv0', '--chdir', '--env0-from', '--unset')),
    'exec': ('a', ()),
    'nice': ('n', ('--adjustment',)),
    'sudo': ('CDRTUacghprtu', ('--auth-type', '--chdir', '--chroot', '--close-from', '--command-timeout', '--group',
                               '--host', '--login-class', '--other-user', '--prompt', '--role', '--type', '--user')),
    'time': ('fo', ('--format', '--output')),
    'timeout': ('ks', ('--kill-after', '--signal')),
    'xargs': ('EIJLPRSadns', ('--arg-file', '--delimiter', '--max-args', '--max-chars', '--max-procs',
                              '--process-slot-var')),
}
# The letters whose value, if any, is the rest of their word: no option follows them there.
ATTACHED_VALUE = {'env': 'S', 'xargs': 'eil'}
# The option of each wrapper that names the directory its command runs in.
CHDIR = {'env': ('C', '--chdir'), 'sudo': ('D', '--chdir')}
MOVER = re.compile(r'\b(?:env|sudo)\b')
WORKING_DIRECTORY = re.compile(r'\$(?:PWD\b|\{PWD\})')
# How a `cd` names where the shell already stands, and the top of the repository there.
OWN_PLACE = re.compile(r'\$\(\s*pwd\s*\)|`\s*pwd\s*`')
OWN_TOP = re.compile(r'\$\(\s*git\s+rev-parse\s+--show-toplevel\s*\)|`\s*git\s+rev-parse\s+--show-toplevel\s*`')
NAMES_OWN_PLACE = re.compile('|'.join(each.pattern for each in (WORKING_DIRECTORY, OWN_PLACE, OWN_TOP)))
# The sign of what the shell expands between double quotes too.
EXPANSION_SIGN = re.compile(r'[$`]')
# What may run before a commit in the same command: it changes neither the tree nor the index.
# `git add` changes the index; what it stages is judged with the commit.
HARMLESS_COMMANDS = {'true', ':', 'export'}
SHELLS = {'bash', 'sh', 'zsh', 'dash', 'ash', 'ksh'}
# A shell reads a heredoc as script; so do `.`, `source` and what `eval` runs, none of which takes a shell
# string after `-c`.
SCRIPT_READERS = SHELLS | {'.', 'source', 'eval'}
SHELL_STRING = re.compile(r'-[a-zA-Z]*c[a-zA-Z]*')  # `-c` alone or in a cluster, as in `-Eec`
SHELL_OPTION_WITH_VALUE = re.compile(r'[-+][a-zA-Z]*[oO]|--rcfile|--init-file')
# An option of `ssh` whose value is the next word, after letters that take none, from its synopsis.
SSH_OPTION_WITH_VALUE = re.compile(r'-[46AaCfGgKkMNnqsTtVvXxYy]*[BbcDEeFIiJLlmOoPpQRSWw]')
REMOTE = 'ssh'  # the `via` of what runs on another machine, where the local repository tells nothing
# `ssh` and the words after it, quoted ones whole, up to an operator or a substitution.
SSH_CALL = re.compile(r"""(?<![\w.-])ssh(?:[ \t]+(?:[^\s'"|;&()<>`\\]|\\.|'[^']*'|"(?:[^"`$\\]|\\.|\$(?!\())*")+)+""")
# The word that stands for a dropped heredoc body: `Q`uoted or `U`nquoted delimiter, then the body's key in
# `BODIES`. The body itself in a word would take the lexers a time that grows as its square.
BODY_WORD = 'HEREDOC_BODY_'
BODIES: dict[str, str] = {}
# That word alone, or as what a `cat` prints in a substitution.
BODY_ALONE = re.compile(rf'\s*(?:(?:\$\(|`)\s*cat\s*<<<\s*)?{BODY_WORD}([QU])([0-9a-f]{{64}})\s*[)`]?\s*')
# What opens a substitution in an unquoted body, an escaped character taken whole.
IN_BODY = re.compile(r'\\.|\$\(|`', re.DOTALL)
# What bash drops the backslash of in an unquoted body.
ESCAPED = re.compile(r'\\([$`\\])')
# A backtick substitution ends at the first backtick no backslash escapes, whatever quote is open in it.
BACKQUOTED = re.compile(r'`([^`\\]*(?:\\.[^`\\]*)*)`', re.DOTALL)
STANDARD_INPUT = {'/dev/stdin', '/dev/fd/0', '/proc/self/fd/0'}
# The name of a shell, or of a builtin or a program that hands one a text.
NAMES_A_SHELL = r'(?<![\w.])(?:%s)(?![\w.])' % '|'.join(sorted(
    SHELLS | {'SHELL', 'BASH', 'source', 'eval', 'trap', 'ssh', 'su', 'watch', 'flock'}))
# A command that may hand a shell a text: one of those names, or `.` before a path or a redirection.
HANDS_A_TEXT = re.compile(NAMES_A_SHELL + r'|(?<![\w./-])\.[ \t]+(?=[^\s;&|]*[/<])')
# Whether the command given to the hook hands a text: then `$PWD` or `$(pwd)` there may be expanded before the
# shell that reads the text moves. `placed_texts` sets it, and nothing clears it: one hook run, one command.
_HANDS_TEXTS = False
# The permission rules strip some wrappers before matching (timeout, time, nice, nohup and a bare xargs);
# any other hides the command behind it from a rule, as `coproc` does.
UNSTRIPPED_WRAPPERS = {'env', 'sudo', 'command', 'exec', 'coproc'}
SKIP_CI = re.compile(r'\[\s*(skip[\s_-]*ci|ci[\s_-]*skip)\s*\]', re.IGNORECASE)
# The trailer of the proof that the checks were played: `.claude/kit/checks.py run` alone writes it.
PROOF = re.compile(r'Checks-Tree:\s*[0-9a-f]{7,}', re.IGNORECASE)
MAX_SHELL_DEPTH = 3
TRANSPARENT_GIT = {'status', 'diff', 'log', 'show', 'rev-parse', 'rev-list', 'ls-files', 'fetch',
                   'branch', 'describe', 'push', 'commit', 'add', 'stage'}
INTERACTIVE_COMMIT = {'-p', '--patch', '--interactive'}
OPERATOR_CHARS = ';&|()<>\n`'
# What stands before a redirection in a run of them: `&>` is one, not a `&`.
BEFORE_REDIRECTION = re.compile(r'(?:\|\||&&|\|&|&(?!>)|[|;()\n`])*')
# A quoted or escaped text with the digits glued to it, left as they are, or the number of a descriptor:
# a word of its own, where the lexer splits words, that touches `<` or `>`.
DESCRIPTOR = re.compile(r"""((?:\\.|'[^']*'|"(?:\\.|[^"\\])*")\d*)"""
                        r"""|(?<![^ \t\r\n;&|()<>`])\d+(?=[<>])""", re.DOTALL)
DESCRIPTOR_MARK = '\0'
# What `_marked` writes for shlex: a mark for a quoted or escaped character, and the two around the index of
# an expansion.
QUOTED_MARK, HOLDS, HELD_END = '\ue000', '\ue001', '\ue002'
MARKS = re.compile(f'[{QUOTED_MARK}{HOLDS}{HELD_END}]')
PLACE = re.compile(f'{HOLDS}(\\d+){HELD_END}')
# The escapes of `$'...'`, as bash 5.2.21 reads them.
ESCAPE = re.compile(rb"""\\(?: (?P<letter>[abeEfnrtv\\'"?]) | (?P<octal>[0-7]{1,3}) | c(?P<control>\\\\|.)
                        | (?P<hex>x\{[\da-fA-F]*\}?|x[\da-fA-F]{1,2})
                        | (?P<unicode>u[\da-fA-F]{1,4}|U[\da-fA-F]{1,8}) )""", re.VERBOSE | re.DOTALL)
LETTERS = dict(zip(b'abeEfnrtv', b'\a\b\x1b\x1b\f\n\r\t\v'))
# What a `$'...'` spells and a reader could take for a quote, for the end of a word or for an operator is held as
# a character that Unicode keeps for the inside of a program; so is an empty text. `SPELLED` gives it back to a
# text that a shell runs and to a word a guard judges; `ON_ONE_LINE` all but a newline and a tab.
HELD = {character: chr(0xfdd0 + index) for index, character in enumerate(['', *'\n\t\'"\\ $;&|()<>`'])}
SPELLED = {ord(held): character for character, held in HELD.items()}
ON_ONE_LINE = {held: character for held, character in SPELLED.items() if character not in ('\n', '\t')}
# What opens an expansion is held too where single quotes or a backslash make it a text (`_marked`).
AS_TEXT = {ord(character): HELD[character] for character in '$`'}
# In a quoted word, the sign that it is a message, not the name of a shell.
MESSAGE = re.compile(rf'[\s{"".join(AS_TEXT.values())}]')
OUTPUT_TAIL_LINES = 40
REFUSED_CHAIN = ('Blocked: run `git commit` in a Bash command of its own, after staging (`cd` and '
                 'a `git add` of named paths may come first). This hook runs before the whole '
                 'command, so it cannot judge what an earlier part of it stages or writes.')
REFUSED_PLACE = ('Blocked: this folder uses the git directory of the project without being one of its worktrees, so '
                 'this hook runs no pre-commit configuration there. Commit from the project, or from a '
                 'worktree that `git worktree list` names; `git worktree repair` finds one that was moved by hand.')
REFUSED_STRING = ('Blocked: run `git commit` in a Bash command of its own, not inside a string handed to a '
                  'shell (`bash -c`, `eval`, `trap`, `<<<`, `<(...)`, a pipe, a heredoc) or to `env -S`, nor '
                  'in a `$(...)` between double quotes or in an unquoted heredoc, nor from words that `xargs` '
                  'adds: this hook cannot hold that commit to pre-commit.')


# A `<<` and its delimiter, quotes included, read whole or not at all: one that holds a separator or an
# expansion longer than a name is not, and the guards then read the body too. The line that closes a body
# stays in the text, where it must read as a word or two, whatever the delimiter.
DELIMITER = r"""(?: [^ \t\n;&|()<>'"`$\\] | \$(?![\[({'"]) )"""
HEREDOC = re.compile(rf"""<<-?[ \t]*(?!\#)
    ( (?: {DELIMITER} | \\[^\t\n;&|()<>'"`$\\] | '(?:{DELIMITER}|[ ])*' | "(?:{DELIMITER}|[ ])*" )+ )
    (?=[ \t\n;&|()<>]|\Z)""", re.VERBOSE)
# The start of a delimiter whose body is dropped on the line of its `<<` alone, whatever its quotes. With any
# other, as `!`, the `""` of a text (`cout << "";`) or the `"$n"` of a shift, only where that line is plain.
NAMED = re.compile(r"""['"\\]*\w""")
# A line of a body: alone where the delimiter has quotes, else with the next ones that a backslash joins to it.
BODY_LINE = re.compile(r'[^\n]*')
JOINED_LINE = re.compile(r'(?:\\.|[^\\\n])*\\?', re.DOTALL)
# One that no backslash escapes.
BACKTICK = re.compile(r'(?<!\\)(?:\\\\)*`')
# What opens or closes a quote, an expansion or a process substitution, an escaped character taken
# whole: the shell keeps each in the word it sits in, whatever its quotes, and shlex does not. A `$$` opens none.
PART = re.compile(r"""\\.|\$\$|\$[({']|[<>]\(|[`"'()}]""", re.DOTALL)
PART_OR_COMMENT = re.compile(rf'{PART.pattern}|(?<![^\s;&|()])#', re.DOTALL)
# The rest of a single-quoted text, where nothing expands.
SINGLE_QUOTED = {"'": re.compile(r"[^']*'"), "$'": re.compile(r"(?:\\.|[^'\\])*'", re.DOTALL)}
PROCESS_SUBSTITUTIONS = ('<(', '>(')
EXPANSIONS = ('$(', '${', '`', *PROCESS_SUBSTITUTIONS)
CLOSERS = {'$(': ')', '<(': ')', '>(': ')', '${': '}', '`': '`', '"': '"'}
# How `as_words` names the word a process substitution gives its command: a path, as the shell's.
SUBSTITUTED = '/dev/fd/ps'
SUBSTITUTED_WORD = re.compile(rf'{SUBSTITUTED}\d+')
# The `<` or `>` and parenthesis that open one: `;(` in its place reads it as a command where it stands.
SUBSTITUTION_OPENER = re.compile(r'[<>]\(')
PRINTF_DIRECTIVE = re.compile(r'%[^a-zA-Z%]*[a-zA-Z%]')
# The options of `xargs`, after letters that take no value: `-I {}`, `-i`, `-i{}` and `--replace`; those that
# have GNU `xargs` drop a replacement given before them and add the words it reads (`-n1` does not); those
# that name another input or another separator.
XARGS_REPLACE = re.compile(r'(?:-[0oprtx]*[Ii]|--r[a-z]*=?)(.*)', re.DOTALL)
XARGS_APPENDS = re.compile(r'-[0oprtx]*(?:[Ll]|n(?!1$))|--max-(?:l|args(?!=?1$))')
XARGS_ELSEWHERE = re.compile(r'-[oprtx]*[0ad]|--(?:nu|a|d)')
# What the shell may replace in a printed text, by one word or by several.
EXPANDED = re.compile(r'[$`*?\[{]')
QUOTED = re.compile(r"""\\.|'[^']*'|"(?:\\.|[^"\\])*["]""")
CONTINUED = re.compile(r'\\\r?\n')
COMMENT_LINE = re.compile(r'(?m)^[ \t]*#.*$')
# What `_without_comments` reads, one piece after the other. A text that no alternative matches is a
# doubt: a quote that does not close, `$[`, a `${...}` or a `((...))` that holds a quote or an expansion,
# an escape in backticks that changes the text they run.
EXPANSION = r"""(?: \\(?!\r?\n). | \$\$ | \$\{[^{}()'"`\\\n]*\} | \$\(\([^()'"`\\\n]*\)\) | \$(?![({\[]|\\\r?\n) )"""
BACKTICKS = r'`(?P<body>(?:\\[^`$"\\]|[^`\\])*)`'
IN_COMMAND = re.compile(rf"""
    (?P<join> \\\n ) | (?P<blank> [ \t\n;&|]+ ) | (?P<hash> \# ) | {BACKTICKS}
    | (?P<open> [$<>]\((?!\() | " ) | (?P<heredoc> <<(?!<) )
    | (?P<operator> <<< | [<>] | \(\) | \(\([^()'"`\\\n]*\)\) ) | (?P<group> \((?!\() ) | (?P<end> \) )
    | (?P<keyword> (?:case|\[\[)(?=[ \t\n;&|()<>\\]|\Z) | \]\](?=[ \t\n;&|()<>]|\Z) )
    | (?P<text> '[^']*' | \$'(?:\\.|[^'\\])*' | (?!\$'){EXPANSION} | [^ \t\n;&|()<>'"`\\$\#]+ )
    """, re.VERBOSE | re.DOTALL)
IN_DOUBLE_QUOTES = re.compile(rf"""
    (?P<join> \\\n ) | {BACKTICKS} | (?P<open> \$\((?!\() ) | (?P<end> " ) | (?P<text> {EXPANSION} | [^"`\\$]+ )
    """, re.VERBOSE | re.DOTALL)
# Inside a `${...}`: a quote, a backslash or a parenthesis there is a doubt.
IN_BRACES = re.compile(rf"""
    {BACKTICKS} | (?P<open> \$\((?!\() | \$\{{ ) | (?P<end> \}} ) | (?P<text> \$\$ | \$(?![({{\[]) | [^{{}}()'"`\\\n$]+ )
    """, re.VERBOSE)
# What a piece leaves before the next one, `word` for any other. After a `blank`, a `#` starts a comment;
# after a `word`, it is part of it; after an `operator`, it depends on what the operator is.
LEAVES = {'blank': 'blank', **dict.fromkeys(('open', 'heredoc', 'operator', 'group', 'end'), 'operator')}


class Settled(str):
    """A text whose comments are gone and whose lines are joined already: neither is read again."""


class Doubtful(str):
    """A text whose comments cannot be told, read as what follows a doubt (`_join_lines`): its backslashes
    were read once, the shell expands it first, or it comes from such a text."""


class Expansion(NamedTuple):
    """A `$(...)`, a pair of backticks, a `${...}` or a `$((...))` that no other holds."""
    text: str  # as written
    bodies: tuple[str, ...]  # what it runs
    quoted: bool  # whether a double quote is open around it


class Word(str):
    """A word as the command gets it: its quotes gone, its expansions as written."""
    runs: tuple[str, ...] = ()  # what the shell runs for it outside double quotes, where it may become no word
    quoted: tuple[str, ...] = ()  # what it runs for it between them
    left: str = ''  # the word without its expansions outside double quotes
    bare: str = ''  # the word with every expansion as an `N`
    parts: tuple[str | Expansion, ...] = ()  # the word cut where each expansion starts and ends
    message: bool = False  # whether it is a quoted text of several words, or one that quotes an expansion
    literal: bool = False  # whether quotes or a backslash hold a part of it: the shell then sees no keyword


def _dropped_heredocs(command: str, every: bool = False) -> list[tuple[int, int, int, str]]:
    """For each heredoc that no shell reads by its line: where its `<<` is, where its body starts and ends,
    and what to read there first (`_heredoc_end`). The body stays when the command is a shell: it runs the
    lines. From the first doubt of `_without_comments` on, a `<<` is judged on its line, whatever was opened
    on an earlier one, and may be a shift or a text: nothing is dropped when no line closes it. With `every`,
    a heredoc that a shell reads counts too, one of each line."""
    _, rest, bodies = ('', command, []) if isinstance(command, Doubtful) else _without_comments(command)
    doubt = len(command) - len(rest)
    found = [body for body in bodies if body[2] <= doubt]
    at = max(found[-1][2] if found else 0, command.rfind('\n', 0, doubt) + 1)  # where the line of the doubt starts
    known = doubt - at
    alone = 0  # up to where a `<<` is judged without the next lines, which its arguments may take too
    waited, reached = [], doubt  # what is open since the doubt, and up to where it was followed
    endless = set()  # the `<<` that no line closes up to where it may, not to be sought again
    while at < len(command):
        body = command.find('\n', at) + 1 or len(command)
        after = None
        opened = _heredoc_of_data(command[at:body].removesuffix('\n'), known, every)
        if opened and at >= alone and (more := _body_start(command, at, at + opened.start(), [])) > body:
            opened = _heredoc_of_data(command[at:more].removesuffix('\n'), known, every)
            if opened:
                body = more
            else:
                alone = more
        if opened:
            reached = _follow(command, reached, at + opened.start(), waited)
            end = len(command)
            if '`' in dict(waited) and (tick := BACKTICK.search(command, at + opened.end())):
                end = tick.end() - 1  # backticks end what they hold, a heredoc included
            held = any(closer == ')' and place is not None for closer, place in waited)
            if (opened[0], held, end) not in endless:
                after = _heredoc_end(command[:end], opened, body, held)
            if after is None:
                endless.add((opened[0], held, end))
            reached = max(reached, at + opened.end())
        reached = _follow(command, reached, body, waited)
        if after:
            found.append((at + opened.start(), body, *after))
            body = after[0]
            reached = max(reached, body)
        at, known = body, 0
    return found


def _strip_heredocs(command: str) -> str:
    """`command` without the bodies of `_dropped_heredocs`, which are data for the commands that read them."""
    read, at = [], 0
    for _, start, end, closing in _dropped_heredocs(command):
        read += command[at:start], closing
        at = end
    return ''.join(read) + command[at:]


def _substitution(body: str, start: int) -> str:
    """What the `$(` at `start` of `body` holds, up to the end of `body` when nothing closes it."""
    held = as_words(body, ('$(',), start, first=True)[1]
    if '<<' in (held[0][1] if held else body[start:]):
        rest = body[start:]
        for _, opening, end, _ in _dropped_heredocs(rest):
            rest = rest[:opening] + '_' * (end - opening) + rest[end:]  # the quotes of a heredoc open nothing
        held = as_words(rest, ('$(',), first=True)[1]
    return body[start + 2:][:len(held[0][1]) if held else None]


def _expanded(body: str) -> list[tuple[str, str]]:
    """Each substitution that bash runs in an unquoted heredoc `body`, where quotes protect nothing: as written,
    '' for one that nothing closes, of which bash runs nothing, and what it runs."""
    body, found, at = CONTINUED.sub('', body), [], 0
    while opened := IN_BODY.search(body, at):
        start, at = opened.span()
        if opened[0].startswith('\\'):
            continue
        if opened[0] == '`':
            closed = BACKQUOTED.match(body, start)
            inner, at = (closed[1], closed.end()) if closed else (body[at:], len(body))
            found.append((closed[0] if closed else '', re.sub(r'\\([$`\\])', r'\1', inner)))
        else:
            inner = _substitution(body, start)
            at += len(inner)
            found.append((f'$({inner})' if body.startswith(')', at) else '', inner))
            at += 1
    return found


def _scripts(text: str) -> Iterator[tuple[re.Match, int, int]]:
    """Each heredoc that `_dropped_heredocs` leaves to a shell: its `<<`, where its body starts and ends. One whose
    delimiter has quotes comes before those that its own body opens."""
    read, waited = 0, []  # up to where `text` was followed, and what is open there (`_follow`)
    # Where to turn, by the start of a body to pass over or the end of one to read: where to go on, with what
    # was open before the bodies. A quote in a body ends with it. Of two that end together, the outer is last.
    turns: list[tuple[int, int, int, list[tuple[str, int | None]]]] = []
    following: dict[int, int] = {}  # by where the bodies of a line start, where the next one does
    dropped = {opening: end for opening, _, end, _ in _dropped_heredocs(text)}
    for opened in HEREDOC.finditer(text):
        opening = opened.start()
        while turns and turns[0][0] <= opening:
            _, _, read, before = heapq.heappop(turns)
            waited = list(before)
        if opening < read:
            continue  # in a body
        read = _follow(text, read, opening, waited)
        line = text.rfind('\n', 0, opening) + 1
        if (read > opening or waited and waited[-1][0] in '"}' or text[line:opening].endswith('<')
                or _in_arithmetic(text[line:opening])):
            continue  # in quotes or a comment, a here-string, a shift
        held = any(closer == ')' and place is not None for closer, place in waited)
        before = list(waited)
        body = _body_start(text, opening, opening, before)
        to_a_shell = _hands_to_a_shell(text[line:body])
        if not to_a_shell and opening not in dropped:
            continue
        start, quoted = following.get(body, body), _is_quoted(opened)
        # One that no line closes ends with the text, or with the body that holds it.
        end = limit = min((turn[0] for turn in turns if turn[0] >= start), default=len(text))
        following[body] = limit
        if opening in dropped:
            end = dropped[opening]
        elif closed := _heredoc_end(text[:limit], opened, start, held):
            end = closed[0]
        if end < limit:
            following[body] = min((BODY_LINE if quoted else JOINED_LINE).match(text, end).end() + 1, limit)
        # Its shell gets the body of a quoted delimiter as written: it is read on as part of `text`.
        heapq.heappush(turns, (end if to_a_shell and quoted else start, -opening, end, before))
        if to_a_shell:
            yield opened, start, end


def _with_scripts_as_read(text: str) -> str:
    """`text` with each heredoc of `_scripts` as its shell gets it: its delimiter in quotes, its body without the
    backslashes that bash drops first, one of which hides what a backtick behind it runs. What bash runs in the
    body stands before it, since the quotes, comments and `cd` of the script come too late to matter there."""
    if isinstance(text, Settled) or '<<' not in text or not IN_BODY.search(text):
        return text
    edits: list[tuple[int, int, str]] = []
    for opened, start, end in _scripts(text):
        if _is_quoted(opened):
            continue
        body = text[start:end]
        script = ESCAPED.sub(r'\1', body)
        if runs := [written for written, _ in _expanded(body) if written]:
            script = f': {" ".join(runs)}\n{script}'
        if script != body:
            edits += (*opened.span(1), f"'{opened[1]}'"), (start, end, script)
    return _edited(text, edits)


def _here_string(opened: re.Match, body: str) -> str:
    """A here-string whose word holds the `body` of the heredoc `opened`."""
    key = hashlib.sha256(body.encode(errors='surrogatepass')).hexdigest()
    BODIES[key] = body
    return f"<<< {BODY_WORD}{'Q' if _is_quoted(opened) else 'U'}{key}"


def _edited(text: str, edits: list[tuple[int, int, str]]) -> str:
    """`text`, as doubtful as it was, with what stands instead from the start to the end of each of `edits`: one
    inside another goes with it."""
    kept, at = [], 0
    for start, end, instead in sorted(edits):  # the delimiters of a line stand before its bodies
        if start >= at:
            kept += text[at:start], instead
            at = end
    read = ''.join(kept) + text[at:]
    return Doubtful(read) if isinstance(text, Doubtful) else read


def _with_moved_scripts(text: str) -> str:
    """`text` with each heredoc of a shell that an `env -C` or a `sudo -D` moves as a here-string, for `_flow` to
    see where that shell reads it: the lines of its body pass for the next commands, where the shell stands."""
    if isinstance(text, Settled) or '<<' not in text or not MOVER.search(text):
        return text
    edits: list[tuple[int, int, str]] = []
    for opened, start, end in _scripts(text):
        segments = re.split(r'[|;&(]', text[text.rfind('\n', 0, opened.start()) + 1:start])
        if any(_runs_a_shell(segment) and _past_wrappers(_words(segment))[1] for segment in segments):
            edits += (*opened.span(), _here_string(opened, text[start:end])), (start, end, '')
    return _edited(text, edits)


def _as_here_strings(text: str, every: bool = False) -> tuple[str, list[str]]:
    """`text` with each dropped heredoc as a here-string whose word holds its body, for `_flow` to see
    what a shell reads of it, and what bash runs in those bodies. `every` is that of `_dropped_heredocs`."""
    if isinstance(text, Settled) or '<<' not in text:
        return text, []
    kept, runs, at = [], [], 0
    for opening, start, end, closing in _dropped_heredocs(text, every):
        opened = HEREDOC.match(text, opening)
        body, quoted = text[start:end], _is_quoted(opened)
        if not quoted:
            runs += [run for _, run in _expanded(body)]
        kept += text[at:opening], _here_string(opened, body), text[opened.end():start]
        # The line of the delimiter goes with the body; before a `)`, what follows the delimiter runs.
        at = end if closing else (BODY_LINE if quoted else JOINED_LINE).match(text, end).end() + 1
    if not kept:
        return text, []
    rewritten = ''.join(kept) + text[at:]
    return (Doubtful(rewritten) if isinstance(text, Doubtful) else rewritten), runs


def _held_body(word: str) -> str | None:
    """The body that `word` stands for, or that it prints with a `cat`; None for any other word."""
    found = BODY_ALONE.fullmatch(_as_here_strings(Doubtful(word))[0])
    body = BODIES.get(found[2]) if found else None
    if body is None:
        return None
    if found[1] == 'Q' or not re.search(r'[\\$`]', body):
        return body
    # The heredoc drops these backslashes before the shell reads its script.
    return Doubtful(ESCAPED.sub(r'\1', body))


def _heredoc_of_data(line: str, known: int = 0, every: bool = False) -> re.Match | None:
    """The `<<` of `line`, from `known` on, that opens a heredoc no shell reads, judged on this line alone; with
    `every`, the first that opens a heredoc."""
    opened = next((found for found in HEREDOC.finditer(line, known)
                   if NAMED.match(found[1]) and line[max(found.start() - 1, 0):found.start()] != '<'
                   and _opens_a_heredoc(line[:found.start()])), None)
    return None if opened and not every and _hands_to_a_shell(line) else opened


def _hands_to_a_shell(line: str) -> bool:
    """Whether a command of `line` is a shell, which may read the heredoc that the line opens."""
    return any(_runs_a_shell(segment) for segment in re.split(r'[|;&(]', _without_ssh_commands(line)))


def _without_ssh_commands(line: str) -> str:
    """`line` with each `ssh` that has the other machine run its standard input cut to its name. A shell named
    between the quotes of its command is there, not here: the heredoc is judged as what `ssh` runs."""
    return SSH_CALL.sub(lambda found: REMOTE if _reads_its_script(_words(found[0])) else found[0], line)


def _follow(text: str, start: int, stop: int, waited: list[tuple[str, int | None]]) -> int:
    """Read `text` from `start` to `stop`, and keep in `waited` the closer of each quote, expansion and group
    still open, innermost last, with its place, None for a group. Where the reading ends: at `stop`, or past
    it when a text between single quotes or an escaped newline goes further."""
    while (found := PART_OR_COMMENT.search(text, start, stop + 1)) and found.start() < stop:
        part, start = found[0], found.end()
        inner = waited[-1][0] if waited else ''
        if part == '#':
            if inner not in ('"', '}'):
                ends = (text.find(end, start) for end in ('\n', '`' if '`' in dict(waited) else '\n'))
                start = min((end for end in ends if end >= 0), default=len(text))
        elif part in SINGLE_QUOTED and inner != '"':
            rest = SINGLE_QUOTED[part].match(text, start)
            start = rest.end() if rest else start
        elif part == inner:
            waited.pop()
        elif part in CLOSERS and not (inner == '"' and part in PROCESS_SUBSTITUTIONS):
            waited.append((CLOSERS[part], found.start()))
        elif part == '(' and inner == ')':
            waited.append((')', None))
    return max(start, stop)


def _body_start(text: str, read: int, opening: int, waited: list[tuple[str, int | None]]) -> int:
    """Where the body of the heredoc whose `<<` is at `opening` in `text` starts: after the first newline that
    no backslash, quote or expansion holds, but those that hold the `<<` too. A group holds none. `waited` is
    what is open at `read`, before the `<<`, and then at the body (`_follow`)."""

    def innermost() -> int | None:
        return next((place for _, place in reversed(waited) if place is not None), None)

    _follow(text, read, opening, waited)
    holding, at = innermost(), HEREDOC.match(text, opening).end()
    while (newline := text.find('\n', at)) >= 0:
        at = _follow(text, at, newline, waited)
        if at == newline and innermost() in (None, holding):
            return newline + 1
        at = max(at, newline + 1)
    return len(text)


def _opens_a_heredoc(before: str) -> bool:
    """Whether a `<<` that follows `before` on its line is an operator: not inside quotes, not in a
    comment, not a shift in arithmetic. A heredoc in `"$(cat <<E` is judged from that `$(` on, since the
    quote around it is still open. Keeping the body of a doubtful one makes the guard read more, but
    for what a quote of that body hides."""
    if _in_arithmetic(before):
        return False
    if '$(' in before:
        before = before[before.rfind('$(') + 2:]
    if re.search(r'(^|\s)#', before) or re.search(r'[;&|(]#', QUOTED.sub('_', before)):
        return False
    try:
        shlex.split(before)
    except ValueError:
        return False
    return True


def _in_arithmetic(before: str) -> bool:
    """Whether what follows `before` on its line is in an arithmetic expression, as in `$((1<<2))` or `((x = 1<<2))`."""
    return '((' in before and before.rfind('))') < before.rfind('((')


def _runs_a_shell(segment: str) -> bool:
    """Whether `segment` runs a shell, which executes a heredoc it reads."""
    words = _words(segment)
    start = command_index(words)
    return start < len(words) and (Path(words[start]).name in SHELLS
                                    or words[start] in SCRIPT_READERS)


def _is_plain(line: str) -> bool:
    """Whether no command of `line`, read already and free of substitutions, can hand its heredoc to a shell:
    it names none, even between quotes, the shell expands the name of no command, and its output goes to
    nothing that the next lines hold."""
    commands = quoted_commands(Settled(line))
    if commands is None or re.search(r'\|&?\s*$', line) or re.search(NAMES_A_SHELL, re.sub(r"""['"\\]""", '', line)):
        return False
    return not any(words[0] in SHELL_KEYWORDS or re.search(r'^\.$|\$', ''.join(words[command_index(words):][:1]))
                   for words in commands)


def _is_quoted(opened: re.Match) -> bool:
    """Whether the delimiter of the heredoc `opened` has quotes, so that bash expands nothing in its body."""
    return re.search(r"""['"\\]""", opened[1]) is not None


def _spelled(escape: re.Match) -> bytes:
    """What an `ESCAPE` spells, `HELD` when a reader could be misled."""
    kind, part = escape.lastgroup, escape[escape.lastgroup]
    if kind == 'letter':
        code = LETTERS.get(part[0], part[0])
    elif kind == 'control':
        code = 0x7f if part == b'?' else part[0] & 0x1f
    elif kind == 'octal':
        code = int(part, 8) & 0xff
    elif kind == 'hex':
        code = int(part.strip(b'x{}') or b'0', 16) & 0xff
    else:
        code = int(part[1:], 16)
    if code > sys.maxunicode:
        return escape[0]
    if chr(code) in HELD:
        return HELD[chr(code)].encode()
    return chr(code).encode('utf-8', 'surrogatepass') if kind == 'unicode' else bytes([code])


def _as_plain_quotes(body: str) -> str:
    """`$'body'` as shlex reads it: its value between plain single quotes, with no quote nor backslash in it,
    since shlex is not always where the shell is, as inside a `"$(...)"`."""
    spelled = ESCAPE.sub(_spelled, body.encode('utf-8', 'surrogatepass'))
    value = spelled.partition(b'\0')[0].decode('utf-8', 'surrogateescape')  # a NUL ends the text
    # shlex drops the quotes: operators alone would pass for real ones.
    misread = HELD if not value.strip(OPERATOR_CHARS) else '\'"\\'
    return "'" + (''.join(HELD[c] if c in misread else c for c in value) or HELD['']) + "'"


def _heredoc_end(text: str, opened: re.Match, start: int, held: bool) -> tuple[int, str] | None:
    """Where `text` goes on after the body of the heredoc `opened`, which starts at `start`, and what to read
    there first; None when no line closes it. It goes on at the line that is the delimiter. In a `$(` or a
    `<(` (`held`), bash 5.2 also takes a line that starts with the delimiter and holds a `)` further on, and
    runs what follows the delimiter: `text` goes on there, after the delimiter as a line of its own."""
    delimiter = re.sub(r"""['"\\]""", '', opened[1])
    # Where the lines are joined, a delimiter that a backslash cuts in two still ends the body.
    joined = '' if _is_quoted(opened) else r'(?:\\\n)*'
    before = (r'(?:\t|\\\n)*' if joined else r'\t*') if opened[0].startswith('<<-') else joined
    starts = re.compile(before + ''.join(re.escape(char) + joined for char in delimiter))
    lines = JOINED_LINE if joined else BODY_LINE
    while start < len(text):
        end = lines.match(text, start).end()
        found = starts.match(text, start, end)
        if found and found.end() == end:
            return start, ''
        if found and held and ')' in text[found.end():end]:
            return found.end(), f'{delimiter}\n'
        start = end + 1
    return None


def _without_comments(text: str, rewritten: bool = True) -> tuple[str, str, list[tuple[int, int, int, str]]]:
    """`text` as bash reads it, its comments and the bodies of its heredocs dropped and its continued lines
    joined, up to the first piece in doubt; the rest, untouched; and for each body, where its `<<` is, where
    it starts and ends in `text`, and what to read in its place (`_heredoc_end`). A text wrongly taken for a
    comment or a body would hide a command from every guard, so a doubt goes back to the start of the
    outermost quote or expansion that holds it, or to the `<<` of its line, and a body is dropped only when
    its line alone tells that no shell reads it, or when that line is plain. Without a doubt, each `$'...'`,
    which shlex would misread, is `rewritten`."""
    kept: list[str] = []
    bodies: list[tuple[int, int, int, str]] = []
    # Innermost last: `"`, `[[`, `[[(` for a group in one, `array`, and `(` for a `$(`, a `<(` or a group in
    # one of them.
    opened: list[str] = []
    outermost = (0, 0)  # where the first of them starts, in `text` and in `kept`
    # The `<<` whose line is being read: its match, its place in `kept`, and how many were open there.
    heredoc: tuple[re.Match, int, int] | None = None
    line, nested = 0, False  # where the line that nothing holds starts in `kept`, and whether it holds a group

    def of_data(opening: int, body: int) -> bool:
        start = text.rfind('\n', 0, opening) + 1
        found = _heredoc_of_data(text[start:body - 1])
        return found is not None and start + found.start() == opening  # not a `<<` in a text before it

    before, word, subscript, at = 'blank', 0, False, 0
    while at < len(text):
        inner = opened[-1] if opened else ''
        found = (IN_DOUBLE_QUOTES if inner == '"' else IN_COMMAND).match(text, at)
        if found is None:
            break
        kind, part, end = found.lastgroup, found[0], found.end()
        if kind == 'blank' and subscript:
            break  # in `m[a #b]=c`, the `#` starts no comment
        if heredoc and kind == 'blank' and '\n' in part:
            if len(opened) != heredoc[2]:
                break  # after a group or a `[[` the body starts here, after a `$(` further on
            part = text[at:text.index('\n', at) + 1]
            opening, body = heredoc[0], at + len(part)
            closed = _heredoc_end(text, opening, body, '(' in opened)
            if closed is None and opened:
                break
            closing, delimiter = closed or (len(text), '')  # bash ends it with the text
            if closing > body:
                # Without quotes around its word, bash runs the substitutions of a body.
                expands = not _is_quoted(opening) and re.search(r'\$\(|`', CONTINUED.sub('', text[body:closing]))
                if not of_data(opening.start(), body) and (nested or expands or not _is_plain(''.join([*kept[line:], part]))):
                    break
                bodies.append((opening.start(), body, closing, delimiter))
            part, end, heredoc = part + delimiter, closing, None
        opens = kind == 'open' or (part == '[[' and kind == 'keyword' and before != 'word')
        if kind == 'join':
            # Between two characters, it may join an operator or a keyword that this would not see.
            if inner != '"' and before != 'blank' and text[end:end + 1] not in ('', ' ', '\t', '\n'):
                break
            at = end
            continue
        if kind == 'hash' and before != 'word':
            if before == 'operator' or inner.startswith('[['):
                break
            newline = text.find('\n', at)
            at = newline if newline >= 0 else len(text)
            continue
        if kind == 'body':
            # bash joins the lines of backticks before it reads them, those of a comment included.
            inside, doubt, dropped = _without_comments(found['body'].replace('\\\n', ''), rewritten)
            dropped = [(at + 1 + opening, at + 1 + start, at + 1 + stop, closing)
                       for opening, start, stop, closing in dropped]
            # Once its lines are joined, a body is no longer where it was.
            if doubt or (dropped and '\\\n' in found['body']) or not all(
                    of_data(opening, start) for opening, start, *_ in dropped):
                break
            part = f'`{inside}`'
            bodies.extend(dropped)
        elif kind == 'heredoc':
            opening = HEREDOC.match(text, at)
            if heredoc or opening is None or subscript:
                break  # the second one of a line, a word this does not read, or a shift, as in `m[1<<n]=c`
            heredoc = opening, len(kept), len(opened)
        elif kind == 'group':
            if inner.startswith('[['):
                opened.append('[[(')
            elif before == 'word' and not re.fullmatch(r'\w+\+?=', text[word:at]):
                break  # a pattern, as in `!(a|b)`: after a word, only an array opens so
            elif inner in ('(', 'array') or before == 'word':
                if not opened:
                    outermost = at, len(kept)
                opened.append('array' if before == 'word' else '(')
        elif part == 'case' and kind == 'keyword' and before != 'word' and {'"', '[['} & set(opened):
            break  # the `)` of its patterns would close a `$(` too early
        elif (kind == 'end' and inner in ('(', 'array', '[[(', '"')) or (
                part == ']]' and before == 'blank' and inner == '[['):
            if heredoc and len(opened) == heredoc[2]:
                break  # what holds the `<<` closes before its body
            opened.pop()
        elif opens:
            if not opened:
                outermost = at, len(kept)
            opened.append('(' if '(' in part else part)
        after = 'word' if inner == '"' and kind == 'end' else LEAVES.get(kind, 'word')
        if after == 'word' and before != 'word':
            word = at
        if kind == 'text' and inner != '"' and part[0] not in "'$\\" and re.search(r'[][]', part):
            # Outside an array, a word that is `[` alone is the command.
            subscript = part.rfind('[') > part.rfind(']') and (inner == 'array' or text[word:end] != '[')
        if rewritten and kind == 'text' and inner != '"' and part.startswith("$'"):
            part = _as_plain_quotes(part[2:-1])
        kept.append(part)
        nested = nested or kind in ('body', 'group') or (opens and part != '"')
        if kind == 'blank' and '\n' in part and not opened:
            line, nested = len(kept), False
        before, at = after, end
    else:
        if not opened:
            return ''.join(kept), '', bodies
    if rewritten:  # what follows a doubt is read again, line by line: a rewritten text could mislead it
        return _without_comments(text, False)
    start, length = outermost if opened else (at, len(kept))
    if heredoc:
        start, length = min((start, length), (heredoc[0].start(), heredoc[1]))
    return ''.join(kept[:length]), text[start:], bodies


def _read_whole(command: str) -> bool:
    """Whether `_join_lines` reads `command` without a doubt, so that what it runs inside itself is intact."""
    return isinstance(command, Settled) or not (
        isinstance(command, Doubtful) or _without_comments(_strip_heredocs(command))[1])


def _join_lines(command: str) -> str:
    """`command` as the lexers take it: without its heredoc bodies and its comments, its continued lines
    joined. From a doubt on, only a line that starts with `#` is dropped, whatever quotes it holds."""
    if isinstance(command, Settled):
        return command
    text = _strip_heredocs(command)
    crude = COMMENT_LINE.sub('', CONTINUED.sub('', text))
    if isinstance(command, Doubtful):
        return crude
    read, rest, _ = _without_comments(text)
    if not rest:
        return read
    try:
        shlex.split(crude)
    except ValueError:
        return crude  # the guards read more in a text whose quotes do not close: a doubt keeps it so
    # The rest starts within a line when something was read before it.
    line, newline, lines = CONTINUED.sub('', rest).partition('\n') if read else ('', '', crude)
    return read + line + newline + COMMENT_LINE.sub('', lines)


def as_words(text: str, openers: tuple[str, ...] = EXPANSIONS, at: int = 0,
             first: bool = False) -> tuple[str, list[tuple[str, str, str]]]:
    """`text` with each outermost expansion of `openers` as one word, and (opener, content, word) for each,
    the opener being '' for a process substitution with no end. One that `openers` leaves out is not
    read as one. With `first`, the reading stops at the end of the first one, and the text is ''."""
    kept: list[str] = []
    held: list[tuple[str, str, str]] = []
    waited: list[str] = []  # the closer of each quote or expansion still open, innermost last
    opened: tuple[str, int, int, int] | None = None  # the outermost one: opener, start, body, depth
    done = position = at
    while found := PART.search(text, position):
        part, position = found[0], found.end()
        quoted = waited[-1:] == ['"']
        if part in SINGLE_QUOTED and not quoted:
            rest = SINGLE_QUOTED[part].match(text, position)
            position = rest.end() if rest else position
        elif waited and part == waited[-1]:
            waited.pop()
            if opened and len(waited) == opened[3]:
                opener, start, body = opened[:3]
                word = f'{SUBSTITUTED}{len(held)}' if opener in PROCESS_SUBSTITUTIONS else 'N'
                kept += text[done:start], word
                held.append((opener, text[body:found.start()], word))
                done, opened = position, None
                if first:
                    return '', held
        elif part in CLOSERS and (part not in PROCESS_SUBSTITUTIONS or part in openers and not quoted):
            if opened is None and part in openers:
                opened = part, found.start(), position, len(waited)
            waited.append(CLOSERS[part])
        elif part.endswith('(') and waited[-1:] == [')']:
            waited.append(')')
    if opened and opened[0] in PROCESS_SUBSTITUTIONS:
        # No end found, as after a `(` in a comment: all that follows may be what it runs.
        start, body = opened[1:3]
        word = f'{SUBSTITUTED}{len(held)}'
        kept += text[done:start], word
        held.append(('', text[body:], word))
        done = len(text)
    return ''.join([*kept, text[done:]]), held


def _processes_apart(command: str) -> tuple[str, list[tuple[str, str, str]]]:
    """`command` with each process substitution as one word, and (opener, what it runs, word) for each."""
    outer, held = as_words(_join_lines(command), PROCESS_SUBSTITUTIONS)
    if not held:
        return command, []
    # Their comments are gone, or in doubt, already: neither is read a second time.
    mark = Settled if _read_whole(command) else Doubtful
    return mark(outer), [(opener, mark(body), word) for opener, body, word in held]


def process_substitutions(command: str) -> tuple[str, list[str]]:
    """`command` with each process substitution as one word, and what each one runs, nested ones included."""
    outer, held = _processes_apart(command)
    bodies = [body for _, body, _ in held]
    for body in bodies:  # it grows: what a body holds is read in turn
        bodies += [type(body)(inner) for _, inner, _ in as_words(body, PROCESS_SUBSTITUTIONS)[1]]
    return outer, bodies


def _words(segment: str) -> list[str]:
    try:
        return shlex.split(segment)
    except ValueError:
        return segment.split()


def _names_a_coprocess(words: list[str]) -> bool:
    """Whether the first of `words`, those after a `coproc`, names the compound command that the next one opens."""
    opens = [(word in BLOCKS or word == '[[') and not getattr(word, 'literal', False) for word in words[:2]]
    return opens == [False, True]


def _command_start(words: list[str]) -> int:
    start = 0
    while start < len(words):
        if words[start] == 'coproc' and _names_a_coprocess(words[start + 1:]):
            start += 2
        elif words[start] in SHELL_KEYWORDS or ASSIGNMENT.fullmatch(words[start]):
            start += 1
        elif words[start] == 'time' and (
                timed := [*dropwhile(('-p', '--').__contains__, words[start + 1:])]) and timed[0] in TIMED:
            start = len(words) - len(timed)
        else:
            break
    return start


def _valued_option(wrapper: str, option: str) -> tuple[str, str | None]:
    """(name, value) of the option in the word `option`, given to `wrapper`, that takes a value: the name is
    '' when none does, the value None when it is the next word."""
    letters, names = VALUE_OPTIONS.get(wrapper, ('', ()))
    if option.startswith('--'):
        name, equals, value = option.partition('=')
        # getopt takes a long name cut short. `sudo --login` is whole, although `--login-class` starts so.
        known = '' if name in ('--', '--login') else next((each for each in names if each.startswith(name)), '')
        return known, value if equals else None
    for at, letter in enumerate(option[1:], 1):
        if letter in ATTACHED_VALUE.get(wrapper, ''):
            break
        if letter in letters:
            return letter, option[at + 1:] or None
    return '', None


def _past_wrappers(words: list[str], values: bool = True) -> tuple[int, list[str]]:
    """(what `command_index` gives, the directory each wrapper before that command moves to, in order)."""
    start, moves = _command_start(words), []
    while start < len(words) and (wrapper := Path(words[start]).name) in WRAPPERS:
        assignment = WRAPPER_ASSIGNMENT.get(wrapper, ASSIGNMENT)
        # What `timeout` reads after its options is its duration, however the shell writes it (`$T`).
        duration_due = values and wrapper == 'timeout'
        start += 1
        directory = None  # of several, a wrapper keeps the last
        while start < len(words):
            word = words[start]
            if word.startswith('-'):
                name, value = _valued_option(wrapper, word) if values else ('', None)
                apart = bool(name) and value is None
                if name in CHDIR.get(wrapper, ()):
                    directory = ''.join(words[start + 1:start + 2]) if apart else value
                start += 2 if apart else 1
            elif duration_due or assignment.fullmatch(word) or DURATION.fullmatch(word):
                duration_due = False
                start += 1
            else:
                break
        if directory is not None:
            moves.append(directory)
    return min(start, len(words)), moves


def command_index(words: list[str], values: bool = True) -> int:
    """The index of the command `words` run, past assignments, keywords and wrappers with their
    options, the values of those, assignments and durations (`env -u X`, `timeout 1.5`, `env a.b=1`).
    Without `values`, an option is skipped alone and a duration only when it reads as one."""
    return _past_wrappers(words, values)[0]


def _split_strings(words: list[str], start: int) -> list[str]:
    """The command line of each `env -S` before the command at `start`: env splits the string into words
    and runs them, followed by the words after it."""
    found: list[str] = []
    prefix = words[:start + 1]
    env = next((index for index, word in enumerate(prefix) if Path(word).name == 'env'), len(prefix))
    for index in range(env + 1, len(prefix)):
        word, rest = words[index], words[index + 1:]
        if short := re.match(r'-[0iv]*S', word):
            value, attached = word[short.end():], len(word) > short.end()
        else:
            name, equals, value = word.partition('=')
            if len(name) < 3 or not '--split-string'.startswith(name):
                continue
            attached = bool(equals)
        if not attached:
            if not rest:
                continue
            value, rest = rest[0], rest[1:]
        found.append(f'env {value} {shlex.join(rest)}')
    return found


def _given_back(words: list[str], characters: dict[int, str] = SPELLED) -> list[str]:
    """`words` with what they hold (`HELD`) as the shell reads it; one that holds nothing stays the `Word` it is."""
    return [word if (given := word.translate(characters)) == word else given for word in words]


def _chdir(here: Path, target: str) -> Path:
    # A variable the shell sets in the same command stays unexpanded (`_written` gives its values), and the
    # directory it names does not exist: the session's own is then judged, and after a `cd` where the shell stood too.
    return here / os.path.expanduser(os.path.expandvars(target))


def _work_tree(here: Path) -> Path | None:
    """What `git rev-parse --show-toplevel` prints in `here`, read without git; None when nothing tells."""
    if not os.path.isdir(here):
        return None
    real = Path(os.path.realpath(here))
    return next((each for each in (real, *real.parents) if os.path.exists(each / '.git')), None)


def _tells_own_place(here: Path) -> bool:
    """Whether what `$PWD` or `$(pwd)` gives a shell that stands in `here` can be told."""
    return not _HANDS_TEXTS and os.path.isdir(here)


def _destination(here: Path, target: str) -> Path:
    """Where `cd <target>` leads a shell that stands in `here`."""
    if _tells_own_place(here):
        if OWN_PLACE.fullmatch(target):
            return here
        if OWN_TOP.fullmatch(target) and (top := _work_tree(here)):
            return top
        target = WORKING_DIRECTORY.sub(lambda _: str(here), target)
    return _chdir(here, target)


def _cd_target(args: list[str]) -> str:
    """The directory `cd <args>` names, past its options; the home directory when it names none."""
    for index, word in enumerate(args):
        if word == '--':
            return args[index + 1] if index + 1 < len(args) else '~'
        if word == '-' or not word.startswith('-'):
            return word
    return '~'


class _Untraceable(Exception):
    """A command that may leave the shell in more places than the guard follows."""


def _either(*groups: tuple[Place, ...]) -> tuple[Place, ...]:
    """The places of `groups`, each once, in order."""
    found = tuple(dict.fromkeys(place for group in groups for place in group))
    if len(found) > MAX_PLACES:
        raise _Untraceable(REFUSED_PLACES)
    return found


class _List:
    """Where the commands of an and-or list may run, as `_pass` reads them one after the other, and where the
    block that holds them, if any, may leave the shell."""

    # Not a dataclass: the other hooks load this file outside `sys.modules`, where one fails.
    def __init__(self, here: tuple[Place, ...], number: int = 0) -> None:
        self.number = number  # the rank of the block among those of the command
        self.start = here  # where the block starts
        self.tested: tuple[Place, ...] = ()  # where its conditions may leave the shell
        self.reached: tuple[Place, ...] = ()  # where its branches that ended may
        self.here = here  # where the next command runs when each move ran
        self.failed: tuple[Place, ...] = ()  # where it runs too, past a `||`
        self.skipped: tuple[Place, ...] = ()  # where the next list runs too: a move after `&&` may not run
        self.left: tuple[Place, ...] = ()  # each place a move of this list left
        self.piped: tuple[Place, ...] = ()  # what the last command left, which a pipe after it does not
        self.unmoved: tuple[Place, ...] = ()  # where the last command, a move that runs, leaves the shell if it fails
        self.link = ''  # the `&&`, `||` or `|` that waits for its command

    @property
    def places(self) -> tuple[Place, ...]:
        return _either(self.here, self.failed)

    @property
    def end(self) -> tuple[Place, ...]:
        """Where the block may leave the shell, once its last list ended."""
        return _either(self.here, self.skipped, self.tested, self.reached)

    def test(self) -> None:
        """Pass the end of a condition of the block: when it fails, the shell may leave the block from there, or from
        where the move that ends it started."""
        self.tested = _either(self.tested, self.unmoved or self.here)

    def branch(self, before: tuple[Place, ...], whole: bool) -> None:
        """Pass the end of a branch of the block, entered from `before`: the next one may run without its moves. With
        `whole`, the shell may leave the block from there too."""
        if whole:
            self.reached = _either(self.reached, self.here)
        self.here = _either(self.here, before, self.tested)

    def move(self, target: tuple[Place, ...], certain: bool) -> None:
        """Pass a command that leads to `target`; `certain` says that it runs, and in this shell,
        unless its operator says otherwise."""
        before = self.places
        self.left, self.piped, self.unmoved = _either(self.left, before), before, ()
        if not certain or self.link in ('||', '|'):
            self.here = _either(target, self.here)
            return
        if self.link == '&&':
            self.skipped = _either(self.skipped, before)
        self.here, self.failed, self.unmoved = target, (), before

    def operate(self, operator: str) -> None:
        """Pass `operator`."""
        if operator == '&&':
            self.link = '&&'
        elif operator == '||':
            self.failed, self.link = _either(self.failed, self.left), '||'
        elif operator in ('|', '|&'):
            self.here, self.link = _either(self.here, self.piped), '|'
        elif operator != '\n' or not self.link:  # a newline after `&&`, `||` or `|` ends nothing
            # `&` runs the whole list in a subshell, which keeps none of its moves.
            self.here = _either(self.here, self.left if operator == '&' else self.skipped)
            self.failed = self.skipped = self.left = self.piped = ()
            self.link = ''


def _close(blocks: list[tuple[str, _List, bool, bool]], current: _List, closer: str) -> _List:
    """The list that holds the block `closer` ends; `current` when none is open."""
    if all(opened != closer for opened, *_ in blocks):
        return current
    while True:
        opened, holder, certain, subshell = blocks.pop()
        if opened == closer:
            break
    if closer == '$)':
        return holder  # what a `$(...)` runs leaves the state of its command as it was
    end = current.end
    # A subshell keeps its `cd`s, and a block without one changes nothing. A backtick may be a quoted
    # one, read as an operator: what its pair holds is judged both ways.
    if subshell or closer == ')' or set(end) == set(holder.places):
        holder.piped = ()
    else:
        holder.move(end, certain)
    holder.link, holder.unmoved = '', ()
    return holder


def _in_shell(words: list[str]) -> tuple[str, list[str]]:
    """(name, arguments) of the command `words` run in the shell itself, past assignments, keywords and
    `SAME_SHELL`; the name is '' without one, when `command -v` only looks it up, or when a `coproc` runs it."""
    start = _command_start(words)
    before, rest = words[:start], words[start:]
    while rest and rest[0] in SAME_SHELL:
        options = [*takewhile(lambda word: word.startswith('-'), rest[1:])]
        if rest[0] == 'command' and re.search('[vV]', ''.join(options)):
            return '', []
        rest = rest[1 + len(options):]
        start = _command_start(rest)
        before, rest = [*before, *rest[:start]], rest[start:]
    # The block that a `coproc` opens is `_walk`'s: a command inside it moves the shell of that block.
    nearest = next((word for word in reversed(before) if word == 'coproc' or word in BLOCKS), '')
    return (rest[0], rest[1:]) if rest and nearest != 'coproc' else ('', [])


def _eval_text(args: list[str]) -> str:
    """What `eval <args>` runs: its arguments joined by blanks; bash takes a `--` before them."""
    return ' '.join(args[1:] if args[:1] == ['--'] else args)


# Where a shell stands: its directory stack, the current directory first, the one `cd -` returns to, and,
# after a move that cannot be told, where it stood before.
Place = tuple[tuple[Path, ...], 'Path | None', 'Path | None']
# What `cd`, `pushd` and `popd` change: the stack and the directory `cd -` returns to.
Stack = tuple[tuple[Path, ...], 'Path | None']


def _moved(name: str, args: list[str], place: Stack) -> Stack:
    """Where the shell stands once `name`, one of `MOVES`, ran with `args`, as bash moves it: one that names
    no entry of the stack, or a `-` with nowhere to return to, changes nothing."""
    stack, previous = place
    here, *others = stack
    stays = '-n' in args  # it changes the stack below the current directory only
    numbered = next(filter(None, (re.fullmatch(r'([+-])(\d{1,9})', arg) for arg in args)), None)
    if name == 'cd' or (name == 'pushd' and not numbered and set(args) - {'-n', '--'}):
        target = _cd_target(args)
        there = previous if target == '-' else _destination(here, target)
        if there is None:
            return place
        if name == 'cd':
            return (there, *others), here
        return ((here, there, *others), previous) if stays else ((there, *stack), here)
    if not others and (name == 'popd' or not numbered):
        return place
    if name == 'pushd' and not numbered:
        return place if stays else ((others[0], here, *others[1:]), here)
    index = int(numbered[2]) if numbered else 0
    if numbered and numbered[1] == '-':
        index = len(others) - index
    if not 0 <= index < len(stack):
        return place
    if name == 'popd':
        index = max(index, int(stays))
        return stack[:index] + stack[index + 1:], previous if index else here
    rotated = stack[index:] + stack[:index]
    return ((here, *rotated[1:]), previous) if stays else (rotated, here)


@lru_cache(maxsize=None)
def _plain(here: Path) -> Path:
    """The directory `here` without its `..`, so that a loop which comes back to one gives no new place; as
    written where a symbolic link makes them another."""
    plain = Path(os.path.normpath(here))
    return plain if '..' in here.parts and os.path.realpath(plain) == os.path.realpath(here) else here


def _followed(name: str, args: list[str], place: Place) -> Place:
    """`_moved`, with what a `cd -` or a `popd` returns to after a move that leads to no directory, and where
    the shell stood before it."""
    stack, previous, stood = place
    (here, *others), previous = _moved(name, args, (stack, previous))
    if os.path.isdir(here):
        here = _plain(here)
        if not any(map(NAMES_OWN_PLACE.search, args)):
            return (here, *others), previous, None
        if _tells_own_place(stack[0]):
            return (here, *others), previous, stood  # what was in doubt about the place still is
    else:
        others, previous = [here] * len(others), here
    # The move failed, or the guard cannot tell where it led: so with each return from there, and the shell may
    # still stand where it did. Outside a repository, git fails there by itself.
    if stood is None and _work_tree(stack[0]):
        stood = stack[0]
    return (here, *others), previous, stood


def _directories(places: tuple[Place, ...]) -> tuple[Path, ...]:
    """Where a command may run at `places`: a move that cannot be told gives a path that is no directory,
    then where the shell stood before it."""
    return tuple(dict.fromkeys(there for stack, _, stood in places for there in (stack[0], stood)
                               if there is not None))


def _closers(words: list[str], tested: bool) -> list[str]:
    """The words that close a block in the simple command `words`: those that head it, `done }` closing
    two, and, where `tested` says that a `[[` is open, those that follow its `]]`, which takes no `;` before them."""
    start = words.index(']]') + 1 if tested and ']]' in words else _command_start(words)
    return list(takewhile(set(BLOCKS.values()).__contains__, words[start:]))


def _values(segments: list[tuple[list[str], str]]) -> dict[str, list[str]]:
    """Each value that `segments` write for a variable: by an assignment, wherever it stands, or by the words
    of a `for`."""
    values: dict[str, list[str]] = {}
    for words, _ in segments:
        read = _given_back(words)
        start = _command_start(read)
        if read[start:start + 1] == ['for'] and read[start + 2:start + 3] == ['in']:
            read = [f'{read[start + 1]}={word}' for word in read[start + 3:]]
        elif start < len(read) and read[start] not in DECLARES:
            continue  # what stands before a command is set for that command alone
        for name, value in (given.groups() for given in map(WRITTEN_VALUE.fullmatch, read) if given):
            if value not in values.setdefault(name, []):
                values[name].append(value)
    return values


def _written(words: list[str], values: dict[str, list[str]], naming: list[str]) -> Iterator[list[str]]:
    """`words` once for each choice of `values` for the variables that `naming`, some of them, holds; none
    without such a variable, or past `MAX_VALUES`."""
    names = [name for name in dict.fromkeys(a or b for word in naming for a, b in VARIABLE.findall(word))
             if name in values]
    if not names or math.prod(len(values[name]) for name in names) > MAX_VALUES:
        return
    for chosen in product(*(values[name] for name in names)):
        held = dict(zip(names, chosen))
        yield [VARIABLE.sub(lambda found: held.get(found[1] or found[2], found[0]), word) for word in words]


def _walk(segments: list[tuple[list[str], str]], places: tuple[Place, ...], depth: int = 0,
          whole: bool = True) -> list[tuple[list[str], tuple[Place, ...]]]:
    """(words, places) for each simple command of `segments`, run by a shell that starts at one of
    `places`: where the moves before it may have left it; last, no words and where they all leave it.
    The place before a move stays one of them when the command may run without it: after `||`, a pipe
    or `&`, past a branch, a loop or a function. A move in a subshell or a coprocess ends with it.
    A pass of a loop starts where the one before may have left the shell too. Without `whole`, the moves are
    followed as written, and nothing is added."""
    values = _values(segments)
    carried: dict[int, tuple[Place, ...]] = {}
    try:
        while whole:
            known = dict(carried)
            walked = [*_pass(segments, places, depth, values, carried)]
            if carried == known:
                return walked
    except _Untraceable:
        pass  # what the guard adds to the moves as written refuses no command, which may run no git
    return [*_pass(segments, places, depth, {}, {}, whole=False)]


def _one_for_each(places: Iterable[Place], known: Iterable[Place] = ()) -> tuple[Place, ...]:
    """The first of `places` in each directory of the disk, but those where one of `known` stands: a place for
    each way to come there would multiply them at each pass of a loop."""
    first: dict[str, Place] = {}
    for place in places:
        if os.path.isdir(place[0][0]):
            first.setdefault(os.path.realpath(place[0][0]), place)
    for stack, *_ in known:
        first.pop(os.path.realpath(stack[0]), None)
    return tuple(first.values())


def _led(name: str, args: list[str], target: tuple[Place, ...], written: set[Place],
         choices: list[list[str]]) -> tuple[Place, ...]:
    """Where `name`, one of `MOVES`, leads from each of `target`: with `args`, and with each of `choices`, `args` with
    values that the command writes, that gives a directory. `written` holds the places that the moves as written give by
    themselves, and receives those they give here. From another place, where a value or a pass led, the shell stays when
    nothing leads to a directory: judging the session's as well would refuse a command for where it cannot run."""
    ways: dict[Path, tuple[list[str], Place]] = {}
    led_from: set[Path] = set()
    for place in _one_for_each(target) or target[:1]:  # from no directory, only a whole path leads somewhere
        for each in choices:
            there = _moved(name, each, place[:2])[0][0]
            if os.path.isdir(there):
                ways.setdefault(there, (each, place))
                led_from.add(place[0][0])
    given: list[Place] = []
    alone = written.intersection(target)  # before the places this move gives, one of which may be in `target`
    for place in target:
        there = _followed(name, args, place)
        if place in alone:
            written.add(there)
            given.append(there)
        elif os.path.isdir(there[0][0]):
            given.append(there)
        elif place[0][0] not in led_from:
            given.append(place)
    return _either(tuple(given), _one_for_each(_followed(name, *way) for way in ways.values()))


def _pass(segments: list[tuple[list[str], str]], places: tuple[Place, ...], depth: int, values: dict[str, list[str]],
          carried: dict[int, tuple[Place, ...]], whole: bool = True) -> Iterator[tuple[list[str], tuple[Place, ...]]]:
    """One reading of `segments` for `_walk`, where the loop of each rank starts from what is `carried` too. It
    gives the same commands whatever the places, since those who read them count on one entry for each. Without
    `whole`, the ends of the conditions and of the branches before the last are left out."""
    current = _List(places)
    written = set(places)
    so_far: dict[str, list[str]] = {}  # the values written so far: one that surely runs replaces those before it
    opened = 0
    # (closer, the list that holds the block, whether it runs whenever that list gets to it, whether a
    # `coproc` runs it, in a subshell)
    blocks: list[tuple[str, _List, bool, bool]] = []
    previous, function = '', False
    tested = False  # whether a `[[` is open: the `&&` it holds cuts it into several commands
    before = '', ()  # the `link` and `piped` the last command started from, for its rereading

    def enter(opener: str, certain: bool, subshell: bool = False) -> None:
        nonlocal current, function, opened
        opened += 1
        blocks.append((BLOCKS[opener], current, certain, subshell))
        current, function = _List(_either(current.places, carried.get(opened, ())), opened), False

    for words, operator in segments:
        if not words:
            if not operator or (operator == ')' and blocks and blocks[-1][0] == 'esac'):
                continue  # an empty piece of a crude reading, or the `)` of a pattern of a `case`
            if operator == '$)':
                current = _close(blocks, current, operator)
            elif operator == ')' or (operator == '`' and blocks and blocks[-1][0] == '`'):
                current = _close(blocks, current, operator)
                function = previous == '('  # `name()`: the block that follows may never run
            elif operator in BLOCKS:
                enter(operator, False)
            else:
                current.operate(operator)
                if previous == ';' and operator in (';', '&') and blocks and blocks[-1][0] == 'esac':
                    current.branch(blocks[-1][1].places, whole)  # `;;`, `;&` or `;;&`
            previous = operator
            continue
        previous = ''
        read = _given_back(words)
        start = _command_start(read)
        head = read[start] if start < len(read) else ''
        # The body of an `until` runs when its condition fails, as what follows a `!`.
        negated = bool({'!', 'until'} & set(read[:start]))
        # The shell reads keywords before it expands: the first reading of a command has seen them.
        again = operator == SHIFTED
        coprocess = False
        for word in () if again else (*read[:start], head):
            if word in ('else', 'elif') and blocks:
                current.branch(blocks[-1][1].places, whole)
            elif word in ('then', 'do') and whole:
                current.test()
            elif word in BLOCKS:
                enter(word, word == '{' and not negated and not function, coprocess)
                coprocess = False
            elif word == 'coproc':
                coprocess = True
        if head == 'function':
            function = True  # its body may never run
        if again:
            current.link, current.piped = before
        else:
            before = current.link, current.piped
        yield words, current.places
        name, args = _in_shell(read)
        target = current.places
        for variable, given in _values([(words, operator)]).items() if values else ():
            earlier = so_far.get(variable, []) if blocks or current.link else []
            so_far[variable] = [*dict.fromkeys([*earlier, *given])]
        if name in MOVES:
            # The body of a loop or of a function may run after what follows it: elsewhere, the order tells.
            again_later = any(closer == 'done' or (closer == '}' and not certain) for closer, _, certain, _ in blocks)
            target = _led(name, args, target, written, [*_written(args, values if again_later else so_far, args)])
        elif name == 'eval' and depth < MAX_SHELL_DEPTH:
            *_, (_, target) = _walk(_all_segments(_eval_text(args)), target, depth + 1, whole)
            written.update(target)
        closers: list[str] = []
        if not again:
            tested = tested or head == '[['
            closers = _closers(read, tested)
            tested = tested and ']]' not in read
        if name in MOVES or set(target) != set(current.places):
            current.move(target, not negated)
            current.link = ''
        elif not closers:
            current.piped, current.unmoved, current.link = (), (), ''
        for closer in closers:
            if closer == 'done' and blocks and blocks[-1][0] == closer:
                # Each is another directory of the disk than those the loop started from: `_walk` ends.
                if further := _one_for_each(current.end, current.start):
                    carried[current.number] = _either(carried.get(current.number, ()), further)
            current = _close(blocks, current, closer)
    while blocks:
        current = _close(blocks, current, blocks[-1][0])
    current.operate(';')
    yield [], current.places


def _standing(segments: list[tuple[list[str], str]],
              cwd: Path) -> Iterator[tuple[list[str], tuple[Path, ...]]]:
    """(words, directories) for each simple command of `segments`: those that the `cd`, `pushd` and
    `popd` before it may have left the shell in, those an `eval` runs included (`_walk`)."""
    return ((words, _directories(places))
            for words, places in _walk(segments, (((cwd,), None, None),)) if words)


def moved(places: tuple[Path, ...], words: list[str]) -> tuple[Path, ...]:
    """Where the `env -C` and `sudo -D` of `words` take their command from each of `places`, which `$PWD` names
    in them: `places` when there is none."""
    moves = _past_wrappers(words)[1]
    return tuple(dict.fromkeys(
        reduce(_chdir, (WORKING_DIRECTORY.sub(lambda _: str(place), move) for move in moves), place)
        for place in places))


def _reached(places: tuple[Path, ...], words: list[str]) -> tuple[Path, ...]:
    """`places`, where the shell stands, and each directory the wrappers of `words` take their command to."""
    return tuple(dict.fromkeys([*places, *filter(os.path.isdir, moved(places, words))]))


def _placed(segments: list[tuple[list[str], str]],
            cwd: Path) -> Iterator[tuple[list[str], tuple[Path, ...]]]:
    """(words, directories) for each simple command of `segments`: those it is judged in. One that an `env -C` or
    a `sudo -D` moves is judged where the shell stands as well (`_reached`): the shell expands its words there,
    a `$PWD` for a script included, and a move misread hides nothing."""
    for words, places in _standing(segments, cwd):
        yield words, _reached(places, _given_back(words))


def _existing(directories: tuple[Path, ...], cwd: Path) -> list[Path]:
    """Each of `directories` once, `cwd` in the place of one that does not exist."""
    # Not `there.is_dir()`, which raises on a name too long for the file system.
    return list(dict.fromkeys(there if os.path.isdir(there) else cwd for there in directories))


def hiding_wrapper(prefix: list[str]) -> str:
    """The name of the wrapper in `prefix`, the words before a command, that the permission rules
    do not strip before they match: `env`, `exec`, `sudo`, `command`, `coproc`, and `xargs` given options."""
    for index, word in enumerate(prefix):
        name = Path(word).name
        if name in UNSTRIPPED_WRAPPERS:
            return name
        if name == 'xargs' and any(arg.startswith('-') for arg in prefix[index + 1:]):
            return name
    return ''


def _set_by(words: list[str]) -> dict[str, str]:
    """The value that `words` give each variable of `REPOSITORY_OPTIONS`."""
    return {found[1]: found[2] for found in map(REPOSITORY_VARIABLE.fullmatch, words) if found}


def _exported(found: list[tuple[str, str, Path]]) -> dict[str, str]:
    """What `_set_by` gives for the texts `found` (`placed_texts`): the variables that a command sets for others, by
    an `export`, by an assignment alone or for the shell it starts. The last one counts, wherever it stands: one
    set for a single git command is that command's."""
    given: dict[str, str] = {}
    for text in dict.fromkeys(text for text, via, _ in found if via != REMOTE and REPOSITORY_VARIABLE.search(text)):
        segments = _all_segments(text)
        values = _values(segments)
        for words in (_given_back(words) for words, _ in segments if words):
            start = _command_start(words)
            if start == len(words) or _git_call(words, start, Path('.')) is None:
                setting = words if _in_shell(words)[0] in DECLARES else words[:command_index(words)]
                for each in (setting, *_written(setting, values, [w for w in setting if REPOSITORY_VARIABLE.match(w)])):
                    given |= _set_by(each)
    return given


def _holder(git_dir: str) -> str:
    """Where a shell finds the repository whose git directory is `git_dir`: in the directory that holds a `.git`,
    else in the git directory itself, as that of a bare repository."""
    parent, name = os.path.split(git_dir.rstrip('/'))
    return (parent or '.') if name == '.git' else git_dir


# A directory, and the `--git-dir` and `--work-tree` that git is given there.
Pair = tuple[Path, tuple[str, ...]]


def _git_call(words: list[str], start: int, here: Path, exported: dict[str, str] | None = None
              ) -> tuple[str, tuple[Path, ...], list[str], list[str] | None, Pair] | None:
    """(subcommand, directories, arguments, moves, pair) when `words`, from `start`, run git, with the variables
    `exported`. `directories` holds the one that `-C` gives and, for a commit, the one that holds the repository of
    `--git-dir` or `GIT_DIR`; `pair` has git judge the repository they name. `moves` holds the values of `-C`, then
    that directory, as written, when they take git out of `here`; it is None when the wrapper runs an `ssh`, which
    has another machine run that git."""
    remote = False
    if Path(words[start]).name in WRAPPERS or 'time' in words[:start]:
        # A wrapper's own options and their values, as in `sudo -u git`, come before git.
        found = start + command_index(words[start:])
        remote = found < len(words) and Path(words[found]).name == 'ssh'
        if found == len(words) or Path(words[found]).name != 'git':
            # An option `command_index` does not know may have left its value there, and `time` may run what
            # the guard does not know, as in `time { $X git push; }`: look further on.
            found = next((i for i in range(start + 1, len(words))
                          if Path(words[i]).name == 'git'), len(words))
        start = found
    if start == len(words) or Path(words[start]).name != 'git':
        return None
    directory, values = here, []
    named = {**(exported or {}), **_set_by(words[:start])}
    rest = iter(words[start + 1:])
    for arg in rest:
        name, equals, given = arg.partition('=')
        if name in REPOSITORY_OPTIONS:
            named[REPOSITORY_OPTIONS[name]] = given if equals else next(rest, '')
        elif arg in GIT_OPTIONS_WITH_VALUE:
            value = next(rest, None)
            if arg == '-C' and value is not None:
                directory = _chdir(directory, value)  # each -C applies to the one before
                values.append(value)
        elif not arg.startswith('-'):
            # git reads both paths from where every `-C` leads, even one that follows them.
            holder = _holder(named.get('GIT_DIR', ''))
            reached = _chdir(directory, holder)
            values += [holder] if holder not in ('', '.') else []
            moved = any(os.path.normpath(each) != os.path.normpath(here) for each in (directory, reached))
            directories = (directory, reached) if arg == 'commit' and os.path.isdir(reached) else (directory,)
            options = tuple(f'{option}={_chdir(directory, named[variable]).absolute()}'
                            for option, variable in REPOSITORY_OPTIONS.items() if variable in named)
            return arg, directories, list(rest), None if remote else values if moved else [], (directory, options)
    return None


def _last_moves(moves: list[str]) -> list[str]:
    """`moves` from the last one that the shell expands: it does so where it stands, so that a `cd` before it could
    change what a `$(pwd)` gives."""
    expanded = [index for index, move in enumerate(moves) if EXPANSION_SIGN.search(move)]
    return moves[expanded[-1]:] if expanded else moves


def _bodies_apart(words: list[str]) -> list[list[str]]:
    """`words`, what follows the name of each `function` on its line as a command of its own."""
    apart: list[list[str]] = []
    while len(words) > (body := _command_start(words) + 2) and words[body - 2] == 'function':
        apart.append(words[:body])
        words = words[body:]
    return [*apart, words]


def mark_descriptors(text: str) -> str:
    """`text` with a mark after each number a redirection takes as its descriptor (`2>&1`), for a lexer
    to drop it: a number apart from `<` and `>` stays a word of the command."""
    return DESCRIPTOR.sub(lambda found: found[1] or found[0] + DESCRIPTOR_MARK, text)


def _doubled(text: str) -> str:
    """`text` with each `\\\\` and `\\"` of a `$(...)` between double quotes doubled, which shlex halves for those
    quotes; as it is when a piece does not read. A pair of backslashes more moves no quote."""
    kept: list[str] = []
    opened: list[str] = []
    at = 0
    while at < len(text):
        quoted = opened[-1:] == ['"']
        piece = (IN_DOUBLE_QUOTES if quoted else IN_COMMAND).match(text, at)
        if piece is None:
            return text
        kind, part, at = piece.lastgroup, piece[0], piece.end()
        if kind == 'end' and opened:
            opened.pop()
        elif kind in ('open', 'group'):
            opened.append(part)
        elif not quoted and '"' in opened and part in ('\\\\', '\\"'):
            part = f'\\\\{part}'
        kept.append(part)
    return ''.join(kept)


def _marked(text: str) -> tuple[str, list[Expansion]]:
    """`text`, whose comments are gone, for shlex, which forgets what was quoted and cuts at the `(` of a
    `$(`: a mark after each quote that opens and before each escaped character, and, for each expansion that
    no other holds, its index in the list. From the first doubt on, or the start of the quote or the
    expansion that holds it, no mark is set and shlex cuts there: a wrong end would hide a command from
    every guard."""
    text = MARKS.sub('', text)
    kept: list[str] = []
    found: list[Expansion] = []
    opened: list[str] = []  # innermost last: `"`, `${`, `$(` (a `<(` in one included) and `(`
    bodies: list[str] = []
    first: int | None = None  # where the outermost expansion being read starts
    clear = (0, 0)  # the last place that nothing holds, in `kept` and in `text`
    before, body, at = 'blank', 0, 0

    def hold(end: int) -> None:
        nonlocal first
        kept.append(f'{HOLDS}{len(found)}{HELD_END}')
        found.append(Expansion(text[at if first is None else first:end], tuple(bodies), opened[:1] == ['"']))
        first = None
        bodies.clear()

    while at < len(text):
        if not opened:
            clear = len(kept), at
        inner = opened[-1] if opened else ''
        piece = {'"': IN_DOUBLE_QUOTES, '${': IN_BRACES}.get(inner, IN_COMMAND).match(text, at)
        braces = piece is None and inner != '${' and text.startswith('${', at)
        if piece is None and not braces:
            break
        kind, part, end = ('open', '${', at + 2) if braces else (piece.lastgroup, piece[0], piece.end())
        after = LEAVES.get(kind, 'word')
        in_command = any(held.endswith('(') for held in opened)
        if kind == 'join' or (kind == 'hash' and before != 'word'):
            break
        if part.startswith("$'") and '\\' in part:
            break  # shlex would end it at its first `\'`
        if kind == 'body':
            if not in_command:
                bodies.append(piece['body'])
            if first is None:
                hold(end)
        elif kind == 'end' and opened:
            closed = opened.pop()
            after = 'operator' if closed == '(' else 'word'
            if closed == '$(' and not any(held.endswith('(') for held in opened):
                bodies.append(text[body:at])
            if first is None:
                kept.append(part)
            elif opened in ([], ['"']) and (closed != '"' or not opened):
                hold(end)
        elif part == '"':
            opened.append(part)
            if first is None:
                kept.append(part + QUOTED_MARK)
        elif part in ('$(', '${') or (first is not None and kind in ('open', 'group')):
            if first is None:
                first = at
            if part == '$(' and not in_command:
                body = end
            opened.append(part if part in ('${', '(') else '$(')
        elif first is not None:
            if part == 'case' and kind == 'keyword' and before != 'word':
                break  # the `)` of its patterns would close the `$(` too early
            if kind == 'heredoc':
                opening = HEREDOC.match(text, at)
                start = text.find('\n', at) + 1
                if opening is None or not start or _heredoc_end(text, opening, start, True) != (start, ''):
                    break  # its body is still there
                end, after = opening.end(), 'word'
        elif part.startswith(('${', '$((')):
            hold(end)
        elif part.startswith("'") or part.startswith("$'"):
            opening, _, rest = part.partition("'")
            kept.append(f"{opening}'{QUOTED_MARK}{rest.translate(AS_TEXT)}")
        elif part.startswith('\\') and not opened:
            kept.append(QUOTED_MARK + part)
        elif opened and part in ('\\$', '\\`'):
            kept.append(HELD[part[1]])  # the shell drops the backslash, shlex does not
        else:
            kept.append(part)
        before, at = after, end
    else:
        if not opened:
            return ''.join(kept), found
    return ''.join(kept[:clear[0]]) + _doubled(text[clear[1]:]), found


# A simple command and '', or an operator without words; then the redirections as (operator, target).
Segment = tuple[list[str], str, list[tuple[str, str]]]


def tokens(command: str, operators: str = OPERATOR_CHARS) -> list[tuple[Word, bool]] | None:
    """(text, is an operator) for each word and each run of `operators` of `command`, as bash splits it; None
    when a quote does not close."""
    marked, found = _marked(_join_lines(command))
    lexer = shlex.shlex(mark_descriptors(marked), posix=True, punctuation_chars=operators)
    # `_join_lines` dropped the comments: shlex would start one at a '#' inside a word too.
    lexer.whitespace, lexer.whitespace_split, lexer.commenters = ' \t\r', True, ''
    try:
        read = list(lexer)
    except ValueError:
        return None

    def text(token: str, instead: Callable[[Expansion], str]) -> str:
        return PLACE.sub(lambda place: instead(found[int(place[1])]), token).replace(QUOTED_MARK, '')

    result = []
    for token in read:
        word = Word(text(token, lambda held: held.text))
        inside = [found[int(index)] for index in PLACE.findall(token)]
        word.runs = tuple(body for held in inside if not held.quoted for body in held.bodies)
        word.quoted = tuple(body for held in inside if held.quoted for body in held.bodies)
        word.left = text(token, lambda held: held.text if held.quoted else '')
        word.bare = text(token, lambda held: 'N')
        word.literal = QUOTED_MARK in token
        word.message = word.literal and bool(MESSAGE.search(word.bare))
        word.parts = tuple(found[int(part)] if index % 2 else part.replace(QUOTED_MARK, '')
                           for index, part in enumerate(PLACE.split(token)))
        result.append((word, bool(token) and all(char in operators for char in token)))
    return result


def shifted(words: list[str]) -> Iterator[list[str]]:
    """What `words` run instead when the word that names their command turns out to be none: the shell drops a
    `$(...)` that prints nothing, and an option that `command_index` does not know may have left a value there."""
    start = command_index(words)
    while start < len(words) and (words[start].runs or not words[start].strip(OPERATOR_CHARS)):
        left = [Word(words[start].left)] if words[start].runs and words[start].left else []
        words = [*words[:start], *left, *words[start + 1:]]
        start = command_index(words)
        if start < len(words):
            yield words


def _segments(command: str) -> list[tuple[list[str], str]] | None:
    """The simple commands of `command` as (words, '') and its operators as ([], operator), read
    with quotes respected and redirections dropped; None when a quote does not close. A `$(...)` stays
    in its word, and what it runs stands beside the command, as a subshell; `substitutions` reads one
    inside quotes."""
    segments = _redirected_segments(command)
    return None if segments is None else [(words, operator) for words, operator, _ in segments if words or operator]


def _redirected_segments(command: str) -> list[Segment] | None:
    """What `_segments` gives, with the redirections of each simple command as (operator, target). An
    operator comes as written, one character each but `||`, `&&` and `|&`; `$(` and `$)` surround what a
    `$(...)` runs, and `SHIFTED` marks the rereading of a command (`shifted`). The redirections that follow a
    `)` come with neither words nor operator."""
    read = tokens(command)
    if read is None:
        return None
    found: list[Segment] = []
    words: list[str] = []
    redirections: list[tuple[str, str]] = []
    redirected = ''

    def run(bodies: Iterable[str]) -> bool:
        """Adds what `bodies` run, each in a subshell; False when one does not read."""
        for body in bodies:
            inside = _redirected_segments(Settled(body))
            if inside is None:
                return False
            # Without the `;` that ends each text: a command may go on after its `$(...)`.
            found.extend([([], '$(', []), *inside[:-1], ([], '$)', [])])
        return True

    for token, is_operator in [*read, (Word(';'), True)]:
        if not is_operator:
            if redirected:
                redirections.append((redirected, token))
            else:
                words.append(token)
            redirected = ''
            continue
        redirected = ''
        if '<' in token or '>' in token:
            if words and words[-1].endswith(DESCRIPTOR_MARK):  # the descriptor in 2>&1
                words.pop()
            # An operator written against it, as in `true;>log` or `(cd x)>log`, still counts.
            before = BEFORE_REDIRECTION.match(token)[0]
            redirected, token = token[len(before):], before  # its target follows
            if not token:
                continue
        # What runs before the name of the command is known, then the command, then what gives its arguments.
        name = command_index(words) + 1
        if not run(body for word in words[:name] for body in word.runs):
            return None
        *apart, last = _bodies_apart(words)
        found += [(each, '', []) for each in apart]
        found += [(held, SHIFTED if again else '', redirections)
                  for again, held in enumerate((last, *shifted(last))) if held]
        if redirections and not words:
            found.append(([], '', redirections))
        if not run([*(body for word in words[name:] for body in word.runs),
                    *(body for _, target in redirections for body in (*target.runs, *target.quoted))]):
            return None
        words, redirections = [], []
        found.extend(([], operator, []) for operator in re.findall(r'\|\||&&|\|&|.', token, re.DOTALL))
    return found


def _crude_segments(command: str) -> list[tuple[list[str], str]]:
    """What `_segments` gives when a quote does not close: the command split at every operator,
    quoted or not, so that the guard reads more than less."""
    parts = re.split(r'(&&|\|\||[;|&\n()`])', _join_lines(command))
    found: list[tuple[list[str], str]] = []
    for i, part in enumerate(parts):
        found += [([], part)] if i % 2 else [(words, '') for words in _bodies_apart(_words(part))]
    return found


def _all_segments(command: str) -> list[tuple[list[str], str]]:
    """What `_segments` gives, or `_crude_segments` when a quote does not close."""
    segments = _segments(command)
    return _crude_segments(command) if segments is None else segments


def git_calls(command: str, cwd: Path, remote: bool = False, exported: dict[str, str] | None = None
              ) -> list[tuple[str, tuple[Path, ...], list[str], list[str] | None, bool, list[Pair]]]:
    """(subcommand, directories, arguments, moves, preceded, pairs) for each git command `command`
    runs, those of its unquoted `$(...)` included, in order; a quoted word is data, and the command
    substitutions inside it are in `substitutions`. `directories` are those it may run in (`_placed`), and those
    that `_git_call` gives with each value the command writes for its variables; `pairs` holds each repository that
    `--git-dir`, `--work-tree` or their variables, `exported` ones included, name there.
    `preceded` says that a command which may change the tree or the index, other than `git add`, runs
    before. With `remote`, also each one that another machine runs, whose `moves` is None."""
    calls: list[tuple[str, tuple[Path, ...], list[str], list[str] | None, bool, list[Pair]]] = []
    preceded = False
    segments = _all_segments(command)
    values = _values(segments)
    for words, places in _placed(segments, cwd):
        words = _given_back(words)
        start = _command_start(words)
        if start == len(words) or words[start].startswith('#') or _in_shell(words)[0] in MOVES:
            continue
        found = [_git_call(words, start, here, exported) for here in places]
        if found[0] is None or found[0][3] is None and not remote:
            preceded = preceded or words[start] not in HARMLESS_COMMANDS
            continue
        subcommand, _, args, *_ = found[0]
        named = [value for option, value in zip(words, words[1:]) if option in ('-C', *REPOSITORY_OPTIONS)]
        named += [word for word in words
                  if word.partition('=')[0] in REPOSITORY_OPTIONS or REPOSITORY_VARIABLE.fullmatch(word)]
        led = [_git_call(each, start, here, exported) for each in _written(words, values, named) for here in places]
        directories = tuple(dict.fromkeys(there for call in (*found, *led) if call for there in call[1]))
        pairs = list(dict.fromkeys(call[4] for call in (*found, *led) if call and call[4][1]))
        given = next((call[3] for call in found if call[3]), [])
        # The `-C` of git starts from where its wrappers take it.
        moves = None if found[0][3] is None else _last_moves([*_past_wrappers(words)[1], *given]) if given else []
        calls.append((subcommand, directories, args, moves, preceded, pairs))
        preceded = preceded or subcommand not in TRANSPARENT_GIT
    return calls


def _runs_git(subcommand: str, command: str, cwd: Path) -> bool:
    """Whether `command` runs `git <subcommand>`, here or on another machine."""
    return any(call[0] == subcommand for call in git_calls(command, cwd, remote=True))


def quoted_commands(command: str) -> list[list[str]] | None:
    """The words of each simple command of `command`, read with quotes respected and redirections
    dropped; None when the command does not read that way."""
    segments = _segments(command)
    return None if segments is None else [_given_back(words) for words, _ in segments if words]


def _names_a_shell(words: list[str]) -> bool:
    """Whether the simple command `words` names a shell, elsewhere than in a message, or takes its own name
    from an expansion."""
    for word in words:
        looked_at = (*word.runs, *word.quoted) if word.message else (word.translate(SPELLED),)
        if any(re.search(NAMES_A_SHELL, text) for text in looked_at):
            return True
    name = ''.join(words[command_index(_given_back(words)):][:1])
    return name == '.' or bool(re.search('[$`]', name))


def _may_run_a_text(words: list[str], redirections: list[tuple[str, str]]) -> bool:
    """Whether the simple command `words` may have a shell run a text: it names one, or has a heredoc, a
    here-string or a process substitution."""
    return _names_a_shell(words) or any(re.search(r'<<|[<>]\(', how) for how, _ in redirections)


def _shells(segments: list[Segment]) -> list[list[str]]:
    """The words and the targets of each command of `segments` that may have a shell run a text."""
    found: list[list[str]] = []
    array, before = False, ''
    for words, operator, redirections in segments:
        array = before.endswith('=') if operator == '(' else array and operator != ')'
        before = words[-1] if words else ''
        # An array holds words, and none is the name of a command.
        if _may_run_a_text([Word(''), *words] if array else words, redirections):
            found.append([*words, *(target for _, target in redirections)])
    return found


def substitutions(command: str, cwd: Path, fed: bool, followed: Collection[str]) -> list[tuple[str, Path]]:
    """(text, directory) for each `$(...)` and backtick substitution held in a quoted word of `command`,
    which runs although it sits inside quotes. Those outside them are in `_segments`. One between single
    quotes or behind a backslash is a text: it counts only where `fed` says that a shell may run what
    `command` quotes, in a word that is none of `followed`, the strings read elsewhere."""
    def unread(word: Word, texts_too: bool) -> str:
        """What no expansion was read in: what follows a doubt, and with `texts_too` a text."""
        return word.bare.translate(SPELLED) if texts_too and word.translate(SPELLED) not in followed else word.bare

    bodies: list[tuple[str, Path]] = []
    segments = _redirected_segments(command) or []
    targets = [[target for _, target in redirections] for words, _, redirections in segments if words]
    placed = _standing([(words, operator) for words, operator, _ in segments], cwd)
    for (words, places), redirected in zip(placed, targets):
        texts_found = [body for word in words for body in word.quoted]
        # A here-string counts for a shell alone: one that another command writes to a file is not followed.
        to_a_shell = fed and _names_a_shell(words)
        for word in (*(unread(word, fed) for word in words), *(unread(word, to_a_shell) for word in redirected)):
            at = word.find('$(')
            while at >= 0:
                depth, end = 1, at + 2
                while end < len(word) and depth:
                    depth += {'(': 1, ')': -1}.get(word[end], 0)
                    end += 1
                texts_found.append(word[at + 2:end - 1 if depth == 0 else end])
                at = word.find('$(', end)
            texts_found.extend(re.findall(r'`([^`]*)`', word))
        bodies.extend((body, here) for body in texts_found for here in _existing(places, cwd))
    if not bodies:
        return []
    mark = Settled if _read_whole(command) else Doubtful
    return [(mark(body), here) for body, here in bodies]


def _readings(text: str) -> list[str]:
    """`text`, and when its backslashes were read once, also without those before a `$` or a backtick: past a
    doubt, shlex keeps one that the shell drops between double quotes, and does not tell which quotes held it."""
    if not isinstance(text, Doubtful):
        return [text]
    return [text, Doubtful(re.sub(r'\\([$`])', r'\1', text))]


def _quoted_substitutions(command: str) -> list[str]:
    """What the `$(...)` and the backticks between double quotes run in `command`. Unlike `substitutions`,
    it takes no text between single quotes or behind a backslash for one."""
    bodies = []
    for reading in _readings(command):
        for _, text, _ in as_words(_join_lines(reading), ('"',))[1]:
            for opener, body, _ in as_words(f'"{text}"', ('$(', '`'))[1]:
                # The shell reads the backslashes of backticks once before it runs them.
                bodies.append(re.sub(r'\\([$`"\\])', r'\1', body) if opener == '`' else body)
    return [*map(Settled if _read_whole(command) else Doubtful, dict.fromkeys(bodies))]


def quoted_commit_arguments(command: str) -> list[list[str]] | None:
    """The arguments of each `git commit` in `command`; None when the command does not read with
    its quotes respected."""
    commands = quoted_commands(command)
    if commands is None:
        return None
    found: list[list[str]] = []
    for words in commands:
        start = _command_start(words)
        call = _git_call(words, start, Path('.')) if start < len(words) else None
        if call is not None and call[0] == 'commit' and call[3] is not None:
            found.append(call[2])
    return found


def _remote_command(words: list[str]) -> str:
    """The text that `ssh`, run as `words`, hands the shell of the other machine: the words after the
    destination, joined by blanks; '' without any, when that shell reads its standard input."""
    rest, destination = iter(words[1:]), False
    for word in rest:
        if SSH_OPTION_WITH_VALUE.fullmatch(word):
            next(rest, None)
        elif word.startswith('-'):
            continue  # OpenSSH reads options after the destination too
        elif destination:
            return ' '.join([word, *rest])
        else:
            destination = True
    return ''


def _reads_its_script(words: list[str]) -> bool:
    """Whether `words` run a shell that takes its script from its standard input: given neither a `-c`
    nor a file."""
    rest = iter(words[1:])
    if words[:1] in (['.'], ['source']):
        return next(rest, '') in STANDARD_INPUT
    if words and Path(words[0]).name == 'ssh':
        sent = _remote_command(words)
        parts = quoted_commands(sent) or []
        return not sent or any(_reads_its_script(part[command_index(part):]) for part in parts)
    if words and Path(words[0]).name == 'su':
        return not any(re.fullmatch(r'-[a-z]*c|--command(=.*)?', word) for word in words[1:])
    if not words or not (Path(words[0]).name in SHELLS
                         or re.search(r'[$`]', words[0]) and re.search(NAMES_A_SHELL, words[0])):
        return False
    for word in rest:
        if word in ('-', '--'):
            return next(rest, '/dev/stdin') in STANDARD_INPUT
        if not word.startswith(('-', '+')):
            return word in STANDARD_INPUT
        if SHELL_STRING.fullmatch(word):
            return False
        if re.fullmatch(r'-[a-zA-Z]*s[a-zA-Z]*', word):
            return True  # what follows is given to the script
        if SHELL_OPTION_WITH_VALUE.fullmatch(word):
            next(rest, None)
    return True


def _printed(words: list[str]) -> str:
    """What `words` print when they run `echo` or `printf`, '' for any other command."""
    def read(text: str) -> str:  # some shells' `echo` reads the escapes without `-e`
        return re.sub(r'\\(.)', lambda found: {'n': '\n', 't': '\t', '\\': '\\'}.get(found[1], found[0]), text)

    name, args = Path(words[0]).name if words else '', words[1:]
    if name == 'echo':
        while args and re.fullmatch('-[neE]+', args[0]):
            args = args[1:]
        return read(' '.join(args))
    args = args[1:] if args[:1] == ['--'] else args
    if name != 'printf' or not args or args[0] == '-v':
        return ''
    form, values, text = read(args[0]), args[1:], ''
    while True:  # the format is used again for the values it leaves
        left = len(values)
        text += PRINTF_DIRECTIVE.sub(
            lambda found: '%' if found[0] == '%%' else values.pop(0) if values else '', form)
        if not values or len(values) == left:
            return text


def _handed(words: list[str]) -> Iterator[tuple[str, str]]:
    """(string, via) for each string that the command `words` has a shell run, behind wrappers."""
    start = command_index(words)
    yield from ((text, 'env -S') for text in _split_strings(words, start))
    if words[start:start + 2] in (['builtin', 'eval'], ['builtin', 'trap']):
        start += 1
    if start >= len(words):
        return
    rest = words[start + 1:]
    if words[start] == 'eval':
        yield _eval_text(rest), 'eval'
    elif words[start] == 'trap':
        rest = rest[1:] if rest[:1] == ['--'] else rest
        yield from ((text, 'trap') for text in rest[:1] if not text.startswith('-'))
    elif Path(words[start]).name in SHELLS:
        option = next((index for index, word in enumerate(rest[:-1]) if SHELL_STRING.fullmatch(word)), None)
        if option is not None:
            yield rest[option + 1], 'bash -c'
    elif Path(words[start]).name == 'ssh' and (sent := _remote_command(words[start:])):
        yield sent, REMOTE


class Xargs(NamedTuple):
    """What the words of an `xargs` say it does."""
    command: list[str]  # the command it runs, as written; none when it runs `echo`
    mark: str  # what it replaces in the arguments with each line it reads; '' when it replaces nothing
    appends: bool  # whether it adds the words it reads after the arguments
    readable: bool  # whether it splits its standard input at blanks and newlines


def _xargs(words: list[str]) -> Xargs:
    """How `words`, whose first is `xargs`, complete the command they hold."""
    rest, mark, appends, readable = words[1:], '', True, True
    while rest and rest[0].startswith('-'):
        option, *rest = rest
        name, attached = _valued_option('xargs', option)
        value = rest.pop(0) if rest and name and attached is None else ''
        if replaces := XARGS_REPLACE.fullmatch(option):
            mark, appends = replaces[1] or value or '{}', False
        elif XARGS_APPENDS.match(option + value):
            appends = True  # the BSD `xargs` keeps the mark: both readings count
        readable = readable and not XARGS_ELSEWHERE.match(option)
    return Xargs(rest, mark, appends, readable)


class Completed(NamedTuple):
    """A command that `xargs` runs."""
    written: str  # as written
    text: str  # the command lines it becomes with the words that are known, '' without any
    known: bool  # whether `xargs` adds no other word
    via: str  # the wrapper that hides it from a rule, else 'xargs'
    here: Path


def _completed(run: Xargs, given: list[str], known: bool) -> tuple[str, bool]:
    """The command lines that `run` makes of its command with the texts `given`, and whether no other word
    reaches it; `known` says that `given` is all it reads."""
    name, args = run.command[:1], run.command[1:]
    text = '\n'.join(given) if run.readable else ''
    lines: list[list[str]] = []
    if run.mark:  # one command for each line, whose quotes `xargs` drops
        read = dict.fromkeys(' '.join(_words(line)) for line in text.split('\n') if line.strip())
        lines += [[*name, *(word.replace(run.mark, line) for word in args)] for line in read]
    if run.appends and text.strip():
        lines.append([*run.command, *_words(text)])
    reached = run.appends or any(run.mark in word for word in args)
    return '\n'.join(map(shlex.join, lines)), not reached or (
        known and run.readable and bool(text.strip()) and not EXPANDED.search(text))


def _script(text: str, whole: bool = True) -> str:
    """`text`, which a shell is handed, as the guards read it; `whole` says that the command it comes from
    was read without a doubt."""
    run = text.translate(SPELLED)
    body = _held_body(run)
    if body is not None:
        return body
    # Past a doubt, shlex keeps a backslash that the shell drops in `"\$"`; anywhere, it keeps an expansion that
    # the shell replaces between double quotes.
    return run if whole and not re.search(r'\\(?!\n)|[$`]', run) else Doubtful(run)


@lru_cache(maxsize=None, typed=True)  # typed: a `Settled` text equals the same one unmarked
def _prints(text: str, depth: int = 0) -> tuple[str, ...]:
    """Each text that `echo`, `printf`, a here-string or a heredoc has the commands of `text` print."""
    return tuple(_flow(text, Path('.'), depth=depth)[1])


def _shown(word: str, depth: int = 0, held: dict[str, str] | None = None) -> str:
    """`word` with what each `$(...)` that the shell expands in it prints in its place, as far as `_prints`
    tells; one that prints nothing stays as written. `held` gives the process substitution that each of its
    words stands for: one inside a `$(...)` is read with it."""
    def whole(text: str) -> str:
        return SUBSTITUTED_WORD.sub(lambda found: (held or {}).get(found[0], found[0]), text)

    pieces = [(part,) if isinstance(part, str) else
              [text for body in part.bodies for text in _prints(Settled(whole(body)), depth)] or (whole(part.text),)
              for part in getattr(word, 'parts', ())]
    shown = ''.join('\n'.join(texts_shown) for texts_shown in pieces)
    if not pieces or BODY_ALONE.fullmatch(shown):
        return shown or word
    return ''.join('\n'.join(_held_body(text) or text for text in texts_shown) for texts_shown in pieces)


def _groups(segments: list[Segment]) -> list[tuple[int, int, list[tuple[str, str]]]]:
    """(number of groups still open after it, number of groups open inside the innermost group that has an
    input, redirections that give it) for each of `segments`: those written after the word or the `)` that
    closes that group."""
    open_after: list[int] = []
    inputs: list[tuple[int, list[tuple[str, str]]]] = [(0, []) for _ in segments]
    opened: list[tuple[str, int]] = []  # the closer of each group still open, and where the group starts
    closed: int | None = None  # where the group that this segment or the one before it closes starts
    for index, (words, operator, redirections) in enumerate(segments):
        if words or operator:
            closed = None
        if operator in ('(', '$('):
            opened.append((')', index))
        elif operator in (')', '$)') and opened and opened[-1][0] == ')':  # not the `)` of a `case` pattern
            closed = opened.pop()[1]
        start = _command_start(words)
        for at, word in enumerate(words) if operator != SHIFTED else ():
            if word in BLOCKS:
                opened.append((BLOCKS[word], index))
            elif opened and opened[-1][0] == word:
                closed = opened.pop()[1]
                start = at + 1 + _command_start(words[at + 1:])  # a keyword may follow, as in `} then {`
            elif at >= start or ASSIGNMENT.fullmatch(word):
                break
        given = [(how, target) for how, target in redirections if '<' in how]
        for inside in range(closed, index) if given and closed is not None else ():
            inputs[inside] = inputs[inside] if inputs[inside][1] else (len(opened) + 1, given)
        open_after.append(len(opened))
    return [(count, *held) for count, held in zip(open_after, inputs)]


def _flow(command: str, cwd: Path, given: Iterable[str] = (), depth: int = 0, shown: bool = True,
          piped_in: Iterable[str] = ()) -> tuple[list[tuple[str, str, Path]], list[str], list[Completed]]:
    """(text, via, directory of the shell) for each text that a shell of `command` reads as its script or
    `xargs` writes in its string; what the commands of `command` print, those of a `$(...)` left out; and
    each command that `xargs` runs. A shell reads its own input, a `<(...)` or a here-string; that of its
    group; or, after a pipe, each text printed before it, `given` first, since a group or a loop may stand
    between the two. A heredoc body goes no further than its pipeline: read as text printed before, one
    written to a file would be judged for any later `| bash`. `xargs` gets what the nearest pipe hands it and
    no more, `piped_in` when `command` holds none: a word printed for the reader would pass for one of its
    command. `depth` counts the scripts whose output is followed. Each word is read as `_shown`, or as
    written without `shown`."""
    command, processes = _processes_apart(command)
    held = {word: (opener, body) for opener, body, word in processes}
    as_written = {word: f'{opener}{body})' for opener, body, word in processes}
    found: list[tuple[str, str, Path]] = []
    out: list[str] = []
    completed: list[Completed] = []
    printed = [*given]
    bodies: list[str] = []  # the heredoc bodies of the current pipeline
    said: list[str | None] = [*piped_in]  # what each command printed, None where that is not known
    starts = [len(said)]  # where the pipeline of each depth of groups starts in `said`
    # (depth of groups, start and end in `said`) of what each pipe feeds, the innermost last.
    pipes = [(-1, 0, len(said))]
    piped = bool(printed)
    substituted = 0  # how many `$(...)` hold the command
    # The last command, as '', and each operator after it, with the number of groups then open.
    since: list[tuple[str, int]] = [('', 0)]
    segments = _redirected_segments(command) or []
    places = _standing([(words, operator) for words, operator, _ in segments if words or operator], cwd)
    stands: tuple[Path, ...] = (cwd,)

    def seen(word: str) -> str:
        return _shown(word, depth, as_written) if shown else word

    def read_from(redirections: Iterable[tuple[str, str]]) -> list[str]:
        """The here-strings of `redirections`, and what their process substitutions print."""
        return [text for how, target in redirections
                for text in ([seen(target)] if how == '<<<' else written([target]))]

    def written(words: Iterable[str]) -> list[str]:
        """What each process substitution among `words` prints: a `>(...)` does where its command does."""
        return [text for word in words for name in SUBSTITUTED_WORD.findall(word)
                for text in _prints(held[name][1] if name in held else '', depth)]

    for (words, operator, redirections), (open_groups, group, group_input) in zip(
            segments, _groups(segments)):
        if operator not in ('', SHIFTED):
            piped = piped or operator in ('|', '|&')
            substituted += {'$(': 1, '$)': -1}.get(operator, 0)
            # A parenthesis, `|`, or `;` for any other: what tells where a pipeline ends.
            sign = {'(': '(', '$(': '(', ')': ')', '$)': ')', '|': '|', '|&': '|'}.get(operator, ';')
            since.append((sign, open_groups))
            continue
        if words:  # else the redirections of a group: it stands where its last command does
            _, stands = next(places)
            # Another pipeline starts at a `;` outside any group, unless a `|` stands there too, as in `)\n|`.
            # `_redirected_segments` puts the `(` of `\n(` before its `;`: the lowest depth tells.
            signs = {sign for sign, _ in since}
            level = min(count for _, count in since)
            another = ';' in signs and '|' not in signs
            if another and level == 0:
                bodies = []
            pipes = [pipe for pipe in pipes if pipe[0] < level + (not signs & {';', '|'})]
            if '|' in signs:
                pipes.append((level, starts[level], len(said)))
            del starts[level + (not another):]
            since = [('', open_groups)]
        starts += [len(said)] * (open_groups + 1 - len(starts))
        words = _given_back([*map(seen, words)], ON_ONE_LINE)
        directories = _reached(stands, words)
        while strings := _split_strings(words, command_index(words)):
            words = _words(strings[0])  # what `env -S` runs
            directories = _reached(directories, words)
        start = command_index(words)
        own = [(how, target) for how, target in redirections if '<' in how]
        inputs = own or group_input
        via, stdin = 'bash <<<', read_from(inputs)
        # What `xargs` or a `>(...)` gets of it: a pipe inside the group stands before the group's input.
        depth_of_pipe, *handed_over = pipes[-1]
        if own or group_input and depth_of_pipe < group:
            read, known = stdin, all(how == '<<<' for how, _ in inputs)
        else:
            texts_in = said[slice(*handed_over)]
            read, known = [*filter(None, texts_in)], None not in texts_in
        if piped and not own:  # its own input replaces the pipe
            via, stdin = '| bash', [*stdin, *printed, *bodies]
        # What this command runs, and what it prints.
        ran: list[tuple[str, str]] = []
        texts_out: list[str] = []
        if _reads_its_script(words[start:]):
            remote = Path(words[start]).name == 'ssh'
            ran += [(text, REMOTE if remote else via) for text in stdin]
        else:
            texts_out += [*read_from(redirections), *written(words), _printed(words[start:])]
            if _reads_its_script(['/dev/stdin' if word in held else word for word in words[start:]]):
                ran += [(text, 'bash <(...)') for text in written(words)]
        names = [Path(word).name for word in words[:start]]
        run = _xargs(_given_back(words[names.index('xargs'):])) if 'xargs' in names else None
        if run and run.command:
            text, known = _completed(run, [*map(_script, read)], known)
            hidden = hiding_wrapper(words[:start]) or 'xargs'
            completed += [Completed(shlex.join(run.command), text, known, hidden, here)
                          for here in _existing(directories, cwd)]
        mark = run.mark if run else ''
        lines = [line for text in stdin for line in _script(text).splitlines() if line.strip()] if mark else []
        handed = [*_handed(words)]
        ran += [(text.replace(mark, line), how) for text, how in handed if mark and mark in text
                for line in dict.fromkeys(lines)]
        found += [(text, how, here) for text, how in ran for here in _existing(directories, cwd)]
        if depth < MAX_SHELL_DEPTH:
            texts_out += [text for script, _ in (*ran, *handed) for text in _prints(_script(script), depth + 1)]
        texts_out = [*filter(None, texts_out)]
        printed += [text for text in texts_out if not text.startswith(BODY_WORD)]
        bodies += [text for text in texts_out if text.startswith(BODY_WORD)]
        out += texts_out if not substituted else []
        said += texts_out
        # The word that closes a group prints nothing, and neither do `HARMLESS_COMMANDS`.
        if start < len(words) and not _printed(words[start:]) and (
                words[start] not in HARMLESS_COMMANDS and words[start] not in BLOCKS.values()):
            said.append(None)
        # The redirections of a group get all that it printed.
        closes = not words or words[0] in BLOCKS.values()
        handed_on = [*read, *filter(None, said[starts[open_groups]:] if closes else texts_out)]
        for name in SUBSTITUTED_WORD.findall(' '.join([*words, *(target for _, target in redirections)])):
            opener, body = held.get(name, ('', ''))
            for here in _existing(stands, cwd) if opener == '>(' else []:
                inner = _flow(body, here, dict.fromkeys([*stdin, *printed, *bodies]), depth, shown, handed_on)
                found += inner[0]
                completed += inner[2]
    return found, out, completed


def _xargs_runs(command: str, cwd: Path) -> list[Completed]:
    """Each command that an `xargs` of `command` runs, its words read as written and as `_shown`."""
    if 'xargs' not in command:
        return []
    readings = [command]
    if '<<' in command:
        # The quote after a closed `"$(...)"` passes for one still open, which hides the heredoc from
        # `_opens_a_heredoc`: read again with each such substitution as a word. This only adds commands
        # to judge, so a heredoc wrongly seen here hides nothing.
        bare = command
        for body in _quoted_substitutions(command):
            bare = bare.replace(f'$({body})', '$_')
        readings.append(type(command)(bare))
    return list(dict.fromkeys(run for reading in dict.fromkeys(readings) for shown in (False, True)
                              for run in _flow(_as_here_strings(reading)[0], cwd, shown=shown)[2]))


def _strings_in(command: str, cwd: Path) -> list[tuple[str, str, Path]]:
    """(string, via, directory) for each string `command` has a shell run: those of `_handed` and those that
    `_flow` finds, each read as written and with what its `$(...)` print (`_shown`), which is a guess."""
    payloads: list[tuple[str, str, Path]] = []
    for words, places in _placed(_segments(command) or [], cwd):
        places = _existing(places, cwd)  # one string for each directory that exists
        for read in dict.fromkeys((tuple(words), tuple(map(_shown, words)))):
            for text, via in _handed(_given_back(read, ON_ONE_LINE)):
                # A trap runs later, wherever a `cd` has led by then.
                payloads += [(text, via, here) for here in (_places(command, cwd) if via == 'trap' else places)]
    payloads += dict.fromkeys(each for shown in (False, True) for each in _flow(command, cwd, shown=shown)[0])
    whole = not payloads or _read_whole(command)
    found: list[tuple[str, str, Path]] = []
    for text, via, here in payloads:
        read = _script(text, whole)
        found.append((read, via, here))
        run, line = text.translate(SPELLED), text.translate(ON_ONE_LINE)
        if _held_body(run) is None and run != line and not _read_whole(read):
            # A line that starts with `#` would be dropped, even inside quotes: read it all on one line too.
            found.append((Doubtful(line), via, here))
    return found


def _shell_strings(command: str, cwd: Path) -> list[tuple[str, str, Path]]:
    """The strings of `_strings_in`, and those it finds once each heredoc is a here-string, that of a shell
    included: what a script prints for another shell, and a body beside another command in a `$(...)`. That
    reading only adds strings. The scripts themselves stay with the first one, whatever it sees of them: a string
    is judged in the session's directory too, where the script may not run."""
    found = _strings_in(command, cwd)
    read = rewritten = _as_here_strings(command)[0]
    while (further := _as_here_strings(read, every=True)[0]) != read:
        read = further  # one heredoc of each line at a time
    if read == rewritten:
        return found  # each caller reads `rewritten` too
    scripts = {(_script(text), via, here) for text, via, here in _flow(read, cwd, shown=False)[0]
               if text.startswith(BODY_WORD)}
    return [*found, *(each for each in dict.fromkeys(_strings_in(read, cwd))
                      if each not in scripts and each not in found)]


def _bases(cwd: Path, there: Path) -> list[Path]:
    """The directories a string is judged in: the session's, since the shell may not keep a `cd` (a
    pipe, `&`, `||`, a branch not taken), and `there`, where the `cd`s before it lead, if it is one."""
    # Not `there.is_dir()`, which raises on a name too long for the file system.
    return list(dict.fromkeys((cwd, there if os.path.isdir(there) else cwd)))


def _places(command: str, cwd: Path) -> list[Path]:
    """Each directory `command` goes through, from the session's to the one it ends in."""
    return list(dict.fromkeys(base for _, places in _walk(_all_segments(command), (((cwd,), None, None),))
                              for there in _directories(places) for base in _bases(cwd, there)))


def placed_texts(command: str, cwd: Path,
                 processes: bool = True) -> list[tuple[str, str, Path]]:
    """(text, via, directory) for `command` and for every string it runs inside itself: the strings of
    `_shell_strings` (`via` is 'bash -c', 'eval', 'trap', 'env -S', 'bash <<<', 'bash <(...)', '| bash' or
    `REMOTE`), nested ones included down to MAX_SHELL_DEPTH, the substitutions of an unquoted heredoc body and
    those of a quoted word; one between single quotes or behind a backslash counts only where a shell whose
    string is not followed may run it. A rule matches `command` as written, so `via` tells the forms it cannot
    see. With `processes`, also what each process substitution runs, the command that holds one with it as one
    word, and the command lines that `xargs` makes of the words it reads (`via` is then its holder's, a wrapper
    that hides them from a rule, or 'xargs'); the filter of job logs, which judges a text apart from the pipe
    after it, does without. A text whose heredoc a shell reads also comes as `_with_scripts_as_read` gives it. A
    string comes once for each directory of `_bases`."""
    global _HANDS_TEXTS
    # Read without quotes and backslashes, which may cut a name in two.
    _HANDS_TEXTS = _HANDS_TEXTS or bool(HANDS_A_TEXT.search(re.sub(r'\\\n|[\'"\\]', '', command)))
    segments_of = lru_cache(maxsize=None, typed=True)(_redirected_segments)

    @lru_cache(maxsize=None, typed=True)
    def strings_of(text: str, here: Path, depth: int) -> list[tuple[str, str, Path]]:
        return _shell_strings(text, here) if depth < MAX_SHELL_DEPTH else []

    @lru_cache(maxsize=None, typed=True)
    def shells_of(text: str, here: Path, depth: int) -> tuple[Collection[str], bool, bool]:
        """(followed, inside, beyond) for `text`: the strings it hands to a shell and that hold no shell but
        followed ones, whether a shell stands in it, and whether one of them, at any depth, is not followed."""
        segments = segments_of(text)
        if segments is None:
            return (), True, True
        followed = {string for string, how, there in strings_of(text, here, depth)
                    if how != REMOTE and not shells_of(string, there, depth + 1)[2]}
        shells = _shells(segments)
        return followed, bool(shells), not all(
            any(word.translate(SPELLED) in followed and not re.search('[$`]', word) for word in shell)
            for shell in shells)

    found = [(command, '', cwd)]
    # With each text, how deep it is, and whether a shell whose string is not followed may run what it quotes: it is
    # read once for each, since what is read of it depends on both.
    seen = {(command, '', cwd, 0, False)}
    queue = [(command, '', cwd, 0, False)]
    while queue:
        text, via, here, depth, fed = queue.pop(0)
        fed = fed or segments_of(text) is None  # any shell may stand in a text that does not read
        # A shell may run what another command of `text` quotes and writes to a file or a variable. What a
        # followed string quotes is a text for its own shell: only one that is not followed may run it.
        followed, inside, beyond = shells_of(text, here, depth)
        inside, beyond = fed or inside, fed or beyond
        rewritten, runs = _as_here_strings(text)
        places = _places(rewritten, here) if runs else []
        children = [(run, via, place, max(depth, 1), inside) for place in places for run in runs]
        if rewritten != text:
            queue.append((rewritten, via, here, depth, fed))
        children += [(read, via, here, depth, fed) for read in (_with_scripts_as_read(text), _with_moved_scripts(text))
                     if read != text]
        # As written, the `<` or `>` of a process substitution passes for a redirection in `_segments`,
        # which drops the word that follows.
        if processes:
            outer, bodies = process_substitutions(text)
            if bodies:
                # The shell runs a body where it stands, before the command that reads it moves anywhere.
                stands = {word: places for words, places in _standing(_segments(outer) or [], here)
                          for word in words}
                # A permission rule sees inside a process substitution: `via` stays its holder's.
                children += [(outer, via, here, depth, fed),
                             *((body, via, there, max(depth, 1), inside) for index, body in enumerate(bodies)
                               for there in _existing(stands.get(f'{SUBSTITUTED}{index}', (here,)), cwd))]
            children += [(run.text, via or run.via, run.here, depth, fed)
                         for run in _xargs_runs(text, here) if run.text]
        children += [(string, how, there, depth + 1, beyond) for string, how, there in strings_of(text, here, depth)]
        # Each is shorter than what holds it: they need no limit.
        children += [(body, via, there, max(depth, 1), inside)
                     for body, there in substitutions(text, here, inside, followed)]
        for child, how, there, at, given in children:
            how = REMOTE if via == REMOTE else how  # all that runs from a remote text is remote
            for base in _bases(cwd, there):
                # A text read both ways keeps both: one handed to a shell is hidden from a rule.
                if (child, how, base) not in found:
                    found.append((child, how, base))
                if (child, how, base, at, given) not in seen:
                    seen.add((child, how, base, at, given))
                    queue.append((child, how, base, at, given))
    return found


def texts(command: str, processes: bool = True) -> list[tuple[str, str]]:
    """(text, via) for each text of `placed_texts`, once, for a guard that asks no directory."""
    found = placed_texts(command, Path('.'), processes)
    return list(dict.fromkeys((text, via) for text, via, _ in found))


# A program gives names as bytes: read this way, each goes back to a program as it came.
AS_NAMES = {'encoding': sys.getfilesystemencoding(), 'errors': 'surrogateescape'}


def _repository(directory: Path, options: tuple[str, ...] = ()) -> tuple[Path, Path] | None:
    """The top level and the common git directory of the repository holding `directory`, or that `options` name."""
    if not os.path.isdir(directory):
        return None
    result = _git(directory, *options, 'rev-parse', '--show-toplevel', '--git-common-dir')
    lines = result.stdout.removesuffix('\n').split('\n')
    if result.returncode != 0 or len(lines) != 2:
        return None
    return Path(lines[0]).resolve(), (directory / lines[1]).resolve()


def _git(cwd: Path, *args: str, env: dict[str, str] | None = None) -> subprocess.CompletedProcess:
    return subprocess.run(['git', *args], cwd=cwd, capture_output=True, stdin=subprocess.DEVNULL,
                          env={**os.environ, 'GIT_EDITOR': 'true', **(env or {})}, check=False, **AS_NAMES)


@lru_cache(maxsize=None)
def _own_places(here: Path) -> tuple[Path | None, frozenset[Path]]:
    """The common git directory of the repository that holds `here`, and the top levels it knows as its own:
    the one that holds `here` and those of its worktrees. For the main one of a submodule, git lists the git
    directory, whose settings name the place."""
    repository = _repository(here)
    if repository is None:
        return None, frozenset()
    listed = _git(here, 'worktree', 'list', '--porcelain').stdout.split('\n')
    trees = [Path(line.removeprefix('worktree ')).resolve() for line in listed if line.startswith('worktree ')]
    if repository[1] in trees:
        named = _git(here, 'config', '--file', str(repository[1] / 'config'), 'core.worktree').stdout.removesuffix('\n')
        trees += [(repository[1] / named).resolve()] if named else []
    return repository[1], frozenset([repository[0], *trees])


def _is_own(directory: Path, here: Path = Path(__file__).resolve().parent, options: tuple[str, ...] = ()) -> bool:
    """Whether `directory`, or what `options` name there, is in the repository that holds `here`, by default the one
    this hook is installed in, or in a worktree of it. A file can name the git directory of another repository, or
    its common one: both the place and the git directory count."""
    own, trees = _own_places(here)
    repository = _repository(directory, options)
    if own is None or repository is None or repository[0] not in trees:
        return False
    found = Path(_git(directory, *options, 'rev-parse', '--absolute-git-dir').stdout.removesuffix('\n')).resolve()
    return found == own or found.parent == own / 'worktrees'


def _starting_nothing(filters: Iterable[str] = ()) -> dict[str, str]:
    """The environment in which git reads a repository without starting what its settings name: the monitor of
    its files, `filters`, the hook on a change of the index, which git then leaves as it is, and the fetch of
    the objects a partial clone lacks, which telling a rename from a new file can need. A git that does not
    know `GIT_NO_LAZY_FETCH` starts that fetch, which finds no protocol and no bundle allowed."""
    settings = [('core.fsmonitor', 'false'), ('status.renames', 'false'), ('fetch.bundleURI', '')]
    for name in filters:
        settings += [(f'filter.{name}.clean', ''), (f'filter.{name}.process', ''),
                     (f'filter.{name}.required', 'false')]
    given = os.environ.get('GIT_CONFIG_COUNT', '')
    first = int(given) if given.isdigit() else 0  # those of the session stay
    env = {'GIT_OPTIONAL_LOCKS': '0', 'GIT_NO_LAZY_FETCH': '1', 'GIT_ALLOW_PROTOCOL': '',
           'GIT_CONFIG_COUNT': str(first + len(settings))}
    for index, (key, value) in enumerate(settings, first):
        env |= {f'GIT_CONFIG_KEY_{index}': key, f'GIT_CONFIG_VALUE_{index}': value}
    return env


@lru_cache(maxsize=None)
def _takes_settings_from_its_environment() -> bool:
    """Whether git reads `GIT_CONFIG_COUNT`, as it does from 2.31 on."""
    version = re.match(r'git version (\d+)\.(\d+)', _git(Path(__file__).resolve().parent, 'version').stdout)
    return version is not None and (int(version[1]), int(version[2])) >= (2, 31)


def _read_elsewhere(directory: Path, *query: str, options: tuple[str, ...] = ()) -> subprocess.CompletedProcess | None:
    """What git, given `options`, answers about the files of a repository that this hook is not installed in, None
    when nothing keeps git from starting what its settings name."""
    # `--get-regexp` leaves out a name that the locale cannot read.
    listed = _git(directory, *options, 'config', '-z', '--name-only', '--list', env=_starting_nothing())
    if listed.returncode or not _takes_settings_from_its_environment():
        return None
    filters = {key[len('filter.'):key.rindex('.')] for key in listed.stdout.split('\0') if key.startswith('filter.')}
    try:
        return _git(directory, *options, *query, env=_starting_nothing(filters))
    except OSError:  # a name too long to hand over
        return None


def _committed_files(directory: Path, root: Path, args: list[str] | None) -> list[str]:
    """The paths, from the repository root, whose content the commit records, as git's own dry
    run lists them; every tracked change when the dry run cannot tell."""
    if args is not None and not INTERACTIVE_COMMIT & set(args):
        dry = _git(directory, 'commit', '--dry-run', '--porcelain', '-z', *args)
        if dry.returncode in (0, 1) and not dry.stderr.strip():
            return _staged_paths(dry.stdout)
    changed = _git(root, 'diff', '--name-only', '--diff-filter=d', 'HEAD')
    if changed.returncode != 0:
        # No HEAD yet: judge what is staged.
        changed = _git(root, 'diff', '--name-only', '--diff-filter=d', '--cached')
    return [line for line in changed.stdout.splitlines() if line]


def _status_entries(porcelain: str) -> list[str]:
    """The `XY path` entries of a `--porcelain -z` status, the original path of a rename dropped."""
    entries = []
    fields = iter(porcelain.split('\0'))
    for entry in fields:
        if len(entry) < 4:
            continue
        if 'R' in entry[:2] or 'C' in entry[:2]:
            next(fields, None)
        entries.append(entry)
    return entries


def _staged_paths(porcelain: str) -> list[str]:
    """What the index side of a `--porcelain -z` status holds, deletions left out."""
    return [entry[3:] for entry in _status_entries(porcelain) if entry[0] not in ' ?!D']


def _added_files(directory: Path, root: Path, args: list[str]) -> list[str] | None:
    """What `git add <args>`, run in `directory`, stages from the repository at `root`; None when
    the command does not tell."""
    repository = _repository(directory)
    if repository is None or repository[0] != root or not _is_own(directory, root):
        return None  # another repository, whose settings are not this project's, even over the same files
    tracked_only, everything, pathspecs = False, False, []
    rest = iter(args)
    for arg in rest:
        if arg == '--':
            pathspecs.extend(rest)
        elif arg in ('-A', '--all'):
            everything = True
        elif arg in ('-u', '--update'):
            tracked_only = True
        elif arg in ('-v', '--verbose'):
            continue
        elif arg.startswith('-') or re.search(r'''[$`{~"'\\]''', arg):
            return None  # an option this does not read, or a word the shell rewrites
        else:
            pathspecs.append(arg)
    if not (everything or tracked_only or pathspecs):
        return None  # its paths come from elsewhere, as through xargs
    status = _git(directory, 'status', '--porcelain', '-z', '--untracked-files=all', '--',
                  *pathspecs)
    if status.returncode != 0:
        return None
    return [entry[3:] for entry in _status_entries(status.stdout)
            if (entry[:2] == '??' and not tracked_only) or entry[1] not in ' D?!']


def _gated_root(directory: Path, project: Path) -> Path | None:
    """The top level of the repository at `directory` when its commits are held to pre-commit: those of a folder
    that only borrows the git directory of the project are the project's, whatever the folder holds."""
    repository = _repository(directory)
    if repository is None:
        return None  # not a repository: git itself will refuse the commit
    own = _repository(project)
    if own is None or own[1] != repository[1]:
        return None  # another repository: its pre-commit configuration is not this project's to run
    root, name = repository[0], '.pre-commit-config.yaml'
    held = (root / name).is_file() or ((own[0] / name).is_file() and not _is_own(directory, project))
    return root if held else None


def _hidden_texts(command: str, cwd: Path, depth: int = 0) -> Iterator[tuple[str, Path]]:
    """(text, directory) for each text that `command` runs from a string of `_shell_strings`, nested ones
    included down to MAX_SHELL_DEPTH, from words that `xargs` adds to a command that is no commit without
    them, or from a substitution between double quotes. `placed_texts` also takes for a substitution one
    between single quotes, as in a message that quotes `git commit`, where a shell may run it."""
    rewritten, runs = _as_here_strings(command)
    if depth < MAX_SHELL_DEPTH:
        for place in _places(rewritten, cwd) if runs else []:
            for run in runs:
                yield from _hidden_texts(run, place, depth + 1)
    if rewritten != command:
        yield from _hidden_texts(rewritten, cwd, depth)
    if (read := _with_scripts_as_read(command)) != command:
        # `read` holds the whole command too: `main` judges the commits that stand outside its heredocs.
        written, held = (sum(call[0] == 'commit' for call in git_calls(text, cwd)) for text in (command, read))
        if held > written:
            yield read, cwd
        yield from _hidden_texts(read, cwd, depth)
    if (taken := _with_moved_scripts(command)) != command:
        yield from _hidden_texts(taken, cwd, depth)
    outer, bodies = process_substitutions(command)
    # A process substitution runs its own command, which can hand a shell a string too. Read from the
    # text, a substitution does not say which command holds it: it is judged where each of them runs.
    places = _places(outer, cwd) if bodies else []
    holders = dict.fromkeys([(command, cwd), (outer, cwd), *((body, place) for place in places for body in bodies)])
    if depth:
        yield from holders
    for holder, where in holders:
        quoted = _quoted_substitutions(holder)
        inner: list[tuple[str, Path]] = []
        for place in _places(holder, where) if quoted else []:
            for body in quoted:  # each is shorter than its holder: they need no limit
                yield from _hidden_texts(body, place, max(depth, 1))
        # A commit written as one behind `xargs` is held to pre-commit as any other.
        completed = [(run.text, run.via, run.here) for run in _xargs_runs(holder, where)
                     if run.text and not _runs_git('commit', run.written, run.here)]
        for string, via, here in [*_shell_strings(holder, where), *completed]:
            if via == REMOTE:
                continue  # a commit there is not this repository's
            for base in _bases(where, here):
                yield from ((text, there) for text, how, there in placed_texts(string, base) if how != REMOTE)
                inner.append((string, base))
        if depth < MAX_SHELL_DEPTH:
            for text, there in inner:
                yield from _hidden_texts(text, there, depth + 1)


def _commits_in_a_string(command: str, cwd: Path, project: Path) -> bool:
    """Whether a commit held to pre-commit runs where this hook cannot judge it: in a text of `_hidden_texts`."""
    for text, there in _hidden_texts(command, cwd):
        for subcommand, directories, *_ in git_calls(text, there):
            if subcommand == 'commit' and any(
                    _gated_root(where, project) for where in _existing(directories, cwd)):
                return True
    return False


def _added_in(directories: list[Path], root: Path, args: list[str]) -> list[str] | None:
    """What `git add <args>` stages from the repository at `root`, run in any of `directories`; None
    when none of them tells."""
    found = [files for files in (_added_files(there, root, args) for there in directories)
             if files is not None]
    return [path for files in found for path in files] if found else None


def _judge_commit(places: list[Path], project: Path, args: list[str] | None, chained: set[Path],
                  adds: list[tuple[list[Path], list[str]]]) -> int:
    """2 when pre-commit refuses a commit run in any of `places`, when something runs before it in one of them
    (`chained`), or when one only borrows the git directory of the project; 0 otherwise. It runs once for each
    repository: twice could outlast this hook."""
    committed: dict[Path, set[str]] = {}
    for directory in places:
        root = _gated_root(directory, project)
        if root is None:
            continue
        if not _is_own(directory, project):
            print(REFUSED_PLACE, file=sys.stderr)
            return 2
        added = [_added_in(directories, root, add_args) for directories, add_args in adds]
        if directory in chained or None in added:
            print(REFUSED_CHAIN, file=sys.stderr)
            return 2
        paths = _committed_files(directory, root, args) + [p for files in added for p in files]
        committed.setdefault(root, set()).update(p for p in paths if (root / p).exists())
    return next(filter(None, (_run_pre_commit(root, sorted(paths)) for root, paths in committed.items() if paths)), 0)


def _run_pre_commit(root: Path, paths: list[str]) -> int:
    """2, once said why, when pre-commit does not pass on `paths` of the repository at `root`; else 0."""
    pre_commit = shutil.which('pre-commit')
    if pre_commit is None:
        print('Blocked: pre-commit is not installed, and the hooks must pass before a commit. '
              'Install it with `.claude/kit/prepare.sh`, then commit again.', file=sys.stderr)
        return 2
    try:
        result = subprocess.run([pre_commit, 'run', '--files', *paths], cwd=root,
                                capture_output=True, timeout=TIMEOUT_SECONDS, check=False, **AS_NAMES)
    except subprocess.TimeoutExpired:
        print(f'Blocked: pre-commit did not finish within {TIMEOUT_SECONDS} s.', file=sys.stderr)
        return 2
    if result.returncode != 0:
        tail = '\n'.join((result.stdout + result.stderr).splitlines()[-OUTPUT_TAIL_LINES:])
        print('Blocked: pre-commit failed on the files of this commit. Fix what it reports, '
              '`git add` the files a hook rewrote, and commit again.\n' + tail, file=sys.stderr)
        return 2
    return 0


def _names(arg: str, *options: str) -> bool:
    """Whether `arg` is one of the long `options`, whole or cut short as git reads it, its value after `=` aside."""
    name = arg.partition('=')[0]
    return len(name) > 2 and any(option.startswith(name) for option in options)


def _arg_given(args: list[str], long: str, short: str = '') -> bool:
    """Whether the options before any `--` hold `long`, or the short flag `short` alone or in a
    cluster such as `-Ap`."""
    for arg in args:
        if arg == '--':
            return False
        if _names(arg, long) or (short and re.fullmatch(r'-[a-zA-Z]*' + short + r'[a-zA-Z]*', arg)):
            return True
    return False


def shell_word(value: str) -> str:
    """`value` as a shell word: quoted, but for a `~`, a `$` or a backtick that the shell must still expand."""
    return value if value.startswith('~') or EXPANSION_SIGN.search(value) else shlex.quote(value)


def shell_join(words: list[str]) -> str:
    return ' '.join(shell_word(word) for word in words)


def _redirect(moves: list[str], subcommand: str, args: list[str]) -> str:
    cds = ' && '.join(f'cd {shell_word(move)}' for move in moves)
    return (f'Blocked: `--git-dir`, `GIT_DIR` or `git -C` hides `git {subcommand}` from the check that guards it. Run '
            f'`{cds} && git {shell_join([subcommand, *args])}` instead, with no `GIT_DIR` set, so that the check '
            'applies.')


def _plural(count: int, noun: str) -> str:
    return f'{count} {noun}' + ('' if count == 1 else 's')


def _split_args(args: list[str],
                valued: tuple[str, ...] = ()) -> tuple[list[str], list[str], list[str] | None]:
    """(options, words before `--`, words after it or None) of a git subcommand's arguments; the
    value that follows an option of `valued` is dropped with it."""
    head, paths = args, None
    if '--' in args:
        head, paths = args[:args.index('--')], args[args.index('--') + 1:]
    options, words, skip = [], [], False
    for arg in head:
        if skip:
            skip = False
        elif arg.startswith('-'):
            options.append(arg)
            skip = arg in valued or ('=' not in arg and _names(arg, *valued))
        else:
            words.append(arg)
    return options, words, paths


def _changed(status: str, whole: bool, lent: Path | None = None) -> set[str]:
    """The tracked files that hold uncommitted changes in the `git status --porcelain -z` given: every one when
    `whole`, else those changed in the work tree, which a restore from the index overwrites. `lent` is a work tree that
    the repository does not have by itself: a file it lacks was not deleted there, and counts for what the index alone
    holds of it."""
    return {entry[3:] for entry in _status_entries(status) if (whole or entry[1] != ' ') and (
        lent is None or os.path.lexists(lent / entry[3:]) or (whole and entry[0] not in ' D'))}


def _changed_submodules(directory: Path, root: Path, targets: list[str],
                        options: tuple[str, ...] = ()) -> set[str] | None:
    """The submodules that `targets`, given from `directory`, can reach, in the repository there, or that `options`
    name, one that this hook is not installed in, whose files hold uncommitted changes, at any depth; None when git
    cannot tell. It is asked in each of them: the status of the repository around them starts what their settings
    name."""
    # git reads a path from the top of a work tree that does not hold the directory it is given from.
    base = directory if Path(os.path.realpath(directory)).is_relative_to(root) else root
    named = [Path(os.path.realpath(base / target)) for target in targets]
    # git matches a submodule by its own path only, and a commit can hold a file further in: a path inside it
    # reaches it, and so may a pattern.
    everywhere = not targets or any(re.search(r'^:|[*?[\\]', target) for target in targets)
    changed, seen = set(), set()
    holders = [(root, '')]
    for holder, outermost in holders:  # each submodule joins them in its turn
        # Asked where the command runs: from a folder that only `options` tie to the repository, git finds none.
        where, given = (holder, ()) if outermost else (directory, options)
        listed = _read_elsewhere(where, 'ls-files', '--stage', '-z', '--full-name', '--', ':/', options=given)
        if listed is None or listed.returncode:
            return None
        entries = [entry for entry in listed.stdout.split('\0') if entry.startswith('160000 ')]
        for name in (entry.partition('\t')[2] for entry in entries):
            place = Path(os.path.realpath(holder / name))  # links can lead back to a place already seen
            if place in seen or not os.path.lexists(place / '.git'):
                continue
            if not (outermost or everywhere or any(
                    path.is_relative_to(place) or place.is_relative_to(path) for path in named)):
                continue
            seen.add(place)
            status = _read_elsewhere(place, 'status', '--porcelain', '--untracked-files=no',
                                     '--ignore-submodules=dirty')
            if status is None or status.returncode:
                return None
            if status.stdout:
                changed.add(outermost or name)
            else:
                holders.append((place, outermost or name))
    return changed


# The value an option of these subcommands takes as a separate word.
VALUED_OPTIONS = {'checkout': ('-b', '-B', '--orphan'), 'restore': ('-s', '--source'),
                  'clean': ('-e', '--exclude')}


# What a question says when git, kept from starting anything, cannot tell what a command would throw away.
UNCOUNTED = 'any work there that is not saved elsewhere, which could not be counted'


def _lost_work(subcommand: str, directory: Path, args: list[str], options_of_git: tuple[str, ...] = ()) -> str:
    """What `git <subcommand> <args>` would throw away in `directory`, in words; '' when nothing
    would go, or when git cannot tell: the command then fails by itself. Nobody has approved it yet: git
    starts what the settings of the repository name only where this hook is installed, as for its pre-commit.
    Elsewhere it can fail for want of them, where the command does not: any work may then go."""
    if subcommand not in ('reset', 'clean', 'checkout', 'restore', 'branch'):
        return ''
    repository = _repository(directory, options_of_git)
    if repository is None:
        return ''
    own = _is_own(directory, options=options_of_git)
    root = repository[0]
    there = os.path.isdir(root)  # a `--work-tree` can name a folder that is yet to be made, or that only the shell tells
    lent = root if options_of_git and _repository(root) != repository else None
    options, words, paths = _split_args(args, VALUED_OPTIONS.get(subcommand, ()))
    flags = set(options)
    short = ''.join(option[1:] for option in options if not option.startswith('--'))
    lost: list[str] = []

    def given(long: str) -> bool:
        return any(_names(option, long) for option in options)

    patching = '-p' in flags or given('--patch')

    def look(*query: str) -> subprocess.CompletedProcess:
        """What git answers. Elsewhere, only a query that reads no file of the work tree goes this way."""
        return _git(directory, *options_of_git, *query, env=None if own else _starting_nothing())

    def told(*query: str) -> str:
        result = look(*query) if own else _read_elsewhere(directory, *query, options=options_of_git)
        if not own and (result is None or result.returncode):
            lost.append(UNCOUNTED)
        return result.stdout if result else ''

    def resolves(name: str) -> bool:
        return look('rev-parse', '--verify', '--quiet', name).returncode == 0

    def names_a_commit(word: str) -> bool:
        """Whether `word` names a commit, one that this clone has yet to fetch included."""
        base = re.split('[~^]', word)[0]
        return resolves(f'{word}^{{commit}}') or (
            not own and resolves(base) and not resolves(f'{base}^{{commit}}'))

    def uncommitted(targets: list[str], whole: bool) -> None:
        if not there:
            return
        shallow = [] if own else ['--ignore-submodules=dirty']
        changed = _changed(told('status', '--porcelain', '-z', '--untracked-files=no', *shallow,
                                *(['--', *targets] if targets else [])), whole, lent)
        if not own:
            within = _changed_submodules(directory, root, targets, options_of_git)
            if within is None:
                lost.append(UNCOUNTED)
            changed |= within or set()
        if changed:
            lost.append(f'uncommitted changes in {_plural(len(changed), "file")}')

    def commits(named: str, revisions: list[str], holder: str) -> None:
        if not names_a_commit(named):
            return
        count = told('rev-list', '--count', *revisions).strip()
        if count.isdigit() and count != '0':
            lost.append(f'{_plural(int(count), "commit")} that {holder}')

    def holds_the_ignored_names() -> bool:
        """Whether this clone holds each `.gitignore` that a sparse checkout leaves out of a folder that is there: git
        then reads it in the index. From 2.45 on, a git kept from fetching takes one that the clone lacks for an
        empty one, and lists the wrong paths without an error."""
        listed = told('ls-files', '-t', '--stage', '-z', '--full-name', '--', ':(top,glob)**/.gitignore')
        left_out = [entry.split('\t', 1) for entry in listed.split('\0') if entry.startswith('S ')]
        needed = {about.split()[2] for about, path in left_out if os.path.isdir((root / path).parent)}
        if needed:
            told('rev-list', '--objects', '--no-walk', *sorted(needed))  # fails on one that is not there
        return not lost

    if subcommand == 'reset' and given('--hard'):
        uncommitted([], whole=True)
        target = words[0] if words else 'HEAD'
        commits(target, [f'{target}..HEAD', '--not', '--remotes'], 'no remote holds')
    elif subcommand == 'clean' and there and 'n' not in short and not given('--dry-run'):
        forced = 'f' in short or given('--force') or look(
            'config', '--get', '--type=bool', 'clean.requireForce'
        ).stdout.strip() == 'false'
        # With `-x`, git reads no `.gitignore`; an `x` after `-e` is a pattern.
        reads_none = own or any(re.match('-[^-e]*x', option) for option in options)
        would = told('clean', '--dry-run',
                     *(arg for arg in args if arg != '-i' and not _names(arg, '--interactive'))
                     ) if forced and (reads_none or holds_the_ignored_names()) else ''
        removed = sum(line.startswith('Would remove ') for line in would.splitlines())
        if removed:
            lost.append(_plural(removed, 'untracked path'))
    elif subcommand == 'checkout' and not patching:
        is_commit = bool(words) and names_a_commit(words[0])
        # Paths after `--`, a first word that is no commit (`git checkout .`), or paths after one.
        targets = paths if paths is not None else words[1:] if is_commit else words
        forced = given('--force') or any(re.match('-[^-bB]*f', option) for option in options)  # `-bf`: a branch
        if targets or forced:
            uncommitted(targets, whole=is_commit or not targets)
    elif subcommand == 'restore' and not patching:
        letters = ''.join(option[1:].partition('s')[0] for option in options if not option.startswith('--'))
        staged, worktree = 'S' in letters or given('--staged'), 'W' in letters or given('--worktree')
        source = any(re.match('-[a-zA-Z]*s|--so', option) for option in options)
        targets = paths if paths is not None else words
        if targets and (worktree or not staged):  # --staged alone unstages: the content stays
            uncommitted(targets, whole=staged or source)
    elif subcommand == 'branch' and ('D' in short or (
            ('d' in short or given('--delete')) and ('f' in short or given('--force')))):
        for name in words:
            commits(f'refs/heads/{name}', [f'refs/heads/{name}', '--not', f'--exclude=refs/heads/{name}', '--all'],
                    f'only `{name}` holds')
    return ' and '.join(dict.fromkeys(lost))


# Options of `git push` that take their value as the next word.
PUSH_VALUE_OPTIONS = {'-o', '--push-option', '--repo', '--receive-pack', '--exec', '--recurse-submodules'}
# Options that make a push more than an update of the named branches.
PUSH_WIDE = {'--force', '--force-with-lease', '--force-if-includes', '--delete', '--tags',
             '--follow-tags', '--mirror', '--all', '--branches', '--prune'}
# A word of a push that the shell hands to git as written: nothing in it expands, nor names a ref but a branch.
READABLE = re.compile(r'(?:[\w.@/-]+:)?(?:refs/heads/)?(?!refs/)[\w.@/#+-]+')
FALLBACK_DEFAULT_BRANCHES = {'main', 'master'}
PUSH_QUESTION = 'A push publishes the work: confirm the branch and the remote (kit-git-guard).'
REFUSED_DELETION = ('Blocked: a cloud session cannot delete a branch or a tag on the remote, its proxy refuses it. '
                    'Leave it and name it to the user: GitHub deletes a merged branch where the setting of the '
                    'repository says so (git.md).')


def _default_branches(directory: Path) -> set[str]:
    """The remote's default branch, or the two usual names when the clone does not record it."""
    head = _git(directory, 'symbolic-ref', '--quiet', '--short',
                'refs/remotes/origin/HEAD').stdout.strip()
    return {head.split('/', 1)[1]} if '/' in head else set(FALLBACK_DEFAULT_BRANCHES)


def _settled_values(text: str) -> dict[str, str]:
    """The variables whose value the shell surely holds each time `text` reads them: written there once, in plain
    text, by an assignment alone, before the first use and before any block or condition. Any other mention of the
    name, as in `read B` or `for B in`, may change the value, so that variable is left out."""
    segments = _all_segments(text)
    values: dict[str, str] = {}
    substitutions = 0
    for index, (words, operator) in enumerate(segments):
        substitutions += (operator == '$(') - (operator == '$)')
        if substitutions or operator == '$)':
            continue  # what a `$(...)` runs changes no variable of the shell
        if operator in BLOCKS or words and words[0] in TIMED:
            break
        if not words or not all(map(ASSIGNMENT.fullmatch, words)):
            continue
        before, after = (segments[near][1] if 0 <= near < len(segments) else ';' for near in (index - 1, index + 1))
        if before in (';', '\n') and after in (';', '\n', '&&'):
            values |= {given[1]: given[2] for given in map(WRITTEN_VALUE.fullmatch, words) if given}
    settled = {}
    for name, value in values.items():
        uses = re.compile(rf'\$(?:{name}\b|\{{{name}\}})')
        written = re.search(rf'\b{name}=', text)
        used = uses.search(text)
        mentions = re.findall(rf'(?<![\w-]){name}\b', uses.sub('', text))
        if len(mentions) == 1 and written and (not used or written.start() < used.start()):
            settled[name] = value
    return settled


def _with_values(args: list[str], values: dict[str, str]) -> list[str]:
    """`args` with `values` for their variables, split on blanks as the shell does: `$O` may hold several options."""
    given: list[str] = []
    for arg in args:
        read = VARIABLE.sub(lambda name: values.get(name[1] or name[2], name[0]), arg)
        given += [arg] if read == arg else read.split()
    return given


def _loop_values(text: str) -> dict[str, list[str]]:
    """The words of each `for` of `text` whose variable nothing else there names, all of them plain text."""
    values = {}
    for words, _ in _all_segments(text):
        read = _given_back(words)
        start = _command_start(read)
        if read[start:start + 1] != ['for'] or read[start + 2:start + 3] != ['in']:
            continue
        name, given = read[start + 1], read[start + 3:]
        if not name.isidentifier() or not given:  # an empty `for` never runs: its variable keeps what it held
            continue
        unused = re.sub(rf'\$(?:{name}\b|\{{{name}\}})', '', text)
        if len(re.findall(rf'(?<![\w-]){name}\b', unused)) == 1 and not any(map(EXPANDED.search, given)):
            values[name] = given
    return values


def _is_dry_run(args: list[str], loops: dict[str, list[str]]) -> bool:
    """Whether a push of `args` surely publishes nothing: `--dry-run` or `-n` comes first, where no option can take
    it for its value, and no later word takes it back or pushes the submodules, with any value of `loops`."""
    if not args or not (args[0] == '-n' or _names(args[0], '--dry-run')):
        return False
    names = [name for name in dict.fromkeys(a or b for arg in args for a, b in VARIABLE.findall(arg)) if name in loops]
    if math.prod(len(loops[name]) for name in names) > MAX_VALUES:
        return False
    for chosen in product(*(loops[name] for name in names)):
        words = _with_values(args, dict(zip(names, chosen)))
        if any(map(EXPANDED.search, words)) or any(_names(word, '--no-dry-run') for word in words):
            return False
        for word, following in zip(words, [*words[1:], '']):
            name, equals, value = word.partition('=')
            if _names(name, '--recurse-submodules') and (value if equals else following) not in ('check', 'no'):
                return False
    return True


def _knows_default_branch(directory: Path) -> bool:
    """Whether `_default_branches` tells the default branch rather than guesses it: a cloud clone does not record it."""
    names = _default_branches(directory)
    return names != FALLBACK_DEFAULT_BRANCHES or any(
        _git(directory, 'show-ref', '--verify', '--quiet', f'refs/remotes/origin/{name}').returncode == 0 for name in names)


def _knows_branch(directory: Path, remote: str, name: str) -> bool:
    """Whether the clone holds a branch `name`, its own or one of `remote`: a tag or a mistyped name is none."""
    return any(_git(directory, 'show-ref', '--verify', '--quiet', ref).returncode == 0
               for ref in (f'refs/heads/{name}', f'refs/remotes/{remote}/{name}'))


# The options that make `checkout` or `switch` create a branch: the letter, last of a cluster, the name attached or
# not, and the long forms.
BRANCH_MAKERS = {'checkout': (re.compile(r'-[fmqt]*[bB](.*)'), ()),
                 'switch': (re.compile(r'-[fmqt]*[cC](.*)'), ('--create', '--force-create'))}


def _made_branch(subcommand: str, args: list[str]) -> str:
    """The branch that `git <subcommand> <args>` creates, '' when it creates none that this reads."""
    if subcommand not in BRANCH_MAKERS:
        return ''
    short, long = BRANCH_MAKERS[subcommand]
    for arg, following in zip(args, [*args[1:], '']):
        if arg == '--':
            break
        if cluster := short.fullmatch(arg):
            return cluster[1] or following
        name, equals, value = arg.partition('=')
        if name != '--force' and _names(name, *long):
            return value if equals else following
    return ''


def _resolves(directory: Path, name: str) -> bool:
    return _git(directory, 'rev-parse', '--verify', '--quiet', name).returncode == 0


def _push_targets(directory: Path, args: list[str], remote: bool,
                  made: Collection[str] = ()) -> tuple[list[str], bool, bool]:
    """The branches a push updates, whether it is a plain update of the current branch alone, or of
    branches that the clone knows or that the command creates before it (`made`), in words that all read as written: no
    force, deletion or tags, and whether it deletes on the remote. The other machine alone knows the current branch of a `remote` push: it comes as '',
    and that push is never plain."""
    words, deletes, skip = [], False, False
    # `on-demand` and `only` push the commits of the submodules to their remotes too.
    wide = any((value if equals else following) not in ('check', 'no')
               for (name, equals, value), following in zip((arg.partition('=') for arg in args), [*args[1:], ''])
               if _names(name, '--recurse-submodules'))
    for arg in args:
        if skip:
            skip = False
        elif arg in PUSH_VALUE_OPTIONS or ('=' not in arg and _names(arg, *PUSH_VALUE_OPTIONS)):
            skip = True
        elif arg.startswith('--'):
            wide = wide or _names(arg, *PUSH_WIDE)
            deletes = deletes or _names(arg, '--delete')
        elif arg.startswith('-') and len(arg) > 1:
            letters, takes_value, value = arg[1:].partition('o')  # what follows `-o` is its value
            wide = wide or bool(set(arg[1:]) & {'f', 'd'})
            deletes = deletes or 'd' in letters
            skip = bool(takes_value) and not value
        else:
            words.append(arg)
    current = '' if remote else _git(directory, 'rev-parse', '--abbrev-ref', 'HEAD').stdout.strip()
    targets, renamed = [], set()  # `renamed` are fed by another name, which can be a tag
    for refspec in words[1:] or ['HEAD']:
        if refspec.startswith('+'):
            wide, refspec = True, refspec[1:]
        source, colon, destination = refspec.partition(':')
        if colon and not source:
            wide = True
            deletes = deletes or bool(destination)  # `:branch` deletes it, `:` alone pushes the matching ones
        name = destination or source
        targets.append(current if name in ('HEAD', '@') else name.removeprefix('refs/heads/'))
        if source not in ('HEAD', '@') and source.removeprefix('refs/heads/') != targets[-1]:
            renamed.add(targets[-1])
    if wide or remote:
        return targets, False, deletes
    if all(target == current for target in targets):
        return targets, True, deletes
    # A name that means nothing yet can only push what the command creates, not a tag.
    new = {target for target in set(targets) & set(made) - renamed if not _resolves(directory, target)}
    if new and words[0] not in _git(directory, 'remote').stdout.split():
        new = set()
    # A cloud session names its own branches `claude/`. Any other new name may be the default, unless the clone records it.
    recorded = _default_branches(directory) != FALLBACK_DEFAULT_BRANCHES
    known = _knows_default_branch(directory)
    plain = all(map(READABLE.fullmatch, args)) and all(
        target == current or (target in new and (recorded or target.startswith('claude/')))
        or (known and _knows_branch(directory, words[0], target)) for target in targets)
    return targets, plain, deletes


def judge(command: str, cwd: Path) -> tuple[list[str], list[str]]:
    """(denials, questions) for the git commands of `command`, of the shell strings in it and of
    the substitutions in its quoted words."""
    denials, questions = [], []
    cloud = os.environ.get('CLAUDE_CODE_REMOTE') == 'true'
    found = placed_texts(command, cwd)
    exported = _exported(found)
    for text, via, here in found:
        calls = git_calls(text, here, remote=True, exported=exported)
        pushes = any(call[0] == 'push' for call in calls)
        settled = _settled_values(text) if pushes else {}
        loops = _loop_values(text) if pushes and cloud else {}
        made: set[str] = set()  # the branches that the calls read so far create
        for subcommand, directories, args, moves, _, pairs in calls:
            remote = via == REMOTE or moves is None
            if remote:
                moves = []  # a `cd` before the push would tell no more about that machine
            places = _existing(directories, cwd)
            if subcommand == 'push' or cloud and subcommand in BRANCH_MAKERS:  # a terminal counts what they drop
                args = _with_values(args, settled)
            made.add(_made_branch(subcommand, args))
            if moves and subcommand == 'push':
                denials.append(_redirect(moves, subcommand, args))
            if subcommand in ('add', 'stage') and (_arg_given(args, '--patch', 'p')
                                                   or _arg_given(args, '--interactive', 'i')):
                denials.append('Blocked: `git add -p` and `-i` need a terminal and stage blind '
                               'here. Name the paths: `git add <path>`.')
            if subcommand == 'push' and _arg_given(args, '--no-verify'):
                denials.append('Blocked: a push with `--no-verify` skips the hooks that guard '
                               'the remote. Fix what the hook reports, then push without it.')
            # A directory of the other machine names none here, even where one has its name.
            for where in ([here] if remote else places) if subcommand == 'push' and not moves else []:
                targets, plain, deletes = _push_targets(where, args, remote, made)
                protected = sorted(set(targets) & _default_branches(where))
                if protected:
                    denials.append(f'Blocked: this pushes to the default branch `{protected[0]}`. '
                                   'Push your own branch and open a pull request instead '
                                   '(core.md, Confirm first).')
                elif cloud and not remote and _is_dry_run(args, loops):
                    continue
                elif deletes and cloud and not remote:
                    denials.append(REFUSED_DELETION)
                elif not (plain and cloud):
                    questions.append(PUSH_QUESTION)
            # Local work: a cloud session's is its own, and nobody there answers (core.md, Confirm first).
            repositories = [] if cloud or remote else [
                *((where, ()) for where in places),
                *((where, options) for there, options in pairs for where in _existing((there,), cwd))]
            for lost in filter(None, (_lost_work(subcommand, where, args, options) for where, options in repositories)):
                questions.append(f'`git {subcommand}` would discard {lost}: confirm, or commit '
                                 'or stash it first (kit-git-guard).')
        # Words that `xargs` takes from elsewhere can name any branch, or force the push.
        if any(_runs_git('push', each, run.here) for run in _xargs_runs(text, here) if not run.known
               for each in (run.text or run.written, *(ran for ran, _ in _handed(_words(run.written))))):
            questions.append(PUSH_QUESTION)
        # The raw text, not the arguments: a message spans lines, and a heredoc holds its body.
        if any(call[0] == 'commit' for call in calls) and SKIP_CI.search(text):
            questions.append('This commit message skips CI ([skip ci]): confirm '
                             'that no job should run for it (kit-git-guard).')
        if any(call[0] == 'commit' for call in calls) and PROOF.search(text):
            denials.append('Blocked: this commit message carries the proof that the checks were '
                           'played. Only `python3 .claude/kit/checks.py run` writes it '
                           '(workflows.md).')
    return denials, questions


def _read_in_sequence(command: str,
                      cwd: Path) -> tuple[set[Path], list[tuple[list[Path], list[str]]]]:
    """Where something runs before a commit, and what a `git add` stages before one, read as written
    and with each process substitution as a command of its own: both readings follow a `cd`."""
    chained, staged = set(), []
    for reading in (command, SUBSTITUTION_OPENER.sub(';(', command)):
        pending = []  # the adds that no commit follows yet
        for subcommand, directories, args, _, preceded, _ in git_calls(reading, cwd):
            places = _existing(directories, cwd)
            if subcommand == 'commit':
                staged += pending
                pending = []
                if preceded:
                    chained.update(places)
            elif subcommand in ('add', 'stage'):
                pending.append((places, args))
    return chained, staged


def main() -> int:
    try:
        event = json.load(sys.stdin)
        command = event['tool_input']['command']
    except (ValueError, KeyError, TypeError) as error:
        print(f'kit-git-guard: no command in the hook input ({error!r})', file=sys.stderr)
        return 0
    cwd = Path(event.get('cwd') or '.')
    project = Path(os.environ.get('CLAUDE_PROJECT_DIR') or cwd)
    try:
        denials, questions = judge(command, cwd)
    except _Untraceable as error:
        return _decide('deny', [str(error)])
    if denials:
        return _decide('deny', denials)
    if _commits_in_a_string(command, cwd, project):
        print(REFUSED_STRING, file=sys.stderr)
        return 2
    outer, bodies = process_substitutions(command)
    # A commit in a process substitution runs beside the command that holds it: it cannot be judged.
    inner_adds = []
    for body in bodies:
        for subcommand, directories, args, *_ in git_calls(body, cwd):
            places = _existing(directories, cwd)
            if subcommand in ('add', 'stage'):
                inner_adds.append((places, args))
                continue
            if subcommand == 'commit' and (refused := _judge_commit(places, project, None, set(places), [])):
                return refused
    chained, staged = _read_in_sequence(command, cwd) if bodies else (set(), [])
    inner_adds += staged
    # Outside them, the words of a commit are those the shell hands git; as written when a `case`
    # pattern cuts a substitution short, and the commit with it.
    if sum(call[0] == 'commit' for call in git_calls(outer, cwd)) < sum(
            call[0] == 'commit' for call in git_calls(command, cwd)):
        outer = command
    calls = git_calls(outer, cwd)
    arguments = quoted_commit_arguments(outer)
    if arguments is None or len(arguments) != sum(call[0] == 'commit' for call in calls):
        arguments = None  # judge every tracked change
    commits, adds = 0, []
    for subcommand, directories, args, _, preceded, _ in calls:
        places = _existing(directories, cwd)
        if subcommand in ('add', 'stage'):
            adds.append((places, args))
        elif subcommand == 'commit':
            quoted = arguments[commits] if arguments is not None else None
            commits += 1
            if refused := _judge_commit(places, project, quoted, set(places) if preceded else chained,
                                        inner_adds + adds):
                return refused
    if questions:
        return _decide('ask', questions)
    return 0


def _decide(decision: str, reasons: list[str]) -> int:
    print(json.dumps({'hookSpecificOutput': {
        'hookEventName': 'PreToolUse',
        'permissionDecision': decision,
        'permissionDecisionReason': ' '.join(dict.fromkeys(reasons)),
    }}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
