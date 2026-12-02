import json
# maths (computed, illustration only): $5 a day = 5*365/12 a month, 120 months
d = 5 * 365 / 12
def fv(r, n=120):
    m = r / 12
    return d * n if r == 0 else d * ((1 + m) ** n - 1) / m
assert round(fv(0)) == 18250 and 26000 < fv(0.07) < 26500, (fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Save five dollars a day. What do you have after ten years?", k='Q', icon='coin', head='$5 A DAY?', emo=0.85)
a("Five dollars a day is one thousand, eight hundred twenty five dollars a year.", k='I', icon='calendar', head='$1,825 A YEAR', sub='$5 x 365 DAYS')
a("After ten years, that is eighteen thousand, two hundred fifty dollars, just from saving.", k='G', head='10 YEARS OF $5 A DAY', sub='$1,825 A YEAR, JUST SAVING', n=10, per=1825, fx='hit')
a("Now say it grows at seven percent a year.", k='I', icon='growth', head='IF 7% A YEAR', sub='AN ILLUSTRATION')
a("The same habit could become about twenty six thousand dollars. Boom!", k='S', big='$26,300', label='IF 7% A YEAR. NOT A PROMISE', at='dollars', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so treat this as maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("The real habit is starting early and staying consistent.", k='I', icon='calendar', head='START EARLY')
a("What would you do with eighteen thousand dollars? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Save $5 a Day for 10 Years: The Real Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular monthly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $5 x 365 / 12 = $152.08 a month for 120 months: $18,250 at 0 %, about $22,400 at 4 %, about $26,300 at 7 % a year compounded monthly. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
