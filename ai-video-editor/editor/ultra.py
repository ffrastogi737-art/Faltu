"""srk-ultra motion engine (style Brand Kit/styles/srk-ultra.json, any project whose style has an "ultra" block).
Nothing here is a hard-coded timestamp: every event is derived from the transcript (word times + keyword rules), the picture track
(visuals.json shots) and the voice's own transients (onsets measured on work/voice.wav).

attach(p, plan, U, cfgv)  (called by plan.py)  : style block -> plan["ultra"], end card length, keyword-driven HUD modules, bg-word timeline
enrich(p)                 (called by audio.py after the picture + voice exist): per-shot treatment (depth / window), camera beats
                          (cuts -> whips, vocal transients + key words -> micro punches, drift fill so no frame is static > max_static_s),
                          stamp slams, SFX cue list, jewellery cut-outs for the floating front cards.
Project overrides: project.json / overrides.json {"ultra": {...}} is merged over the style block (e.g. "modules": [...], "hook": {...})."""
import re
from common import *

nz = lambda s: re.sub(r"[^\w%₹]", "", str(s).lower())
SECONDARY = ("xray", "highlight", "callout", "bigword")
KIT_SFX = ROOT / "Brand Kit" / "sfx"            # 17 short sounds from the Square Explainer kit (kit-made / Earshot, MIT): see Brand Kit/sfx/LICENSE.md


def _find(words, phrase, after=-1.0):
    """first word index whose text (alone, or joined with the next 1-2 words) equals the phrase, spoken after `after`"""
    target = nz(phrase.replace(" ", ""))
    for k, w in enumerate(words):
        if w["os"] <= after: continue
        acc = ""
        for j in range(k, min(k + 3, len(words))):
            acc += nz(words[j]["text"])
            if acc == target: return k
            if not target.startswith(acc): break
    return None


def attach(p, plan, U, cfgv):
    U = json.loads(json.dumps(U)); U.update(cfgv("ultra", {}) or {})
    exp = cfgv("experiment") or U.get("experiment")                          # experiment preset (Brand Kit/styles/srk-ultra.json "experiments")
    U["exp"] = {**(U.get("experiments", {}).get("baseline", {})), **(U.get("experiments", {}).get(exp, {}) if exp else {})}; U["exp_name"] = exp or "baseline"
    for k in ("cadence_s", "whip_frames", "drift_every_s"):
        if k in U["exp"]: U[k] = U["exp"][k]
    if "punch" in U["exp"]: U["hook"]["punch"] = U["exp"]["punch"]
    words = plan["words"]; D = plan["duration"]
    plan["ultra"] = U; plan["cut_dur"] = D; plan["behind"] = True
    ec = U.get("endcard") or {}
    if ec: plan["duration"] = round(D + ec.get("dur", 2.6), 3); plan["scenes"][-1]["oe"] = plan["duration"]
    plan["extras"] = [e for e in plan["extras"] if e.get("type") != "badge"]
    plan["phrases"] = punch_phrases(words, plan["kit"]["captions"])          # generic badges are replaced by the HUD modules
    # keyword-driven HUD modules: each fires on its first matching spoken phrase, never overlapping the previous one
    mods, last_end = [], U.get("hook", {}).get("dur", 2.5); found = []
    for m in [m for m in U.get("modules", []) if m["type"] not in SECONDARY]:       # every primary card finds its own word, then they are laid in time order
        hit = None
        for ph in m.get("match", []):
            k = _find(words, ph, after=max(last_end, m.get("after", 0)) - 0.01)
            if k is not None and (hit is None or words[k]["os"] < words[hit]["os"]): hit = k
        if hit is not None: found.append((words[hit]["os"], hit, m))
    for os_, hit, m in sorted(found, key=lambda x: x[0]):
        if os_ < last_end: continue
        oe = min(D - 0.05, os_ + m.get("dur", 2.6)); mm = dict(m)
        if m.get("until_end"): oe = D - 0.05                                   # stays to the last frame of the cut (CTA cards)
        if m.get("until_word"):                                                # card stays until this word has been said
            k = _find(words, m["until_word"], after=os_)
            if k is not None: oe = min(D - 0.05, words[k]["oe"] + m.get("until_pad", 0.35))
        if m.get("stamp_word"):                                                # stamp / seal lands ON this spoken word
            k = _find(words, m["stamp_word"], after=os_)
            if k is not None and words[k]["os"] < oe: mm["stamp_at"] = round(words[k]["os"] - os_, 3)
        if oe - os_ < 1.2: continue
        mods.append({**mm, "os": round(os_, 3), "oe": round(oe, 3), "word": words[hit]["i"]}); last_end = oe + 0.4
    # secondary blocks (x-ray punch words, detail highlighter): placed on their own word, never over another module
    for m in [m for m in U.get("modules", []) if m["type"] in SECONDARY]:
        n, last = 0, -9.0
        for ph in m.get("match", []):
            k = -1
            while n < m.get("max", 1):
                k = _find(words, ph, after=words[k]["os"] if k >= 0 else max(U["hook"]["dur"], m.get("after", 0)))
                if k is None: break
                a = words[k]["os"]; b = min(D - 0.05, a + m.get("dur", 0.8))
                if a - last < m.get("min_gap", 4.0) or any(a < x["oe"] + 0.3 and b > x["os"] - 0.3 for x in mods): continue
                mods.append({**m, "os": round(a, 3), "oe": round(b, 3), "word": words[k]["i"], "text": m.get("text") or words[k]["text"].upper()})
                n += 1; last = a
    plan["modules"] = sorted(mods, key=lambda x: x["os"])
    # giant background word timeline (behind the speaker): latest rule match wins
    bgs = [{"t": 0.0, "word": U.get("hook", {}).get("word", ""), "sub": U.get("hook", {}).get("sub", "")}]
    for w in words:
        for r in U.get("bg_rules", []):
            if any(nz(w["text"]) == nz(x.replace(" ", "")) or (len(nz(x)) >= 4 and nz(w["text"]).startswith(nz(x))) for x in r["match"]):
                hold = U.get("bg_min_hold_s", 2.6)                   # a giant word stays at least this long (no flicker between rules)
                if bgs[-1]["word"] != r["word"] and w["os"] - bgs[-1]["t"] >= hold and r["word"] not in [b["word"] for b in bgs[-2:]]:
                    bgs.append({"t": w["os"], "word": r["word"], "sub": r.get("sub", "")})
                break
    plan["bg_words"] = bgs
    return plan


