import json
L=[]
def a(text, emo=None, **v):
    x={'text':text,'vis':v}
    if emo: x['emo']=emo
    L.append(x)
a("Why do your eyes water when you yawn?", emo=0.9, k='Q', icon='eye', head='YAWN = TEARS?')
a("Because your face squeezes them out.", emo=0.9, k='S', big='SQUEEZED OUT', label='YOUR TEAR GLANDS', fx='boom')
a("A big yawn scrunches the muscles around your eyes.", k='I', icon='person', head='FACE SCRUNCH', fx='hit')
a("Your tear glands sit right there, so they get pressed like a sponge.", k='I', icon='water', head='SPONGE SQUEEZE', fx='hit')
a("The same yawn may also squeeze the tiny drains that carry tears away.", k='C', items=[['eye','TEARS'],['nose','DRAINS?']], fx='hit')
a("That is why a huge yawn can leave your whole face wet.", k='I', icon='person', head='WET FACE', fx='hit')
a("Extra tears, slower drains, and they spill over.", emo=0.85, k='S', big='SPILL OVER', label='NO WAY OUT', fx='boom')
a("Scientists still argue about why we yawn at all.", k='I', icon='brain', head='STILL A MYSTERY', fx='hit')
a("Next yawn, feel your eyes squeeze shut.", k='I', icon='hand', head='TRY IT NOW', sub='FEEL THE SQUEEZE', fx='hit')
a("Why do your eyes water when you yawn?", emo=0.9, k='Q', icon='eye', head='NOW YOU KNOW')
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'Why Your Eyes Water When You Yawn','voice':'am_michael','lead':0.2,'outro':0.9,'gap':0.2,'music':'hype',
 'sources':["Healthline (healthline.com/health/why-do-my-eyes-water-when-i-yawn): yawning contracts facial muscles around the eyes, pressing the tear glands",
  "WSU Ask Dr. Universe (askdruniverse.wsu.edu/2020/10/16/get-tears-yawn/): yawn squeezes the face and tears; the drainage squeeze is a theory, said as 'may'"],'lines':L}
json.dump(S,open('script.json','w'),indent=1);print(len(L),sum(len(x['text'].split()) for x in L),'words')
