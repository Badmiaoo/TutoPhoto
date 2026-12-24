"""Claude Code status line: a cockpit of three framed panels (Claude, costs, code), from the session JSON on stdin.

Reads what Claude Code passes and nothing else: never a transcript. A missing value hides its field, never the bar.
Only two programs are called: git, and gh in the background for the last CI run of the branch.
Set CLAUDE_STATUSLINE_ANIM=1, with "refreshInterval": 1 in the statusLine setting, to animate the frame.
"""
import contextlib
import json
import os
import re
import subprocess
import sys
import time
import zlib
from datetime import date, timedelta
from pathlib import Path

E = '\033'
RST, BOLD, ITAL = E + '[0m', E + '[1m', E + '[3m'
# Colours, as r;g;b
CYAN, BLUE, VIOLET, MAGENTA = '0;229;255', '72;118;255', '160;110;255', '255;72;210'
GREEN, AMBER, ORANGE, RED, ICE, WHITE = '60;245;160', '255;200;80', '255;150;70', '255;70;100', '125;211;252', '255;255;255'
LABEL, VAL, UNIT, DIM, TRACK, TICK, INK, BAND = '95;105;150', '236;240;255', '132;142;188', '52;58;88', '34;39;64', '62;70;110', '8;9;15', '9;11;20'
EDGE = [CYAN, BLUE, VIOLET, MAGENTA]

# The animation clock: None when the bar is static. CLAUDE_STATUSLINE_PHASE pins it, for tests.
if os.environ.get('CLAUDE_STATUSLINE_PHASE', '').isdigit():
    PHASE = int(os.environ['CLAUDE_STATUSLINE_PHASE'])
elif os.environ.get('CLAUDE_STATUSLINE_ANIM') == '1':
    PHASE = int(time.time())
else:
    PHASE = None

HOME = Path(os.environ.get('HOME', '~')).expanduser()
CACHE = Path(os.environ.get('XDG_CACHE_HOME') or HOME / '.cache') / 'claude-statusline'
STATE = Path(os.environ.get('XDG_STATE_HOME') or HOME / '.local' / 'state') / 'claude-statusline'


# ------------------------------------------------------------------ drawing
def fg(rgb):
    return f'{E}[38;2;{rgb}m'


def c(rgb, s, bold=False, ital=False):
    return f'{fg(rgb)}{BOLD if bold else ""}{ITAL if ital else ""}{s}{RST}'


def vlen(s):
    """Cells a string takes, colour sequences aside."""
    return len(re.sub(r'\x1b\[[0-9;]*m', '', s))


def pad(s, w):
    return s + ' ' * max(0, w - vlen(s))


def mix(a, b, t):
    a, b = [int(v) for v in a.split(';')], [int(v) for v in b.split(';')]
    return ';'.join(str(round(x + (y - x) * t)) for x, y in zip(a, b, strict=False))


def at(stops, t):
    """Colour at position t (0 to 1) of a gradient with several stops."""
    t = max(0.0, min(1.0, t)) * (len(stops) - 1)
    i = min(int(t), len(stops) - 2)
    return mix(stops[i], stops[i + 1], t - i)


def heat(t):
    """Green, amber at 60 %, red."""
    return mix(GREEN, AMBER, t / 0.6) if t <= 0.6 else mix(AMBER, RED, (t - 0.6) / 0.4)


def gtext(s):
    """Bold text, each letter taking the colour of its place in the gradient."""
    n = max(1, len(s) - 1)
    return BOLD + ''.join(fg(at(EDGE, i / n)) + ch for i, ch in enumerate(s)) + RST


def paint(row, width):
    """Lays the dark band behind a whole row."""
    b = f'{E}[48;2;{BAND}m'
    return b + row.replace(RST, RST + b) + ' ' * max(0, width - vlen(row)) + RST


def chip(text, colour):
    """A filled label: dark text on a coloured ground."""
    return f'{fg(colour)}▐{E}[48;2;{colour}m{fg(INK)}{BOLD}{text}{RST}{fg(colour)}▌{RST}'


