import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why do you sleep better in a cold room?", k='Q', icon='brain', head='SLEEP BETTER COLD?', emo=0.9)
a("Because your body has to cool down before it can fall asleep.", k='S', big='BODY MUST COOL', label='BEFORE SLEEP', fx='boom', emo=0.9)
a("Your core temperature drops as bedtime gets close. It is a signal to your brain.", k='I', icon='brain', head='TEMP DROPS', sub='A SLEEP SIGNAL', fx='hit')
a("A cool room helps that drop happen faster.", k='I', icon='sun', head='COOL ROOM HELPS', fx='boom')
a("That is why a warm, stuffy room keeps you tossing and turning.", k='I', icon='sun', head='WARM = RESTLESS', sub='STUFFY ROOM', fx='hit')
a("Sleep experts suggest about 15 to 19 degrees Celsius.", k='S', big='15-19 C', label='IDEAL BEDROOM', fx='hit')
a("But freezing is not better. Too cold wakes you up too.", k='I', icon='eye', head='TOO COLD WAKES YOU', sub='NOT FREEZING', fx='hit', emo=0.85)
a("So you sleep better in a cold room, because your body wants to cool down first.", k='Q', icon='brain', head='NOW YOU KNOW', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Do You Sleep Better In A Cold Room', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["Sleep Foundation: best temperature for sleep, about 60-67 F (15.6-19.4 C); core body temperature falls to start sleep",
  "Cleveland Clinic / Harvard Health: core temperature drops at night; a bedroom that is too cold or hot disrupts sleep"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