def punch_phrases(words, cap):
    """1-3 word caption beats: break at punctuation, pauses > 0.3 s, max words / chars; a number keeps the word after it (50 SAAL, 22 CARAT)"""
    mx, mc = cap.get("phrase_max_words", 3), cap.get("phrase_max_chars", 18); up = cap.get("uppercase", True)
    groups, cur = [], []
    for w in words:
        if cur:
            num = bool(re.fullmatch(r"[₹\d%,.]+", cur[-1]["text"]))
            full = len(cur) >= mx + (1 if num else 0) or len(" ".join(x["text"] for x in cur + [w])) > mc + (6 if num else 0)
            if not num and (full or cur[-1].get("punct") or w["os"] - cur[-1]["oe"] > 0.3) or (num and full):
                groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    out = []
    for k, g in enumerate(groups):
        nxt = groups[k + 1][0]["os"] if k + 1 < len(groups) else 9e9
        out.append({"os": g[0]["os"], "oe": round(min(nxt, g[-1]["oe"] + 0.35), 3),
                    "words": [{"t": x["text"].upper() if up else x["text"], "os": x["os"], "oe": x["oe"], "hl": x["hl"]} for x in g]})
    return out


def onsets(wav, sr_hop=0.01):
    """vocal transients: positive jumps of the 10 ms RMS envelope (log), peak-picked, >= 0.3 s apart"""
    import numpy as np, wave
    with wave.open(str(wav)) as w:
        sr = w.getframerate(); ch = w.getnchannels(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    hop = int(sr * sr_hop); n = len(x) // hop
    rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-9); lg = 20 * np.log10(rms)
    d = np.maximum(0, np.diff(lg, prepend=lg[0])); d = np.convolve(d, np.ones(3) / 3, "same")
    thr = np.percentile(d[lg > lg.max() - 35], 93) if (lg > lg.max() - 35).any() else 99
    out, last = [], -9
    for i in range(1, n - 1):
        if d[i] >= thr and d[i] >= d[i - 1] and d[i] >= d[i + 1] and lg[i] > lg.max() - 30 and i * sr_hop - last >= 0.3:
            out.append(round(i * sr_hop, 3)); last = i * sr_hop
    lead = next((i * sr_hop for i in range(n) if lg[i] > lg.max() - 30), 0.0)
    return out, round(lead, 3)


