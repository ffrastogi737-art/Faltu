import json
d = 6 * 5 * 52 / 12   # $6 coffee, 5 days a week, 52 weeks: monthly amount
def fv(r, n=120):
    m = r / 12
    return d * n if r == 0 else d * ((1 + m) ** n - 1) / m
assert d == 130 and round(fv(0)) == 15600 and 22400 < fv(0.07) < 22600, (fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A six dollar coffee, five days a week. What is that worth in ten years?", k='Q', icon='coin', head='$6 COFFEE?', emo=0.85)
a("Six dollars, five days a week, is one thousand, five hundred sixty dollars a year.", k='I', icon='calendar', head='$1,560 A YEAR', sub='$6 x 5 DAYS x 52 WEEKS')
a("After ten years, that is fifteen thousand, six hundred dollars, just from saving.", k='G', head='10 YEARS OF $6 COFFEES', sub='$1,560 A YEAR, JUST SAVING', n=10, per=1560, fx='hit')
a("Now say you invest it, and it grows at seven percent a year.", k='I', icon='growth', head='IF 7% A YEAR', sub='AN ILLUSTRATION')
a("That habit could become about twenty two thousand, five hundred dollars. Boom!", k='S', big='$22,500', label='IF 7% A YEAR. NOT A PROMISE', at='dollars', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so this is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("You do not have to quit coffee. Even skipping two a week changes the number.", k='I', icon='cash', head='SKIP JUST 2 A WEEK')
a("Which small habit would you swap? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $6 Coffee, 5 Days a Week: The Real 10-Year Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular monthly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $6 x 5 x 52 = $1,560 a year = $130 a month for 120 months: $15,600 at 0 %, about $22,500 at 7 % a year compounded monthly. The $6 price is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
