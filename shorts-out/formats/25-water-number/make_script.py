import json
# maths (computed, illustration only): $2 water x 5 a week x 52 weeks, yearly deposits at year end, 10 years
yr = 2 * 5 * 52
def fv(r, n=10):
    return yr * n if r == 0 else yr * ((1 + r) ** n - 1) / r
assert yr == 520 and round(fv(0)) == 5200 and 7180 < fv(0.07) < 7190, (yr, fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A two dollar bottle of water every workday. What does it cost in ten years?", k='Q', icon='cash', head='$2 WATER x5 A WEEK?', emo=0.85)
a("Two dollars, five days a week, is five hundred twenty dollars a year.", k='I', icon='cash', head='$520 A YEAR', sub='$2 x 5 x 52 WEEKS')
a("After ten years, that is five thousand, two hundred dollars.", k='G', head='10 YEARS OF WATER', sub='$520 A YEAR', n=10, per=520, fx='hit')
a("Invested each year at an assumed seven percent, it could be about seven thousand, one hundred eighty dollars.", k='S', big='$7,184', label='IF 7% A YEAR. NOT A PROMISE', at='seven', emo=0.9)
a("Returns are never guaranteed. This is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("So what does your small daily habit cost in ten years?", k='Q', icon='cash', head='YOUR HABIT?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $2 Water Every Workday: The Real 10-Year Number', 'lead': 0.3, 'outro': 0.9, 'gap': 0.25, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular yearly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $2 x 5 x 52 = $520 a year; 10 years = $5,200 at 0 %, about $7,184 at 7 % a year compounded yearly (deposits at year end). The $2 bottle is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
