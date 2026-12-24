import json
L = []
def a(text, **v): L.append({'text': text, 'vis': v})
a("Is your newborn mixing up day and night?", k='Q', icon='sun', head='DAY OR NIGHT?', emo=0.8)
a("That's common. A newborn has no body clock yet.", k='S', big='NO CLOCK YET', label='COMMON IN NEWBORNS')
a("The NHS suggests keeping days bright and normal, with the usual household noise.", k='I', icon='sun', head='BRIGHT DAYS', sub='SAYS THE NHS')
a("At night, keep things quieter and dimmer. Feed, change if needed, settle again.", k='I', icon='clock', head='DIM NIGHTS', sub='QUIET AND CALM')
a("The contrast is the lesson.", k='S', big='THE CONTRAST', label='IS THE LESSON')
a("And you? The NHS advises resting whenever your baby sleeps.", k='I', icon='person', head='REST WHEN BABY RESTS', sub='THAT MEANS YOU TOO')
a("Comment NIGHT for your free guide.", k='Q', icon='hand', head='COMMENT NIGHT', sub='FREE GUIDE')
a("Follow Little Nest Studio for a free guide every week.", k='I', icon='sun', head='FOLLOW US', sub='@littlenest.studioo')
for x in L:
    if 'emo' in x['vis']: x['emo'] = x['vis'].pop('emo')
S = {'title': 'Day and night mix-up', 'voice': 'af_heart', 'speed': 0.98, 'lead': 0.3, 'outro': 0.9, 'gap': 0.28, 'music': 'bed',
     'sources': ['NHS (Your baby\'s sleep / Helping your baby sleep): bright and noisy days, dim and quiet nights, rest when baby rests','Matches posts/05-day-night.json (posted 7 Dec as a carousel, each step src NHS)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
