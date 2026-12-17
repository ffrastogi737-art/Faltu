import json
# maths (computed, illustration only): $5 breakfast sandwich x 5 a week x 52 weeks, yearly deposits at year end, 10 years
yr = 5 * 5 * 52
def fv(r, n=10):
    return yr * n if r == 0 else yr * ((1 + r) ** n - 1) / r
assert yr == 1300 and round(fv(0)) == 13000 and 17900 < fv(0.07) < 18000, (yr, fv(0), fv(0.07))
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("A five dollar breakfast sandwich on the way to work. What does it cost in ten years?", k='Q', icon='cash', head='$5 BREAKFAST x5 A WEEK?', emo=0.85)
a("Five dollars, five days a week, is one thousand, three hundred dollars a year.", k='I', icon='cash', head='$1,300 A YEAR', sub='$5 x 5 x 52 WEEKS')
a("After ten years, that is thirteen thousand dollars.", k='G', head='10 YEARS OF BREAKFASTS', sub='$1,300 A YEAR', n=10, per=1300, fx='hit')
a("Now say you invested that same amount each year, growing at seven percent a year.", k='I', icon='growth', head='IF INVESTED AT 7%', sub='AN ILLUSTRATION')
a("It could be about seventeen thousand, nine hundred sixty dollars instead. Wow!", k='S', big='$17,960', label='IF 7% A YEAR. NOT A PROMISE', at='thousand', emo=0.9)
a("Returns are never guaranteed, and markets can fall, so this is maths, not a promise.", k='I', icon='growth', head='NOT A PROMISE', sub='MARKETS CAN FALL')
a("A good breakfast can be worth it. Just choose it on purpose, not by habit.", k='I', icon='cash', head='CHOOSE ON PURPOSE')
a("How many breakfasts do you buy a week? Comment below, and subscribe for one money habit every day.", k='Q', icon='cash', head='COMMENT BELOW', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'A $5 Breakfast Sandwich Every Workday: The Real 10-Year Number', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['SEC Investor.gov: Compound Interest Calculator (compound interest formula, regular yearly contributions)',
                 'Investopedia: Compound Interest, formula and examples (future value of a series of deposits)',
                 'Maths computed in code: $5 x 5 x 52 = $1,300 a year; 10 years = $13,000 at 0 %, about $17,961 at 7 % a year compounded yearly (deposits at year end). The $5 sandwich is an example, not a statistic. Illustration, not a promise.'],
     'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
