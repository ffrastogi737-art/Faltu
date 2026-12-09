import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Baby only naps twenty minutes?", k='Q', icon='clock', head='20-MIN NAPS?', emo=0.8)
a("Newborn sleep cycles are short,", k='I', icon='brain', head='SHORT CYCLES', sub='NEWBORN SLEEP')
a("so a twenty to forty-five minute nap is common.", k='S', big='20-45 MIN', label='A COMMON NEWBORN NAP')
a("So put the clock away.", k='I', icon='clock', head='CLOCK AWAY', fx='hit')
a("Comment NIGHT for your free guide.", k='Q', icon='hand', head='COMMENT NIGHT', sub='FREE GUIDE')
a("Watch your baby instead.", k='I', icon='eye', head='WATCH BABY')
a("Glazed eyes and slower movements mean sleepy.", k='C', items=[['eye', 'GLAZED EYES'], ['hand', 'SLOWER MOVES']])
a("Every nap, on their back, on a flat, firm surface.", k='S', big='BACK + FLAT', label='EVERY NAP, FIRM SURFACE')
a("Follow Little Nest Studio for a free guide every week.", k='I', icon='sun', head='FOLLOW US', sub='@littlenest.studioo')
S = {'title': 'Baby only naps 20 minutes', 'voice': 'af_heart', 'speed': 0.98, 'lead': 0.3, 'outro': 0.9, 'gap': 0.28, 'music': 'bed',
     'sources': ['Lullaby Trust: sleeping position (back for every sleep, day or night; firm flat mattress, clear sleep space)',
                 'UK parenting guides citing NHS framing + patient.info: short newborn cycles (about 40-60 min), 20-45 min naps common, sleepy cues over the clock',
                 'Caveat: nap-length numbers come from secondary parenting sites, not an NHS/AAP page; phrased as "common", no promise'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
