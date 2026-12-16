"""klayo-ultra: universal, data-driven motion engine for Brand 2 (klayo). Style preset: Brand Kit/styles/klayo-ultra.json.
Brand rules: Brand Kit/klayo-brand-kit.md (zero price, no '100% Pure', no medical claims, no (R) symbol).

Nothing here uses hardcoded timestamps. Everything is derived from:
  - transcript beats   (cuts.json words -> 1..3-word kinetic beats, sentence ends / pauses split them)
  - audio transients   (onset peaks of the speech track, mapped onto the output timeline -> camera shake + SFX hits)
  - shot tags          (project.json "ku": {"shots": [{"word": "w12" | "os": 3.1, "tag": "hud"}]} and asset filenames:
                        product/stick/klayo -> hud, katori/spoon/mess -> windows, bts -> windows, sticker-* -> scrapbook)
and writes plan["ku"], which editor/remotion/KlayoUltra.tsx renders (Edit.tsx hands over when plan.ku exists).

Hooks into the shared pipeline (small, additive): plan.build() calls augment(); audio.build() calls after_video() (warm D2C grade
before the matte, subject bands after it) and audio.build_sfx() calls sfx() (layered SFX) when plan.ku exists.

CLI helpers (faceless / scrapbook projects):
  python editor/klayo_ultra.py tts --project N --text-file script.txt [--voice en-US-AndrewMultilingualNeural]  -> Assets/voiceover.mp3
  python editor/klayo_ultra.py sticker --in photo.jpg --out "Raw Footage/Project N/Assets/sticker-name.png"   -> big-head cut-out sticker
  python editor/klayo_ultra.py check --project N                                                                -> compliance + motion audit
"""
import argparse, math, re
from common import *

STYLE_FILE = KITS / "styles" / "klayo-ultra.json"

# ---------------- compliance (LOCKED brand guardrails) ----------------
PRICE_RE = re.compile(r"(₹|[$€£]\s*\d|\d{1,3}(?:,\d{2,3})+|\brs\.?\s*\d|\bbucks?\b|\bdollars?\b|\bpaise\b|\binr\b|\brupees?\b|\brupaye\b|\bprice\b|\bmrp\b|\bkeemat\b|\bkimat\b|\bcost(s|ing)?\b|\bdaam\b|"
                      r"\b(20|49|99|149|199|249|299|349|399|499)\b(?!\s*%)(?!\s*-?\s*min)(?!\s*g\b))", re.I)
BANNED_RE = re.compile(r"(100\s*%\s*pure|®|\(r\)|\bcures?\b|\bcured\b|\btreats?\b|\bheals?\b|\bacne[- ]?free\b|\bremoves? acne\b|\bclinically\b|"
                       r"\bdermatologist[- ]approved\b|\bguarantee[sd]?\b|\bmedical\b|\bmiracle\b|\bpermanent(ly)?\b)", re.I)


def violations(text):
    """list of (kind, match) for one on-screen / spoken string"""
    out = []
    for m in PRICE_RE.finditer(text or ""): out.append(("PRICE", m.group(0)))
    for m in BANNED_RE.finditer(text or ""): out.append(("CLAIM", m.group(0)))
    return out


NUM_OK = re.compile(r"^(?:[1-4]|[1-4][-–][1-4]|\d{1,2}-?min|40g|0%|day|\d{1,2})$", re.I)     # option numbers, 5-MIN, 40G, 0 %, DAY 1


def safe_word(w):
    """a caption token is dropped when it could read as a price (currency sign, thousands, any 3+ digit number) and is not allow-listed"""
    t = (w or "").strip()
    if re.search(r"[₹$€£]", t) or violations(t): return ""
    if re.search(r"\d", t) and not NUM_OK.match(re.sub(r"[^\w%–-]", "", t)): return ""
    return t


def clean(text):
    """text safe for the screen: drops price figures / banned words (used on every string the engine writes)"""
    t = PRICE_RE.sub("", text or ""); t = BANNED_RE.sub("", t)
    return re.sub(r"\s{2,}", " ", t).strip(" ·-")


def load_style():
    return json.loads(STYLE_FILE.read_text())


# ---------------- audio transients ----------------
def speech_mono(p, sr=8000):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p.speech), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32), sr


