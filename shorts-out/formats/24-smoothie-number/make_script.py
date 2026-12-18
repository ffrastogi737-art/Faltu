import json
# maths (computed, illustration only): $5 breakfast sandwich x 5 a week x 52 weeks, yearly deposits at year end, 10 years
yr = 6 * 5 * 52
def fv(r, n=10):
    return yr * n if r == 0 else yr * ((1 + r) ** n - 1) / r
assert yr == 1560 and round(fv(0)) == 15600 and 21500 < fv(0.07) < 21600, (yr, fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A six dollar smoothie every workday. What does it cost in ten years?", k='Q', icon='cash', head='$6 SMOOTHIE x5 A WEEK?', emo=0.85)
a("Six dollars, five days a week, is one thousand, five hundred sixty dollars a year.", k='I', icon='cash', head='$1,560 A YEAR', sub='$6 x 5 x 52 WEEKS')
a("After ten years, that is fifteen thousand, six hundred dollars.", k='G', head='10 YEARS OF SMOOTHIES', sub='$1,560 A YEAR', n=10, per=1560, fx='hit')
a("Now say you invested that same amount each year, growing at seven percent a year.", k='I', icon='growth', head='IF INVESTED AT 7%', sub='AN ILLUSTRATION')
a("It could be about twenty-one thousand, five hundred fifty dollars instead. Wow!", k='S', big='$21,550', label='IF 7% A YEAR. NOT A PROMISE', at='thousand', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so this is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("A good smoothie can be worth it. Just choose it on purpose, not by habit.", k='I', icon='cash', head='CHOOSE ON PURPOSE')
a("How many smoothies do you buy a week? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $6 Smoothie Every Workday: The Real 10-Year Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular yearly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $6 x 5 x 52 = $1,560 a year; 10 years = $15,600 at 0 %, about $21,554 at 7 % a year compounded yearly (deposits at year end). The $6 smoothie is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
