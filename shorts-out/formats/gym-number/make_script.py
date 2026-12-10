import json
d = 30
def fv(r, n=120):
    m = r / 12
    return d * n if r == 0 else d * ((1 + m) ** n - 1) / m
assert d * 12 == 360 and fv(0) == 3600 and 5150 < fv(0.07) < 5250, (fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A thirty dollar gym membership you never use. What does it cost in ten years?", k='Q', icon='cash', head='$30 GYM, NEVER USED?', emo=0.85)
a("Thirty dollars a month is three hundred sixty dollars a year.", k='I', icon='cash', head='$360 A YEAR', sub='$30 x 12 MONTHS')
a("After ten years, that is thirty six hundred dollars.", k='G', head='10 YEARS OF GYM', sub='$360 A YEAR', n=10, per=360, fx='hit')
a("Now say you invested that same thirty dollars every month, growing at seven percent a year.", k='I', icon='growth', head='IF INVESTED AT 7%', sub='AN ILLUSTRATION')
a("It could be about fifty two hundred dollars instead. Wow!", k='S', big='$5,200', label='IF 7% A YEAR. NOT A PROMISE', at='dollars', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so this is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("If you do use it, great. If not, cancelling or pausing it changes the number.", k='I', icon='cash', head='USE IT OR PAUSE IT')
a("Is there a membership you forgot you pay for? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $30 Gym You Never Use: The Real 10-Year Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular monthly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $30 x 12 = $360 a year; 120 months = $3,600 at 0 %, about $5,190 at 7 % a year compounded monthly. The $30 price is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
