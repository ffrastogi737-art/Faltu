# Audio for a hook video: python3 tools/make_audio_hook.py <1|2|4|9> <teaser|prebook>  -> data/hook/h<N>-<card>.wav (voice female af_heart, music + procedural SFX ducked under the voice)
import sys, os, json, re, subprocess
HOOKN, CARD = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(HERE, 'make_audio.py')).read()
HJ = json.load(open(os.path.join(HERE, '..', 'src', 'hooks.json'))); TLH = HJ['tl']; HC = HJ['h' + HOOKN]
head = src[:src.index("ML, MR = L.copy()")]
head = head.replace("TL = json.load(open(os.path.join(HERE, '..', 'src', 'timeline.json')))", "TL = json.load(open(os.path.join(HERE, '..', 'src', 'hooks.json')))['tl']")
head = re.sub(r"S2 = TL\['s2'\]\[0\].*?\n(music_section.*?\n){3}", "music_section(0, TL['dur'] + 0.8, True, 0.8)\n", head, flags=re.S)
exec(head)
ML, MR = L.copy(), R.copy(); L[:] = 0; R[:] = 0
tail = src[src.index("# ---------- sfx"):src.index("for tc in TL['swoosh']:")]
tail = tail.replace("\n# ---------- sfx\n", "\n")
exec(tail)
T = TLH
for tc in sorted(set(T['swoosh'][:3])): add(whoosh(0.9, 250, 6000), tc - 0.5, 0.55)
# hook beat per script
if HOOKN == '1': add(thump(60, 0.6), 0.62, 1.0); add(hp(rng.standard_normal(int(SR * 0.5)), 1500) * np.exp(-t_(int(SR * 0.5)) * 8), 0.62, 0.6); add(whoosh(0.5, 400, 3000, False), 0.05, 0.4); add(pop(300), 0.15, 0.4)
if HOOKN == '2':
    for i in range(14): add(click(2600 - 80 * i, 0.02), 0.1 + i * 0.1, 0.4)
    add(chime(91, 0.9), 1.55, 0.35)
if HOOKN == '4':
    for t0 in (0.0, 0.45, 0.9): add(chime(76, 0.4), t0, 0.5)
    add(chime(88, 0.9), 1.3, 0.55); add(whoosh(0.4, 300, 4000), 1.25, 0.4)
if HOOKN == '9': add(whoosh(0.5, 300, 2500, False), 0.0, 0.35); add(thump(70, 0.35), 0.62, 0.9); add(click(900, 0.06), 0.64, 0.6); add(whoosh(0.5, 300, 4000), 1.0, 0.4)
add(thump(55, 0.7), T['reveal'] + T['drop'], 0.9); add(chime(88, 1.2), T['reveal'] + T['drop'], 0.3)
a, b = T['capOff']; add(pop(300), a, 0.8); add(whoosh(0.5, 400, 2500), a + 0.05, 0.4); add(thump(80, 0.35), b, 0.7); add(click(900, 0.06), b + 0.12, 0.5)
a, b = T['sealOff']; n0 = int(SR * 0.3); add(hp(rng.standard_normal(n0), 2500) * np.exp(-t_(n0) * 6) * 0.5 * (rng.random(n0) > 0.7), a - 0.03, 0.7); add(click(1600), b, 0.7)
a, b = T['twist']
for i in range(26): u = i / 25; add(click(1800 + 200 * (i % 2), 0.025), a + (b - a) * (np.arccos(1 - 2 * u) / np.pi), 0.5)
a, b = T['domeUp']; n = int(SR * (b - a)); tm = t_(n); add(np.sin(2 * np.pi * np.cumsum(180 + 380 * (tm / tm[-1]) ** 2) / SR) * np.sin(np.pi * tm / tm[-1]) * 0.25 + lp(rng.standard_normal(n), 600) * np.sin(np.pi * tm / tm[-1]) * 0.5, a, 0.6); add(pop(420), b - 0.1, 0.6)
t0 = T['swipe'][0] + 0.2
for i in range(3): s0 = t0 + i * 0.85; n1 = int(SR * 0.6); add(lp(bp(rng.standard_normal(n1), 600, 4000), 4000) * np.sin(np.pi * np.linspace(0, 1, n1)) ** 1.3, s0 - 0.02, 0.45)
add(whoosh(0.8, 200, 7000), T['hero'] - 0.7, 0.5); add(thump(45, 1.0), T['hero'], 1.0); add(chime(79, 1.8), T['hero'], 0.3)
add(pop(900), T['hero'] + 1.6, 0.4); [add(chime(m, 1.6), T['hero'] + 1.6 + i * 0.11, 0.36) for i, m in enumerate((84, 88, 91, 96))]
# voice (female af_heart) rendered here, fitted to each line's window
from kokoro_onnx import Kokoro
from pathlib import Path
from scipy.signal import resample_poly
K = Kokoro(str(Path.home() / '.faceless-shorts/kokoro/kokoro-v1.0.onnx'), str(Path.home() / '.faceless-shorts/kokoro/voices-v1.0.bin'))
def synth(text, speed):
    x, sr = K.create(text, voice='af_heart', speed=speed, lang='en-us'); x = np.asarray(x, np.float32); nz = np.where(np.abs(x) > 0.01)[0]; x = x[nz[0]:nz[-1] + 1] if len(nz) else x
    return resample_poly(x, SR, sr)
vo = np.zeros(N); vw = []
for text, t0v, mx in HC['voice'][CARD]:
    sp = 1.0; x = synth(text, sp)
    for _ in range(4):
        d = len(x) / SR
        if d <= mx: break
        sp = min(1.6, sp * min(1.5, d / mx * 1.02)); x = synth(text, sp)
    x = x * np.minimum(1, np.arange(len(x)) / 200) * np.minimum(1, (len(x) - np.arange(len(x))) / 400); i0 = int(t0v * SR); vo[i0:i0 + len(x)] += x * 0.9; vw.append([t0v, t0v + len(x) / SR]); print(f'{t0v:5.2f}-{t0v + len(x) / SR:5.2f} speed {sp:.2f} {text}')
vo /= max(1e-6, np.abs(vo).max()) / 0.9
from scipy.ndimage import uniform_filter1d
act = np.zeros(N)
for s0, s1 in vw: act[int(max(0, s0 - 0.05) * SR):int((s1 + 0.15) * SR)] = 1
act = uniform_filter1d(act, int(0.12 * SR))
L, R = reverb(L), reverb(R); ML, MR = reverb(ML), reverb(MR)
L = L * (1 - 0.82 * act) + 0.5 * ML * (1 - 0.88 * act); R = R * (1 - 0.82 * act) + 0.5 * MR * (1 - 0.88 * act)
vo = np.tanh(vo * 2.2) / np.tanh(2.2); L = L + vo * 4.6; R = R + vo * 4.6
fo = np.minimum(1, (DUR - t_(N)) / 1.0) * np.minimum(1, t_(N) / 0.05); L *= fo; R *= fo
sig = np.stack([L, R], 1); sig /= np.abs(sig).max() * 1.05
os.makedirs(os.path.join(HERE, '..', 'data', 'hook'), exist_ok=True); raw = os.path.join(HERE, '..', 'data', 'hook', 'raw.wav')
with wave.open(raw, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((sig * 32767).astype('<i2').tobytes())
out = os.path.join(HERE, '..', 'data', 'hook', f'h{HOOKN}-{CARD}.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9,atrim=0:%.2f' % TLH['dur'], '-ar', '48000', out], check=True); print('ok', out)
