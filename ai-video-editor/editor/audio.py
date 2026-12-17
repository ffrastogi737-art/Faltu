"""Audio + base video for a project:
 - cut_aroll.mp4 : A-roll cut to the kept segments, cover-cropped to 1080x1920, 30 fps, silent (Remotion draws on it)
 - voice.wav     : voice cut the same way, cleaned, two-pass loudnorm to -14 LUFS
 - mix.m4a       : voice + Music.mp3 (normalised to -14 LUFS, ducked -18 dB under speech by an envelope built from the exact word times), final -14 LUFS
"""
import argparse, struct
from common import *


def build_video(p):
    if p.cfg.get("voiceover"):                      # picture built from main shot + B-roll + photos to fit the cut voice-over
        import visuals; return visuals.build(p)
    cj = p.j("cuts.json"); W, H, fps = p.kit["canvas"]["w"], p.kit["canvas"]["h"], p.kit["canvas"]["fps"]
    n = len(cj["segments"]); sel = []
    lb = (p.j("plan.json") or {}).get("layout") == "letterbox"      # ref-12: keep the source shape, black bars, title above
    fit = f"scale={W}:-2,pad={W}:{H}:0:(oh-ih)/2:black" if lb else f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}:(iw-{W})/2:(ih-{H})*0.4"
    ug = ((p.j("plan.json") or {}).get("ultra") or {}).get("grade_ff")
    if ug:                                              # srk-ultra 22K luxe grade on the speaker footage (HDR clips were tone-mapped to SDR in assemble.py first)
        import visuals; fit += "," + visuals.GRADES_FF[ug]
    parts = [f"[0:v]fps={fps},{fit},setsar=1,split={n}" + "".join(f"[s{i}]" for i in range(n))]
    for i, s in enumerate(cj["segments"]):
        parts.append(f"[s{i}]trim=start={s['src_s']}:end={s['src_e']},setpts=PTS-STARTPTS[v{i}]"); sel.append(f"[v{i}]")
    parts.append("".join(sel) + f"concat=n={n}:v=1:a=0[out]")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", p.aroll, "-filter_complex", ";".join(parts), "-map", "[out]", "-c:v", "libx264", "-preset", "veryfast",
         "-crf", 16, "-g", 15, "-bf", 0, "-pix_fmt", "yuv420p", "-an", p.work / "cut_aroll.mp4"])


def build_matte(p):
    pl = p.j("plan.json") or {}
    if pl.get("behind"):
        import matte; matte.build(p)


def two_pass_loudnorm(src, dst, I, tp, lra, pre=""):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af", f"{pre}loudnorm=I={I}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
    f = (f"{pre}loudnorm=I={I}:TP={tp}:LRA={lra}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
         f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", f, "-ar", 48000, "-ac", 2, dst])


def build_voice(p):
    cj = p.j("cuts.json"); a = p.kit["audio"]
    n = len(cj["segments"]); sel = []
    parts = [f"[0:a]asplit={n}" + "".join(f"[x{i}]" for i in range(n))]
    for i, s in enumerate(cj["segments"]):
        d = s["src_e"] - s["src_s"]
        parts.append(f"[x{i}]atrim=start={s['src_s']}:end={s['src_e']},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0, d-0.012):.3f}:d=0.012[a{i}]"); sel.append(f"[a{i}]")
    parts.append("".join(sel) + f"concat=n={len(sel)}:v=0:a=1,aresample=48000[o]")
    raw = p.work / "voice_raw.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", p.speech, "-filter_complex", ";".join(parts), "-map", "[o]", "-ac", 1, raw])
    # a finished clip (AI ad / edited video) already has a mixed track with SFX + music: no de-noise / compressor (they smear the
    # music and swallow quiet SFX), only a rumble filter + loudness. Raw talking-head A-roll gets the full voice chain.
    # noise removal (owner 15 Dec: "video me bahut noise hai"): RNNoise neural denoiser (ffmpeg arnndn, tools/models/rnnoise-sh.rnnn) + a light
    # FFT clean-up. On Project 2's voice-over the noise floor dropped from -49 to -76 dB with the speech level unchanged. project.json {"denoise": false} = off.
    rn = TOOLS / "models" / "rnnoise-sh.rnnn"
    dn = (f"arnndn=m='{rn}':mix=1,afftdn=nf=-30:nr=8," if rn.exists() else "afftdn=nf=-25,") if p.cfg.get("denoise", True) else ""
    eq = "equalizer=f=220:t=q:w=1.0:g=-2.5,equalizer=f=3800:t=q:w=1.3:g=3.5,equalizer=f=9000:t=h:w=2000:g=1.5," if p.cfg.get("voice_eq", bool((p.j("plan.json") or {}).get("ku"))) else ""   # crisp, upfront voice
    pre = "highpass=f=40," if cj.get("mode") == "finished" else f"highpass=f=80,{dn}{eq}acompressor=threshold=-21dB:ratio=3:attack=15:release=180,"
    two_pass_loudnorm(raw, p.work / "voice.wav", a["voice_lufs"], a["true_peak_db"], a["lra"], pre=pre)


