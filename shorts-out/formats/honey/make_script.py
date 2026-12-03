import json
L=[]
def a(text, **v): L.append({'text': text, 'vis': v})
a("Check your honey jar: that expiry date is basically a myth!", k='Q', icon='eye', head='HONEY EXPIRY DATE?', emo=0.9)
a("Honey rots like other food. Myth! Microbes need water, and honey has so little they dry out and die.", k='M', head='HONEY ROTS LIKE FOOD', verdict='MYTH', at='Myth', sub='TOO LITTLE WATER FOR GERMS', emo=0.9)
a("Honey is gentle and neutral. Myth! It is acidic, which most germs hate.", k='M', head='HONEY IS NEUTRAL', verdict='MYTH', at='Myth', sub='IT IS ACIDIC', emo=0.85)
a("And bees add an enzyme that slowly makes a little hydrogen peroxide inside it!", k='I', icon='water', head='BEE POWER', sub='MAKES HYDROGEN PEROXIDE', fx='hit', emo=0.9)
a("Sealed honey is safe forever. Fact! But leave the lid off, and water can get in and make it ferment.", k='M', head='SEALED HONEY LASTS', verdict='FACT', at='Fact', sub='KEEP THE LID ON', emo=0.85)
a("So honey never spoils, it just waits. Which food would you test next?", k='Q', icon='brain', head='WHICH FOOD NEXT?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'Why Honey Never Goes Bad','lead':0.3,'outro':1.0,'gap':0.25,'music':'hype',
 'sources':["Smithsonian Magazine: The Science Behind Honey's Eternal Shelf Life (low moisture, acidic, bee enzyme makes hydrogen peroxide, keep sealed)","Discover Magazine: Honey's eternal shelf life explained","National Honey Board: honey storage and crystallization (honey can ferment if water gets in)"],'lines':L}
json.dump(S,open('script.json','w'),indent=1); print(len(L),sum(len(x['text'].split()) for x in L),'words')
