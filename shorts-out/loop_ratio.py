#!/usr/bin/env python3
"""LOOP.md step d: 48 h ratio = views / channel median. WIN >= 2x, LOSE < 0.5x. Usage: loop_ratio.py [YYYY-MM-DD HH:MM IST now] [min_hours=48]. Rows without public_ist are skipped (age unknown)."""
import csv, sys, statistics as st, datetime as dt, os
import slot
now = dt.datetime.strptime(sys.argv[1], '%Y-%m-%d %H:%M') if len(sys.argv) > 1 else dt.datetime.utcnow() + dt.timedelta(hours=5, minutes=30)
MINH = float(sys.argv[2]) if len(sys.argv) > 2 else 48
rows = [r for r in csv.DictReader(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'perf.csv')))]
for r in rows: r['ch'] = 'fin' if r['channel'] in ('gta', 'fin') and r['channel'] != 'gta' else r['channel']
for ch in ('solo', 'fin'):
    R = [r for r in rows if r['ch'] == ch]
    med = st.median(int(r['views'] or 0) for r in R if not slot.in_fault(r['public_ist']))
    old = []
    for r in R:
        p = r['public_ist']
        if not p or slot.in_fault(p): continue                 # YouTube's own fault, no verdict
        if dt.datetime.strptime(p, "%Y-%m-%d %H:%M") > now - dt.timedelta(hours=MINH): continue   # younger than MINH
        v = int(r['views'] or 0); old.append((v / med, v, r))
    old.sort(key=lambda t: t[0])
    w = sum(1 for t in old if t[0] >= 2); l = sum(1 for t in old if t[0] < 0.5)
    print(f'== {ch}: median {med}, {len(old)} videos older than {MINH:g} h, WIN {w}, LOSE {l}, mid {len(old)-w-l}')
    for lab, sel in (('WORST', old[:5]), ('BEST', old[-3:][::-1])):
        for ratio, v, r in sel: print(f'{lab} {ratio:.2f}x {v:>5} {r["file"]} [{r["style"]}] "{(r["hook"] or r["title"])[:60]}" {r["public_ist"] or "legacy"}')