def envelope(plan, D, a, sr=1000):
    """music gain per ms: 0 dB when nobody speaks, -duck dB under speech (words padded 0.12 s, gaps < 0.35 s bridged), smoothed (attack/release)."""
    n = int(D * sr) + 1; speech = [0.0] * n
    spans = []
    for w in plan["words"]:
        s0, e0 = w["os"] - 0.12, w["oe"] + 0.12
        if spans and s0 - spans[-1][1] < 0.35: spans[-1][1] = max(spans[-1][1], e0)
        else: spans.append([s0, e0])
    for s0, e0 in spans:
        for k in range(max(0, int(s0 * sr)), min(n, int(e0 * sr))): speech[k] = 1.0
    ga, gr = 1 - pow(0.37, 1000 / sr / a["duck_attack_ms"]), 1 - pow(0.37, 1000 / sr / a["duck_release_ms"])
    lo = 10 ** (a["music_duck_db"] / 20); y, out = 0.0, []
    for k in range(n):
        y += (speech[k] - y) * (ga if speech[k] > y else gr)
        g = 1 - y * (1 - lo) if "music_open_gain" not in a else lo + (a["music_open_gain"] - lo) * (1 - y)   # klayo-ultra caps the open level
        fade = min(1.0, max(0.0, (D - k / sr) / a["music_fade_out_s"]))
        out.append(g * fade)
    return out


def whoosh(sr, dur=0.38, seed=1):
    """synthetic whoosh (no copyright): pink-ish noise through a low-pass whose cut-off sweeps up, swelling envelope"""
    import numpy as np
    rng = np.random.default_rng(seed); n = int(sr * dur); x = rng.standard_normal(n)
    out = np.zeros(n); y = 0.0
    for i in range(n):
        a = 0.04 + 0.5 * (i / n) ** 2                     # one-pole low-pass, cut-off rises over the sweep
        y += a * (x[i] - y); out[i] = y
    t = np.linspace(0, 1, n); env = np.sin(np.pi * t ** 0.7) ** 2
    out = out * env; return out / (np.abs(out).max() + 1e-9)


def pop(sr, dur=0.09):
    import numpy as np
    n = int(sr * dur); t = np.arange(n) / sr
    return np.sin(2 * np.pi * (700 + 500 * np.exp(-t * 60)) * t) * np.exp(-t * 55)


def build_sfx(p):
    plan = p.j("plan.json")
    if plan.get("ku"):                                  # klayo-ultra: layered, frame-accurate SFX (whoosh / click / pop / riser / sub thud / shimmer)
        return build_sfx_ku(p, plan)
    return build_sfx_basic(p)