def transients(p, cj, st):
    """onset peaks (energy rise of 20 ms frames, top ~25 %), mapped through the kept segments onto the output timeline"""
    import numpy as np
    try:
        x, sr = speech_mono(p)
    except Exception:
        return []
    if len(x) < sr: return []
    hop = int(sr * 0.02); n = len(x) // hop
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    le = np.log(e); flux = np.maximum(0, np.diff(le, prepend=le[0]))
    thr = np.percentile(flux, 92); out, last = [], -9
    for i in np.argsort(-flux):
        if flux[i] < thr: break
        t = i * 0.02
        seg = next((s for s in cj["segments"] if s["src_s"] <= t < s["src_e"]), None)
        if not seg: continue
        ot = round(seg["out_s"] + t - seg["src_s"], 3)
        if all(abs(ot - o["t"]) >= st["timing"]["transient_min_gap_s"] for o in out):
            out.append({"t": ot, "s": float(round(min(1.0, flux[i] / (flux.max() + 1e-9) * 1.6), 3))})
    return sorted(out, key=lambda o: o["t"])


def speech_onset(p, t0, t1, sr=8000):
    """first sample above the voice floor between t0..t1 of the speech file (frame-1 hook: cut the dead air exactly at the waveform start)"""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, t0):.3f}", "-t", f"{max(0.05, t1 - t0):.3f}", "-i", str(p.speech), "-ac", "1", "-ar", str(sr),
                          "-f", "f32le", "-"], capture_output=True).stdout
    x = np.abs(np.frombuffer(raw, np.float32))
    if not len(x): return t0
    hop = int(sr * 0.005); n = len(x) // hop
    if n < 2: return t0
    e = x[:n * hop].reshape(n, hop).max(axis=1); thr = max(0.02, e.max() * 0.12)
    k = int(np.argmax(e > thr)); return round(t0 + k * 0.005, 3)


# ---------------- beats (kinetic typography) ----------------
LOOKS = ["sans", "script", "sans", "blue", "stack"]


def beats(words, st):
    T = st["timing"]; out, cur = [], []
    for w in words:
        brk = cur and (len(cur) >= T["beat_max_words"] or cur[-1].get("sentence_end") or w["os"] - cur[-1]["oe"] > T["beat_split_pause_s"]
                       or (w["hl"] and len(cur) >= 2) or cur[-1]["hl"] and len(cur) >= 2)
        if brk: out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    res = []
    for k, g in enumerate(out):
        nxt = out[k + 1][0]["os"] if k + 1 < len(out) else g[-1]["oe"] + 0.5
        txt = [safe_word(clean(x["text"])) for x in g]
        if not any(txt): continue
        hl = any(x["hl"] for x in g); look = LOOKS[k % len(LOOKS)] if hl else ("sans" if k % 3 else "stack")
        res.append({"os": g[0]["os"], "oe": round(min(nxt, max(g[0]["os"] + T["beat_min_s"], g[-1]["oe"] + 0.35)), 3),
                    "words": [{"t": t.upper() if look != "script" or not x["hl"] else t, "os": x["os"], "hl": bool(x["hl"])} for t, x in zip(txt, g) if t],
                    "look": look, "bar": ("#D90429" if k % 2 else "#FF6B2B") if hl else None})
    return res


# ---------------- shot tags -> segments ----------------
TAG_WORDS = {"hud": ("product", "stick", "klayo", "packshot", "macro", "render"), "windows": ("katori", "spoon", "mess", "bts", "behind", "process", "broll"),
             "scrapbook": ("sticker", "person", "face", "photo")}


def asset_tags(p):
    out = []
    for f in sorted(p.assets_dir.glob("*")) if p.assets_dir.exists() else []:
        if f.suffix.lower() not in IMAGE_EXT | VIDEO_EXT or f.stem.lower() in ("logo",) or f.stem.lower().startswith(("music", "voiceover")): continue
        s = f.stem.lower(); tag = "scrapbook" if s.startswith(("sticker", "cutout-person")) else next((k for k, v in TAG_WORDS.items() if any(x in s for x in v)), "windows")
        out.append({"file": f.name, "tag": tag, "video": f.suffix.lower() in VIDEO_EXT, "cutout": f.suffix.lower() == ".png" and s.startswith(("cutout", "sticker", "product", "klayo"))})
    return out


def word_time(words, ref):
    if ref is None: return None
    if isinstance(ref, (int, float)): return float(ref)
    m = re.fullmatch(r"w(\d+)", str(ref)); i = int(m.group(1)) if m else None
    w = next((x for x in words if (x["i"] == i if i is not None else norm(x["text"]) == norm(str(ref)))), None)
    return w["os"] if w else None


