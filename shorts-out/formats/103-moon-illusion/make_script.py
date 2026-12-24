import json
L = []
def a(text, emo=None, **v):
    d = {'text': text, 'vis': v}
    if emo: d['emo'] = emo
    L.append(d)
a("A fingernail at arm's length covers the whole Moon, every single time.", 0.9, k='M', pos='high', nail=1, tag='FINGERNAIL TEST', sub='ARM OUT')
a("Even the giant orange Moon sitting on the horizon.", k='M', pos='low', nail=1, tag='HORIZON MOON TOO')
a("Photos show it is the same width, low or high.", k='M', pos='both', nail=0, tag='SAME WIDTH', sub='NASA PHOTO TESTS', fx='hit')
a("So why does it look huge? Honestly, scientists still do not agree.", 0.9, k='T', head='WHY SO BIG?', sub='NASA: NOT SETTLED')
a("It happens at sea, with nothing nearby to compare.", k='M', pos='sea', nail=0, tag='EVEN AT SEA')
a("So it is not the trees and the buildings.", k='T', head='NOT THE TREES', sub='EMPTY HORIZON, SAME TRICK')
a("Try it tonight. Fingernail, arm out, low Moon.", 0.9, k='M', pos='low', nail=1, tag='TRY IT TONIGHT', fx='hit')
a("Same Moon, same size. Your fingernail will prove it.", 0.9, k='M', pos='both', nail=1, tag='SAME MOON')
S = {'title': 'The Moon Is Not Bigger Near The Horizon', 'lead': 0.25, 'outro': 0.9, 'gap': 0.2, 'music': 'hype',
     'hook': {'type': 'number', 'other': {'type': 'belief', 'text': "Everyone says the Moon grows near the horizon. A fingernail says it doesn't."}},
     'sources': ['NASA Science: "The Moon Illusion: why does the Moon look so big sometimes" (photos show the same width; cause not settled; fingernail / paper tube tests)',
                 'NASA Science: "Photographing the Moon illusion" (June 2017 photo series, same diameter)',
                 'Wikipedia Moon illusion / Scientific American: illusion occurs at sea and for astronauts, so foreground objects are not the cause'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
