import json
L=[]
def a(text, emo=None, **v):
    x={'text':text,'vis':v}
    if emo: x['emo']=emo
    L.append(x)
a("Why does your nose block up the second you lie down?", emo=0.9, k='Q', icon='nose', head='LIE DOWN = BLOCKED?')
a("Because gravity quits its job.", emo=0.9, k='S', big='GRAVITY QUITS', label='WHEN YOU LIE FLAT', fx='boom')
a("Standing up, gravity helps mucus drain out of your sinuses.", k='I', icon='person', head='GRAVITY DRAINS', fx='hit')
a("Lying down, that help is gone, so it hangs around.", k='I', icon='bed', head='NO HELP', fx='hit')
a("Plus, more blood flows to your head.", k='I', icon='brain', head='MORE BLOOD', fx='hit')
a("Your nose lining is packed with tiny blood vessels, so it puffs up.", k='I', icon='nose', head='PUFFY LINING', fx='hit')
a("Less drainage, more swelling, and you can't breathe.", emo=0.85, k='S', big='BLOCKED', label='DRAINAGE + SWELLING', fx='boom')
a("Prop your head up on a pillow and it often eases.", k='I', icon='bed', head='PROP YOUR HEAD', sub='OFTEN HELPS', fx='hit')
a("Why does your nose block up when you lie down?", emo=0.9, k='Q', icon='nose', head='NOW YOU KNOW')
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'Why Your Nose Blocks When You Lie Down','voice':'am_michael','lead':0.2,'outro':0.9,'gap':0.2,'music':'hype',
 'sources':["Cleveland Clinic (health.clevelandclinic.org/why-does-my-nose-get-stuffy-at-night): lying down removes gravity's drainage help and sends more blood to the head so nasal tissue swells",
  "UPMC HealthBeat (upmc.com/healthbeat/respiratory-illness/congestion-relief-sleep-positions): same two mechanisms; raising the head helps drainage"],'lines':L}
json.dump(S,open('script.json','w'),indent=1);print(len(L),sum(len(x['text'].split()) for x in L),'words')
