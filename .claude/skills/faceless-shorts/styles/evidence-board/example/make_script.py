import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why does hitting your funny bone feel so weird?", k='Q', icon='elbow', head='FUNNY BONE?!', emo=0.9)
a("Because it is not a bone at all.", k='S', big='NOT A BONE', label='IT IS A NERVE', fx='boom', emo=0.9)
a("It is the ulnar nerve, running right past your elbow.", k='I', icon='nerve', head='ULNAR NERVE', sub='PAST THE ELBOW')
a("Almost nothing covers it there, no muscle, no fat.", k='I', icon='elbow', head='NO PADDING!')
a("So when you bang your elbow, you squash the nerve against the bone behind it,", k='I', icon='elbow', head='SQUASHED!', fx='hit')
a("and that sends a shock of tingling down to your ring and pinky fingers.", k='I', icon='hand', head='PINKY SHOCK', sub='RING + PINKY', fx='boom')
a("Funny bone? It is really a funny nerve.", k='S', big='FUNNY NERVE', label='NOT A FUNNY BONE', fx='hit')
a("So why is it called a funny bone?", k='Q', icon='elbow', head='WHY FUNNY?', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Does Hitting Your Funny Bone Feel So Weird', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["Cleveland Clinic, Ulnar nerve: runs down the arm past the elbow, gives feeling to the ring and little fingers",
  "University of Michigan Health, Funny bone: the funny bone is not a bone, it is the ulnar nerve near the elbow"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
