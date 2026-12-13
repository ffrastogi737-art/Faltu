# English two-voice duo (Kokoro, local): female af_heart + male am_michael, each line placed on its beat. Lines equal the on-screen text.
# Run with ~/.faceless-shorts/venv/bin/python tools/make_voice.py   -> data/voice.wav (48 kHz mono) + data/voice.json (windows for ducking)
import json, os, numpy as np
from pathlib import Path
from kokoro_onnx import Kokoro
from scipy.io import wavfile
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, '..', 'src', 'timeline.json')))
K = Kokoro(str(Path.home() / '.faceless-shorts/kokoro/kokoro-v1.0.onnx'), str(Path.home() / '.faceless-shorts/kokoro/voices-v1.0.bin'))
import sys
MODE = sys.argv[1] if len(sys.argv) > 1 else 'duo'   # duo | female | male
F, M = 'af_heart', 'am_michael'
# (voice, text, start, max seconds)
LINES = [(F, 'Still mixing your face mask?', 0.10, 1.65), (M, 'Meet the new-gen Multani Mitti.', 2.75, 2.1),
         (F, 'No bowl.', TL['ben1'] + 0.05, 1.0), (M, 'Zero mess.', TL['ben2'] + 0.05, 1.0),
         (F, 'Twist.', TL['ben3'] + 0.0, 0.38), (M, 'Swipe.', TL['ben3'] + 0.32, 0.38), (F, 'Go.', TL['ben3'] + 0.64, 0.7),
         (M, 'Klayo.', TL['hero'] + 0.55, 0.7), (M, 'Tradition, reimagined.', TL['tag1'] + 0.15, 1.4), (F, 'Coming soon.', TL['soon'] + 0.05, 1.3)]
if MODE != 'duo':
    LINES = [((F if MODE == 'female' else M), t, s, m) for _, t, s, m in LINES]
SR = 48000; out = np.zeros(int(SR * (TL['dur'] + 1))); win = []
def synth(v, text, speed):
    x, sr = K.create(text, voice=v, speed=speed, lang='en-us'); x = np.asarray(x, np.float32)
    nz = np.where(np.abs(x) > 0.01)[0]; x = x[nz[0]:nz[-1] + 1] if len(nz) else x
    return resample_poly(x, SR, sr)
for v, text, t0, mx in LINES:
    sp = 1.0; x = synth(v, text, sp)
    for _ in range(4):
        d = len(x) / SR
        if d <= mx: break
        sp *= min(1.5, d / mx * 1.02); x = synth(v, text, sp)
    x = x * np.minimum(1, np.arange(len(x)) / 200) * np.minimum(1, (len(x) - np.arange(len(x))) / 400)
    i = int(t0 * SR); out[i:i + len(x)] += x * 0.9; win.append([round(t0, 2), round(t0 + len(x) / SR, 2)]); print(f'{t0:5.2f}-{t0 + len(x) / SR:5.2f} {v} speed {sp:.2f} {text}')
out /= max(1e-6, np.abs(out).max()) / 0.9
wavfile.write(os.path.join(HERE, '..', 'data', 'voice.wav'), SR, (out * 32767).astype(np.int16)); json.dump(win, open(os.path.join(HERE, '..', 'data', 'voice.json'), 'w'))
