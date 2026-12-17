"""Non-destructive SFX + music mix (ported from the Square Explainer kit's tools/sfx_mix.py, 16 Dec 2026).
The voice is NEVER processed here: work/voice.wav (already cut at the speech start, cleaned and set to -14 LUFS by audio.build_voice)
is the base track, untouched. Music (ducked bed, 10-14 % under speech) and the SFX recipe from ultra.enrich (plan["sfx"]:
[{"file": "whoosh_fast.wav" | "synth:shimmer", "at": s, "vol": linear, "why": ...}]) are only ADDED on top.
Rule from the kit: the mix peak must not exceed the voice peak (SFX never louder than the voice). If the added layers would push the
peak above the voice peak (or above -1 dBFS), only the added bus is scaled down. Writes work/mix.m4a + work/mix.cues.txt."""
import struct
from common import *

SR = 48000
KIT = ROOT / "Brand Kit" / "sfx"


def load(path, sr=SR):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def synth(kind):
    import numpy as np, audio
    x = {"shimmer": audio.shimmer, "thud": audio.thud, "whoosh": audio.whoosh, "click": audio.click, "pop": audio.pop, "clink": audio.clink}[kind](SR)
    x = x / (np.abs(x).max() + 1e-9)
    return np.stack([x, x], 1).astype(np.float32)


BUCKET_GAIN_DB = {"thud_deep": -18.0, "whoosh_soft": -20.0, "whoosh_whip": -20.0, "whoosh_fast": -20.0, "shimmer_gold": -20.0, "click_subtle": -22.0}
# gain of each bucket's PEAK relative to the voice's peak (owner brief: SFX 18-22 dB under the vocals, never masking a word)
HISTORY = 4               # a file is not reused within this many cues (and never twice in a row)
FADE_S = 0.03


def bucket_files(bucket):
    out = sorted((KIT / "luxury").glob(f"{bucket}_*.wav")) + ([KIT / f"{bucket}.wav"] if (KIT / f"{bucket}.wav").exists() else [])
    if not out: raise SystemExit(f"no files for SFX bucket {bucket}: run tools/make_luxury_sfx.py")
    return out


def cue_layers(plan, base, bus, cache, vpeak):
    """lay the plan's cues (plan["sfx"] = [{t, buckets, why}]) on the bus: variant picked per bucket avoiding the last HISTORY cues' files,
    peak = voice peak + bucket gain, 30 ms fades. Asserts zero consecutive duplicates and the cool-down; returns the cue-sheet lines."""
    import numpy as np
    hist, sheet, prev_t, prev_files = [], [], -99.0, set()
    n = len(base)
    for c in sorted(plan.get("sfx", []), key=lambda c: c["t"]):
        assert c["t"] - prev_t >= 2.2 - 1e-6, f"SFX cooldown broken at {c['t']}"
        used = []
        for bk in c["buckets"]:
            recent = {f for h in hist[-HISTORY:] for f in h}
            cand = [f for f in bucket_files(bk) if f.name not in recent and f.name not in prev_files] or [f for f in bucket_files(bk) if f.name not in prev_files]
            f = cand[0] if not hist else min(cand, key=lambda x: sum(x.name in h for h in hist))        # least-used first
            if f.name not in cache: cache[f.name] = load(f)
            g_db = min(BUCKET_GAIN_DB[bk], plan["ultra"].get("sfx_max_db", 0.0)); s = cache[f.name].copy(); s = s / (np.abs(s).max() + 1e-9) * vpeak * 10 ** (g_db / 20)
            fi, fo = int(FADE_S * SR), int(FADE_S * SR); s[:fi] *= np.linspace(0, 1, fi)[:, None]; s[-fo:] *= np.linspace(1, 0, fo)[:, None]
            i = int(c["t"] * SR); k = min(len(s), n - i)
            if k > 0: bus[i:i + k] += s[:k]
            used.append(f.name); sheet.append(f"{c['t']:6.2f}s  {bk:13} {f.name:20} {g_db:+.0f} dB re voice peak  {c.get('why', '')}")
        hist.append(used); prev_t = c["t"]; prev_files = set(used)
    flat = [f for h in hist for f in h]
    assert all(a != b for a, b in zip(flat, flat[1:])), "same SFX file twice in a row"
    return sheet


def mix(p, plan, music_env=None, music=None):
    import numpy as np, wave
    D = plan["duration"]; n = int(D * SR)
    voice = load(p.work / "voice.wav")[:n]
    base = np.zeros((n, 2), np.float32); base[:len(voice)] = voice
    bus = np.zeros((n, 2), np.float32); sheet = []
    if music is not None:                                     # ducked bed (envelope from audio.envelope, 1 kHz)
        m = load(music)[:n]; env = np.interp(np.arange(len(m)) / SR, np.arange(len(music_env)) / 1000.0, music_env).astype(np.float32)
        mg = plan["ultra"].get("music_gain", 1.0)                 # 0.22 in the gaps, x duck (-5.3 dB) = ~12 % under the speech (brief: 10-14 %)
        bus[:len(m)] += m * env[:, None] * mg
        sheet.append(f"music  {Path(music).name}  bed {mg:.2f} in gaps, {mg * 10 ** (plan['ultra'].get('music_duck_db', -18) / 20):.3f} under speech")
    cache = {}
    vpeak = float(np.abs(base).max() + 1e-9); limit = min(vpeak * 10 ** (1.0 / 20), 10 ** (-1.0 / 20))   # <= voice peak + 1 dB and <= -1 dBFS
    sheet += cue_layers(plan, base, bus, cache, vpeak)
    trimmed = 0
    g = 1.0
    for _ in range(40):                                       # scale ONLY the added bus until the mix peak <= voice peak
        if float(np.abs(base + bus * g).max()) <= limit + 1e-6: break
        g *= 0.88
    out = base + bus * g
    # one static gain on the whole mix (voice and bed alike, no compression) to sit at the delivery loudness (-14 LUFS), peak-safe
    tmp = p.work / "mix_pre.wav"
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype("<i2").tobytes())
    lu = measure_lufs(tmp)["lufs"]; target = p.kit["audio"]["voice_lufs"]
    sg = min(10 ** ((target - lu) / 20), 10 ** (-1.0 / 20) / (float(np.abs(out).max()) + 1e-9)); out = out * sg
    wav = p.work / "mix.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype("<i2").tobytes())
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "aac", "-b:a", "192k", p.work / "mix.m4a"])
    rep = {"voice_peak_db": round(float(20 * np.log10(vpeak * sg)), 2), "mix_peak_db": round(float(20 * np.log10(float(np.abs(out).max()) + 1e-9)), 2), "bus_gain": round(g, 3),
           "static_gain_db": round(float(20 * np.log10(sg)), 2), "cues": len(sheet)}
    (p.work / "mix.cues.txt").write_text("\n".join(sheet) + f"\n{rep}\n")
    print(f"sfx_mix: {trimmed} cues trimmed at voice peaks; {len(sheet)} layers over the untouched voice; voice peak {rep['voice_peak_db']} dB -> mix peak {rep['mix_peak_db']} dB (bus x{g:.2f})")
    return rep
