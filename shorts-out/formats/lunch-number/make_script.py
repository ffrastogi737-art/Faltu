import json
d = 12 * 3 * 52 / 12   # $12 lunch, 3 days a week, 52 weeks -> $156 a month
def fv(r, n=120):
    m = r / 12
    return d * n if r == 0 else d * ((1 + m) ** n - 1) / m
assert 12 * 3 * 52 == 1872 and fv(0) == 18720 and 26900 < fv(0.07) < 27100, (fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A twelve dollar lunch out, three days a week. What does it cost in ten years?", k='Q', icon='cash', head='$12 LUNCH x 3?', emo=0.85)
a("Twelve dollars, three days a week, is one thousand, eight hundred seventy two dollars a year.", k='I', icon='cash', head='$1,872 A YEAR', sub='$12 x 3 x 52 WEEKS')
a("After ten years, that is eighteen thousand, seven hundred twenty dollars.", k='G', head='10 YEARS OF LUNCH', sub='$1,872 A YEAR', n=10, per=1872, fx='hit')
a("Now say you invested that same money every month, growing at seven percent a year.", k='I', icon='growth', head='IF INVESTED AT 7%', sub='AN ILLUSTRATION')
a("It could be about twenty seven thousand dollars instead. Wow!", k='S', big='$27,000', label='IF 7% A YEAR. NOT A PROMISE', at='dollars', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so this is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("You do not have to quit lunch. Even packing it one day a week changes the number.", k='I', icon='cash', head='PACK 1 DAY A WEEK')
a("How many lunches out do you buy a week? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $12 Lunch Out, 3 Days a Week: The Real 10-Year Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular monthly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $12 x 3 x 52 = $1,872 a year = $156 a month; 120 months = $18,720 at 0 %, about $27,000 at 7 % a year compounded monthly. The $12 price is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
