import json
# maths (computed, illustration only): $4 coffee x 5 workdays x 52 weeks, yearly deposits at year end, 10 years
yr = 4 * 5 * 52
def fv(r, n=10):
    return yr * n if r == 0 else yr * ((1 + r) ** n - 1) / r
assert yr == 1040 and round(fv(0)) == 10400 and 14360 < fv(0.07) < 14380, (yr, fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A four dollar coffee every workday. What does it cost in ten years?", k='Q', icon='cash', head='$4 COFFEE A DAY?', emo=0.85)
a("Four dollars, five days, fifty-two weeks, is one thousand, forty dollars a year.", k='I', icon='cash', head='$1,040 A YEAR', sub='$4 x 260 WORKDAYS')
a("After ten years, that is ten thousand, four hundred dollars.", k='G', head='10 YEARS OF COFFEE', sub='$1,040 A YEAR', n=10, per=1040, fx='hit')
a("Invested each year at an assumed seven percent, it could be about fourteen thousand, three hundred sixty-nine dollars.", k='S', big='$14,369', label='IF 7% A YEAR. NOT A PROMISE', at='seven', emo=0.9)
a("Returns are never guaranteed. This is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("So what does your small daily habit cost in ten years?", k='Q', icon='cash', head='YOUR HABIT?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $4 Coffee Every Workday: The Real 10-Year Number', 'lead': 0.3, 'outro': 0.9, 'gap': 0.25, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular yearly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $4 x 5 x 52 = $1,040 a year; 10 years = $10,400 at 0 %, about $14,369 at 7 % a year compounded yearly (deposits at year end). The $4 coffee is an example price, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
