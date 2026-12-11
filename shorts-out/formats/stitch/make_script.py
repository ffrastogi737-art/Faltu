import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why do you get a stabbing pain in your side when you run?", k='Q', icon='person', head='SIDE PAIN?!', emo=0.85)
a("You were fine. Then, a few minutes in, it hits.", k='I', icon='lungs', head='THEN IT HITS', sub='MINUTES INTO A RUN', fx='hit')
a("Doctors call it a side stitch, and about seventy percent of runners get one every year.", k='S', big='70%', label='OF RUNNERS GET ONE', fx='boom')
a("The honest answer? Nobody has fully proved the cause.", k='S', big='NOT PROVEN', label='THE CAUSE IS A MYSTERY', emo=0.8)
a("But the best explanation is a thin sheet of tissue lining your belly.", k='I', icon='skin', head='BELLY LINING', sub='A THIN SHEET')
a("Every stride, your organs bounce and tug on it.", k='C', items=[['stomach', 'ORGANS BOUNCE'], ['skin', 'TUG THE LINING']])
a("A full stomach, or fast shallow breathing, can make the tugging worse.", k='C', items=[['stomach', 'FULL STOMACH'], ['lungs', 'FAST BREATHS']])
a("So the lining gets irritated, and your brain reads that as sharp pain.", k='I', icon='nerve', head='SHARP PAIN', sub='LINING IRRITATED', fx='hit')
a("Slow down and breathe out deeply, and it often fades.", k='I', icon='lungs', head='BREATHE OUT', sub='SLOW DOWN')
a("So why do you get a side stitch? Your belly lining is being tugged. Do you get them too?", k='Q', icon='person', head='YOUR TURN', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Do You Get a Side Stitch When You Run', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Morton & Callister, Exercise-related transient abdominal pain (ETAP), Sports Medicine 2015, PubMed 25178498: about 70% of runners report it in a year; irritation of the parietal peritoneum best explains it, further research needed',
                 'Curr Sports Med Rep 2006, Stitch in the side: causes, workup, and solutions, PubMed 17067495: common in running; proposed causes include diaphragm strain and abdominal lining irritation; cause not proven',
                 'Outside Online, Solving the mystery of side stitches in runners: Morton strongly suspects the parietal peritoneum but says it is not proved'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