def cutouts(p, files):
    """isolated jewellery: product photos shot on black velvet / black bust -> PNG with alpha (gold = saturated warm or bright pixels).
    Cropped to the piece, saved to work/assets/cut_<name>.png (Remotion public dir). Photos without a dark background are skipped."""
    import numpy as np, cv2
    d = p.work / "assets"; d.mkdir(parents=True, exist_ok=True); out = []
    for f in files:
        im = cv2.imread(str(p.assets_dir / f), cv2.IMREAD_COLOR)
        if im is None: continue
        hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
        h, s, v = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
        border = np.concatenate([v[:20].ravel(), v[-20:].ravel(), v[:, :20].ravel(), v[:, -20:].ravel()])
        if np.median(border) > 0.28: continue                                    # bright / busy background: not keyable
        gold = ((h > 12) & (h < 62) & (s > 0.36) & (v > 0.36)).astype(np.float32)
        bright = np.clip((v - 0.62) / 0.2, 0, 1) * (s > 0.12)
        a = np.maximum(gold, bright)
        a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), 1.4)
        n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
        if n < 2: continue
        areas = st[1:, cv2.CC_STAT_AREA]; big = areas.max()
        sig = int((areas > big * 0.15).sum())
        if sig > 4 or (a > 0.5).mean() > 0.3: continue                           # gold everywhere (palace / shop background): not isolated pieces
        keep = np.zeros_like(a); kb = 1 + int(np.argmax(areas)); vb = float(v[lab == kb].mean())
        for k in range(1, n):                     # pieces only: big enough and as bright as the main piece (drops velvet folds, floor reflections)
            if st[k, cv2.CC_STAT_AREA] > big * 0.04 and float(v[lab == k].mean()) >= vb * 0.8: keep[lab == k] = 1
        keep = cv2.GaussianBlur(cv2.dilate(keep, np.ones((9, 9), np.uint8)), (0, 0), 3)
        a = np.clip(a * keep, 0, 1)
        ys, xs = np.where(a > 0.2)
        if len(xs) < 500: continue
        pad = 24; y0, y1, x0, x1 = max(0, ys.min() - pad), min(im.shape[0], ys.max() + pad), max(0, xs.min() - pad), min(im.shape[1], xs.max() + pad)
        rgba = np.dstack([im, (a * 255).astype(np.uint8)])[y0:y1, x0:x1]
        name = f"cut_{Path(f).stem}.png"; cv2.imwrite(str(d / name), rgba)
        out.append({"file": name, "src": f, "w": int(x1 - x0), "h": int(y1 - y0)})
    return out


def gold_focus(path):
    """normalised point (x, y) of the densest gold detail in a jewellery photo / clip frame: where the highlighter loupe lands"""
    import numpy as np, cv2
    if path.suffix.lower() in VIDEO_EXT:
        cap = cv2.VideoCapture(str(path)); ok, im = cap.read(); cap.release()
        if not ok: return [0.5, 0.5]
    else: im = cv2.imread(str(path), cv2.IMREAD_COLOR)
    hsv = cv2.cvtColor(cv2.resize(im, (240, int(240 * im.shape[0] / im.shape[1]))), cv2.COLOR_BGR2HSV).astype(np.float32)
    g = ((hsv[..., 0] * 2 > 12) & (hsv[..., 0] * 2 < 62) & (hsv[..., 1] > 90) & (hsv[..., 2] > 110)).astype(np.float32)
    g = cv2.GaussianBlur(g, (0, 0), 9); g[:int(g.shape[0] * 0.08)] = 0; g[int(g.shape[0] * 0.92):] = 0; g[:, :int(g.shape[1] * 0.1)] = 0; g[:, int(g.shape[1] * 0.9):] = 0
    y, x = np.unravel_index(int(g.argmax()), g.shape)
    return [round(x / g.shape[1], 3), round(y / g.shape[0], 3)]


