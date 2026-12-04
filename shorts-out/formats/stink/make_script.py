import json
L=[]
def a(text, **v): L.append({'text': text, 'vis': v})
a("In 1858, London's lawmakers ran away from their own parliament. The reason? A smell.", k='Q', icon='nose', head='LAWMAKERS FLED A SMELL', emo=0.9)
a("It was a hot summer, and the city's waste flowed straight into the River Thames.", k='I', icon='thermo', head='HOT SUMMER', sub='WASTE IN THE THAMES', emo=0.85)
a("The river baked, and the stink got so bad it was called the Great Stink!", k='I', icon='water', head='THE GREAT STINK', sub='LONDON, 1858', fx='boom', emo=0.9)
a("Parliament sat right beside it, and its curtains were reportedly soaked in chloride of lime to hide the smell.", k='I', icon='cup', head='SOAKED CURTAINS', sub='AS REPORTED', fx='hit', emo=0.85)
a("Many people then believed bad smells spread deadly disease, so fear finally moved the lawmakers.", k='I', icon='lungs', head='SMELL = DISEASE?', sub='THE OLD BELIEF', emo=0.85)
a("A new sewer law passed in about eighteen days!", k='S', at='eighteen', big='18 DAYS', label='TO PASS THE SEWER LAW', emo=0.9)
a("Engineer Joseph Bazalgette built over a thousand miles of sewers under the city.", k='S', at='thousand', big='1,000+ MILES', label='OF SEWERS UNDER LONDON', emo=0.9)
a("Would London have fixed it without the stink? Comment A for yes, B for no.", k='A', head='WITHOUT THE STINK?', a='YES, EVENTUALLY', b='NO, NOT SOON', emo=0.88)
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'The Smell That Made Parliament Run','lead':0.3,'outro':1.0,'gap':0.25,'music':'hype',
 'sources':["Museum of London: How Bazalgette built London's first super sewer (Great Stink 1858, Bazalgette, ~1,100 miles of street sewers)","London Museum: A very smelly summer in the city (Great Stink of 1858)","Wikipedia: Great Stink (curtains soaked in chloride of lime reported; Bill passed within ~18 days, Disraeli introduced 15 July, law 2 Aug 1858)","Historic UK: London's Great Stink (miasma belief that smell caused disease)"],'lines':L}
json.dump(S,open('script.json','w'),indent=1); print(len(L),sum(len(x['text'].split()) for x in L),'words')
