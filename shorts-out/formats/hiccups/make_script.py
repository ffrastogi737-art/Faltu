import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("One man hiccupped for sixty eight years straight.", k='Q', icon='lungs', head='68 YEARS?!', emo=0.9)
a("It started in nineteen twenty two, and the Guinness record says it never stopped.", k='I', icon='clock', head='1922 TO 1990', sub='THE LONGEST ATTACK EVER')
a("So what is a hiccup, anyway?", k='Q', icon='lungs', head='WHAT IS IT?')
a("Under your lungs sits a big muscle called the diaphragm.", k='I', icon='lungs', head='THE DIAPHRAGM', sub='UNDER YOUR LUNGS')
a("A nerve misfires, and it suddenly jerks downward!", k='I', icon='nerve', head='NERVE MISFIRE', fx='hit')
a("Your air rushes in, and your vocal cords snap shut to block it.", k='C', items=[['lungs', 'AIR RUSHES IN'], ['person', 'CORDS SNAP SHUT']])
a("That snap is the hic.", k='S', big='HIC!', label='YOUR VOCAL CORDS', fx='boom', emo=0.9)
a("Eating too fast, fizzy drinks, or a sudden shock can set it off.", k='I', icon='cup', head='COMMON TRIGGERS', sub='FAST, FIZZY, SHOCK')
a("Most hiccups fade in minutes, and doctors only worry past two days.", k='I', icon='clock', head='USUALLY MINUTES', sub='PAST 2 DAYS, SEE A DOCTOR')
a("So what is your own hiccup cure? Tell me in the comments!", k='Q', icon='cup', head='YOUR CURE?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A Man Hiccupped For 68 Years', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Guinness World Records: Longest attack of hiccups (Charles Osborne, USA, 68 years, from 1922); Smithsonian Magazine, The Curious Case of Charles Osborne',
                 'Cleveland Clinic: Hiccups (involuntary diaphragm contraction, vocal cords close, causes: eating fast, carbonated drinks, excitement)',
                 'Mayo Clinic: Hiccups (typically stop within minutes; see a doctor if they last more than 48 hours)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