def meter(pct, cells):
    """Segmented gauge: the colour follows the place, the last filled segment is lighter, ticks mark the quarters."""
    filled = max(0, min(cells, round(float(pct) * cells / 100)))
    if float(pct) > 0 and filled == 0:
        filled = 1
    out = ''
    for i in range(cells):
        if i < filled:
            col = heat(i / max(1, cells - 1))
            if i == filled - 1:
                col = mix(col, WHITE, 0.6 if PHASE is None else 0.8 if PHASE % 2 else 0.4)
        else:
            col = TICK if i and (i * 4) % cells < 4 and cells >= 16 else TRACK
        out += fg(col) + '▊'
    return out + RST


def bars(values):
    """Seven days as seven columns; a day without spend stays at the floor."""
    top = max(values) if values else 0
    return ''.join(c(ORANGE if v > 0 else TICK, '▁▂▃▄▅▆▇█'[min(7, int(v / top * 7.999))] if top > 0 and v > 0 else '▁') for v in values)


def edge(chars, width, x0=0, scan=True):
    """A stretch of frame, coloured cell by cell along the gradient; when animated, a light runs along it."""
    spot = PHASE * 9 % (width + 12) if scan and PHASE is not None else -99
    out = ''
    for i, ch in enumerate(chars):
        x = x0 + i
        col = at(EDGE, x / max(1, width - 1))
        if abs(x - spot) <= 3:
            col = mix(col, WHITE, 0.85 - 0.2 * abs(x - spot))
        out += fg(col) + ch
    return out + RST


# ------------------------------------------------------------------ small tools
def tokens(n):
    """788839 → 789k, 1000000 → 1M, 1250000 → 1.3M."""
    n = int(float(n))
    if n >= 1_000_000:
        t = (n + 50_000) // 100_000
        return f'{t // 10}.{t % 10}M' if t % 10 else f'{t // 10}M'
    return f'{(n + 500) // 1000}k' if n >= 1000 else str(n)


def money2(x):
    return f'${float(x):.2f}'


def money0(x):
    """1940.4 → $1 940."""
    return '$' + f'{round(float(x)):,}'.replace(',', ' ')


def clean(s):
    """No control character reaches the terminal."""
    return re.sub(r'[\x00-\x1f\x7f-\x9f]', '', str(s)) if s is not None else ''


def key(s):
    return f'{zlib.crc32(s.encode()):08x}'


def age_of(path):
    try:
        return time.time() - path.stat().st_mtime
    except OSError:
        return None