def segments(words, D, st, cfg, assets, cut_times):
    """[0, hook_s] = hook (depth). Then owner/editor shot tags, else a rotation driven by what the project has:
    depth (speaker) <-> hud (product asset) <-> windows (B-roll) <-> scrapbook (stickers / faceless) <-> poll (if asked)."""
    T = st["timing"]; hook = min(T["hook_s"], D)
    pins = []
    for s in cfg.get("shots", []):
        t = word_time(words, s.get("word", s.get("os")))
        if t is not None and hook - 0.3 <= t < D: pins.append({"t": max(hook, t), "tag": s["tag"], "dur": s.get("dur"), "files": s.get("files")})
    have = {a["tag"] for a in assets}
    faceless = cfg.get("faceless", False)
    rot = (["scrapbook", "windows", "scrapbook", "hud"] if faceless else ["depth", "hud" if "hud" in have else "windows", "depth", "windows" if "windows" in have else "scrapbook"])
    rot = [r for r in rot if r != "hud" or "hud" in have] or ["depth"]
    if cfg.get("poll") and not any(p_["tag"] == "poll" for p_ in pins):
        tp = word_time(words, cfg["poll"].get("word")) if isinstance(cfg["poll"], dict) else None
        pins.append({"t": tp if tp is not None else max(hook, D * 0.55), "tag": "poll", "dur": (cfg["poll"].get("dur") if isinstance(cfg["poll"], dict) else None) or 4.2})
    pins.sort(key=lambda x: x["t"])
    # boundaries: snap to sentence ends / pauses (never mid-word), length within segment_s
    gaps = [round((a["oe"] + b["os"]) / 2, 3) for a, b in zip(words, words[1:]) if b["os"] - a["oe"] > 0.08] + list(cut_times)
    def snap(t):
        c = [g for g in gaps if abs(g - t) < 0.7]; return min(c, key=lambda g: abs(g - t)) if c else t
    segs = [{"os": 0.0, "oe": round(hook, 3), "mode": "faceless-hook" if faceless else "depth", "hook": True}]
    t, k = hook, (0 if faceless else 1)          # the hook is already a depth shot: the rotation starts with the next look
    pi = 0
    while t < D - 0.4:
        if pi < len(pins) and pins[pi]["t"] - t < T["segment_s"][0]:
            pn = pins[pi]; pi += 1
            a = max(t, pn["t"]); e = min(D, snap(a + (pn["dur"] or T["segment_s"][1])))
            if a - t > 0.5: segs.append({"os": round(t, 3), "oe": round(a, 3), "mode": rot[k % len(rot)]}); k += 1
            segs.append({"os": round(a, 3), "oe": round(max(e, a + 1.2), 3), "mode": pn["tag"], "files": pn.get("files")}); t = segs[-1]["oe"]; continue
        L = T["segment_s"][0] + (T["segment_s"][1] - T["segment_s"][0]) * (0.5 + 0.5 * math.sin(k * 2.3))
        e = snap(t + L)
        if pi < len(pins):
            e = min(e, pins[pi]["t"])
            if pins[pi]["t"] - e < T["segment_s"][0] * 0.8: e = pins[pi]["t"]     # never leave a sliver before a pinned shot
        if D - e < T["segment_s"][0] * 0.8: e = D
        segs.append({"os": round(t, 3), "oe": round(max(e, t + 0.8), 3), "mode": rot[k % len(rot)]}); t = segs[-1]["oe"]; k += 1
    segs[-1]["oe"] = round(D, 3)
    # assets per segment (rotate through the pool of the right tag)
    pool = {g: [a for a in assets if a["tag"] == g] for g in ("hud", "windows", "scrapbook")}
    ix = {g: 0 for g in pool}
    words_bg = [clean(x) for x in (cfg.get("bg_words") or st["bg_words"])]
    for n, s in enumerate(segs):
        g = {"depth": None, "hud": "hud", "windows": "windows", "scrapbook": "scrapbook", "faceless-hook": "scrapbook", "poll": None}.get(s["mode"])
        if g == "windows" and not pool["windows"] and faceless: g = "scrapbook"          # faceless: stickers fill the windows too
        if s.get("files"): s["assets"] = [{"file": f, "video": Path(f).suffix.lower() in VIDEO_EXT} for f in s.pop("files")]
        elif g and pool[g]:
            take = 3 if g == "windows" else (2 if g == "scrapbook" else 1)
            s["assets"] = [pool[g][(ix[g] + j) % len(pool[g])] for j in range(min(take, len(pool[g])))]; ix[g] += take
        else:
            s.pop("files", None); s["assets"] = []
        s["bg_word"] = words_bg[n % len(words_bg)]
        s["tex"] = st["textures"][n % len(st["textures"])]
        s["id"] = f"K{n + 1}"
    return segs


