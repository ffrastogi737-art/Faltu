import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why do you blink fifteen to twenty times every minute?", k='Q', icon='eye', head='WHY DO YOU BLINK?', emo=0.85)
a("You blink to keep your eyes wet. Myth! Eyes need only about three blinks a minute for that.", k='M', head='BLINKING JUST WETS YOUR EYES', verdict='MYTH', at='Myth', sub='ONLY ~3 BLINKS A MINUTE NEEDED', emo=0.85)
a("So what are the other blinks for?", k='Q', icon='eye', head='SO WHY BLINK MORE?')
a("Scientists noticed that people blink at tiny breaks in what they are watching, like when a scene changes.", k='I', icon='eye', head='BLINKS AT BREAKS', sub='SCENE CHANGES')
a("In brain scans, a blink briefly switched your attention off, and a resting network of the brain on.", k='C', items=[['eye', 'BLINK'], ['brain', 'BRAIN RESETS']])
a("When researchers blacked out the screen instead, that brain effect did not show up. Fact!", k='M', head='A BLINK IS A MINI BREAK', verdict='FACT', at='Fact', sub='SCREEN BLACKOUT DID NOT DO IT', emo=0.85)
a("So a blink may be a tiny mental reset, not just window wipers for your eyes.", k='S', big='MINI RESET', label='A SUGGESTED IDEA', fx='boom', emo=0.9)
a("How many times did you blink during this video?", k='Q', icon='eye', head='COUNT YOUR BLINKS', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Do You Blink So Often', 'lead': 0.3, 'outro': 1.0, 'gap': 0.25, 'music': 'hype',
     'sources': ['Nakano et al., PNAS 2013, "Blink-related momentary activation of the default mode network while viewing videos" (PubMed 23267078): blinks occur at implicit breakpoints; attention network drops, default-mode network rises; screen blackout did not reproduce it',
                 'Frontiers in Human Neuroscience 2017 (doi 10.3389/fnhum.2017.00489): about 15-20 blinks a minute; blinks during rest also activate default-mode regions',
                 'Medical News Today on Nakano et al.: blinks cluster at low-attention moments such as scene changes; KAKEN report 25700014 (Nakano): lubrication needs roughly 3 blinks a minute'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
