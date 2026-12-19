import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Bias of the day: you think everyone is watching you.", k='Q', icon='eye', head='EVERYONE WATCHES?', emo=0.9)
a("In 2000, Cornell students had to walk into a room wearing a Barry Manilow shirt.", k='I', icon='person', head='MANILOW SHIRT', sub='CORNELL, 2000')
a("Most of them were mortified.", k='I', icon='bubble', head='MORTIFIED!')
a("They guessed about half the room noticed.", k='S', big='HALF', label='WHAT THEY GUESSED', emo=0.9)
a("The real number was about one in four.", k='S', big='1 IN 4', label='WHO REALLY NOTICED', fx='boom', emo=0.9)
a("They had asked the whole room, and most people barely noticed.", k='I', icon='eye', head='BARELY NOTICED')
a("It is called the spotlight effect.", k='I', icon='sun', head='SPOTLIGHT EFFECT', fx='hit')
a("You feel like the star of the room, but everyone else is busy worrying about their own shirt.", k='C', items=[['person', 'YOU'], ['brain', 'THEIR OWN WORRIES']])
a("You notice your own flaws far more than anyone else does.", k='I', icon='brain', head='YOU NOTICE MORE')
a("So, is everyone really watching you?", k='Q', icon='eye', head='WATCHING YOU?', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Bias of the Day: The Spotlight Effect', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["Gilovich, Medvec & Savitsky 2000, The spotlight effect in social judgment, J Personality and Social Psychology 78(2): Barry Manilow T-shirt, students guessed about half noticed, about a quarter did",
  "Wikipedia, Spotlight effect: people overestimate how much others notice their appearance; Cornell Manilow T-shirt study"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
