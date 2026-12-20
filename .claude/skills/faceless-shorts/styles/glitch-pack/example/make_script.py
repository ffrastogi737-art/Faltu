import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Your eye has a hole, and you can find it.", k='Q', icon='eye', head='HOLE IN YOUR EYE?', emo=0.9)
a("Close your left eye. Stare at the plus. Slowly move your phone closer. Do not look at the dot. There, it vanished. If it did not work, move a little closer or farther.", k='B', head='BLIND SPOT TEST', emo=0.85)
a("Everyone has one in each eye. That is your blind spot, where the optic nerve leaves your eye.", k='I', icon='eye', head='BLIND SPOT', sub='OPTIC NERVE EXIT', fx='hit')
a("No light sensors there, so your brain fills the gap with the background.", k='S', big='BRAIN FILLS IT', label='NO LIGHT SENSORS', fx='boom')
a("It just edited a hole out of your eye.", k='Q', icon='eye', head='EDITED OUT!', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Find The Hole In Your Eye', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["American Academy of Ophthalmology, Blind spot: the optic disc, where the optic nerve leaves the eye, has no light-sensing cells",
  "Scientific American, Mind the Gap: the brain fills in the blind spot from the surrounding scene"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
