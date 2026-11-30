import json
L = []
def a(text, **v):
    e = v.pop('emo', None); x = {'text': text, 'vis': v}
    if e: x['emo'] = e
    L.append(x)
a("Steal the wrong car in GTA 6, and the car itself calls the cops.", k='Q', icon='car', head='CAR CALLS COPS?!', emo=0.9)
a("Per guides, some cars hide trackers, in two colors.", k='I', icon='car', head='HIDDEN TRACKERS', sub='PER GUIDES')
a("Yellow just locks the car until you register it.", k='N', rank=3, of=3, head='YELLOW TRACKER', sub='LOCKS UPGRADES')
a("Red is the scary one. Reports say drive too slow for about five seconds, and it pings the police.", k='N', rank=2, of=3, head='RED TRACKER', sub='TOO SLOW = PINGED', fx='hit')
a("So a quiet getaway turns into a chase.", k='I', icon='siren', head='CHASE ON!', fx='hit')
a("The fix? An in-game phone app, WAiNK, scans a car first and shows any tracker.", k='N', rank=1, of=3, head='SCAN FIRST', sub='WAINK APP')
a("Check before you steal, and your own ride can't snitch.", k='I', icon='phone', head='CHECK, THEN STEAL', sub='NO SNITCH')
a("Would you scan it first, or just risk it?", k='Q', icon='phone', head='SCAN OR RISK?', emo=0.85)
S = {'title': "GTA 6 Stolen Cars Can Snitch On You? (Per Guides)", 'lead': 0.15, 'outro': 1.0, 'gap': 0.2, 'music': 'hype', 'speed': 1.05,
     'sources': ["Player.One: GTA 6 luxury cars can alert police if you drive too slowly (advanced tracker)",
                 "Shacknews: How to disable vehicle trackers in GTA 6",
                 "gtabase / gtaboss: GTA 6 car stealing guides: yellow standard and red advanced trackers, WAiNK app scan"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
