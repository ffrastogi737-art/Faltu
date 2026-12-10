import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why do you get butterflies in your stomach when you are nervous?", k='Q', icon='stomach', head='BUTTERFLIES?!', emo=0.85)
a("There are no butterflies. Your body is getting ready to run!", k='S', big='NO BUTTERFLIES', label='JUST YOUR BODY', fx='hit')
a("When you feel nervous, your brain hits the alarm button,", k='I', icon='brain', head='ALARM BUTTON', sub='BRAIN SAYS DANGER')
a("and adrenaline floods your blood.", k='I', icon='water', head='ADRENALINE', sub='FLOODS YOUR BLOOD', fx='hit')
a("Blood gets sent to your legs and heart, the parts you need to escape,", k='C', items=[['person', 'LEGS + HEART'], ['stomach', 'LESS FOR GUT']])
a("so your stomach and gut get less blood than usual.", k='I', icon='stomach', head='LESS BLOOD', sub='TO YOUR GUT')
a("Digestion slows down, and the muscles around your gut twitch.", k='I', icon='stomach', head='GUT TWITCHES', sub='DIGESTION SLOWS')
a("Nerves in your gut report that back to your brain,", k='I', icon='nerve', head='NERVES REPORT', sub='GUT TO BRAIN')
a("and your brain turns it into the feeling of fluttering wings!", k='S', big='FLUTTER', label='THE BUTTERFLY FEELING', fx='boom', emo=0.9)
a("It goes both ways: your gut talks to your brain as much as your brain talks to your gut.", k='C', items=[['brain', 'BRAIN'], ['stomach', 'GUT']])
a("So next time you feel them, it is just a false alarm. Do you get butterflies before a test?", k='Q', icon='stomach', head='YOUR TURN', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Do You Get Butterflies in Your Stomach', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Discover Magazine, "What Causes a Butterflies in the Stomach Sensation?" (stress hormones divert blood from the gut and the gut muscles contract)',
                 'The Conversation, "Explainer: why do we get butterflies in our stomachs?" (autonomic nervous system; the vagus nerve reports the change to the brain)',
                 'Live Science, "What causes the feeling of butterflies in your stomach?" (two-way conversation between brain and gut)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
