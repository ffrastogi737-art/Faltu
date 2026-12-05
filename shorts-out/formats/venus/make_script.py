import json
L=[]
def a(text, **v): L.append({'text': text, 'vis': v})
a("On Venus, one spin takes longer than a whole year. Wait, what?", k='Q', icon='planet' if False else 'eye', head='A VENUS DAY VS ITS YEAR', emo=0.9)
a("Venus is the hottest planet because it is closest to the Sun. Myth! Mercury is closer, but thick carbon dioxide air traps the heat.", k='M', head='VENUS IS CLOSEST TO THE SUN', verdict='MYTH', at='Myth', sub='MERCURY IS CLOSER', emo=0.9)
a("Venus circles the Sun in about 225 Earth days, but spins just once in 243!", k='S', big='225', pop='225', label='EARTH DAYS = ONE VENUS YEAR', fx='boom', emo=0.9)
a("So a Venus day is shorter than its year. Myth! The spin is the longer one.", k='M', head='A VENUS DAY IS SHORTER', verdict='MYTH', at='Myth', sub='243 DAYS BEATS 225', emo=0.9)
a("And it spins backwards, so the Sun rises in the west. Fact!", k='M', head='THE SUN RISES IN THE WEST', verdict='FACT', at='Fact', sub='VENUS SPINS BACKWARDS', emo=0.9)
a("Sunrise to sunrise takes about 117 Earth days. Which planet is the weirdest?", k='Q', icon='brain', head='WEIRDEST PLANET?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'A Day on Venus Is Longer Than Its Year','lead':0.3,'outro':1.0,'gap':0.25,'music':'hype',
 'sources':["NASA Science / Space Place: Venus facts (rotation 243 Earth days, orbit about 225 Earth days, spins backwards so the Sun rises in the west)","Snopes fact check: one day on Venus is longer than a year on Venus (243-day rotation vs about 225-day year; sunrise to sunrise about 117 Earth days)","Royal Museums Greenwich: interesting facts about Venus (hottest planet, thick CO2 atmosphere traps heat, hotter than closer Mercury)"],'lines':L}
json.dump(S,open('script.json','w'),indent=1); print(len(L),sum(len(x['text'].split()) for x in L),'words')
