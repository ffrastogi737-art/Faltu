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
    trimmed = 0
    for c in plan.get("sfx", []):
        f = c["file"]
        if f not in cache: cache[f] = synth(f.split(":", 1)[1]) if f.startswith("synth:") else load(KIT / f)
        s = cache[f] * c["vol"]; i = int(c["at"] * SR); k = min(len(s), n - i)
        if k <= 0: continue
        here = base[i:i + k] + bus[i:i + k]; pk = float(np.abs(here + s[:k]).max())
        cg = 1.0
        if pk > limit:                                        # this cue alone would poke above the voice: trim only this cue
            cg = max(0.15, (limit - float(np.abs(here).max())) / (float(np.abs(s[:k]).max()) + 1e-9)) if float(np.abs(here).max()) < limit else 0.15
            trimmed += 1
        bus[i:i + k] += s[:k] * cg; sheet.append(f"{c['at']:6.2f}s  {f:16} vol {c['vol'] * cg:.3f}  {c.get('why', '')}")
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