FACE_MODEL = TOOLS / "models" / "blaze_face_short_range.tflite"


def auto_shots(p, plan, step=0.2):
    """shots for a project whose picture is its own talking footage (no visuals.json): every kept segment is a shot (jump cuts become whips),
    and inside it a stretch of >= 0.7 s with no face (the camera is on the jewellery) becomes a WINDOW shot showing the cut A-roll itself
    (src "@aroll"). project.json "shot_tags": [{"src_s", "src_e", "treat": "window"|"depth"}] (ARoll time) overrides the detector."""
    cj = p.j("cuts.json"); D = plan["cut_dur"]
    calm = (p.cfg.get("ultra") or {}).get("pace") == "calm"     # owner 16 Dec (draft 2 rejected as hyper-chopped): no face-detector windows
    allf = faces(p, [{"os": 0.0, "oe": D, "treat": "depth"}], step); plan["_faces_all"] = allf
    has = lambda t: any(abs(x["t"] - t) < step / 2 + 1e-3 and x.get("w", 0) > 0.05 for x in allf)
    tags = []
    for tg in p.cfg.get("shot_tags", []):
        for g in cj["segments"]:
            a, b = max(tg["src_s"], g["src_s"]), min(tg["src_e"], g["src_e"])
            if b > a: tags.append((g["out_s"] + a - g["src_s"], g["out_s"] + b - g["src_s"], tg["treat"]))
    out = []
    joins = []                                                  # assembled multi-clip lines: every join is a cut (whip) too
    for x in (p.j("assemble.json") or {}).get("joins", []):
        for g in cj["segments"]:
            if g["src_s"] < x < g["src_e"]: joins.append(g["out_s"] + x - g["src_s"])
    segs = []
    for g in cj["segments"]:
        pts = [g["out_s"]] + sorted(j for j in joins if g["out_s"] + 0.3 < j < g["out_e"] - 0.3) + [g["out_e"]]
        segs += [{"out_s": a, "out_e": b} for a, b in zip(pts, pts[1:])]
    for g in segs:
        a, b = g["out_s"], g["out_e"]; t = a; marks = []
        while t < b: marks.append((t, has(t))); t += step
        runs, cur = [], None
        for t, f in marks:
            tg = next((x[2] for x in tags if x[0] <= t < x[1]), None); win = (tg == "window") if tg else (not f and not calm)
            if cur and cur[2] == win: cur[1] = t + step
            else:
                if cur: runs.append(cur)
                cur = [t, t + step, win]
        if cur: runs.append(cur)
        for r in runs:                                          # short no-face blips stay with the speaker
            if r[2] and r[1] - r[0] < 0.7 and not any(x[0] <= r[0] < x[1] for x in tags): r[2] = False
        merged = []
        for r in runs:
            if merged and merged[-1][2] == r[2]: merged[-1][1] = r[1]
            else: merged.append(list(r))
        for r in merged:
            r0, r1 = max(a, r[0]), min(b, r[1])
            if r1 - r0 < 0.05: continue
            out.append({"os": round(r0, 3), "oe": round(r1, 3), "kind": "broll" if r[2] else "main", "src": "@aroll" if r[2] else p.aroll.name, "ss": 0})
    for x, y in zip(out, out[1:]): x["oe"] = y["os"]
    if out: out[-1]["oe"] = D
    # editor-forced treatment of whole pieces (assemble "treat") and the PHOTO pins (project.json "pins")
    asm = p.j("assemble.json") or {}
    def src2out(x):
        g = next((g for g in cj["segments"] if g["src_s"] <= x <= g["src_e"]), None); return None if g is None else g["out_s"] + x - g["src_s"]
    for sp in asm.get("spans", []):
        a, b = src2out(sp["os"] + 1e-3), src2out(sp["oe"] - 1e-3)
        if a is None or b is None: continue
        out = _carve(out, a, b, {"os": a, "oe": b, "kind": "broll" if sp["treat"] == "window" else "main", "src": "@aroll" if sp["treat"] == "window" else p.aroll.name, "ss": 0})
    words = plan["words"]
    for pin in p.cfg.get("pins", []):
        a = None
        for ph in pin["match"]:
            k = _find(words, ph, after=pin.get("after", -1.0))
            if k is not None and (a is None or words[k]["os"] < a): a = words[k]["os"]
        if a is None: print("pin: no word for", pin["src"]); continue
        a = max(0.0, a - pin.get("lead", 0.0)); b = a + pin.get("dur", 2.0)
        if pin.get("start_piece"):                              # snap the start back to the start of the assembled line it falls in
            a = max([0.0] + [s["os"] for s in out if s["os"] <= a + 1e-3])
        if pin.get("until_word"):
            k = _find(words, pin["until_word"], after=a + 0.05)
            if k is not None: b = words[k]["oe"] + pin.get("pad", 1.0)
        b = min(D, b)
        out = _carve(out, a, b, {"os": round(a, 3), "oe": round(b, 3), "kind": "photo", "src": pin["src"], "ss": 0, "zoom": 1.0, "pinned": True})
    plan["ramps"] = [x for x in (src2out(r) for r in asm.get("ramps", [])) if x is not None]
    merged = []                                                  # no slivers: a shot shorter than 0.35 s joins the previous one (pins keep their length)
    for x in out:
        if merged and x["oe"] - x["os"] < 0.35 and not x.get("pinned"): merged[-1]["oe"] = x["oe"]
        elif merged and merged[-1]["oe"] - merged[-1]["os"] < 0.35 and not merged[-1].get("pinned"): x["os"] = merged[-1]["os"]; merged[-1] = x
        else: merged.append(x)
    out = merged
    if calm:                                                     # calm: one continuous take / window = one shot (no restart of the slow push at a join)
        mm = []
        for x in out:
            if mm and not x.get("pinned") and not mm[-1].get("pinned") and x["kind"] == mm[-1]["kind"] and x["src"] == mm[-1]["src"]: mm[-1]["oe"] = x["oe"]
            else: mm.append(x)
        out = mm
    p.save("visuals.json", out)
    return out


