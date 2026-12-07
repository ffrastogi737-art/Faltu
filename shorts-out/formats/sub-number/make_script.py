import json
d = 15   # one $15 a month subscription
def fv(r, n=120):
    m = r / 12
    return d * n if r == 0 else d * ((1 + m) ** n - 1) / m
assert d * 12 == 180 and fv(0) == 1800 and 2550 < fv(0.07) < 2650, (fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A fifteen dollar subscription you forgot about. What does it cost in ten years?", k='Q', icon='calendar', head='$15 A MONTH?', emo=0.85)
a("Fifteen dollars a month is one hundred eighty dollars a year.", k='I', icon='calendar', head='$180 A YEAR', sub='$15 x 12 MONTHS')
a("After ten years, that is one thousand, eight hundred dollars, gone.", k='G', head='10 YEARS OF $15', sub='$180 A YEAR', n=10, per=180, fx='hit')
a("Now say you had invested that same fifteen dollars a month, growing at seven percent a year.", k='I', icon='growth', head='IF INVESTED AT 7%', sub='AN ILLUSTRATION')
a("It could be about twenty six hundred dollars instead. Wow!", k='S', big='$2,600', label='IF 7% A YEAR. NOT A PROMISE', at='dollars', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so this is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("If you use it every week, keep it. The trick is to check what you actually use.", k='I', icon='cash', head='KEEP WHAT YOU USE')
a("Which subscription would you cancel? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $15 Subscription for 10 Years: The Real Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular monthly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $15 x 12 = $180 a year; 120 months = $1,800 at 0 %, about $2,600 at 7 % a year compounded monthly. The $15 price is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
