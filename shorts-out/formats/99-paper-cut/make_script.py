import json
L=[]
def a(text,emo=None,**v):
    d={'text':text,'vis':v}
    if emo: d['emo']=emo
    L.append(d)
a("Why does a paper cut hurt so much?",0.9,k='Q',icon='hand',head='PAPER CUT?!')
a("Because it strikes the worst place on your body.",0.8,k='I',icon='hand',head='FINGERTIPS',fx='hit')
a("Your fingers are packed with nerve endings.",k='I',icon='nerve',head='NERVE CITY',sub='DENSELY PACKED')
a("Paper slices only the top layers of skin,",k='I',icon='skin',head='TOP LAYERS',sub='SHALLOW SLICE')
a("so there is almost no blood to seal it over.",k='I',icon='water',head='NO CLOT',sub='LITTLE BLEEDING')
a("The nerves stay exposed.",0.9,k='S',big='EXPOSED',label='NERVES UNCOVERED',fx='boom')
a("And you use your hands all day,",k='I',icon='hand',head='NEVER RESTS')
a("so the cut keeps reopening.",k='I',icon='skin',head='REOPENS',fx='hit')
a("Scientists still debate the exact reason.",k='I',icon='brain',head='STILL DEBATED')
a("Why does a paper cut hurt so much?",0.9,k='Q',icon='hand',head='NOW YOU KNOW')
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'Why Does A Paper Cut Hurt So Much','voice':'am_michael','lead':0.2,'outro':0.9,'gap':0.2,'music':'hype',
 'hook':{'type':'question','other':{'type':'belief','text':'A tiny cut should barely hurt. It does not work that way.'}},
 'sources':['Ohio State Wexner Medical Center (wexnermedical.osu.edu): paper cut slices top skin layers, little bleeding, dense fingertip nerves, hands keep reopening it','Live Science / Healthline: paper cuts hit mechanical nociceptors; exact mechanism not fully settled, said as "scientists still debate"'],'lines':L}
json.dump(S,open('script.json','w'),indent=1);print(len(L),sum(len(x['text'].split()) for x in L))
