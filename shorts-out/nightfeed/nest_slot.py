"""LittleNest daily slot: python3 nest_slot.py [--test]. Prints SKIP/NONE or `HOUR=<IST hour> TYPE=<carousel|reel> MODE=<explore|exploit>`.
One post a day (IST date); type alternates; hour: explore the least-tested candidate hour (2 posts each), then exploit the best median reach.
shortcut: reach comes from posted.txt column 6 (filled by the 21:00 analytics tick, 48 h old posts only); with no reach yet it keeps exploring."""
import sys, pathlib, statistics as st, datetime as dt
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent)); import slot
P = pathlib.Path(__file__).parent / 'posted.txt'
CANDS = [10, 12, 15, 18, 21, 23]   # IST, all after the 08:30 morning tick; 12-15 = US night feeds, 18-21 = UK afternoon/evening, 23 = US midday
TESTS, LEAD, IST = 2, dt.timedelta(minutes=30), dt.timedelta(hours=5, minutes=30)

def rows(text):
    out = []
    for ln in text.splitlines():
        f = [x.strip() for x in ln.split('|')]
        if len(f) >= 3 and f[0][:2] == '20': out.append(dict(date=f[0], kind=f[3] if len(f) > 3 and f[3] else 'carousel', hour=int(f[4]) if len(f) > 4 and f[4].isdigit() else None, reach=float(f[5]) if len(f) > 5 and f[5].replace('.', '').isdigit() else None))
    return out

def decide(now_utc, rs):
    now = now_utc + IST
    if slot.low(now_utc): return 'SKIP LittleNest is paused until 30 Dec 2026 16:30 IST (owner 25 Dec)'
    if any(r['date'] == now.date().isoformat() for r in rs): return 'SKIP already posted today (IST)'
    kind = 'reel' if rs and rs[-1]['kind'] == 'carousel' else 'carousel'
    left = [h for h in CANDS if dt.datetime.combine(now.date(), dt.time(h)) >= now + LEAD]
    if not left: return 'NONE no candidate hour left today (IST); next run decides tomorrow'
    n = {h: sum(1 for r in rs if r['hour'] == h) for h in CANDS}
    if any(n[h] < TESTS for h in CANDS):
        h = min(left, key=lambda x: (n[x], x)); mode = 'explore'
    else:
        med = {h: st.median([r['reach'] for r in rs if r['hour'] == h and r['reach'] is not None] or [-1]) for h in CANDS}
        h = max(left, key=lambda x: (med[x], -x)); mode = 'exploit'
    return f'HOUR={h} TYPE={kind} MODE={mode}'

if __name__ == '__main__':
    if '--test' in sys.argv:
        t = lambda h, m=0: dt.datetime(2026, 12, 10, h, m) - IST
        a = lambda d, k, h, r='': f'{d} | s | 1 | {k} | {h} | {r}'
        assert decide(t(8), rows(a('2026-12-09', 'carousel', 15))).endswith('TYPE=reel MODE=explore')
        assert decide(t(8), rows(a('2026-12-10', 'reel', 12))).startswith('SKIP')
        assert decide(t(23), []).startswith('NONE') and decide(dt.datetime(2026, 12, 27, 3, 0), []).startswith('SKIP') and decide(slot.LOW_END, []).startswith('HOUR')
        rs = [dict(date='2026-11-%02d' % (i + 1), kind='reel', hour=h, reach=r) for i, (h, r) in enumerate([(10, 10), (10, 12), (23, 5), (23, 6), (12, 90), (12, 80), (15, 20), (15, 30), (18, 40), (18, 50), (21, 1), (21, 2)])]
        assert decide(t(6), rs) == 'HOUR=12 TYPE=carousel MODE=exploit', decide(t(6), rs)
        print('nest_slot.py: self-check OK')
    else:
        print(decide(dt.datetime.now(dt.timezone.utc).replace(tzinfo=None), rows(P.read_text())))
