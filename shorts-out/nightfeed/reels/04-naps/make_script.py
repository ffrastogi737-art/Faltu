import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Baby only naps twenty minutes?", k='Q', icon='clock', head='20-MIN NAPS?', emo=0.8)
a("Put the clock away. Short naps can be completely normal.", k='S', big='CLOCK AWAY', label='SHORT NAPS CAN BE NORMAL')
a("The NHS says there is no single rule for how much daytime sleep babies need.", k='I', icon='sun', head='NO ONE RULE', sub='SAYS THE NHS')
a("For babies around six to twelve months, a nap can last about twenty minutes, or a few hours.", k='I', icon='clock', head='20 MIN TO HOURS', sub='6 TO 12 MONTHS')
a("Newborns sleep around the clock, led by feeds and needs, not a timetable.", k='I', icon='person', head='NEEDS, NOT CLOCKS', sub='NEWBORNS')
a("Watch your baby, not the timer.", k='S', big='WATCH BABY', label='NOT THE TIMER')
a("Comment NIGHT for your free guide.", k='Q', icon='hand', head='COMMENT NIGHT', sub='FREE GUIDE')
a("Follow Little Nest Studio for a free guide every week.", k='I', icon='sun', head='FOLLOW US', sub='@littlenest.studioo')
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Short naps can be normal', 'voice': 'af_heart', 'speed': 0.98, 'lead': 0.3, 'outro': 0.9, 'gap': 0.28, 'music': 'bed',
     'sources': ['NHS (Baby sleep / Your baby\'s sleep): no single rule for daytime sleep; for babies 6-12 months naps can last about 20 minutes for some and a few hours for others', 'NHS: newborn sleep and waking is driven by feeding, changing and attention around the clock'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
