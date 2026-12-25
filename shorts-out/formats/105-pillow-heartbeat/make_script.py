import json
L = []
def a(text, emo=None, **v):
    d = {'text': text, **v}
    if emo: d['emo'] = emo
    L.append(d)
a("Your pillow is turning your own blood into sound.", 0.9, caps="Your *pillow | turns *blood | into *sound")
a("Big arteries run right beside your ear, and every heartbeat pushes a pulse past them.", caps="Big *arteries | beside your *ear | every *heartbeat | a *pulse")
a("Press that ear into a pillow, and the soft mass carries the throb straight to your hearing.", caps="Ear in the *pillow | carries the *throb | to your *hearing")
a("That pulse is there all day, but traffic and talking drown it out.", caps="There *all day | *drowned out | by *noise")
a("At night the room goes quiet, so your brain finally hears what was always there.", 0.9, caps="At *night | the room goes *quiet | you *finally hear it")
a("Earwax or a blocked ear can turn it up even more.", caps="*Earwax | or a *blocked ear | turns it *up")
a("If it follows you all day, even standing up, ask a doctor to check.", caps="All *day | even *standing | ask a *doctor")
a("So your pillow makes no sound. It just turns the volume up.", 0.9, caps="The pillow | makes *no sound | it turns *volume up")
S = {'title': 'Why You Hear Your Heartbeat On The Pillow', 'lead': 0.25, 'outro': 0.9, 'gap': 0.2, 'music': 'bed',
     'hook': {'type': 'you', 'other': {'type': 'belief', 'text': "Everyone says a quiet night means silence. Your own heartbeat disagrees."}},
     'look': {'style': 'paper-craft', 'draws': 'cut-paper head on a paper pillow, an ear, a red artery beside it with pulsing blood drops, a paper moon and wavy sound lines'},
     'sources': ['Penn Medicine: "What is pulsatile tinnitus?" (symptoms more noticeable at night in bed because fewer external sounds mask the beat)',
                 'Healthline: "Pulsatile tinnitus when lying down" (blood flow in vessels around the ear; position changes)',
                 'Harvard Health: "Is it worrisome to hear a pulse in my ear?" (rhythmic pulsing in time with the heartbeat; when to get checked)'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
