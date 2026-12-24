import json
L=[]
def a(text,emo=None,**v):
    d={'text':text,'vis':v}
    if emo: d['emo']=emo
    L.append(d)
a("Why can a random number change your guess?",0.9,k='Q',icon='brain',head='RANDOM NUMBER?')
a("In 1974, psychologists spun a rigged wheel.",k='I',icon='clock',head='1974 RIGGED WHEEL',fx='hit')
a("It stopped on 10, or on 65.",k='I',icon='clock',head='10 OR 65')
a("Then they asked: what percent of UN members are African countries?",k='I',icon='person',head='GUESS THE PERCENT',sub='AFRICAN UN MEMBERS')
a("People who saw ten guessed about twenty five percent.",k='I',icon='person',head='SAW 10 > GUESSED 25%')
a("People who saw sixty five guessed about forty five.",0.9,k='S',big='45%',label='SAW 65',fx='boom')
a("The wheel meant nothing. They knew it.",k='I',icon='eye',head='MEANT NOTHING',fx='hit')
a("Your brain grabs the first number it sees, and barely lets go.",k='I',icon='brain',head='THE FIRST NUMBER STICKS')
a("It's called anchoring.",0.9,k='I',icon='brain',head='ANCHORING',fx='hit')
a("Why can a random number change your guess?",0.9,k='Q',icon='brain',head='NOW YOU KNOW')
for x in L:
    if 'emo' in x['vis']: x['emo']=x['vis'].pop('emo')
S={'title':'Why A Random Number Changes Your Guess','voice':'am_michael','lead':0.2,'outro':0.9,'gap':0.2,'music':'hype',
 'hook':{'type':'question','other':{'type':'belief','text':'Everyone says your guesses are your own. A spinning wheel says otherwise.'}},
 'sources':['Tversky & Kahneman 1974, Science, "Judgment under Uncertainty": rigged wheel 10 vs 65, median UN-Africa estimates 25 vs 45 (via Univ. of Arizona course notes courses.eller.arizona.edu and Simply Psychology)','Simply Psychology / LibreTexts Cognitive Psychology: anchoring and adjustment (some sources report averages, so "about")'],'lines':L}
json.dump(S,open('script.json','w'),indent=1);print(len(L),sum(len(x['text'].split()) for x in L))
