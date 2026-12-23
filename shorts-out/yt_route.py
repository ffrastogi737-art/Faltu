#!/usr/bin/env python3
"""YouTube write route. Owner 23 Dec 2026: Composio is the main tool, Windsor the backup, never only one ("ek ke upar na tik ke baith"); a tool that
failed sits out until the next quota reset (08:00Z, 13:30 IST), then it is tried again, so a dead Windsor trial costs one try a day.
  python3 shorts-out/yt_route.py pick                    -> who uploads (or switches privacy, replies): 'composio', else 'windsor', else 'none' (wait: WAITING UPLOAD)
  python3 shorts-out/yt_route.py pick time               -> who gives a private solo reel its publish time: 'windsor' (publish_at, YouTube makes it public itself), else 'timer' (send_later + step P)
  python3 shorts-out/yt_route.py used <tool>             -> record one write done by <tool>
  python3 shorts-out/yt_route.py exhausted <tool> [time] ["error text"] -> <tool> refused (quota, trial over, sign-in lost): the other one takes over
  python3 shorts-out/yt_route.py status                  -> who is out, since when and why (the manager prints it)
  python3 shorts-out/yt_route.py --test                  -> self-check (asserts)
State: shorts-out/quota.json. 'windsor' (uploads, 1 a day) and 'windsor-time' (publish times, no such limit) fail separately. Reads are free of this rule."""
import sys, json, pathlib, datetime as dt

D = pathlib.Path(__file__).parent
STATE = D / 'quota.json'
ROUTES = {'write': ('composio', 'windsor', 'none'), 'time': ('windsor-time', 'timer')}      # first = main, last = when all others are out
TOOLS = ('composio', 'windsor', 'windsor-time')
RESET_HOUR_UTC = 8                                      # midnight Pacific = 08:00 UTC

def load(p=STATE):
    st = json.loads(p.read_text()) if p.exists() else {}
    return {t: {'exhausted_until': None, 'last_used': None} | st.get(t, {}) for t in TOOLS}

def next_reset(now):
    r = now.replace(hour=RESET_HOUR_UTC, minute=0, second=0, microsecond=0)
    return r if now < r else r + dt.timedelta(days=1)

def out(st, tool, now): return bool(st[tool]['exhausted_until']) and dt.datetime.fromisoformat(st[tool]['exhausted_until']) > now

def pick(st, now, what='write'):
    *tools, last = ROUTES[what]
    return next((t for t in tools if not out(st, t, now)), last).removesuffix('-time')

def used(st, tool, now):
    st[tool]['last_used'] = now.isoformat(timespec='seconds'); st[tool].pop('why', None); st[tool].pop('days', None)
    return st

def exhausted(st, tool, now, why=''):
    s = st[tool]; again = s.get('why') and s.get('exhausted_until') and s['exhausted_until'][:10] == now.date().isoformat()      # failed yesterday too
    s.update(exhausted_until=next_reset(now).isoformat(timespec='seconds'), why=' '.join(why.split())[:120], days=s.get('days', 0) + 1 if again else 1)
    return st

def status(st, now): return [f"{t} is out until {st[t]['exhausted_until']}Z, day {st[t].get('days', 1)}: {st[t].get('why') or 'quota'}" for t in TOOLS if out(st, t, now)]

def main(argv):
    if '--test' in argv: return _test()
    now = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)
    st = load()
    cmd = argv[0] if argv else 'pick'
    if cmd == 'pick': print(pick(st, now, argv[1] if len(argv) > 1 else 'write')); return 0
    if cmd == 'status': print('\n'.join(status(st, now)) or 'all routes free'); return 0
    if cmd not in ('used', 'exhausted') or len(argv) < 2: raise SystemExit('use pick [time] | used <tool> | exhausted <tool> [time] ["error"] | status')
    rest = argv[2:]; tool = argv[1] + ('-time' if rest[:1] == ['time'] else ''); rest = rest[rest[:1] == ['time']:]
    if tool not in TOOLS: raise SystemExit(f'unknown tool {tool}: use composio or windsor')
    st = used(st, tool, now) if cmd == 'used' else exhausted(st, tool, now, ' '.join(rest))
    STATE.write_text(json.dumps(st, indent=1)); print(f'{cmd} {tool} recorded'); return 0

def _test():
    now = dt.datetime(2026, 11, 24, 9, 0); m = lambda n: now + dt.timedelta(minutes=n)
    st = load(pathlib.Path('/nonexistent'))
    assert pick(st, now) == 'composio' and pick(used(st, 'composio', now), m(1)) == 'composio'      # main stays main, no turns
    st = exhausted(st, 'composio', m(10), 'quotaExceeded')
    assert pick(st, m(11)) == 'windsor'                                                             # Composio out -> Windsor
    st = exhausted(st, 'windsor', m(12), 'You reached the daily YouTube upload limit for this team')
    assert pick(st, m(13)) == 'none' and pick(st, m(13), 'time') == 'windsor'                       # both out: wait; Windsor's upload limit does not stop its publish times
    assert pick(st, dt.datetime(2026, 11, 25, 8, 1)) == 'composio'                                  # after the reset both return
    st = exhausted(load(pathlib.Path('/nonexistent')), 'windsor-time', now, 'Your trial has ended')
    assert pick(st, m(1), 'time') == 'timer' and pick(st, m(1)) == 'composio'                       # trial over: publish times fall back to the timer, uploads go on
    st = exhausted(st, 'windsor-time', dt.datetime(2026, 11, 25, 8, 30), 'Your trial has ended')
    assert 'day 2' in status(st, dt.datetime(2026, 11, 25, 9, 0))[0] and not status(used(st, 'windsor-time', now), dt.datetime(2026, 11, 26, 9, 0))
    assert next_reset(dt.datetime(2026, 11, 24, 7, 59)) == dt.datetime(2026, 11, 24, 8, 0)
    print('yt_route.py: self-check OK'); return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