def _carve(shots, a, b, new):
    """put `new` on [a, b], trimming / splitting the shots it overlaps (a cut / join inside stays a cut)"""
    out = []
    for s in shots:
        if s["oe"] <= a + 1e-3 or s["os"] >= b - 1e-3: out.append(s); continue
        if s["os"] < a - 0.05: out.append({**s, "oe": round(a, 3)})
        if s["oe"] > b + 0.05: out.append({**s, "os": round(b, 3)})
    out.append(new); return sorted(out, key=lambda x: x["os"])


def faces(p, shots, step=0.2):
    """face box of the speaker every `step` s on main shots (MediaPipe face detector, CPU), normalised 0-1, top-left origin.
    Port of the Square Explainer kit's face track (Apple Vision there): the box keeps kinetic words / cards / x-ray words off the face."""
    if not FACE_MODEL.exists(): return []
    import cv2, mediapipe as mp
    from mediapipe.tasks import python as mpp
    from mediapipe.tasks.python import vision
    det = vision.FaceDetector.create_from_options(vision.FaceDetectorOptions(base_options=mpp.BaseOptions(model_asset_path=str(FACE_MODEL)), min_detection_confidence=0.5))
    cap = cv2.VideoCapture(str(p.work / "cut_aroll.mp4")); out = []
    for s in shots:
        if s["treat"] != "depth": continue
        t = s["os"] + 0.02
        while t < s["oe"]:
            cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, fr = cap.read()
            if ok:
                H, W = fr.shape[:2]; sm = cv2.resize(fr, (W // 2, H // 2))
                r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(sm, cv2.COLOR_BGR2RGB)))
                if r.detections:
                    b = max(r.detections, key=lambda d: d.bounding_box.width).bounding_box; w2, h2 = W // 2, H // 2
                    # detector box is eyes-to-chin: grow it upward for hair / forehead and a little to the sides
                    x, y, w, h = b.origin_x / w2, b.origin_y / h2, b.width / w2, b.height / h2
                    out.append({"t": round(t, 2), "x": round(max(0, x - w * 0.12), 3), "y": round(max(0, y - h * 0.45), 3), "w": round(w * 1.24, 3), "h": round(h * 1.75, 3)})   # + forehead / hair above, chin below
                else: out.append({"t": round(t, 2)})
            t += step
    cap.release(); det.close(); return out


