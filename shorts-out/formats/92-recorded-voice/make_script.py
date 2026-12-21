import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why do you hate how your voice sounds on a recording?", k='Q', icon='note', head='YOUR VOICE, RECORDED', emo=0.9)
a("Because you have never actually heard it.", k='S', big='NEVER HEARD IT', label='YOUR REAL VOICE', fx='boom', emo=0.9)
a("When you talk, sound reaches your ears two ways: through the air, and through your skull.", k='C', items=[['person','AIR'],['ear','SKULL']], fx='hit')
a("Scientists call the skull route bone conduction.", k='I', icon='person', head='BONE CONDUCTION', fx='hit')
a("The bone route adds deep bass. Only you get it.", k='I', icon='brain', head='BONES ADD BASS', sub='ONLY YOU HEAR IT', fx='boom')
a("A recording keeps only the air route, so it sounds thinner and higher.", k='I', icon='tube', head='AIR ONLY', sub='THIN AND HIGH', fx='hit', emo=0.85)
a("That thin version is what everyone else has always heard.", k='I', icon='person', head='EVERYONE ELSE HEARS THIS', fx='hit')
a("Cover your ears and talk. Hear how your voice gets deeper? That is the bone route.", k='I', icon='hand', head='COVER YOUR EARS', sub='TRY IT NOW', fx='hit')
a("So your voice is fine. It is the one in your head that is fake.", k='Q', icon='brain', head='THE FAKE ONE?', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Your Voice Sounds Weird On Recordings', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["Scientific American: your voice reaches you through air AND bone conduction; recordings capture only the airborne part",
  "Live Science / Popular Science: bone conduction boosts low frequencies you hear while speaking, so recordings sound higher and thinner"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
