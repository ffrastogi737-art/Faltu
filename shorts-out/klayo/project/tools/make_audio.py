# Original upbeat bed + SFX synthesised locally with numpy (no samples, no copyrighted music). Times come from src/timeline.json.
import numpy as np, json, os, subprocess, wave
from scipy.signal import fftconvolve, butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, '..', 'src', 'timeline.json')))
SR = 48000; DUR = TL['dur'] + 1.0; N = int(SR * DUR); rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
def t_(n): return np.arange(n) / SR
def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); 
    if i >= N: return
    s = sig[: N - i]; L[i:i + len(s)] += s * gain * (1 - max(0, pan)); R[i:i + len(s)] += s * gain * (1 + min(0, pan))
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, f1, f2, o=2): return sosfilt(butter(o, [f1, f2], 'band', fs=SR, output='sos'), x)
def env(n, a=0.005, d=0.2, shape=3.0): t = t_(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d * shape / 3); return e
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, dur=0.35, bright=0.6):
    n = int(SR * dur); t = t_(n); s = sum(np.sin(2 * np.pi * f * k * t) / k ** (1 + (1 - bright)) for k in range(1, 7)); return s * env(n, 0.003, dur / 2.2)
def kick(): n = int(SR * 0.35); t = t_(n); f = 48 + 110 * np.exp(-t * 28); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def snare(): n = int(SR * 0.25); t = t_(n); return hp(rng.standard_normal(n), 1800) * np.exp(-t * 18) * 0.8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.4
def hat(op=False): n = int(SR * (0.18 if op else 0.05)); t = t_(n); return hp(rng.standard_normal(n), 7000) * np.exp(-t * (22 if op else 70))
def clap():
    n = int(SR * 0.3); t = t_(n); x = bp(rng.standard_normal(n), 900, 3500); e = sum(np.exp(-np.maximum(t - o, 0) * 60) * (t >= o) for o in (0, 0.012, 0.024)) * 0.5 + np.exp(-t * 14) * 0.3; return x * e
def reverb(x, secs=1.6, mix=0.25):
    n = int(SR * secs); ir = rng.standard_normal(n) * np.exp(-t_(n) * 3.2); ir = lp(ir, 5000); y = fftconvolve(x, ir)[: len(x)]; return x * (1 - mix) + y * mix * 0.3
