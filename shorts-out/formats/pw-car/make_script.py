import json
L=[]
def a(text,**v): L.append({'text':text,'vis':v})
a("A free car in GTA 6 hides a movie legend's secret, and you can grab it early?",k='Q',icon='car',head='A FREE SECRET CAR?',emo=0.9)
a("BGR and Jalopnik report a Paul Walker tribute car.",k='I',icon='star',head='PAUL WALKER TRIBUTE',sub='AS REPORTED',fx='boom')
a("It sits in a villa garage on Vespucci Island.",k='I',icon='eye',head='VILLA GARAGE',sub='VESPUCCI ISLAND',fx='hit')
a("It is a nod to Brian O'Connor from The Fast and the Furious.",k='I',icon='camera',head='BRIAN\'S CAR',sub='FAST AND FURIOUS NOD')
a("Outlets argue over the model, some say Eclipse, some say Supra.",k='I',icon='car',head='ECLIPSE OR SUPRA?',sub='OUTLETS DISAGREE',fx='hit')
a("Reports say it is faster than the default ride.",k='I',icon='car',head='FASTER THAN STOCK',sub='PER REPORTS',fx='boom')
a("And open the trunk, and guides say a snake jumps out.",k='I',icon='eye',head='TRUNK SURPRISE',sub='GUIDES SAY: A SNAKE',fx='hit',emo=0.9)
a("Yep, a Toy Story joke, hidden inside a tribute.",k='I',icon='star',head='TOY STORY JOKE',sub='REPORTED',fx='hit')
a("Take it with a grain of salt: Rockstar has not explained it.",k='I',icon='eye',head='NOT CONFIRMED',sub='ROCKSTAR SILENT')
a("Have you ever found a secret like that? Tell us below, because I would drive away in",k='Q',icon='car',head='YOUR SECRET FIND?',emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'GTA 6 Paul Walker Tribute Car','lead':0.15,'outro':1.0,'gap':0.25,'music':'hype',
 'sources':['BGR: GTA 6 hidden Fast and Furious easter egg (Paul Walker car, Vespucci Island garage)','Jalopnik: where to find the Paul Walker Fast and Furious tribute car in GTA 6','Insider Gaming: Paul Walker GTA 6 easter egg','Games.gg guide: Paul Walker car location. Outlets differ on the model (Eclipse vs Supra); all stated as reported.'],
 'lines':L}
json.dump(S,open('script.json','w'),indent=1);print(len(L),sum(len(x['text'].split()) for x in L),'words')
