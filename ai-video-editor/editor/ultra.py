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
    words = plan["words"]; D = plan["duration"]
    plan["ultra"] = U; plan["cut_dur"] = D; plan["behind"] = True
    ec = U.get("endcard") or {}
    if ec: plan["duration"] = round(D + ec.get("dur", 2.6), 3); plan["scenes"][-1]["oe"] = plan["duration"]
    plan["extras"] = [e for e in plan["extras"] if e.get("type") != "badge"]
    plan["phrases"] = punch_phrases(words, plan["kit"]["captions"])          # generic badges are replaced by the HUD modules
    # keyword-driven HUD modules: each fires on its first matching spoken phrase, never overlapping the previous one
    mods, last_end = [], U.get("hook", {}).get("dur", 2.5)
    for m in U.get("modules", []):
        hit = None
        for ph in m.get("match", []):
            k = _find(words, ph, after=last_end - 0.01)
            if k is not None and (hit is None or words[k]["os"] < words[hit]["os"]): hit = k
        if hit is None: continue
        os_ = words[hit]["os"]; oe = min(D - 0.05, os_ + m.get("dur", 2.6))
        if oe - os_ < 1.2: continue
        mods.append({**m, "os": round(os_, 3), "oe": round(oe, 3), "word": words[hit]["i"]}); last_end = oe + 0.4
    plan["modules"] = mods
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


def enrich(p):
    plan = p.j("plan.json"); U = plan.get("ultra")
    if not U: return None
    vis = p.j("visuals.json") or []; D = plan["cut_dur"]; T = plan["duration"]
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
    # window modules (scanner) must sit on a jewellery window: move onto the nearest window shot
    for m in plan.get("modules", []):
        if m.get("on") == "window":
            wins = [s for s in shots if s["treat"] == "window"]
            near = min(wins, key=lambda s: abs(s["os"] - m["os"]), default=None)
            if near and abs(near["os"] - m["os"]) < 4:
                m["os"] = round(near["os"] + 0.08, 3); m["oe"] = round(min(near["oe"] - 0.05, m["os"] + m.get("dur", 2.6)), 3); m["shot"] = shots.index(near)
    plan["modules"] = [m for m in plan.get("modules", []) if m["oe"] - m["os"] >= 1.0]
    # ---- camera beats: cuts (whips), vocal transients + key words (micro punches), stamp slams, drift fill ----
    tr, lead = onsets(p.work / "voice.wav") if (p.work / "voice.wav").exists() else ([], 0.0)
    plan["voice_lead_s"] = lead
    beats = [{"t": 0.0, "kind": "hook"}]
    cuts = [s["os"] for s in shots[1:]]
    for k, t in enumerate(cuts): beats.append({"t": t, "kind": "cut", "dir": ["zoom", "left", "right", "up"][k % 4]})
    emph = sorted({round(w["os"], 2) for w in plan["words"] if w["hl"]} | set(tr))
    hook_end = U["hook"]["dur"]
    for t in emph:
        if t < hook_end or t >= D: continue
        if all(abs(t - b["t"]) >= 0.45 for b in beats): beats.append({"t": t, "kind": "emph"})
    for m in plan.get("modules", []):
        if m["type"] == "exchange": beats.append({"t": round(m["os"] + min(2.2, (m["oe"] - m["os"]) * 0.62), 3), "kind": "slam"})
        if m["type"] == "legacy": beats.append({"t": round(m["os"] + 0.5, 3), "kind": "slam"})
    beats.sort(key=lambda b: b["t"])
    mx, de = U.get("max_static_s", 1.8), U.get("drift_every_s", 1.4)
    fill, prev = [], 0.0
    for b in beats + [{"t": D, "kind": "end"}]:
        t = prev + de
        while b["t"] - t > 0.35 and t - prev >= de - 0.01:
            fill.append({"t": round(t, 3), "kind": "drift"}); prev = t; t += de
        prev = max(prev, b["t"])
    beats = sorted(beats + fill, key=lambda b: b["t"])
    gaps = [round(b2["t"] - b1["t"], 2) for b1, b2 in zip(beats, beats[1:]) if b1["t"] < D]
    plan["beats"] = beats; plan["beat_max_gap"] = max(gaps or [0])
    # ---- SFX cue list (audio.build_sfx renders it) ----
    sfx = [{"t": 0.0, "k": "thud"}, {"t": 0.1, "k": "shimmer"}, {"t": 0.02, "k": "whoosh"}]
    for b in beats:
        if b["kind"] == "cut": sfx.append({"t": b["t"] - 0.13, "k": "whoosh"})
        if b["kind"] == "slam": sfx.append({"t": b["t"], "k": "thud"})
    for s in shots[1:]:
        if s["treat"] == "window": sfx.append({"t": s["os"] + 0.12, "k": "shimmer"})
    for m in plan.get("modules", []):
        sfx.append({"t": m["os"] + 0.05, "k": "click"})
        if m["type"] == "scanner": sfx += [{"t": m["os"] + 0.5 + i * 0.35, "k": "tick"} for i in range(len(m.get("rows", [])))]
        if m["type"] == "exchange": sfx += [{"t": m["os"] + 0.7, "k": "tick"}, {"t": m["os"] + 1.5, "k": "tick"}]
    for ph in plan.get("phrases", []):
        if any(w["hl"] for w in ph["words"]) and ph["os"] > hook_end: sfx.append({"t": ph["os"], "k": "pop"})
    if T > D: sfx += [{"t": D - 0.12, "k": "whoosh"}, {"t": D + 0.35, "k": "thud"}, {"t": D + 0.5, "k": "shimmer"}, {"t": D + 1.1, "k": "click"}]
    plan["sfx"] = sorted([x for x in sfx if 0 <= x["t"] < T], key=lambda x: x["t"])
    # ---- isolated jewellery for the floating front cards ----
    photos = sorted({s["src"] for s in shots if s["kind"] == "photo"})          # only photos the editor put in the picture (excluded / third-party ones never are)
    plan["cutouts"] = cutouts(p, photos)
    dims = {}
    for s in shots:                                       # h / w of every inserted asset: the window card takes the asset's own shape (no crop)
        if s["kind"] != "main" and s["src"] not in dims:
            fp = p.assets_dir / s["src"]
            if fp.suffix.lower() in IMAGE_EXT:
                import cv2; im = cv2.imread(str(fp), cv2.IMREAD_UNCHANGED); hw = (im.shape[0], im.shape[1]) if im is not None else (16, 9)
            else:
                d = probe(fp); hw = (d["h"] or 16, d["w"] or 9)
            dims[s["src"]] = round(hw[0] / hw[1], 4)
    plan["asset_dims"] = dims
    p.save("plan.json", plan)
    print(f"ultra: {len(shots)} shots ({sum(s['treat'] == 'window' for s in shots)} windows), {len(plan['modules'])} HUD modules, {len(beats)} beats "
          f"(max gap {plan['beat_max_gap']} s), {len(plan['sfx'])} SFX cues, {len(plan['cutouts'])} cut-outs, voice lead {lead} s")
    return plan


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="2"); a = ap.parse_args(); enrich(Project(a.project))
