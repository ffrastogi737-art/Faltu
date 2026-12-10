import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Baby only naps twenty minutes?", k='Q', icon='clock', head='20-MIN NAPS?', emo=0.8)
a("Newborn sleep cycles are short,", k='I', icon='brain', head='SHORT CYCLES', sub='NEWBORN SLEEP')
a("so a short nap is very common.", k='S', big='SHORT NAPS', label='COMMON FOR NEWBORNS')
a("So put the clock away.", k='I', icon='clock', head='CLOCK AWAY', fx='hit')
a("Comment NIGHT for your free guide.", k='Q', icon='hand', head='COMMENT NIGHT', sub='FREE GUIDE')
a("Watch your baby instead.", k='I', icon='eye', head='WATCH BABY')
a("Glazed eyes and slower movements mean sleepy.", k='C', items=[['eye', 'GLAZED EYES'], ['hand', 'SLOWER MOVES']])
a("Every nap, on their back, on a flat, firm surface.", k='S', big='BACK + FLAT', label='EVERY NAP, FIRM SURFACE')
a("Follow Little Nest Studio for a free guide every week.", k='I', icon='sun', head='FOLLOW US', sub='@littlenest.studioo')
S = {'title': 'Baby only naps 20 minutes', 'voice': 'af_heart', 'speed': 0.98, 'lead': 0.3, 'outro': 0.9, 'gap': 0.28, 'music': 'bed',
     'sources': ['Lullaby Trust: sleeping position (back for every sleep, day or night; firm flat mattress, clear sleep space)',
                 'raisingchildren.net.au: newborn sleep cycles are short, short naps are common',
                 'BC Children\'s Hospital (Healthy Families BC): newborn sleep patterns, short cycles and short naps are normal'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