def transitions(segs, cut_times, st):
    """a transition on every segment boundary, a lighter one on jump cuts inside a segment (cycled, so no two in a row repeat)"""
    kinds = st["transitions"]; out = []
    for k, s in enumerate(segs[1:]):
        out.append({"t": s["os"], "type": kinds[k % len(kinds)], "dir": 1 if k % 2 else -1, "major": True})
    for k, c in enumerate(cut_times):
        if all(abs(c - o["t"]) > 0.5 for o in out): out.append({"t": round(c, 3), "type": ("whip-zoom", "spring-match", "whip-pan")[k % 3], "dir": -1 if k % 2 else 1, "major": False})
    return sorted(out, key=lambda o: o["t"])


def micro(D, events, st):
    """Zero-Boredom Law: between any two visual events never more than max_static_s. Fill gaps with micro-motion events
    (push / parallax nudge / sticker wiggle / light sweep) spaced inside micro_motion_s."""
    T = st["timing"]; lo, hi = T["micro_motion_s"]; mx = T["max_static_s"]
    ts = sorted(set([0.0, D] + [round(e, 3) for e in events if 0 <= e <= D])); out = []
    kinds = ["push", "nudge", "sweep", "tilt"]
    for a, b in zip(ts, ts[1:]):
        g = b - a
        if g <= mx: continue
        n = max(1, math.ceil(g / ((lo + hi) / 2)) - 1)
        for j in range(1, n + 1): out.append({"t": round(a + g * j / (n + 1), 3), "kind": kinds[(len(out)) % len(kinds)]})
    return out


def max_gap(D, ts):
    ts = sorted(set([0.0, D] + [t for t in ts if 0 <= t <= D])); return round(max((b - a for a, b in zip(ts, ts[1:])), default=0), 3)


# ---------------- main entry: called by plan.build() ----------------
def augment(p, plan, style, cj):
    st = {**load_style(), **style}
    cfg = {**(p.cfg.get("ku") or {}), **(p.overrides().get("ku") or {})}
    words = plan["words"]; D = plan["duration"]
    assets = asset_tags(p)
    T = st["timing"]
    # frame-1 impact: dead air before the first word is cut by cutlist; report the residual lead (waveform start vs frame 0)
    lead = 0.0
    if cj["segments"]:
        s0 = cj["segments"][0]; on = speech_onset(p, s0["src_s"], s0["src_s"] + 0.8); lead = round(max(0.0, on - s0["src_s"]), 3)
    tr_ = transients(p, cj, st)
    bts = beats(words, st)
    cut_times = [x["out_s"] for x in cj["segments"][1:]] if not p.cfg.get("voiceover") else [s["os"] for s in (p.j("visuals.json") or [])[1:]]
    segs = segments(words, D, st, cfg, assets, cut_times)
    trs = transitions(segs, cut_times, st)
    hlw = [w["os"] for w in words if w["hl"]]
    shakes, last = [], -9
    for o in tr_:                                    # micro camera-shake on vocal emphasis: a transient on/near a highlighted word or beat start
        near = any(abs(o["t"] - h) < 0.12 for h in hlw) or any(abs(o["t"] - b["os"]) < 0.06 for b in bts)
        if near and o["t"] - last >= T["shake_min_gap_s"] and o["t"] > 0.3: shakes.append({"t": o["t"], "amp": round(6 + 10 * o["s"], 1)}); last = o["t"]
    events = [b["os"] for b in bts] + [t["t"] for t in trs] + [s["t"] for s in shakes] + [s["os"] for s in segs]
    mic = micro(D, events, st)
    hook_word = clean(cfg.get("hook_word") or next((w["text"].upper() for w in words if w["hl"] and w["os"] < T["hook_s"]), None) or st["bg_words"][0])
    segs[0]["bg_word"] = hook_word
    poll = None
    if cfg.get("poll") or any(s["mode"] == "poll" for s in segs):
        pc = {**st["poll"], **(cfg["poll"] if isinstance(cfg.get("poll"), dict) else {})}
        poll = {"title": clean(pc["title"]), "tab": clean(pc["tab"]), "url": pc["url"], "options": [clean(o) for o in pc["options"]][:4]}
    endc = {**st["endcard"], **(cfg.get("endcard") or {})}
    E = float(cfg.get("endcard_s", T["endcard_s"]))
    end = {"os": round(D, 3), "oe": round(D + E, 3), "cta": [clean(c) for c in endc["cta"]], "wordmark": clean(endc["wordmark"]), "sub": clean(endc["sub"])}
    hud_rows = [clean(r) for r in (cfg.get("hud_rows") or st["hud"]["rows"])]
    ku = {"v": 1, "pal": st["palette"], "fonts": st["fonts"], "timing": T, "parallax": st["parallax"], "sticker": st["sticker"],
          "hook": {"os": 0.0, "oe": segs[0]["oe"], "word": hook_word, "punch": T["hook_punch"], "glint_t": 0.12, "cards": [clean(c) for c in st["front_cards"]],
                   "cutout": next((a["file"] for a in assets if a["cutout"]), None)},
          "segs": segs, "beats": bts, "trans": trs, "shakes": shakes, "micro": mic, "transients": tr_[:400],
          "hud": {"rows": hud_rows, "stamp": clean(st["hud"]["stamp"])}, "poll": poll, "end": end,
          "bands": [], "person": False, "faceless": bool(cfg.get("faceless")), "lead_s": lead,     # bands / person: filled by after_video() once the matte exists
          "max_gap_s": max_gap(D, events + [m["t"] for m in mic]), "cut_times": cut_times}
    plan["ku"] = ku
    plan["duration"] = round(D + E, 3)              # end card plays after the cut voice; music runs under it
    plan["speech_duration"] = D
    plan["captions_off"] = True                       # kinetic beats replace the generic captions
    plan["behind"] = not cfg.get("faceless", False)   # speaker cut-out (matte.py) for the 3-plane depth layers
    if plan["behind"] and (p.work / "person.webm").exists():   # a re-plan keeps the existing matte (audio.build refreshes both)
        ku["person"] = True; ku["bands"] = bands(p, plan)
    # compliance scan over EVERYTHING that will be shown or heard
    spoken = " ".join(w["w"] for w in words); shown = json.dumps({k: ku[k] for k in ("hook", "segs", "beats", "hud", "poll", "end")}, ensure_ascii=False)
    for kind, m in violations(spoken): plan["warnings"].append({"t": 0, "msg": f"klayo {kind} rule: spoken '{m}' (cut it or re-record; never on screen)"})
    for kind, m in violations(shown): plan["warnings"].append({"t": 0, "msg": f"klayo {kind} rule: on-screen '{m}' BLOCKED"})
    if lead > T["lead_trim_max_s"]: plan["warnings"].append({"t": 0, "msg": f"klayo hook: speech starts {lead:.2f}s after frame 1 (dead air); tighten cuts pad_before_s"})
    return plan


