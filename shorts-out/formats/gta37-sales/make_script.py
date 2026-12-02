import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("How much money did GTA 6 make on its very first day?", k='Q', icon='money', head='FIRST DAY CASH?', emo=0.9)
a("Take-Two says day one retail sales hit three point seven nine billion dollars!", k='I', icon='money', head='$3.79 BILLION', sub='DAY-ONE RETAIL SALES', fx='hit', emo=0.9)
a("The company calls that a record for entertainment, in any medium.", k='I', icon='trophy', head='A NEW RECORD', sub='PER TAKE-TWO')
a("GTA 5 made about eight hundred million dollars on its first day.", k='I', icon='money', head='GTA 5: $800M', sub='DAY ONE IN 2013')
a("That makes GTA 6 nearly five times bigger. Pop!", k='S', big='4.7X', label='BIGGER THAN GTA 5', fx='boom', emo=0.9)
a("And thirty two point five million copies were sold before launch even started.", k='I', icon='game', head='32.5M SOLD', sub='BEFORE LAUNCH')
a("Careful though: that is retail sales, not Take-Two's own revenue.", k='I', icon='eye', head='RETAIL, NOT REVENUE', sub='BIG DIFFERENCE')
a("Outside estimates of digital sales are lower, and they don't agree with each other.", k='I', icon='bubble', head='ESTIMATES DIFFER', sub='NOT OFFICIAL')
a("So will GTA 6 ever beat its own first day? Comment yes or no!", k='Q', icon='trophy', head='YES OR NO?', emo=0.85)
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'GTA 6 Made $3.79B On Day One', 'lead': 0.3, 'outro': 1.0, 'gap': 0.3, 'music': 'hype',
     'sources': ['Take-Two Interactive, press release Nov 20 2026 (SEC Form 8-K exhibit 99.1; take2games.com/ir): Grand Theft Auto VI day-one retail sales $3.79 billion, 32.5M units pre-release',
                 'Fox5 / 80.lv, Nov 2026: third-party (Sensor Tower) estimates of about $1.84 billion by release day, more than double GTA V\'s launch record (estimates differ from the official figure)',
                 'GTA V: about $800 million in 24 hours, Take-Two 2013 press release / Guinness World Records'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
