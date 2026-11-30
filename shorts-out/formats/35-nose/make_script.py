import json
L = []
def a(text, **v):
    e = v.pop('emo', None); x = {'text': text, 'vis': v}
    if e: x['emo'] = e
    L.append(x)
a("Your nose is right in front of your eyes, all day long. So why can't you see it?", k='Q', icon='eye', head="CAN'T SEE IT?", emo=0.85)
a("It sits in the corner of both eyes, in every single glance.", k='I', icon='nose', head='IN BOTH EYES', sub='EVERY GLANCE')
a("And it never changes. The same shape, in the same spot, every second.", k='I', icon='clock', head='NEVER CHANGES', sub='SAME SPOT')
a("So your neurons give up. When a signal never changes, they stop reacting.", k='C', items=[['nerve', 'SIGNAL NEVER CHANGES'], ['brain', 'STOP REACTING']])
a("It's called neural adaptation.", k='I', icon='brain', head='NEURAL ADAPTATION', sub='NEURONS TUNE OUT', fx='hit')
a("Your brain files your nose under useless news, and quietly edits it out of the picture.", k='I', icon='brain', head='EDITED OUT', sub='USELESS NEWS')
a("But close one eye, and there it is.", k='I', icon='eye', head='CLOSE ONE EYE', sub='THERE IT IS', fx='hit')
a("Your nose was never gone. You just stopped noticing it.", k='I', icon='nose', head='NEVER GONE', sub='JUST IGNORED')
a("Did you just check?", k='Q', icon='eye', head='DID YOU CHECK?', emo=0.85)
S = {'title': "Why You Can't See Your Own Nose", 'lead': 0.15, 'outro': 1.0, 'gap': 0.28, 'music': 'hype', 'speed': 1.05,
     'sources': ["Live Science, 'Why don't you usually see your nose?': the brain filters out the constant nose signal",
                 "IFLScience, 'Why don't we see our own noses all the time': neural adaptation",
                 "ScienceABC, 'Why don't you always see your nose?': neural adaptation and selective attention; closing one eye or focusing on it brings it back"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