# ---------------- after the picture exists (called by audio.build) ----------------
def grade(p, st=None):
    """warm D2C grade on the base picture, in place (orange / lilac / sandstone pop, skin kept natural). Runs before the matte."""
    st = st or load_style(); src = p.work / "cut_aroll.mp4"; tmp = p.work / "cut_aroll_graded.mp4"
    if not src.exists(): return
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", st["grade"], "-c:v", "libx264", "-preset", "veryfast", "-crf", 16, "-g", 15, "-bf", 0,
         "-pix_fmt", "yuv420p", "-an", tmp])
    tmp.replace(src)


def bands(p, plan):
    """subject boxes from the matte (every 0.5 s): kinetic text goes to the band that does not cover the face"""
    pv = p.work / "person.webm"
    if not pv.exists(): return []
    import numpy as np
    W, H = 108, 192
    raw = subprocess.run(["ffmpeg", "-v", "error", "-c:v", "libvpx-vp9", "-i", str(pv), "-vf", f"fps=2,scale={W}:{H},format=rgba", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8)
    if not len(a): return []
    a = a[: len(a) // (W * H * 4) * W * H * 4].reshape(-1, H, W, 4)[..., 3]; out = []
    for i, fr in enumerate(a):
        rows = np.where((fr > 128).sum(axis=1) > W * 0.04)[0]
        top = rows.min() / H if len(rows) else 1.0
        face_bottom = min(1.0, top + 0.22) if len(rows) else 0.0              # head ~ top 22 % of the person's height band
        y = 68 if face_bottom <= 0.62 else (76 if face_bottom <= 0.70 else 24)   # under the chin; lower; only then the top band
        out.append({"os": round(i * 0.5, 2), "oe": round(i * 0.5 + 0.5, 2), "top": round(float(top), 3), "y": y})
    return out


def after_video(p, stage):
    plan = p.j("plan.json")
    if not plan or not plan.get("ku"): return
    if stage == "picture" and p.cfg.get("ku", {}).get("grade", True) is not False: grade(p)
    if stage == "matte":
        plan["ku"]["bands"] = bands(p, plan); plan["ku"]["person"] = (p.work / "person.webm").exists(); p.save("plan.json", plan)


# ---------------- layered SFX (called by audio.build_sfx) ----------------
def _env(n, a, d):
    import numpy as np
    t = np.arange(n); return np.minimum(1, t / max(1, a)) * np.exp(-t / max(1, d))


def s_click(sr):
    import numpy as np
    n = int(sr * 0.05); rng = np.random.default_rng(3)
    x = rng.standard_normal(n) * _env(n, 4, sr * 0.004) + 0.6 * np.sin(2 * np.pi * 2400 * np.arange(n) / sr) * _env(n, 2, sr * 0.006)
    return x / np.abs(x).max()


def s_pop(sr):
    import numpy as np
    n = int(sr * 0.11); t = np.arange(n) / sr
    return np.sin(2 * np.pi * (520 + 900 * np.exp(-t * 45)) * t) * np.exp(-t * 38)


def s_thud(sr):
    import numpy as np
    n = int(sr * 0.5); t = np.arange(n) / sr; f = 35 + 45 * np.exp(-t * 14)
    x = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 7.5); x[: int(sr * 0.004)] *= np.linspace(0, 1, int(sr * 0.004))
    return x / np.abs(x).max()


def s_riser(sr, dur=0.9):
    import numpy as np
    n = int(sr * dur); t = np.arange(n) / sr; rng = np.random.default_rng(7)
    f = 200 + 1800 * (t / dur) ** 2; tone = np.sin(2 * np.pi * np.cumsum(f) / sr)
    nz = rng.standard_normal(n); y = np.zeros(n); acc = 0.0
    for i in range(n):
        acc += (0.02 + 0.5 * (i / n) ** 2) * (nz[i] - acc); y[i] = acc
    x = (0.5 * tone + 0.8 * y / (np.abs(y).max() + 1e-9)) * (t / dur) ** 2
    return x / (np.abs(x).max() + 1e-9)


def s_shimmer(sr):
    import numpy as np
    n = int(sr * 0.5); t = np.arange(n) / sr
    x = sum(np.sin(2 * np.pi * f * t + k) for k, f in enumerate((3520, 4186, 5274, 6272))) * np.exp(-t * 7)
    return x / np.abs(x).max()


def sfx(p, plan, sr=48000):
    """frame-accurate SFX list for plan.ku -> float buffer. whoosh = whips, click = UI cards / sticky notes / poll options,
    pop = highlighted beats, riser into the hook-out + end card, sub-bass thud = stamp slams (bg word, HUD stamp, end card), shimmer = glint."""
    import numpy as np
    from audio import whoosh
    ku = plan["ku"]; D = plan["duration"]; buf = np.zeros(int(D * sr) + sr)
    ev = [(0.0, "thud", 0.9), (ku["hook"]["glint_t"], "shimmer", 0.45)]
    for t in ku["trans"]: ev.append((t["t"] - 0.14, "whoosh", 0.75 if t["major"] else 0.5))
    for s in ku["segs"][1:]:
        if s["mode"] in ("depth", "faceless-hook"): ev.append((s["os"] + 0.05, "thud", 0.5))
        if s["mode"] == "hud": ev += [(s["os"] + 0.35 + 0.28 * k, "click", 0.55) for k in range(len(ku["hud"]["rows"]))] + [(s["os"] + 0.35 + 0.28 * len(ku["hud"]["rows"]), "thud", 0.7)]
        if s["mode"] == "windows": ev += [(s["os"] + 0.12 + 0.18 * k, "click", 0.5) for k in range(max(1, len(s.get("assets", []))))]
        if s["mode"] == "scrapbook": ev += [(s["os"] + 0.2 + 0.3 * k, "pop", 0.5) for k in range(max(1, len(s.get("assets", []))))]
        if s["mode"] == "poll" and ku.get("poll"): ev += [(s["os"] + 0.35 + 0.22 * k, "click", 0.65) for k in range(len(ku["poll"]["options"]))]
    hook_out = ku["segs"][0]["oe"]
    if hook_out > 1.0: ev.append((hook_out - 0.85, "riser", 0.4))
    for b in ku["beats"]:
        if b["bar"]: ev.append((b["os"], "pop", 0.45))
    ev += [(ku["end"]["os"] - 0.9, "riser", 0.5), (ku["end"]["os"], "thud", 0.85), (ku["end"]["os"] + 0.75, "click", 0.8), (ku["end"]["os"] + 0.8, "pop", 0.6)]
    bank = {"click": s_click(sr), "pop": s_pop(sr), "thud": s_thud(sr), "riser": s_riser(sr), "shimmer": s_shimmer(sr)}
    used = {}
    for k, (t, kind, g) in enumerate(sorted(ev)):
        if t < 0 or t >= D: continue
        if any(abs(t - u) < 0.09 for u in used.get(kind, [])): continue
        snd = whoosh(sr, dur=0.34, seed=k + 1) if kind == "whoosh" else bank[kind]
        i = int(t * sr); seg = snd[: len(buf) - i] * g; buf[i:i + len(seg)] += seg; used.setdefault(kind, []).append(t)
    return buf[: int(D * sr)], sum(len(v) for v in used.values())


# ---------------- faceless helpers ----------------
def tts(p, text, voice=None, rate=None, out_name="voiceover.mp3"):
    """witty third-person AI storyteller voice (edge-tts) -> Assets/voiceover.mp3, and project.json {"voiceover": ...} is set"""
    st = load_style(); voice = voice or st["tts"]["voices"][0]; rate = rate or st["tts"]["rate"]
    bad = violations(text)
    if bad: sys.exit(f"script blocked by klayo rules: {bad}")
    import asyncio, os
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    if ca and Path(ca).exists():                     # edge-tts pins certifi's bundle: honour a re-terminating proxy's CA (cloud sessions)
        import certifi; certifi.where = lambda: ca
    import edge_tts
    p.assets_dir.mkdir(parents=True, exist_ok=True); out = p.assets_dir / out_name
    try:
        asyncio.run(edge_tts.Communicate(text, voice, rate=rate, proxy=os.environ.get("HTTPS_PROXY") or None).save(str(out)))
    except Exception:
        out.unlink(missing_ok=True); raise
    pj = p.raw / "project.json"; cfg = json.loads(pj.read_text()) if pj.exists() else {}
    cfg["voiceover"] = out_name; pj.write_text(json.dumps(cfg, ensure_ascii=False, indent=1)); return out


def sticker(src, dst, head_scale=None, border=None):
    """person photo -> transparent sticker: matte (MediaPipe selfie segmenter), head enlarged head_scale x (big-head look),
    white border, soft drop shadow left to the composition. Head = top part of the person mask (face detector not required)."""
    import numpy as np, cv2, mediapipe as mp
    from mediapipe.tasks import python as mpp
    from mediapipe.tasks.python import vision
    st = load_style()["sticker"]; hs = head_scale or st["head_scale"]; bd = border or st["border_px"]
    img = cv2.imread(str(src), cv2.IMREAD_COLOR); H, W = img.shape[:2]
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(base_options=mpp.BaseOptions(model_asset_path=str(TOOLS / "models" / "selfie_segmenter.tflite")),
                                                                                  output_confidence_masks=True))
    m = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(img, cv2.COLOR_BGR2RGB))).confidence_masks[0].numpy_view().reshape(H, W)
    a = (np.clip((m - 0.45) / 0.3, 0, 1) * 255).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats((a > 128).astype(np.uint8))      # keep the main person only (no stray blobs)
    if n > 1: a[lab != 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))] = 0
    ys, xs = np.where(a > 128)
    if not len(ys): sys.exit("no person found in the photo")
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); ph = y1 - y0
    rgba = np.dstack([img, a])
    hy1 = int(y0 + ph * 0.27)                                                    # head + neck band
    cols = np.where((a[y0:hy1] > 128).any(axis=0))[0]; hx0, hx1 = cols.min(), cols.max()
    head = rgba[y0:hy1, hx0:hx1 + 1].copy(); hh = head.shape[0]
    ramp = np.clip((hh - np.arange(hh)) / (hh * 0.35), 0, 1) ** 1.5               # feather the neck so the big head melts into the body
    head[..., 3] = (head[..., 3] * ramp[:, None]).astype(np.uint8)
    big = cv2.resize(head, None, fx=hs, fy=hs, interpolation=cv2.INTER_CUBIC)
    pad = int(max(big.shape[:2]) * 0.5) + bd * 2
    canvas = np.zeros((H + pad * 2, W + pad * 2, 4), np.uint8); canvas[pad:pad + H, pad:pad + W] = rgba
    cy = pad + hy1 - big.shape[0] + int(big.shape[0] * 0.06); cx = pad + (hx0 + hx1) // 2 - big.shape[1] // 2
    reg = canvas[cy:cy + big.shape[0], cx:cx + big.shape[1]]; al = big[..., 3:4] / 255.0
    reg[...] = (big * al + reg * (1 - al)).astype(np.uint8); reg[..., 3] = np.maximum(reg[..., 3], big[..., 3])
    alpha = canvas[..., 3]; k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (bd * 2 + 1, bd * 2 + 1))
    ring = cv2.dilate((alpha > 100).astype(np.uint8) * 255, k)
    out = np.zeros_like(canvas); out[..., :3] = 255; out[..., 3] = ring
    al = alpha[..., None] / 255.0; out[..., :3] = (canvas[..., :3] * al + 255 * (1 - al)).astype(np.uint8)
    ys, xs = np.where(ring > 0); out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    cv2.imwrite(str(dst), out); return dst


