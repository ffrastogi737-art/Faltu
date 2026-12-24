import json
L = []
def a(text, emo=None, **v):
    d = {'text': text, 'vis': v}
    if emo: d['emo'] = emo
    L.append(d)
a("If your sunburn only hurts tonight, the damage was done hours ago.", 0.9, k='L', cmd='sunburn --check', out=['DAMAGE: ALREADY DONE'], hl=0)
a("UV light hits your skin and breaks the DNA inside its cells.", k='L', cmd='uv --hit skin', out=['DNA: DAMAGED'], hl=0)
a("Right then, you feel nothing.", k='L', cmd='pain --read', out=['PAIN: 0'], hl=0)
a("But hurt cells release alarm chemicals, and those take hours to build up.", k='L', cmd='alarm --build', out=['WAIT: HOURS'], hl=0, fx='hit')
a("They widen your blood vessels and call in immune cells.", k='L', cmd='vessels --widen', out=['IMMUNE CELLS: ARRIVING'], hl=0)
a("That is the redness, the heat, and the pain.", 0.9, k='S', cmd='skin --status', big='BURN', label='RED + HOT + SORE', fx='boom')
a("Pain is usually worst somewhere between six hours and two days later.", k='L', cmd='pain --peak', out=['PEAK: 6 TO 48 H'], hl=0)
a("So when it finally hurts, the damage was done hours ago.", 0.9, k='L', cmd='sunburn --check', out=['DAMAGE: ALREADY DONE'], hl=0)
S = {'title': 'Why Sunburn Hurts Hours Later', 'lead': 0.25, 'outro': 0.9, 'gap': 0.2, 'music': 'hype',
     'hook': {'type': 'you', 'other': {'type': 'number', 'text': 'Sunburn pain is usually worst between six hours and two days after the sun.'}},
     'sources': ['MedlinePlus (NIH): sunburn, pain is worst 6 to 48 hours after exposure',
                 'Healthline: sunburn appears 3 to 5 hours after exposure and peaks within about a day',
                 'SBS / Scientific American explainers: UV damages skin cell DNA; inflammatory signals (prostaglandins, cytokines) take hours to build and widen vessels and recruit immune cells'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
