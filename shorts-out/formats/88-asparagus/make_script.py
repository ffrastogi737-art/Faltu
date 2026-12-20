import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why does asparagus make your pee smell weird?", k='Q', icon='nose', head='WEIRD PEE SMELL?', emo=0.9)
a("Because asparagus contains asparagusic acid.", k='S', big='ASPARAGUSIC ACID', label='ONLY IN ASPARAGUS', fx='boom', emo=0.9)
a("Your body breaks it down into stinky sulfur compounds, like methanethiol.", k='I', icon='bubble', head='STINKY SULFUR', sub='METHANETHIOL', fx='hit')
a("They evaporate so easily that the smell shoots straight to your nose.", k='I', icon='nose', head='STRAIGHT TO NOSE', fx='boom')
a("And here is the twist. Everyone can smell it? Myth! Some people cannot smell it at all.", k='M', head='EVERYONE CAN SMELL IT', verdict='MYTH', at='Myth', sub='SOME PEOPLE CAN NOT', emo=0.85)
a("Scientists still argue about why. Researchers even tested volunteers in a lab.", k='S', big='STILL A MYSTERY', label='SCIENTISTS ARGUE', fx='hit')
a("The smell is totally harmless. It is just chemistry.", k='I', icon='bubble', head='HARMLESS', sub='JUST CHEMISTRY')
a("So that is why your pee smells weird after asparagus.", k='Q', icon='nose', head='NOW YOU KNOW', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Does Asparagus Make Your Pee Smell Weird', 'voice': 'am_michael', 'lead': 0.3, 'outro': 0.9, 'gap': 0.22, 'music': 'hype',
 'sources': ["Pelchat et al. 2011, Chemical Senses (Monell Center): excretion and perception of a characteristic odor in urine after asparagus ingestion",
  "Scientific American / NPR (2016): asparagusic acid is broken down into sulfur compounds such as methanethiol; who can smell it is still debated"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