SFX_COOLDOWN_S = 2.2      # hard rule (owner 16 Dec 2026): never two SFX cues closer than this, so ~7-9 intentional cues in a 50 s reel


def sfx_recipe(plan, shots, beats, D, T, hook_end):
    """INTENTIONAL cue list only (owner 16 Dec: the first draft played a chime on every cut / text pop). One cue = a moment worth a sound,
    each made of 1-2 BUCKETS (whoosh_soft / whoosh_whip / whoosh_fast / shimmer_gold / click_subtle / thud_deep); editor/sfx_mix.py picks a
    different file of the bucket every time (no file again within 4 cues). Moments come from the plan, never from timestamps:
      hook entrance | first photo window (gold gleam) | speed-ramp shot (whip) | purity scanner | climax word / stamp / 50% slam |
      "50 YEARS" reveal | price reveal | guarantee stamp | location pin | end card.
    A cue closer than SFX_COOLDOWN_S to a stronger earlier one is dropped (prio decides), micro-cuts and caption pops never get a sound."""
    cues = []
    add = lambda t, buckets, why, prio=5: cues.append({"t": round(max(0.0, t), 3), "buckets": buckets, "why": why, "prio": prio})
    add(0.0, ["thud_deep", "whoosh_fast"], "hook entrance: punch-in", 10)
    ph = next((x for x in shots if x["kind"] == "photo"), None)
    if ph: add(ph["os"] + 0.12, ["shimmer_gold"], "first jewellery photo window: warm gold gleam", 6)
    for r in (plan.get("ramps") or []): add(r - 0.1, ["whoosh_whip"], "speed-ramp macro shot", 6)
    for m in plan.get("modules", []):
        a = m["os"]
        if m["type"] == "scanner": add(a + 0.05, ["shimmer_gold", "click_subtle"], "22K purity scanner sweep", 7)
        elif m["type"] == "bigword": add(a, ["thud_deep"], "climax word + shake", 9)
        elif m["type"] == "price": add(a, ["click_subtle"], "price reveal", 6)
        elif m["type"] == "guarantee": add(a + m.get("stamp_at", 2.4), ["thud_deep"], "guarantee stamp slam", 9)
        elif m["type"] == "location": add(a + 0.1, ["shimmer_gold"], "location pin", 6)
        elif m["type"] == "exchange": add(a + min(2.2, (m["oe"] - a) * 0.62), ["thud_deep"], "50% exchange stamp slam", 9)
        elif m["type"] == "legacy": add(a + 0.5, ["whoosh_soft", "shimmer_gold"], "50+ years legacy card", 6)
    y = next((b for b in plan.get("bg_words", []) if "50 YEARS" in str(b.get("word", "")) or "50 Y" in str(b.get("word", ""))), None)
    if y and y["t"] > 1:
        w50 = next((w for w in plan["words"] if re.sub(r"\D", "", w["text"]) == "50" and w["os"] >= y["t"] - 0.5), None)           # lands on the spoken "50"
        add(w50["os"] if w50 else y["t"], ["whoosh_soft"], "50 YEARS legacy reveal", 6)
    if T > D: add(D - 0.15, ["whoosh_soft"], "into the end card", 6); add(D + 0.35, ["thud_deep", "shimmer_gold"], "crest lands", 8)
    keep = []
    for c in sorted(cues, key=lambda c: c["t"]):
        if keep and c["t"] - keep[-1]["t"] < SFX_COOLDOWN_S:
            if c["prio"] > keep[-1]["prio"] and (len(keep) < 2 or c["t"] - keep[-2]["t"] >= SFX_COOLDOWN_S): keep[-1] = c       # the stronger one wins
            continue
        keep.append(c)
    return [x for x in keep if 0 <= x["t"] < T]