def build_sfx_ku(p, plan):
    import numpy as np, wave, klayo_ultra
    if p.cfg.get("sfx") is False: return None
    f = p.work / "sfx.wav"; buf, n = klayo_ultra.sfx(p, plan)
    db = float(p.cfg.get("sfx_db", klayo_ultra.load_style()["audio"]["sfx_db"])); buf = buf * (10 ** (db / 20))
    with wave.open(str(f), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
    print(f"klayo-ultra SFX: {n} hits"); return f


def build_sfx_basic(p):
    """work/sfx.wav: whoosh on every jump cut and on every card / B-roll entrance, pop on the end CTA. Subtle (level_db under the voice).
    Learned from the owner's reference tutorial (14 Dec 2026): Claude adds music AND sound effects AND transitions. Off for a
    finished clip (it has its own SFX) or with project.json {"sfx": false}; level with {"sfx_db": -24}."""
    import numpy as np, wave
    plan = p.j("plan.json"); cj = p.j("cuts.json"); D = plan["duration"]
    f = p.work / "sfx.wav"; f.unlink(missing_ok=True)
    if cj.get("mode") == "finished" or p.cfg.get("sfx") is False: return None
    sr = 48000; buf = np.zeros(int(D * sr) + sr); ev = []
    if plan.get("ultra") and plan.get("sfx"):                                       # srk-ultra: frame-accurate cue list from ultra.enrich
        return ultra_sfx(p, plan, buf, sr, D)
    vis = p.j("visuals.json")
    ev += [(s["os"] - 0.12, "w") for s in vis[1:]] if vis else [(s["out_s"] - 0.12, "w") for s in cj["segments"][1:]]   # picture cuts / jump cuts
    ev += [(o["os"] - 0.05, "w") for o in plan["overlays"] if o.get("kind") != "coming_soon"]   # cards / B-roll in
    if plan.get("cta"): ev.append((plan["cta"]["os"], "p"))
    ev = sorted({round(max(0, t), 2): k for t, k in ev}.items())
    last = -9
    for k, (t, kind) in enumerate(ev):
        if t - last < 0.6: continue                                                    # never a machine-gun of whooshes
        snd = (whoosh(sr, seed=k + 1) if kind == "w" else pop(sr)) * (0.6 if kind == "w" else 0.8)
        i = int(t * sr); buf[i:i + len(snd)] += snd[:len(buf) - i]; last = t
    if not ev: return None
    db = float(p.cfg.get("sfx_db", -22)); buf = buf[:int(D * sr)] * (10 ** (db / 20)) * 0.9
    with wave.open(str(f), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
    return f


def thud(sr, dur=0.55):
    """sub-bass impact (80 -> 35 Hz sweep) with a short click transient: stamp slams, hook impact, end card"""
    import numpy as np
    n = int(sr * dur); t = np.arange(n) / sr
    body = np.sin(2 * np.pi * np.cumsum(35 + 45 * np.exp(-t * 9)) / sr) * np.exp(-t * 7)
    hit = np.random.default_rng(3).standard_normal(n) * np.exp(-t * 260) * 0.35
    return np.tanh((body + hit) * 1.6) / np.tanh(1.6)


def shimmer(sr, dur=0.9, seed=5):
    """metallic 'shing' for gold reveals: inharmonic high partials, fast attack, ringing decay, slight sparkle noise"""
    import numpy as np
    n = int(sr * dur); t = np.arange(n) / sr; rng = np.random.default_rng(seed)
    parts = [(2637, 1.0), (3520, .8), (4186, .7), (5274, .55), (6645, .4), (7902, .3), (9397, .2)]
    x = sum(a * np.sin(2 * np.pi * f * (1 + 0.002 * np.sin(2 * np.pi * 6 * t)) * t + rng.uniform(0, 6)) * np.exp(-t * (3 + f / 2500)) for f, a in parts)
    sp = rng.standard_normal(n) * np.exp(-t * 9) * (rng.random(n) > 0.995) * 3
    env = np.minimum(1, t / 0.006); y = (x / 3 + sp * 0.2) * env
    return y / (np.abs(y).max() + 1e-9)


def click(sr, dur=0.05, f0=2400):
    """tactile mechanical UI click: two short damped ticks"""
    import numpy as np
    n = int(sr * dur); t = np.arange(n) / sr
    a = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 400); b = np.zeros(n); k = int(sr * 0.012)
    b[k:] = np.sin(2 * np.pi * f0 * 1.6 * t[:n - k]) * np.exp(-t[:n - k] * 520) * 0.6
    return (a + b) / 1.4


def clink(sr, dur=0.5):
    """coin clink: two bright inharmonic metal hits 70 ms apart"""
    import numpy as np
    n = int(sr * dur); t = np.arange(n) / sr; x = np.zeros(n)
    for k, d in enumerate((0.0, 0.07)):
        i = int(d * sr); tt = t[:n - i]
        x[i:] += sum(a * np.sin(2 * np.pi * f * tt) for f, a in ((3150 + 200 * k, 1), (4870, .6), (7230, .35), (9480, .2))) * np.exp(-tt * (14 + 6 * k)) * (1 - 0.35 * k)
    return x / (np.abs(x).max() + 1e-9)


def ultra_sfx(p, plan, buf, sr, D):
    """srk-ultra sound design: whoosh on whips, shimmer on gold reveals, clicks / ticks on UI pops, sub thud on slams. Each kind has its own gain."""
    import numpy as np, wave
    lib = {"whoosh": (whoosh(sr, 0.34, 7), 0.75), "thud": (thud(sr), 1.0), "shimmer": (shimmer(sr), 0.42), "click": (click(sr), 0.7),
           "tick": (click(sr, 0.035, 3400), 0.45), "pop": (pop(sr), 0.35)}
    last = {}
    for c in plan["sfx"]:
        snd, g = lib[c["k"]]; t = max(0.0, c["t"])
        if t - last.get(c["k"], -9) < (0.25 if c["k"] in ("tick", "click") else 0.45): continue
        i = int(t * sr); seg = snd[:max(0, len(buf) - i)] * g; buf[i:i + len(seg)] += seg; last[c["k"]] = t
    db = float(plan["ultra"].get("sfx_db", p.cfg.get("sfx_db", -24))); buf = buf[:int(D * sr)] * (10 ** (db / 20))
    f = p.work / "sfx.wav"
    with wave.open(str(f), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
    return f


def build_mix(p):
    plan = p.j("plan.json"); a = dict(p.kit["audio"]); D = plan["duration"]
    if plan.get("ku"):                                  # klayo-ultra: energetic beat at 10-14 % under upfront vocals, a little louder in the gaps
        import math, klayo_ultra
        lv = float(p.cfg.get("music_level", klayo_ultra.load_style()["audio"]["music_level"])); a["music_duck_db"] = round(20 * math.log10(lv), 2); a["music_open_gain"] = min(1.0, lv * 1.8)
    voice = p.work / "voice.wav"; mix = p.work / "mix.m4a"
    sfx = build_sfx(p) if not plan.get("ultra") else None
    if sfx:                                                    # voice + SFX bed, so ducking and loudness treat them as one track
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-i", sfx, "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0:duration=first",
             "-ar", 48000, p.work / "voice_sfx.wav"]); voice = p.work / "voice_sfx.wav"
    if not plan["music"] and plan.get("ultra"):                # srk-ultra without a music bed: still the non-destructive SFX mix
        import sfx_mix; sfx_mix.mix(p, plan); return
    if not plan["music"]:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-t", D, "-c:a", "aac", "-b:a", "192k", mix]); return
    mus = p.assets_dir / plan["music"]
    mraw = p.work / "music_raw.wav"
    if plan.get("ultra"):                                     # srk-ultra: non-destructive mix (sfx_mix.py), the voice is never re-processed
        import sfx_mix
        run(["ffmpeg", "-y", "-loglevel", "error", "-stream_loop", -1, "-i", mus, "-t", D + 0.5, "-ar", 48000, "-ac", 2, mraw])
        two_pass_loudnorm(mraw, p.work / "music_norm.wav", a["music_open_lufs"], a["true_peak_db"], a["lra"])
        a2 = {**a, "music_duck_db": plan["ultra"].get("music_duck_db", a["music_duck_db"])}
        sfx_mix.mix(p, plan, envelope(plan, D, a2), p.work / "music_norm.wav"); return
    run(["ffmpeg", "-y", "-loglevel", "error", "-stream_loop", -1, "-i", mus, "-t", D + 0.5, "-ar", 48000, "-ac", 2, mraw])
    two_pass_loudnorm(mraw, p.work / "music_norm.wav", a["music_open_lufs"], a["true_peak_db"], a["lra"])
    env = envelope(plan, D, a)
    (p.work / "env.f32").write_bytes(struct.pack(f"<{len(env)}f", *env))
    fc = (f"[1:a]aresample=48000:filter_size=64:phase_shift=10,pan=stereo|c0=c0|c1=c0,atrim=0:{D}[env];"
          f"[2:a]atrim=0:{D},asetpts=PTS-STARTPTS[mus];[mus][env]amultiply[duck];"
          f"[0:a]apad=whole_dur={D}[v];[v][duck]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[m]")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-f", "f32le", "-ar", 1000, "-ac", 1, "-i", p.work / "env.f32", "-i", p.work / "music_norm.wav",
         "-filter_complex", fc, "-map", "[m]", "-t", D, "-ar", 48000, p.work / "mix_raw.wav"])
    two_pass_loudnorm(p.work / "mix_raw.wav", p.work / "mix.wav", a["voice_lufs"], a["true_peak_db"], a["lra"])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", p.work / "mix.wav", "-c:a", "aac", "-b:a", "192k", mix])


def build(p):
    build_video(p)
    if (p.j("plan.json") or {}).get("ku"):
        import klayo_ultra; klayo_ultra.after_video(p, "picture")       # warm D2C grade (before the matte so the cut-out matches)
    build_matte(p)
    if (p.j("plan.json") or {}).get("ku"):
        klayo_ultra.after_video(p, "matte")                             # subject bands for text placement
    build_voice(p)
    if (p.j("plan.json") or {}).get("ultra"):                           # Brand 1 (SRK): srk-ultra timing engine (editor/ultra.py)
        import ultra; ultra.enrich(p)
    build_mix(p)
    m = measure_lufs(p.work / "mix.m4a"); print("mix loudness:", m); return m


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); build(Project(a.project, a.raw, a.out))