BPM = 118; B = 60 / BPM
# ---------- music: s1 muted/old, then bright from the reveal
CH = [(57, 60, 64), (53, 57, 60), (60, 64, 67), (55, 59, 62)]  # Am F C G (midi)
BASS = [45, 41, 48, 43]
def music_section(t0, t1, bright=True, vol=1.0):
    t = t0; bar = 0; step = B / 2
    while t < t1 - 0.01:
        bi = int(round((t - t0) / (B * 2))) % 4 if False else int((t - t0) // (B * 2)) % 4
        k = int(round((t - t0) / step)); pos = k % 4  # 8th note index in the 2-beat... use 16 steps per 2 bars
        ch = CH[bi]; bs = BASS[bi]
        if bright:
            if k % 2 == 0: add(kick(), t, 0.9 * vol)
            if k % 4 == 2: add(clap(), t, 0.5 * vol, 0.1)
            add(hat(k % 4 == 3), t + (step / 2 if True else 0), 0.22 * vol, -0.2)
            add(lp(pluck(midi(bs), 0.4, 0.3), 700) * 1.6, t, 0.55 * vol)
            note = ch[(k * 2 + (k // 4)) % 3] + 12 * (1 if k % 4 == 0 else 2); add(pluck(midi(note), 0.28, 0.7), t, 0.28 * vol, 0.25 if k % 2 else -0.25)
        else:
            if k % 4 == 0: add(lp(pluck(midi(bs + 12), 0.7, 0.3), 1200), t, 0.4 * vol)
            if k % 2 == 1: add(lp(hat(), 5000) * 0.6, t, 0.12 * vol)
            if k % 4 == 2: add(lp(pluck(midi(ch[1] + 12), 0.5, 0.3), 1500), t, 0.22 * vol, 0.2)
        t += step
    # pad
    for b in range(int((t1 - t0) // (B * 2)) + 1):
        tt = t0 + b * B * 2
        if tt >= t1: break
        n = int(SR * B * 2.3); tm = t_(n); pad = sum(np.sin(2 * np.pi * midi(m) * tm + i) + 0.5 * np.sin(2 * np.pi * midi(m) * 1.003 * tm) for i, m in enumerate(CH[b % 4])) * np.minimum(1, tm / 0.25) * np.minimum(1, (tm[-1] - tm) / 0.3)
        add(lp(pad, 1800 if bright else 700) * 0.05, tt, vol * (0.7 if bright else 0.5))
S2 = TL['s2'][0]
music_section(0, S2, False, 0.7)
music_section(S2, TL['hero'], True, 0.8)
music_section(TL['hero'], TL['dur'] + 0.8, True, 0.8)
ML, MR = L.copy(), R.copy(); L[:] = 0; R[:] = 0
# ---------- sfx
def whoosh(dur=0.9, f0=300, f1=5000, up=True):
    n = int(SR * dur); x = rng.standard_normal(n); out = np.zeros(n); seg = 24; sz = n // seg
    for i in range(seg):
        f = f0 * (f1 / f0) ** ((i / seg) if up else 1 - i / seg); a = bp(x[i * sz:(i + 1) * sz + 0], max(80, f * 0.6), min(f * 1.6, 20000), 2); out[i * sz:i * sz + len(a)] = a
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5; return out * e
def thump(f=60, d=0.5): n = int(SR * d); t = t_(n); return np.sin(2 * np.pi * (f + 90 * np.exp(-t * 22)) * t) * np.exp(-t * 7)
def click(f=2200, d=0.03): n = int(SR * d); t = t_(n); return (np.sin(2 * np.pi * f * t) + 0.5 * hp(rng.standard_normal(n), 3000)) * np.exp(-t * 150)
def pop(f=520): n = int(SR * 0.12); t = t_(n); return np.sin(2 * np.pi * f * (1 + 1.4 * np.exp(-t * 40)) * t) * np.exp(-t * 28)
def chime(m, d=1.2): n = int(SR * d); t = t_(n); f = midi(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
add(lp(rng.standard_normal(int(SR*0.5)),2500)*np.exp(-t_(int(SR*0.5))*7),0.12,0.9); add(thump(70,0.4),0.12,0.6)
for tc in TL['swoosh']: add(whoosh(0.9, 250, 6000), tc - 0.5, 0.55)
add(whoosh(0.5, 200, 3000, False), TL['reveal'] - 0.05, 0.3); add(thump(55, 0.7), TL['reveal'] + TL['drop'], 0.9); add(chime(88, 1.6), TL['reveal'] + TL['drop'], 0.35)
for k in (TL['pill1'], TL['pill2'], TL['pill3'], TL['pill4']): add(pop(700), k, 0.5)
a, b = TL['capOff']; add(pop(300), a, 0.8); add(whoosh(0.6, 400, 2500), a + 0.05, 0.4); add(thump(80, 0.35), b, 0.7); add(click(900, 0.06), b + 0.12, 0.5); add(click(900, 0.06), b + 0.28, 0.3)
a, b = TL['sealOff']; add(hp(rng.standard_normal(int(SR * 0.35)), 2500) * np.exp(-t_(int(SR * 0.35)) * 6) * 0.5 * (rng.random(int(SR * 0.35)) > 0.7), a - 0.05, 0.7); add(whoosh(0.7, 500, 3500), a + 0.1, 0.35); add(click(1600), b, 0.7); add(click(1300), b + 0.1, 0.35)
a, b = TL['twist']; nclk = 34
for i in range(nclk):
    u = i / (nclk - 1); tt = a + (b - a) * (np.arccos(1 - 2 * u) / np.pi); add(click(1800 + 200 * (i % 2), 0.025), tt, 0.5)
a, b = TL['domeUp']; n = int(SR * (b - a)); tm = t_(n); add(np.sin(2 * np.pi * np.cumsum(180 + 380 * (tm / tm[-1]) ** 2) / SR) * np.sin(np.pi * tm / tm[-1]) * 0.25 + lp(rng.standard_normal(n), 600) * np.sin(np.pi * tm / tm[-1]) * 0.5, a, 0.6); add(pop(420), b - 0.15, 0.6); add(chime(84, 0.8), b - 0.1, 0.25)
t0 = TL['swipe'][0] + 0.2
for i in range(3): s0 = t0 + i * 0.85; add(lp(bp(rng.standard_normal(int(SR * 0.6)), 600, 4000), 4000) * np.sin(np.pi * np.linspace(0, 1, int(SR * 0.6))) ** 1.3, s0 - 0.02, 0.45, 0.0)
for k in (TL['ben1'], TL['ben2'], TL['ben3'], TL['ben3'] + 0.32, TL['ben3'] + 0.64): add(thump(70, 0.4), k, 0.75); add(click(1100, 0.05), k, 0.5)
add(whoosh(0.9, 200, 7000), TL['hero'] - 1.0, 0.5); add(thump(45, 1.2), TL['hero'], 1.0); add(chime(79, 2.0), TL['hero'], 0.3)
for k in (TL['tag1'], TL['tag2']): add(pop(900), k, 0.35)
for i, m in enumerate((84, 88, 91, 96)): add(chime(m, 1.8), TL['soon'] + i * 0.11, 0.38)
add(thump(50, 0.8), TL['soon'], 0.8)
# ---------- master: duck music + sfx under the two-voice duo, add the voice, reverb on music/sfx only
from scipy.ndimage import uniform_filter1d
vw = json.load(open(os.path.join(HERE, '..', 'data', 'voice.json'))); act = np.zeros(N)
for s0, s1 in vw: act[int(max(0, s0 - 0.05) * SR):int((s1 + 0.15) * SR)] = 1
act = uniform_filter1d(act, int(0.12 * SR))
L, R = reverb(L), reverb(R); ML, MR = reverb(ML), reverb(MR)
L = L * (1 - 0.82 * act) + 0.5 * ML * (1 - 0.88 * act); R = R * (1 - 0.82 * act) + 0.5 * MR * (1 - 0.88 * act)
from scipy.io import wavfile as _wf
_sr, vo = _wf.read(os.path.join(HERE, '..', 'data', 'voice.wav')); vo = vo.astype(np.float64) / 32768; vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
vo = np.tanh(vo * 2.2) / np.tanh(2.2); L = L + vo * 4.6; R = R + vo * 4.6
fo = np.minimum(1, (DUR - t_(N)) / 1.0) * np.minimum(1, t_(N) / 0.05); L *= fo; R *= fo
sig = np.stack([L, R], 1); sig /= np.abs(sig).max() * 1.05
raw = os.path.join(HERE, '..', 'data', 'raw.wav'); os.makedirs(os.path.dirname(raw), exist_ok=True)
with wave.open(raw, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((sig * 32767).astype('<i2').tobytes())
out = os.path.join(HERE, '..', 'data', 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9,atrim=0:%.2f' % TL['dur'], '-ar', '48000', out], check=True); print('ok', out)