def enrich(p):
    plan = p.j("plan.json"); U = plan.get("ultra")
    if not U: return None
    vis = p.j("visuals.json") or []; D = plan["cut_dur"]; T = plan["duration"]
    if not p.cfg.get("voiceover"): vis = auto_shots(p, plan)                       # talking-head / multi-clip project: shots from the cut + face presence
    # ---- per-shot treatment ----
    sides = {(s["os"], s["oe"]): s.get("logo", "right") for s in plan.get("shots", [])}
    bgw = plan.get("bg_words", [])
    shots = []
    for k, s in enumerate(vis):
        depth = s["kind"] == "main"
        b = next((b for b in reversed(bgw) if b["t"] <= s["os"] + 0.6), bgw[0] if bgw else {"word": U["hook"]["word"], "sub": ""}) if depth else {}
        shots.append({"os": s["os"], "oe": s["oe"], "kind": s["kind"], "src": s["src"], "ss": s.get("ss", 0), "zoom": s.get("zoom", 1.0),
                      "treat": "depth" if depth else "window", "bg": b.get("word"), "bg_sub": b.get("sub", ""), "decor": ["rings", "halftone"][k % 2],
                      "logo": sides.get((s["os"], s["oe"]), "right")})
    plan["shots"] = shots
    # window modules (scanner, highlighter) must sit on a jewellery window: nearest free window shot; x-ray words only on depth (face) shots
    used = set(); wins = [s for s in shots if s["treat"] == "window"]
    for m in plan.get("modules", []):
        if m.get("on") == "window":
            cand = [s for s in wins if shots.index(s) not in used and s["oe"] - s["os"] >= (0.9 if m["type"] == "callout" else 1.2) and (m["type"] != "highlight" or s["kind"] == "photo")]
            near = min(cand, key=lambda s: abs(s["os"] - m["os"]) + (0 if (s["kind"] == "photo" or not m.get("prefer_photo")) else 6), default=None)
            if near and abs(near["os"] - m["os"]) < 4:
                m["os"] = round(near["os"] + 0.08, 3); m["oe"] = round(min(near["oe"] - 0.05, m["os"] + m.get("dur", 2.6)), 3); m["shot"] = shots.index(near); used.add(m["shot"])
            else: m["oe"] = m["os"]                                                     # no window near its word: dropped
        if m["type"] == "xray":
            sh = next((x for x in shots if x["os"] <= m["os"] < x["oe"]), None)
            if not sh: m["oe"] = m["os"]
    for m in plan.get("modules", []):                       # a card that starts inside a photo window leaves with it (e.g. STARTS AT Rs 250 never lingers)
        if m["type"] in ("price", "guarantee", "exchange", "callout"):
            w = next((x for x in shots if x["kind"] == "photo" and x["os"] - 0.05 <= m["os"] < x["oe"]), None)
            if w: m["oe"] = round(min(m["oe"], w["oe"] - 0.03), 3)
    plan["modules"] = [m for m in plan.get("modules", []) if m["oe"] - m["os"] >= (0.5 if m["type"] == "xray" else 1.0)]
    for m in plan["modules"]:
        if m["type"] == "highlight": m["focus"] = gold_focus(p.assets_dir / shots[m["shot"]]["src"])
    # ---- camera beats: cuts (whips), vocal transients + key words (micro punches), stamp slams, word-synced cadence fill ----
    tr, lead = onsets(p.work / "voice.wav") if (p.work / "voice.wav").exists() else ([], 0.0)
    plan["voice_lead_s"] = lead
    calm = U.get("pace") == "calm"
    beats = [{"t": 0.0, "kind": "hook"}]
    cuts = [] if calm else [s["os"] for s in shots[1:]]       # calm: plain cuts, no whips
    for k, t in enumerate(cuts): beats.append({"t": t, "kind": "cut", "dir": ["zoom", "left", "right", "up"][k % 4]})
    emph = sorted({round(w["os"], 2) for w in plan["words"] if w["hl"]} | set(tr))
    hook_end = U["hook"]["dur"]
    for t in ([] if calm else emph):
        if t < hook_end or t >= D: continue
        if all(abs(t - b["t"]) >= 0.45 for b in beats): beats.append({"t": t, "kind": "emph"})
    for m in plan.get("modules", []):
        if m["type"] == "exchange": beats.append({"t": round(m["os"] + min(2.2, (m["oe"] - m["os"]) * 0.62), 3), "kind": "slam"})
        if m["type"] == "guarantee": beats.append({"t": round(m["os"] + m.get("stamp_at", 2.4), 3), "kind": "slam"})
        if m["type"] == "bigword": beats.append({"t": round(m["os"], 3), "kind": "slam"})
        if m["type"] in ("legacy", "xray"): beats.append({"t": round(m["os"] + (0.5 if m["type"] == "legacy" else 0.0), 3), "kind": "slam"})
    beats.sort(key=lambda b: b["t"])
    # word-level cadence (Square Explainer kit: a visual change about every 1.5 s, landing ON a spoken word): fill every gap longer than the
    # cadence with drift beats snapped to the nearest word start (within 0.4 s), never more than max_static_s apart
    cad, mx = U.get("cadence_s", 1.5), U.get("max_static_s", 1.8)
    if calm: cad, mx = 1e9, 1e9                               # calm: no drift / reframe beats, the camera holds
    starts = [w["os"] for w in plan["words"]]
    fill = []
    for b1, b2 in zip(beats, beats[1:] + [{"t": D, "kind": "end"}]):
        t = b1["t"]
        while b2["t"] - t > mx or (b2["t"] - t > cad + 0.35):
            want = t + cad; near = min((x for x in starts if abs(x - want) <= 0.4 and x - t >= 0.9 and b2["t"] - x >= 0.6), key=lambda x: abs(x - want), default=None)
            nt = near if near is not None else min(t + mx - 0.05, want)
            if b2["t"] - nt < 0.6: break
            fill.append({"t": round(nt, 3), "kind": "drift", "word": near is not None}); t = nt
    beats = sorted(beats + fill, key=lambda b: b["t"])
    gaps = [round(b2["t"] - b1["t"], 2) for b1, b2 in zip(beats, beats[1:] + [{"t": D}]) if b1["t"] < D]
    plan["beats"] = beats; plan["beat_max_gap"] = max(gaps or [0]); plan["beat_avg_gap"] = round(sum(gaps) / max(1, len(gaps)), 2)
    plan["beat_on_word"] = round(sum(1 for b in beats if b["kind"] != "drift" or b.get("word")) / max(1, len(beats)), 2)
    # ---- face boxes (keep captions / cards / x-ray words off the face) ----
    plan["faces"] = plan.pop("_faces_all", None) or faces(p, shots)
    # ---- SFX recipe: kit sounds (Brand Kit/sfx) + our synthesized gold shimmer / sub thud; mixed by sfx_mix.py over the untouched voice ----
    plan["sfx"] = sfx_recipe(plan, shots, beats, D, T, hook_end)
    # ---- isolated jewellery for the floating front cards ----
    photos = sorted({s["src"] for s in shots if s["kind"] == "photo"})          # only photos the editor put in the picture (excluded / third-party ones never are)
    plan["cutouts"] = [] if calm else cutouts(p, photos)      # calm: no hook front cards over the speaker
    dims = {}
    for s in shots:                                       # h / w of every inserted asset: the window card takes the asset's own shape (no crop)
        if s["src"] == "@aroll": dims["@aroll"] = round(p.kit["canvas"]["h"] / p.kit["canvas"]["w"], 4); continue
        if s["kind"] != "main" and s["src"] not in dims:
            fp = p.assets_dir / s["src"]
            if fp.suffix.lower() in IMAGE_EXT:
                import cv2; im = cv2.imread(str(fp), cv2.IMREAD_UNCHANGED); hw = (im.shape[0], im.shape[1]) if im is not None else (16, 9)
            else:
                d = probe(fp); hw = (d["h"] or 16, d["w"] or 9)
            dims[s["src"]] = round(hw[0] / hw[1], 4)
    plan["asset_dims"] = dims
    plan["asset_focus"] = {s["src"]: gold_focus(p.assets_dir / s["src"]) for s in shots if s["kind"] == "photo"}
    p.save("plan.json", plan)
    print(f"ultra: {len(shots)} shots ({sum(s['treat'] == 'window' for s in shots)} windows), {len(plan['modules'])} HUD modules, {len(beats)} beats "
          f"(avg {plan['beat_avg_gap']} s, max gap {plan['beat_max_gap']} s, {int(plan['beat_on_word'] * 100)}% on a word), {len(plan['sfx'])} SFX cues, "
          f"{len(plan['cutouts'])} cut-outs, {sum(1 for x in plan['faces'] if x.get('w'))} face samples, voice lead {lead} s")
    return plan


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="2"); a = ap.parse_args(); enrich(Project(a.project))