def write_atomic(path, text):
    """One rename, so a reader never sees half a file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f'{path.name}.tmp.{os.getpid()}')
    tmp.write_text(text, encoding='utf-8')
    os.replace(tmp, path)


def have(tool):
    """Like command -v, without the Windows folders WSL appends to PATH: searching them takes 100 ms."""
    for d in os.environ.get('PATH', '').split(':'):
        if d and not d.startswith('/mnt/') and os.access(os.path.join(d, tool), os.X_OK):
            return True
    return False


def run(cmd, cwd=None, timeout=2, env=None):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout, env=env)
        return r.stdout.strip() if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def take_lock(name):
    """One computation at a time; a lock left by a killed process is taken after 5 min."""
    lock = CACHE / f'{name}.lock'
    CACHE.mkdir(parents=True, exist_ok=True)
    try:
        lock.mkdir()
        return True
    except FileExistsError:
        a = age_of(lock)
        if a is None or a < 300:
            return False
        try:
            lock.rmdir()
            lock.mkdir()
            return True
        except OSError:
            return False


def locked(name):
    a = age_of(CACHE / f'{name}.lock')
    return a is not None and a < 300


def ago(epoch):
    d = int(time.time() - epoch)
    if d < 60:
        return 'just now'
    if d < 3600:
        return f'{d // 60} min ago'
    if d < 172800:
        return f'{d // 3600} h ago'
    return f'{d // 86400} d ago'


# ------------------------------------------------------------------ git and the pipeline
# No fetch of what a partial clone lacks: no protocol is allowed.
GIT_ENV = {**os.environ, 'GIT_OPTIONAL_LOCKS': '0', 'GIT_NO_LAZY_FETCH': '1', 'GIT_ALLOW_PROTOCOL': ''}


def git_reading(d):
    """The start of a git command that reads the repository at `d` without the programs its settings name: the monitor
    of its files, its filters, the check of signatures. None when git cannot leave them aside."""
    try:
        r = subprocess.run(['git', '-C', d, 'config', '-z', '--name-only', '--list'], capture_output=True, timeout=2, env=GIT_ENV)
    except (OSError, subprocess.SubprocessError):
        return None
    names = {k[len('filter.'):k.rindex('.')] for k in os.fsdecode(r.stdout).split('\0') if re.match(r'filter\..*\.', k, re.S)}
    if r.returncode != 0 or any('=' in n for n in names):  # `-c` ends the name of a setting at its first `=`
        return None
    aside = ['core.fsmonitor=false', 'log.showSignature=false', 'fetch.bundleURI=']
    for n in sorted(names):
        aside += [f'filter.{n}.clean=', f'filter.{n}.process=', f'filter.{n}.required=false']
    return ['git', '-C', d, *(word for setting in aside for word in ('-c', setting))]


def git_facts(d):
    """Branch, ahead and behind, changed files, last commit. Kept 5 s: git is the slow part of a run."""
    f = CACHE / f'git-{key(d)}'
    a = age_of(f)
    if a is not None and a < 5:
        try:
            v = f.read_text(encoding='utf-8').rstrip('\n').split('\x1f')
            return {'branch': v[0], 'ahead': int(v[1]), 'behind': int(v[2]), 'mod': int(v[3]), 'stg': int(v[4]), 'unt': int(v[5]), 'epoch': int(v[6])}
        except (OSError, ValueError, IndexError):
            pass
    git = git_reading(d)
    branch = git and (run([*git, 'symbolic-ref', '--short', 'HEAD'], env=GIT_ENV) or run([*git, 'rev-parse', '--short', 'HEAD'], env=GIT_ENV))
    if not branch:
        return None
    g = {'branch': clean(branch), 'ahead': 0, 'behind': 0, 'mod': 0, 'stg': 0, 'unt': 0, 'epoch': 0}
    counts = run([*git, 'rev-list', '--left-right', '--count', 'HEAD...@{upstream}'], env=GIT_ENV)
    if counts and len(counts.split()) == 2:
        g['ahead'], g['behind'] = (int(x) for x in counts.split())
    try:
        # `dirty`: git would look for changes inside a submodule with the settings of that submodule.
        status = ['status', '--porcelain', '--ignore-submodules=dirty']
        r = subprocess.run([*git, *status], capture_output=True, text=True, timeout=3, env=GIT_ENV)
        if r.returncode != 0:  # telling a rename from a new file can take a content that a partial clone lacks
            r = subprocess.run([*git, '-c', 'status.renames=false', *status], capture_output=True, text=True, timeout=3, env=GIT_ENV)
        for line in r.stdout.splitlines() if r.returncode == 0 else []:
            if line[:2] == '??':
                g['unt'] += 1
                continue
            g['stg'] += line[0] != ' '
            g['mod'] += line[1] != ' '
    except (OSError, subprocess.SubprocessError):
        pass
    epoch = run([*git, 'log', '-1', '--format=%ct'], env=GIT_ENV)
    g['epoch'] = int(epoch) if epoch and epoch.isdigit() else 0
    with contextlib.suppress(OSError):
        write_atomic(f, '\x1f'.join(str(g[k]) for k in ('branch', 'ahead', 'behind', 'mod', 'stg', 'unt', 'epoch')) + '\n')
    return g


# What GitHub calls a run's state, in the words the bar shows.
RUN_STATES = {'failure': 'failed', 'timed_out': 'failed', 'startup_failure': 'failed', 'cancelled': 'canceled',
              'in_progress': 'running', 'queued': 'pending', 'requested': 'pending', 'waiting': 'pending'}


def refresh_pipeline(d, branch):
    """Background mode: the last CI run of a branch. Only the JSON gh prints is trusted, not its exit code."""
    name = f'pipeline-{key(d + "|" + branch)}'
    if not take_lock(name):
        return
    try:
        out = run(['gh', 'run', 'list', '--branch', branch, '--limit', '1', '--json', 'status,conclusion'],
                  cwd=d, timeout=30) or ''
        status = ''
        if '[' in out:                   # a warning can come before the JSON
            try:
                runs = json.loads(out[out.index('['):])
                last = runs[0] if isinstance(runs, list) and runs and isinstance(runs[0], dict) else {}
                state = last.get('conclusion') if last.get('status') == 'completed' else last.get('status')
                status = clean(RUN_STATES.get(state, state) or '')
            except ValueError:
                status = ''
        write_atomic(CACHE / name, status + '\n')
    finally:
        with contextlib.suppress(OSError):
            (CACHE / f'{name}.lock').rmdir()


def pipeline_of(d, branch):
    """Reads the kept status, and starts a detached refresh when it is a minute old: the bar never waits for it."""
    name = f'pipeline-{key(d + "|" + branch)}'
    f = CACHE / name
    try:
        status = f.read_text(encoding='utf-8').strip()
    except OSError:
        status = ''
    a = age_of(f)
    if have('gh') and not locked(name) and not (a is not None and a < 60):
        with contextlib.suppress(OSError):
            subprocess.Popen([sys.executable, os.path.abspath(__file__), '--refresh-pipeline', d, branch], stdin=subprocess.DEVNULL,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    return status


# ------------------------------------------------------------------ the cost ledger
def ledger_add(session_id, total, today):
    """Adds to the day what the session cost since the last run of the bar."""
    sf = STATE / 'sessions' / key(session_id)
    try:
        last = float(sf.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        last = None
    if last is None:
        delta = 0.0                      # first sight of the session: nothing is caught up
    elif total < last:
        delta = total                    # /clear reset the session counter
    else:
        delta = total - last
    if last is None or total != last:
        write_atomic(sf, repr(total))
    if delta > 0:
        df = STATE / 'days' / today / key(session_id)
        try:
            cur = float(df.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            cur = 0.0
        write_atomic(df, repr(cur + delta))
    if not (STATE / 'since').exists():
        write_atomic(STATE / 'since', today)


def ledger_days(today):
    """Cost of each day: past days come from a file closed once, today is read live."""
    closed_file = STATE / 'closed.json'
    try:
        closed = json.loads(closed_file.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        closed = {}
    days_dir = STATE / 'days'
    changed = False
    try:
        names = sorted(os.listdir(days_dir))
    except OSError:
        names = []

    def total_of(name):
        total = 0.0
        try:
            for f in (days_dir / name).iterdir():
                with contextlib.suppress(OSError, ValueError):
                    total += float(f.read_text(encoding='utf-8'))
        except OSError:
            pass
        return total

    for name in names:
        if name < today and name not in closed:
            closed[name] = round(total_of(name), 4)
            changed = True
    if changed:
        with contextlib.suppress(OSError):
            write_atomic(closed_file, json.dumps(closed, sort_keys=True))
    days = dict(closed)
    days[today] = total_of(today)
    return days


def ledger_totals(now):
    today = now.isoformat()
    days = ledger_days(today)
    monday = (now - timedelta(days=now.weekday())).isoformat()
    try:
        since = (STATE / 'since').read_text(encoding='utf-8').strip()
    except OSError:
        since = today
    return {'week': sum(v for d, v in days.items() if monday <= d <= today),
            'month': sum(v for d, v in days.items() if d[:7] == today[:7]),
            'year': sum(v for d, v in days.items() if d[:4] == today[:4]),
            'last7': [days.get((now - timedelta(days=i)).isoformat(), 0.0) for i in range(6, -1, -1)],
            'since': since}


# ------------------------------------------------------------------ the facts
def collect(j):
    """What there is to show. A missing value stays None."""
    now = date.today()
    f = {}
    m = j.get('model') or {}
    f['model'] = clean(m.get('id') or m.get('display_name')) or None
    f['effort'] = clean((j.get('effort') or {}).get('level')) or None
    f['fast'] = j.get('fast_mode') is True
    f['thinking'] = (j.get('thinking') or {}).get('enabled') is True
    f['session'] = clean(j.get('session_name')) or None
    f['version'] = clean(j.get('version')) or None
    cw = j.get('context_window') or {}
    f['pct'] = int(float(cw['used_percentage'])) if cw.get('used_percentage') is not None else None
    f['tokens'] = tokens(cw['total_input_tokens']) if cw.get('total_input_tokens') else None
    pc = j.get('prompt_cache') if isinstance(j.get('prompt_cache'), dict) else None
    f['cache'] = None
    if pc and pc.get('warm') is not None:
        f['cache'] = {'warm': pc['warm'] is True, 'ttl': clean(pc.get('ttl')),
                      'until': time.strftime('%H:%M', time.localtime(float(pc['expires_at']))) if pc.get('expires_at') else None,
                      'hit': round(float(pc['hit_ratio']) * 100) if pc.get('hit_ratio') is not None else None,
                      'misses': int(pc.get('misses') or 0),
                      'recache': tokens(pc['recache_tokens_if_cold']) if pc.get('recache_tokens_if_cold') else None}
    cost = (j.get('cost') or {}).get('total_cost_usd')
    sid = clean(j.get('session_id'))
    f['session_cost'] = money2(cost) if cost is not None else None
    f['ledger'] = None
    try:
        if cost is not None and sid:
            ledger_add(sid, float(cost), now.isoformat())
        if (STATE / 'since').exists():
            f['ledger'] = ledger_totals(now)
    except OSError:
        pass
    sp = ((j.get('rate_limits') or {}).get('spend_limit')) or {}
    f['cap'] = None
    if sp.get('used_usd') is not None and sp.get('limit_usd'):
        f['cap'] = {'used': float(sp['used_usd']), 'limit': float(sp['limit_usd']), 'pct': float(sp['used_usd']) * 100 / float(sp['limit_usd']),
                    'period': {'daily': 'day', 'weekly': 'week', 'monthly': 'month'}.get(sp.get('period'), 'period')}
    elif sp.get('used_percentage') is not None:
        f['cap'] = {'used': None, 'limit': None, 'pct': float(sp['used_percentage']), 'period': None}
    dur = (j.get('cost') or {}).get('total_duration_ms')
    f['duration'] = None
    if dur is not None:
        s = int(float(dur)) // 1000
        f['duration'] = f'{s // 60} min' if s < 3600 else f'{s // 3600} h {s % 3600 // 60:02d}'
    f['clock'] = time.strftime('%H:%M')
    ws = j.get('workspace') or {}
    d = clean(ws.get('current_dir') or j.get('cwd'))
    f['git'] = git_facts(d) if d else None
    if f['git']:
        f['repo'] = clean((ws.get('repo') or {}).get('name')) or os.path.basename(d.rstrip('/'))
        f['worktree'] = clean(ws.get('git_worktree')) or None
        f['pipeline'] = pipeline_of(d, f['git']['branch']) or None
    return f


# ------------------------------------------------------------------ the fields
def lab(s):
    return c(LABEL, s)


def seg_model(f, session=True):
    out = []
    if f['model']:
        out.append(gtext(f['model']))
    if f['effort']:
        out.append(lab('EFFORT ') + c(MAGENTA if f['effort'] in ('xhigh', 'max') else VAL, f['effort'], bold=True))
    if f['fast']:
        out.append(c(AMBER, 'fast'))
    if f['thinking']:
        out.append(c(VIOLET, 'thinking'))
    if session and f['session']:
        out.append(c(UNIT, f['session'][:40], ital=True))
    return out


def seg_ctx(f, cells):
    if f['pct'] is None:
        return None
    p = f['pct']
    hot = RED if p >= 90 else AMBER if p >= 70 else None
    s = lab('CTX ') + meter(p, cells) + '  ' + c(hot or VAL, str(p), bold=True) + c(RED if p >= 90 else UNIT, ' %')
    return s + ('  ' + c(UNIT, f['tokens']) if f['tokens'] else '')


def seg_cache(f):
    """The cache, as parts a narrow frame may put on separate rows."""
    k = f['cache']
    if not k:
        return []
    if k['warm']:
        dot = c(GREEN if PHASE is None or PHASE % 2 else mix(GREEN, INK, 0.5), '●')
        s = lab('CACHE ') + dot + c(GREEN, ' warm', bold=True) + (c(UNIT, f' {k["ttl"]}') if k['ttl'] else '')
        if k['until']:
            s += c(DIM, ' → ') + c(VAL, k['until'])
        parts = [s]
        if k['hit'] is not None:
            parts.append(lab('CACHED ') + c(VAL, str(k['hit'])) + c(UNIT, ' %'))
        if k['misses']:
            parts.append(lab('MISSES ') + c(AMBER, str(k['misses']), bold=True))
        return parts
    return [lab('CACHE ') + c(ICE, '◌ cold', bold=True)] + ([c(ICE, k['recache']) + c(UNIT, ' to reload')] if k['recache'] else [])


def seg_costs(f):
    """Each cost as a list of parts: one part, or an amount and its gauge."""
    out = {}
    if f['session_cost']:
        out['session'] = [lab('SESSION ') + c(AMBER, f['session_cost'], bold=True)]
    L, cap = f['ledger'], f['cap']
    if L:
        out['week'] = [lab('WEEK ') + c(AMBER, money0(L['week']), bold=True) + ' ' + bars(L['last7'])]
    over = bool(cap) and cap['pct'] >= 100
    share = [meter(cap['pct'], 10) + ' ' + c(RED if over else VAL, str(round(cap['pct'])), bold=over) + c(RED if over else UNIT, ' %')] if cap else []
    if cap and cap['period'] == 'month':  # the gateway knows the month better than the ledger: it counts every request
        out['month'] = [lab('MONTH ') + c(RED if over else AMBER, money0(cap['used']), bold=True) + c(UNIT, ' / ' + money0(cap['limit']))] + share
    else:
        if L:
            out['month'] = [lab('MONTH ') + c(AMBER, money0(L['month']), bold=True)]
        if cap and cap['used'] is not None:
            out['cap'] = [lab('LIMIT ') + c(RED if over else AMBER, money0(cap['used']), bold=True) + c(UNIT, ' / ' + money0(cap['limit']) + ' ' + cap['period'])] + share
        elif cap:
            out['cap'] = [lab('LIMIT') + ' ' + share[0]]
    if L:
        year = date.today().isoformat()[:4]
        label = 'YEAR ' if L['since'] <= f'{year}-01-01' else f'SINCE {L["since"][8:]}/{L["since"][5:7]} '
        out['year'] = [lab(label) + c(AMBER, money0(L['year']), bold=True)]
    if f['duration']:
        out['duration'] = [lab('TIME ') + c(VAL, f['duration'])]
    out['clock'] = [c(VAL, f['clock'], bold=True)]
    return out


def seg_code(f):
    g, out = f['git'], {}
    out['repo'] = c(VIOLET, f['repo'], bold=True)
    s = lab('BRANCH ') + c(VAL, g['branch'])
    if g['ahead']:
        s += ' ' + c(GREEN, f'↑{g["ahead"]}', bold=True)
    if g['behind']:
        s += ' ' + c(RED, f'↓{g["behind"]}', bold=True)
    out['branch'] = s
    parts = [c(AMBER, f'~{g["mod"]}')] if g['mod'] else []
    parts += [c(GREEN, f'+{g["stg"]}')] if g['stg'] else []
    parts += [c(UNIT, f'?{g["unt"]}')] if g['unt'] else []
    if parts:
        out['changes'] = ' '.join(parts)
    if g['epoch']:
        out['commit'] = lab('COMMIT ') + c(VAL, ago(g['epoch']))
    if f['worktree']:
        out['worktree'] = lab('WORKTREE ') + c(VAL, f['worktree'])
    st = f['pipeline']
    if st:
        if st == 'success':
            look = (GREEN, '● ok')
        elif st == 'failed':
            look = (RED, '✖ failed')
        elif st in ('running', 'pending', 'created', 'preparing', 'waiting_for_resource', 'scheduled'):
            look = (AMBER, '◐ running')
        else:
            look = (UNIT, '○ ' + st)
        out['pipeline'] = lab('PIPELINE ') + c(look[0], look[1], bold=True)
    return out


# ------------------------------------------------------------------ the layout
COSTS = ('session', 'week', 'month', 'cap', 'year', 'duration', 'clock')
CODE = ('repo', 'branch', 'changes', 'commit', 'worktree', 'pipeline')


def panels(f, cells):
    """The three panels of the wide layout: a title, a note for the frame, and three rows each."""
    gap = '    '
    a = ['   '.join(seg_model(f, session=False)), seg_ctx(f, cells) or '', '  '.join(seg_cache(f))]
    k = {x: ' '.join(v) for x, v in seg_costs(f).items()}
    b = [gap.join(k[x] for x in ('session', 'duration', 'clock') if x in k), gap.join(k[x] for x in ('week', 'year') if x in k), gap.join(k[x] for x in ('month', 'cap') if x in k)]
    P = [('CLAUDE', f['session'][:40] if f['session'] else '', a), ('COSTS', '', b)]
    if f['git']:
        g = seg_code(f)
        P.append(('CODE', '', [gap.join(g[x] for x in ('repo', 'worktree') if x in g), gap.join(g[x] for x in ('branch', 'changes') if x in g),
                               gap.join(g[x] for x in ('commit', 'pipeline') if x in g)]))
    return P


def frame(P, inner, width, version):
    """Draws panels side by side inside one frame."""
    top, bot, x = '', '', 0
    for i, ((title, note, _), w) in enumerate(zip(P, inner, strict=False)):
        head = ('╭' if i == 0 else '┬') + '─'
        n, x1 = w + 2 - len(title) - 3, x + len(head) + len(title) + 2
        top += edge(head, width, x) + chip(title, at(EDGE, (x + 3) / max(1, width - 1)))
        if note:                         # the session name, written in the frame next to the title
            top += ' ' + c(UNIT, note, ital=True) + ' '
            n, x1 = n - len(note) - 2, x1 + len(note) + 2
        tag = 'v' + version if version and i == len(P) - 1 else ''
        if tag and n > len(tag) + 6:
            top += edge('─' * (n - len(tag) - 3), width, x1) + ' ' + c(UNIT, tag) + ' ' + edge('─', width, x1 + n - 1)
        else:
            top += edge('─' * n, width, x1)
        bot += edge(('╰' if i == 0 else '┴') + '─' * (w + 2), width, x, scan=False)
        x += w + 3
    top += edge('╮', width, x)
    bot += edge('╯', width, x, scan=False)
    lines = [top]
    for r in range(max(len(rows) for _, _, rows in P)):
        line, x = '', 0
        for (_, _, rows), w in zip(P, inner, strict=False):
            line += edge('│', width, x, scan=False) + ' ' + pad(rows[r] if r < len(rows) else '', w) + ' '
            x += w + 3
        lines.append(line + edge('│', width, x, scan=False))
    return [paint(line, width) for line in lines + [bot]]


def wrap(segs, room, sep):
    """Spreads fields over as many rows as it takes: nothing is dropped."""
    rows, row, used, ws = [], [], 0, vlen(sep)
    for s in [s for s in segs if s]:
        w = vlen(s)
        if row and used + ws + w > room:
            rows.append(sep.join(row))
            row, used = [], 0
        row.append(s)
        used += w + (ws if len(row) > 1 else 0)
    if row:
        rows.append(sep.join(row))
    return rows


def clip(s, room):
    """Last resort for one field wider than the frame, such as a very long branch name: it is cut, with an ellipsis."""
    if vlen(s) <= room:
        return s
    out, n = '', 0
    for m in re.finditer(r'\x1b\[[0-9;]*m|.', s):
        t = m.group(0)
        if t[0] != '\x1b':
            if n >= room - 1:
                break
            n += 1
        out += t
    return out + '…' + RST


def compact(f, cols):
    """Narrow terminal: one frame, a label opening each group, fields wrapping inside it."""
    room, sep = cols - 4 - 9, '   '

    def whole(parts, glue):
        """A field stays in one piece when it fits, else its parts go on separate rows."""
        joined = glue.join(parts)
        return [joined] if vlen(joined) <= room else [clip(p, room) for p in parts]

    k = seg_costs(f)
    groups = [('CLAUDE', 0.0, [clip(s, room) for s in seg_model(f)] + [seg_ctx(f, max(8, min(24, room - 22)))] + whole(seg_cache(f), '  ')),
              ('COSTS', 0.5, [s for x in COSTS if x in k for s in whole(k[x], ' ')])]
    if f['git']:
        g = seg_code(f)
        groups.append(('CODE', 1.0, [clip(g[x], room) for x in CODE if x in g]))
    rows = []
    for title, t, segs in groups:
        for i, r in enumerate(wrap(segs, room, sep)):
            rows.append((chip(f'{title:^6}', at(EDGE, t)) + ' ' if i == 0 else ' ' * 9) + r)
    w = cols - 4
    tag = 'v' + f['version'] if f['version'] and w > len(f['version']) + 12 else ''
    top = edge('╭' + '─' * (w + 2 - (len(tag) + 3 if tag else 0)), cols) + (' ' + c(UNIT, tag) + ' ' + edge('─', cols, cols - 2) if tag else '') + edge('╮', cols, cols - 1)
    out = [top] + [edge('│', cols, 0, scan=False) + ' ' + pad(r, w) + ' ' + edge('│', cols, cols - 1, scan=False) for r in rows]
    return [paint(line, cols) for line in out + [edge('╰' + '─' * (w + 2) + '╯', cols, scan=False)]]


def cockpit(f, cols):
    """Three panels side by side when they fit, with the longest context gauge that fits; else the compact frame."""
    for cells in range(48, 14, -2):
        P = panels(f, cells)
        inner = [max(max(vlen(r) for r in rows), len(title) + len(note) + 8 + (len(f['version'] or '') + 4 if i == len(P) - 1 else 0)) for i, (title, note, rows) in enumerate(P)]
        spare = cols - (sum(inner) + 3 * len(P) + 1)
        if spare >= 0:
            inner = [w + spare // len(P) + (1 if i < spare % len(P) else 0) for i, w in enumerate(inner)]
            return frame(P, inner, cols, f['version'])
    return compact(f, cols)


def main():
    if len(sys.argv) > 3 and sys.argv[1] == '--refresh-pipeline':
        refresh_pipeline(sys.argv[2], sys.argv[3])
        return
    raw = sys.stdin.read()
    if not raw.strip():
        return
    j = json.loads(raw)
    try:
        cols = int(os.environ.get('COLUMNS', ''))
    except ValueError:
        cols = 230
    cols = max(44, cols - 4)             # Claude Code keeps four columns for its own margins
    for row in cockpit(collect(j), cols):
        print(row)


if __name__ == '__main__':
    # A broken bar must stay silent: Claude Code shows nothing on a non-zero exit.
    with contextlib.suppress(Exception):
        main()
    sys.exit(0)
