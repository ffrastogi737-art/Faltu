import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Is it time to stop swaddling?", k='Q', icon='clock', head='STOP SWADDLING?', emo=0.8)
a("A swaddle wraps your baby snugly.", k='I', icon='person', head='SNUG WRAP', sub='ARMS COVERED')
a("But it has to stop when baby tries to roll.", k='S', big='STOP', label='WHEN BABY TRIES TO ROLL')
a("The American Academy of Pediatrics says stop at the first signs of rolling.", k='I', icon='eye', head='FIRST SIGN', sub='AAP ADVICE')
a("Comment NIGHT for your free guide.", k='Q', icon='hand', head='COMMENT NIGHT', sub='FREE GUIDE')
a("Some babies start trying as early as two months.", k='S', big='2 MONTHS', label='SOME BABIES START')
a("Always lay baby on their back to sleep.", k='I', icon='person', head='ON THEIR BACK', sub='EVERY SLEEP')
a("Follow Little Nest Studio for a free guide every week.", k='I', icon='sun', head='FOLLOW US', sub='@littlenest.studioo')
S = {'title': 'When to stop swaddling', 'voice': 'af_heart', 'speed': 0.98, 'lead': 0.3, 'outro': 0.9, 'gap': 0.28, 'music': 'bed',
     'sources': ['AAP HealthyChildren: Swaddling, is it safe (stop swaddling as soon as baby shows signs of trying to roll over; some babies work on rolling as early as 2 months)', 'Pathways.org: When to use swaddles and sleep sacks and when to stop (attributes same AAP timing)', 'Consumer Reports: swaddle and sleep sack safety (same AAP timing)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
