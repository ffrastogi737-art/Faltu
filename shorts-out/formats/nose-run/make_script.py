import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Why does your nose start running the second you step outside in the cold?", k='Q', icon='nose', head='WHY DOES YOUR NOSE RUN?', emo=0.9)
a("You are not sick. Your nose is doing its job!", k='I', icon='nose', head='NOT SICK', sub='JUST DOING ITS JOB', fx='hit', emo=0.9)
a("Its main job is to warm and moisten the air before it reaches your lungs.", k='I', icon='lungs', head='WARM + MOISTEN', sub='BEFORE IT HITS YOUR LUNGS')
a("Cold air is usually very dry, so your nose has to add a lot more moisture.", k='I', icon='thermo', head='COLD AIR = DRY AIR', sub='NOSE ADDS MOISTURE', fx='hit')
a("Nerves inside your nose sense the cold, and your nose makes extra fluid!", k='I', icon='nerve', head='NERVES SENSE COLD', sub='EXTRA FLUID', fx='hit', emo=0.85)
a("At the same time, your warm, wet breath hits the cold tip of your nose and turns back into droplets.", k='I', icon='water', head='BREATH TURNS TO DROPS', sub='ON YOUR COLD NOSE TIP', emo=0.85)
a("Is a runny nose in the cold always a sick nose? Myth! It is often just your nose doing its job.", k='M', head='RUNNY NOSE = SICK', verdict='MYTH', at='Myth', sub='OFTEN JUST COLD AIR', emo=0.88)
a("To tell a real cold apart, look for a sore throat or a fever that lasts for days.", k='I', icon='thermo', head='REAL COLD CLUES', sub='SORE THROAT, FEVER, DAYS')
a("And a scarf over your nose warms the air before it gets in.", k='I', icon='person', head='SCARF TRICK', sub='WARMS THE AIR FIRST', fx='hit')
a("Your nose is not leaking, it is working overtime. Is yours running right now?", k='Q', icon='nose', head='IS YOURS RUNNING?', emo=0.9)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Why Does Your Nose Run in the Cold', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Harvard Health: runny nose in cold weather is the nose warming and moisturizing air',
                 'CBS Minnesota Good Question + NPR (Dr. Andrew Lane): cold dry air makes the nose produce more fluid, warm breath condenses on the cold nose',
                 'Smithsonian Magazine Ask Smithsonian: why does my nose run when its cold',
                 'Cleveland Clinic via Farmers Almanac: cold dry air stimulates nasal glands to make extra mucus'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
