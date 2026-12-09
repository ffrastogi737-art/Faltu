import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why does a bruise change colors?", k='Q', icon='skin', head='BRUISE COLORS?!', emo=0.85)
a("When you get hit, tiny blood vessels under your skin break,", k='I', icon='skin', head='VESSELS BREAK', sub='UNDER THE SKIN')
a("and blood leaks out with nowhere to go.", k='I', icon='water', head='BLOOD LEAKS', sub='TRAPPED UNDER SKIN')
a("That trapped blood looks dark red, then blue and purple.", k='S', big='PURPLE', label='TRAPPED BLOOD', fx='hit')
a("Then cleanup cells start breaking the blood down.", k='I', icon='person', head='CLEANUP CREW', sub='BREAKS DOWN BLOOD')
a("The red part turns into a green pigment,", k='S', big='GREEN', label='BILIVERDIN', fx='hit')
a("and then into a yellow one!", k='S', big='YELLOW', label='BILIRUBIN', fx='boom', emo=0.9)
a("Some iron is left behind, and that can leave a brownish stain.", k='S', big='BROWN', label='LEFTOVER IRON')
a("Most bruises fade within a few weeks.", k='I', icon='clock', head='A FEW WEEKS', sub='THEN IT IS GONE')
a("So what color is your bruise right now?", k='Q', icon='skin', head='WHAT COLOR NOW?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Does a Bruise Change Colors', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Discover Magazine, "Why do Bruises Turn Yellow, Purple and Green?" (blood breaks down: heme to green biliverdin to yellow bilirubin, iron stored as brown hemosiderin)',
                 'The Scientist, "What Makes Bruises Change Color Over Time?" and The Blood Project (American Society of Hematology), "Bruises" (stages of hemoglobin breakdown; color is not a reliable way to date a bruise)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
