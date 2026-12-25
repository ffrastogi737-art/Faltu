import json
L = []
def a(text, emo=None, **v):
    d = {'text': text, **v}
    if emo: d['emo'] = emo
    L.append(d)
a("Everyone says you gasp because you run out of oxygen. You don't.", 0.9, caps="Everyone says | you *gasp | *no oxygen | you *don't")
a("Your cells burn oxygen and dump carbon dioxide into your blood.", caps="Cells *burn oxygen | dump *carbon dioxide | into *blood")
a("Sensors in your brain and arteries watch that carbon dioxide closely.", caps="*Sensors | watch *carbon dioxide | *closely")
a("When it climbs, your diaphragm starts to spasm, and willpower can't stop it.", 0.9, caps="It *climbs | *diaphragm | starts to *spasm | *can't stop it")
a("Your heart slows a little, and blood vessels tighten to protect your brain.", caps="Your *heart | slows *down | vessels *tighten")
a("Breathe fast first, and the alarm stays quiet while oxygen keeps falling.", caps="Breathe *fast first | *alarm stays quiet | oxygen *keeps falling")
a("That is how swimmers black out, so never try this in water.", 0.9, caps="That is how | swimmers *black out | *never in water")
a("The urge to breathe is a carbon dioxide alarm, not an oxygen one.", 0.9, caps="An *alarm | for *carbon dioxide | *not oxygen")
S = {'title': 'What Happens Inside Your Body When You Hold Your Breath', 'lead': 0.25, 'outro': 0.9, 'gap': 0.2, 'music': 'tension',
     'hook': {'type': 'belief', 'other': {'type': 'you', 'text': "If you hold your breath until it hurts, your body is not running out of air."}},
     'look': {'style': 'deep-dive', 'draws': 'a person holding their breath, glowing x-ray chest with lungs and diaphragm, a blood vessel filling with carbon dioxide bubbles, a heart slowing'},
     'sources': ['Ohio State Wexner Medical Center: "What happens when you hold your breath?" (CO2 drives the urge, diaphragm spasms, hyperventilation risk)',
                 'PMC breath-hold diving physiology reviews (breaking point driven by CO2 and O2 chemoreceptors; diving bradycardia and vasoconstriction; hyperventilation delays breaking point and risks hypoxic blackout)',
                 'University of British Columbia SCQ: "Waiting to inhale: why it hurts to hold your breath"'], 'lines': L}
json.dump(S, open('script.json', 'w'), indent=1); print(len(L), sum(len(x['text'].split()) for x in L), 'words')
