"""Clean, subtle luxury SFX (srk-ultra, 16 Dec 2026): five buckets, several variants each, plain DSP (numpy + scipy), no samples, no copyright.
  python tools/make_luxury_sfx.py      -> Brand Kit/sfx/luxury/<bucket>_<n>.wav  (48 kHz mono, peak -3 dBFS, <= 1.2 s, 4 ms in / 40 ms out fades)
Buckets: whoosh_soft, whoosh_whip, whoosh_fast, shimmer_gold, click_subtle, thud_deep.
The owner rejected the first draft for cheap, cluttered sounds and one soft chime repeating on every cut: the old kit ticks / keys / pops / pens /
markers / swipes were quarantined (Brand Kit/sfx/_quarantine); only these buckets (+ the kit's two clean whooshes) are used, by editor/sfx_mix.py."""
import wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
OUT = Path(__file__).resolve().parents[1] / "Brand Kit" / "sfx" / "luxury"


def t_(d): return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos"); return signal.sosfilt(sos, x)


def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, btype="low", fs=SR, output="sos"), x)


def sweep_noise(d, f0, f1, q_attack, seed, width=0.6, peak_at=0.5):
    """noise through a band-pass whose centre glides f0 -> f1 (log), bell envelope peaking at peak_at"""
    rng = np.random.default_rng(seed); n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); t = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** t; blocks = 24; step = n // blocks; y = np.zeros(n)
    for b in range(blocks):
        a, e = b * step, (b + 1) * step if b < blocks - 1 else n
        c = fc[(a + e) // 2]; y[a:e] = bp(x, max(60, c * (1 - width / 2)), min(SR / 2 - 100, c * (1 + width / 2)))[a:e]
    env = np.exp(-((t - peak_at) ** 2) / (2 * (0.22 if q_attack else 0.3) ** 2)); return y * env


def finish(x, name, dur_max=1.2):
    x = x[: int(dur_max * SR)]; x = x - x.mean()
    fi, fo = int(0.004 * SR), int(0.04 * SR); x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo)
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (-3 / 20)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())


def whoosh_soft(seed, d=0.75): return sweep_noise(d, 400 + 80 * seed, 2600 + 300 * seed, False, seed, 0.9, 0.55)
def whoosh_whip(seed, d=0.42): return sweep_noise(d, 700 + 120 * seed, 5200 - 400 * seed, True, 10 + seed, 0.7, 0.42)
def whoosh_fast(seed, d=0.36): return sweep_noise(d, 900, 6200 + 300 * seed, True, 20 + seed, 0.6, 0.5)


def shimmer_gold(seed, d=1.1):
    """warm metallic gleam: a few soft inharmonic partials (1.4-5 kHz), 15 ms attack, long smooth decay, light sparkle - never a beep"""
    rng = np.random.default_rng(30 + seed); t = t_(d); base = [1318, 1760, 2349, 3136, 3951][seed % 3:] + [1568 * (1 + 0.07 * seed)]
    x = sum(a * np.sin(2 * np.pi * f * (1 + 0.0015 * np.sin(2 * np.pi * (4 + seed) * t)) * t + rng.uniform(0, 6)) * np.exp(-t * (3.2 + i * 0.9))
            for i, (f, a) in enumerate(zip(base, (1, .7, .5, .35, .25, .2))))
    sp = lp(rng.standard_normal(len(t)), 7000) * np.exp(-t * 6) * (rng.random(len(t)) > 0.997) * 2
    env = np.minimum(1, t / 0.015); return lp((x + sp * 0.15) * env, 6500)


def click_subtle(seed, d=0.12):
    """one soft physical tap: low-passed noise burst + a 700-900 Hz body, 40 ms, no ring"""
    rng = np.random.default_rng(40 + seed); t = t_(d); f = 700 + 90 * seed
    return lp(rng.standard_normal(len(t)), 3200) * np.exp(-t * 90) * 0.6 + np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * 0.5


def thud_deep(seed, d=0.9):
    """cinematic sub hit: 38-62 Hz body with a soft attack and a short low-passed 'skin', no click, no clipping"""
    rng = np.random.default_rng(50 + seed); t = t_(d); f0 = 62 + 6 * seed; ph = 2 * np.pi * np.cumsum(f0 * np.exp(-t * 2.2) + 38) / SR
    body = np.sin(ph) * np.exp(-t * 4.2) * np.minimum(1, t / 0.006)
    skin = lp(rng.standard_normal(len(t)), 220) * np.exp(-t * 28) * 0.5
    return np.tanh((body + skin) * 1.2)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for i in range(2): finish(whoosh_soft(i), f"whoosh_soft_{i + 1}")
    for i in range(3): finish(whoosh_whip(i), f"whoosh_whip_{i + 1}")
    for i in range(2): finish(whoosh_fast(i), f"whoosh_fast_{i + 1}")
    for i in range(3): finish(shimmer_gold(i), f"shimmer_gold_{i + 1}")
    for i in range(3): finish(click_subtle(i), f"click_subtle_{i + 1}", 0.12)
    for i in range(3): finish(thud_deep(i), f"thud_deep_{i + 1}", 0.9)
    print("wrote", len(list(OUT.glob("*.wav"))), "files ->", OUT)


if __name__ == "__main__":
    main()
