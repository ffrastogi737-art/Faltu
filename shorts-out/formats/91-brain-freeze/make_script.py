import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why does ice cream give you brain freeze?", k='Q', icon='brain', head='BRAIN FREEZE?', emo=0.9)
a("Something icy hits the roof of your mouth.", k='I', icon='water', head='ICE ON YOUR PALATE', sub='ROOF OF MOUTH', fx='hit')
a("The blood vessels there tighten, then rush wide open again.", k='S', big='VESSELS SNAP OPEN', label='THEN TIGHTEN', fx='boom', emo=0.9)
a("A big facial nerve reads that as pain, and it points the signal at your forehead.", k='I', icon='nerve', head='NERVE MIX-UP', sub='PAIN IN THE WRONG SPOT', fx='boom')
a("Doctors call it a cold-stimulus headache.", k='S', big='COLD-STIMULUS HEADACHE', label='ITS REAL NAME', fx='hit')
a("Your brain is fine. It cannot even feel pain itself.", k='I', icon='brain', head='BRAIN IS FINE', sub='NO PAIN SENSORS', fx='hit', emo=0.85)
a("It fades in about a minute. Eat slowly, and it may never start.", k='S', big='ABOUT 1 MINUTE', label='THEN IT FADES', fx='hit')
a("Sipping something warm can end it faster.", k='I', icon='cup', head='SIP SOMETHING WARM', sub='ENDS IT FASTER', fx='hit')
a("So that is why ice cream gives you brain freeze.", k='Q', icon='brain', head='CASE CLOSED', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Do You Get Brain Freeze', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["Cleveland Clinic: brain freeze (sphenopalatine ganglioneuralgia) is triggered by cold on the roof of the mouth, usually lasts 30 seconds to a few minutes",
  "Harvard Health / Mayo Clinic: cold causes blood vessels in the palate to constrict then dilate, the trigeminal nerve signals pain felt in the forehead; the brain itself has no pain receptors"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
