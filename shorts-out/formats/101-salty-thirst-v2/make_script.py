import json
L = []
def a(text, emo=None, **v):
    d = {'text': text, 'vis': v}
    if emo: d['emo'] = emo
    L.append(d)
a("Everyone says chips make you thirsty because they're dry. Wrong.", 0.9, k='Q', icon='shaker', head='NOT THE DRYNESS')
a("It's the salt. It lands in your blood, and your blood gets saltier.", k='I', icon='drop', head='SALTIER BLOOD', sub='SODIUM IN')
a("Tiny sensors in your brain watch for that,", k='I', icon='brain', head='BRAIN SENSORS', sub='ALWAYS WATCHING')
a("and when the blood gets too salty, they shrink.", k='I', icon='sensor', head='THEY SHRINK', fx='hit')
a("Shrunken sensors fire. That's your thirst alarm.", 0.9, k='S', big='THIRST!', label='THE ALARM GOES OFF', fx='boom')
a("Your brain also tells your kidneys to hold on to water.", k='I', icon='kidney', head='SAVE WATER')
a("Drink, and the blood thins out, and the alarm switches off.", k='I', icon='water', head='ALARM OFF', sub='BLOOD DILUTED')
a("So the chips were never dry. Your blood was just salty.", 0.9, k='Q', icon='shaker', head='SALTY BLOOD')
S = {'title': 'Why Salty Food Makes You So Thirsty', 'lead': 0.25, 'outro': 0.9, 'gap': 0.2, 'music': 'hype',
     'hook': {'type': 'belief', 'other': {'type': 'you', 'text': "If you can't stop drinking water after chips, your blood is the reason."}},
     'sources': ['NPR / UCSF 2019, "Brain science explains why you are not thirsty for salt water": thirst neurons and blood saltiness (mouse research)',
                 'NIH NHLBI 2019: your gut controls your thirst; sodium raises blood osmolality, brain osmoreceptors (hypothalamus, OVLT) trigger thirst and ADH release',
                 'PMC5957508 review of thirst / osmoreceptor cell shrinkage (textbook account)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