def stills(p, times, scale=0.5):
    """cheap visual check: single Remotion frames of the klayo-ultra plan (no video render) + a contact sheet work/ku_sheet.png"""
    import remotion_render as R
    plan = p.j("plan.json"); pub = R.prepare_public(p); props = p.work / "props_still.json"; props.write_text(json.dumps({"plan": plan}, ensure_ascii=False))
    outs = []
    for t in times:
        png = p.work / f"ku_{t:06.2f}.png"
        cmd = ["npx", "remotion", "still", R.REMOTION / "index.tsx", "KlayoEdit", png, f"--props={props}", f"--public-dir={pub}", f"--frame={int(round(t * 30))}",
               f"--scale={scale}", "--log=error", "--overwrite"] + ([f"--browser-executable={CHROME}"] if CHROME else [])
        r = subprocess.run([str(c) for c in cmd], cwd=R.KIT, capture_output=True, text=True)
        if r.returncode: sys.exit(r.stderr[-2000:])
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", png, "-vf", f"drawtext=text='{t:.2f}s':x=12:y=12:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.6", png.with_suffix(".lab.png")])
        outs.append(png.with_suffix(".lab.png"))
    cols = 4; rows = (len(outs) + cols - 1) // cols
    inp = sum((["-i", str(o)] for o in outs), [])
    fc = "".join(f"[{i}]scale=270:480[s{i}];" for i in range(len(outs))) + "".join(f"[s{i}]" for i in range(len(outs))) + \
         f"xstack=inputs={len(outs)}:layout=" + "|".join(f"{(i % cols) * 270}_{(i // cols) * 480}" for i in range(len(outs))) + ":fill=black"
    if len(outs) > 1: run(["ffmpeg", "-y", "-loglevel", "error", *inp, "-filter_complex", fc, p.work / "ku_sheet.png"])
    return outs


