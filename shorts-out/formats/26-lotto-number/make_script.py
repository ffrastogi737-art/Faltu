import json
# maths (computed, illustration only): $7 ticket x 52 weeks, yearly deposits at year end, 10 years
yr = 7 * 52
def fv(r, n=10):
    return yr * n if r == 0 else yr * ((1 + r) ** n - 1) / r
assert yr == 364 and round(fv(0)) == 3640 and 5025 < fv(0.07) < 5035, (yr, fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A seven dollar lottery ticket every week. What does it cost in ten years?", k='Q', icon='cash', head='$7 TICKET A WEEK?', emo=0.85)
a("Seven dollars, fifty-two weeks, is three hundred sixty-four dollars a year.", k='I', icon='cash', head='$364 A YEAR', sub='$7 x 52 WEEKS')
a("After ten years, that is three thousand, six hundred forty dollars.", k='G', head='10 YEARS OF TICKETS', sub='$364 A YEAR', n=10, per=364, fx='hit')
a("Invested each year at an assumed seven percent, it could be about five thousand, twenty-nine dollars.", k='S', big='$5,029', label='IF 7% A YEAR. NOT A PROMISE', at='seven', emo=0.9)
a("Returns are never guaranteed. This is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("So what does your small weekly habit cost in ten years?", k='Q', icon='cash', head='YOUR HABIT?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $7 Lottery Ticket Every Week: The Real 10-Year Number', 'lead': 0.3, 'outro': 0.9, 'gap': 0.25, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular yearly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $7 x 52 = $364 a year; 10 years = $3,640 at 0 %, about $5,029 at 7 % a year compounded yearly (deposits at year end). The $7 ticket is an example price, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
