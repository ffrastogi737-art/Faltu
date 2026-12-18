import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("What is the safest way for baby to sleep?", k='Q', icon='clock', head='SAFE SLEEP?', emo=0.8)
a("It is as simple as A, B, C.", k='S', big='A B C', label='SAFE SLEEP BASICS')
a("A is alone, with no pillows, blankets or toys.", k='I', icon='person', head='A = ALONE', sub='NO SOFT ITEMS')
a("B is back, for every nap and every night.", k='I', icon='eye', head='B = BACK', sub='EVERY SLEEP')
a("C is crib, a firm, flat surface made for babies.", k='I', icon='sun', head='C = CRIB', sub='FIRM AND FLAT')
a("Comment NIGHT for your free guide.", k='Q', icon='hand', head='COMMENT NIGHT', sub='FREE GUIDE')
a("The American Academy of Pediatrics also says share your room, not your bed.", k='S', big='ROOM', label='SHARE THE ROOM, NOT THE BED')
a("Follow Little Nest Studio for a free guide every week.", k='I', icon='sun', head='FOLLOW US', sub='@littlenest.studioo')
S = {'title': 'Safe sleep ABC', 'voice': 'af_heart', 'speed': 0.98, 'lead': 0.3, 'outro': 0.9, 'gap': 0.28, 'music': 'bed',
     'sources': ['AAP HealthyChildren: Safe sleep (baby alone, on the back, in a crib or bassinet with a firm flat surface, no soft bedding; share the room, not the bed)', 'CDC / NICHD Safe to Sleep campaign: ABCs of safe sleep (Alone, Back, Crib)', 'The Lullaby Trust: Safer sleep advice (back, firm flat surface, clear cot, same room)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