def check(p):
    """compliance + motion audit of the current plan (run before showing the owner anything)"""
    plan = p.j("plan.json"); ku = plan.get("ku") if plan else None
    if not ku: sys.exit("no klayo-ultra plan: set project.json caption_style 'klayo-ultra' and run edit.py plan")
    shown = json.dumps({k: ku[k] for k in ("hook", "segs", "beats", "hud", "poll", "end")}, ensure_ascii=False)
    rep = {"on_screen_violations": violations(shown), "spoken_violations": violations(" ".join(w["w"] for w in plan["words"])),
           "max_static_gap_s": ku["max_gap_s"], "limit_s": ku["timing"]["max_static_s"], "lead_s": ku["lead_s"],
           "segments": [(s["id"], s["mode"], s["os"], s["oe"]) for s in ku["segs"]], "beats": len(ku["beats"]), "transitions": len(ku["trans"]),
           "shakes": len(ku["shakes"]), "micro": len(ku["micro"])}
    rep["ok"] = not rep["on_screen_violations"] and rep["max_static_gap_s"] <= rep["limit_s"] + 1e-6
    print(json.dumps(rep, ensure_ascii=False, indent=1)); return rep


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("cmd", choices=["tts", "sticker", "check", "stills"]); ap.add_argument("--project", default="1"); ap.add_argument("--t", default="0.1,1.5,3.5,6")
    ap.add_argument("--raw"); ap.add_argument("--out"); ap.add_argument("--text-file"); ap.add_argument("--voice"); ap.add_argument("--rate")
    ap.add_argument("--in", dest="inp")
    a = ap.parse_args()
    if a.cmd == "sticker": print(sticker(a.inp, a.out))
    else:
        pr = Project(a.project, a.raw, a.out)
        if a.cmd == "tts": print(tts(pr, Path(a.text_file).read_text(), a.voice, a.rate))
        elif a.cmd == "stills": print(*stills(pr, [float(x) for x in a.t.split(",")]), sep="\n")
        else: check(pr)
