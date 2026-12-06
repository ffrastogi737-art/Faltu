import json
L = []
def a(text, **v):
    e = v.pop('emo', None); x = {'text': text, 'vis': v}
    if e: x['emo'] = e
    L.append(x)
a("Why does your nose run when you cry? Because your eyes have a secret drain.", k='Q', icon='eye', head='SECRET DRAIN?', emo=0.85)
a("Look at the inner corner of your eyelid. There are two tiny holes there.", k='I', icon='eye', head='TWO TINY HOLES', sub='INNER CORNER')
a("They are called puncta, and they drain your tears all day long.", k='I', icon='water', head='PUNCTA', sub='DRAIN TEARS')
a("From there, the tears flow down a thin tube, straight into your nose.", k='C', items=[['eye', 'TEAR DUCT'], ['nose', 'YOUR NOSE']])
a("Normally it is such a small trickle, you never notice it.", k='I', icon='water', head='TINY TRICKLE', sub='NEVER NOTICED')
a("But when you cry, your eyes make far more tears than those holes can handle.", k='I', icon='water', head='TOO MANY TEARS', sub='DRAIN OVERFLOWS', fx='hit')
a("Some spill down your cheeks. The rest pour into your nose.", k='C', items=[['water', 'OVERFLOW'], ['nose', 'RUNNY NOSE']])
a("So that runny nose is mostly tears, mixing with the mucus you already have.", k='I', icon='nose', head='MOSTLY TEARS', sub='NOT EXTRA MUCUS', fx='hit')
a("Your eyes and your nose share one set of plumbing.", k='I', icon='bubble', head='ONE PIPE', sub='EYES TO NOSE')
a("So next time you cry, thank the drain you never knew you had.", k='Q', icon='eye', head='SECRET DRAIN?', emo=0.85)
S = {'title': "Why Your Nose Runs When You Cry", 'lead': 0.15, 'outro': 1.0, 'gap': 0.28, 'music': 'hype', 'speed': 1.05,
     'sources': ["Popular Science, 'Why Does Crying Make My Nose Run?': tears drain through the puncta and nasolacrimal duct into the nose",
                 "Mental Floss, 'Why Your Nose Runs When You Cry': excess tears drain into the nose and mix with existing mucus; no extra mucus is made"], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
