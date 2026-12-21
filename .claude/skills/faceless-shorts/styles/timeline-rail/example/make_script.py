import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("What if you stayed awake for eleven days?", k='Q', icon='eye', head='AWAKE 11 DAYS?', tag='WHAT IF', emo=0.9)
a("In 1963, a seventeen year old named Randy Gardner did exactly that.", k='S', big='264 HOURS', label='NO SLEEP', tag='DEC 1963', fx='boom', emo=0.9)
a("By day three, he felt sick and his memory was slipping.", k='I', icon='brain', head='MEMORY SLIPS', sub='DAY 3', tag='DAY 3', fx='hit')
a("A Stanford sleep scientist watched over him, and kept him awake with pinball.", k='I', icon='person', head='DEMENT WATCHES', sub='PINBALL', tag='WATCHED', fx='hit')
a("His body held up. His mind fell apart first.", k='I', icon='brain', head='MIND FIRST', tag='THE RESULT', fx='boom', emo=0.85)
a("When he finally slept, it was about fourteen hours. Not eleven days of catch up.", k='S', big='14 HOURS', label='THE RECOVERY SLEEP', tag='JAN 1964', fx='hit')
a("Guinness stopped tracking the record in 1996, because it is too dangerous.", k='I', icon='bed', head='RECORD RETIRED', sub='TOO DANGEROUS', tag='1996', fx='hit')
a("So what if you stayed awake for eleven days? Your mind would quit first.", k='Q', icon='eye', head='MIND QUITS FIRST', tag='SO...', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'What If You Never Slept For 11 Days', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["NPR 28 Jan 2024: Lessons from sleeplessness, 60th anniversary of Randy Gardner's record; 264 hours, Dement monitored, about 14 hours recovery sleep",
  "Wikipedia: Randy Gardner sleep deprivation experiment (Dec 1963 - Jan 1964); Guinness stopped sleep-deprivation records in 1996"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
