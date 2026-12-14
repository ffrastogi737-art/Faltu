"""Stage 3: turn cuts.json + Assets into the full edit plan (work/plan.json):
captions (word-by-word, orange highlight words), punch-in zooms, asset placement, scenes B1..Bn, CTA, audio spec, warnings.
Owner feedback lives in Storyboards/Project N/overrides.json (see README) and is re-applied on every run."""
import argparse, re
from difflib import SequenceMatcher
from common import *

GENERIC = {"png", "mp4", "mov", "jpg", "jpeg", "webp", "broll", "b", "roll", "clip", "asset", "final", "img", "image", "video", "product",
           "scene", "card", "new", "copy", "the", "and", "of", "v1", "v2"}


def scan_assets(p):
    kw = json.loads((p.assets_dir / "keywords.json").read_text()) if (p.assets_dir / "keywords.json").exists() else {}
    items, music = [], None
    for f in sorted(p.assets_dir.glob("*")):
        ext = f.suffix.lower()
        if f.stem.lower().startswith("music") and ext in AUDIO_EXT: music = f.name; continue
        if ext in AUDIO_EXT: music = music or f.name; continue
        if ext not in IMAGE_EXT | VIDEO_EXT: continue
        toks = [t for t in re.split(r"[^a-z0-9]+", f.stem.lower()) if t and t not in GENERIC and not t.isdigit()]
        kind = "coming_soon" if "coming" in f.stem.lower() or "soon" in f.stem.lower() else ("broll" if ext in VIDEO_EXT else "product")
        dur = probe(f)["duration"] if ext in VIDEO_EXT else None
        items.append({"file": f.name, "kind": kind, "keywords": [norm(k) for k in kw.get(f.name, toks)], "clip_dur": dur})
    return items, music


def score(kws, word):
    nw = norm(word); best = 0.0
    for k in kws:
        if not k or not nw: continue
        if k == nw: best = max(best, 1.0)
        elif len(k) >= 4 and (nw.startswith(k) or k.startswith(nw)) and len(nw) >= 4: best = max(best, 0.8)
        elif len(nw) >= 4 and SequenceMatcher(None, k, nw).ratio() >= 0.85: best = max(best, 0.7)
    return best


HOOK_SKIP = {"this", "that", "what", "whats", "what's", "with", "have", "from", "your", "they", "there", "then", "just", "aapko", "hamne", "mujhe", "kyunki",
             "yeh", "woh", "agar", "lekin", "aur", "about", "when", "will", "would", "could", "should", "these", "those", "here", "were", "been"}


STYLES = KITS / "styles"


def pick_style(p, cj, assets, ov):
    """Caption look chosen per video from the style catalogue (Brand Kit/styles/*.json, each learned from a reference).
    Order: owner override (overrides.json / project.json "caption_style") -> footage type -> speech pace -> visual load."""
    cat = {f.stem: json.loads(f.read_text()) for f in sorted(STYLES.glob("*.json"))}
    forced = ov.get("caption_style") or p.cfg.get("caption_style")
    if forced in cat: return cat[forced], f"chosen by owner ({forced})"
    D = max(0.1, cj["out_duration"]); n = len(cj["words"]); wps = n / max(0.1, sum(w["oe"] - w["os"] for w in cj["words"]) + 0.001)
    talk = n / D
    visual = sum(1 for a in assets if a["kind"] != "coming_soon") * 2.2 / D        # rough share of time covered by B-roll / product cards
    if cj.get("mode") == "finished":
        k, why = "subtitle-box", "finished clip (its own picture story, product and graphics): calm lower-third line, does not cover the product"
    elif visual > 0.5:
        k, why = "headline-slam", f"B-roll / product cards cover about {visual:.0%} of the video: giant words read over changing pictures"
    elif talk < 2.6:
        k, why = "serif-accent", f"calm talking head ({talk:.1f} words/s): elegant serif word"
    else:
        k, why = "word-pop", f"talking head, fast speech ({talk:.1f} words/s): one heavy word at a time"
    return cat.get(k) or cat.get("word-pop") or {"name": "default", "captions": {}}, why


def phrases(words, cap, upper):
    """lower-third lines of up to phrase_max_words / phrase_max_chars, split at sentence ends and pauses > 0.35 s"""
    out, cur = [], []
    for w in words:
        if cur and (len(cur) >= cap.get("phrase_max_words", 5) or len(" ".join(x["text"] for x in cur + [w])) > cap.get("phrase_max_chars", 30)
                    or cur[-1]["sentence_end"] or w["os"] - cur[-1]["oe"] > 0.35):
            out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    res = []
    for k, g in enumerate(out):
        nxt = out[k+1][0]["os"] if k + 1 < len(out) else 9e9
        res.append({"os": g[0]["os"], "oe": round(min(nxt, g[-1]["oe"] + 0.4), 3),
                    "words": [{"t": (x["text"].upper() if upper else x["text"]), "os": x["os"], "oe": x["oe"], "hl": x["hl"]} for x in g]})
    return res


def is_hl(nw, kit, asset_kws, digits=True):
    if nw in kit["highlight_words"] or nw.replace("-", "") in [h.replace("-", "") for h in kit["highlight_words"]]: return True
    if nw in asset_kws: return True
    return bool(digits and re.search(r"\d", nw) and not re.fullmatch(r"\d{3,}", nw))


def build(p):
    ov = p.overrides(); cj = p.j("cuts.json"); words = cj["words"]; D = cj["out_duration"]
    assets, music = scan_assets(p)
    style, style_why = pick_style(p, cj, assets, ov)
    kit = json.loads(json.dumps(p.kit)); kit["captions"].update(style["captions"]); kit["caption_style"] = style["name"]
    cap = kit["captions"]; zc = kit["zoom"]; ac = kit["assets"]
    akws = {k for a in assets for k in a["keywords"]}
    fix = ov.get("text_fix", {}); hl_add = {norm(x) for x in ov.get("highlight_add", [])}; hl_rm = {norm(x) for x in ov.get("highlight_remove", [])}
    warn = []
    # ---- captions ----
    for w in words:
        t = fix.get(f"w{w['i']}") or fix.get(norm(w["w"])) or roman(w["w"])
        w["text"] = re.sub(r"[.,?!;:।]+$", "", t).strip() or t
        w["sentence_end"] = bool(re.search(r"[.?!।]$", w["w"]))
        nw = norm(w["text"])
        w["hl"] = (is_hl(nw, kit, akws) or nw in hl_add or f"w{w['i']}" in hl_add) and nw not in hl_rm and f"w{w['i']}" not in hl_rm
    first = next((w for w in words if w["os"] < 2.5 and len(norm(w["text"])) >= 4 and norm(w["text"]) not in HOOK_SKIP), None)   # hook = first CONTENT word
    if first and not any(w["hl"] for w in words if w["os"] < 2.5): first["hl"] = True           # hook word
    cap_n = max(1, int(len(words) * cap["highlight_density_max"]))
    hls = [w for w in words if w["hl"]]
    for w in hls[cap_n:]: w["hl"] = False if w["i"] != (first or {}).get("i") else True        # density cap (keeps the first ones)
    caps, k = [], 0
    while k < len(words):
        w = words[k]; grp = [w]
        if len(norm(w["text"])) <= cap["merge_short_words_len"] and k + 1 < len(words) and words[k+1]["os"] - w["oe"] < 0.3 and not w["sentence_end"]:
            grp.append(words[k+1])
        caps.append({"text": " ".join(g["text"] for g in grp).upper() if cap["uppercase"] else " ".join(g["text"] for g in grp),
                     "os": grp[0]["os"], "oe": grp[-1]["oe"], "hl": any(g["hl"] for g in grp), "words": [g["i"] for g in grp]})
        k += len(grp)
    for a, b in zip(caps, caps[1:]):                  # hold each caption until the next one starts (no flicker), cap at 0.6 s of hold
        a["oe"] = round(min(max(a["oe"], a["os"] + 0.12), b["os"], a["oe"] + 0.6), 3) if b["os"] - a["oe"] < 0.6 else round(a["oe"] + 0.3, 3)
        a["oe"] = max(a["oe"], a["os"] + 0.1)
    if caps: caps[-1]["oe"] = min(D, max(caps[-1]["oe"], caps[-1]["os"] + 0.3))
    # ---- warnings (claims / price) ----
    for w in words:
        if w["flag"]: warn.append({"t": w["os"], "msg": w["flag"] + f" at {w['os']:.1f}s: decide / re-record"})
    # ---- scenes ----
    scenes, cur = [], []
    seg_starts = [s["out_s"] for s in cj["segments"][1:]]
    for w in words:
        if cur:
            ln = w["os"] - cur[0]["os"]; prev = cur[-1]
            at_seg = any(prev["oe"] - 0.2 <= x <= w["os"] + 0.05 for x in seg_starts)
            if (prev["sentence_end"] and ln >= 2.2) or (at_seg and ln >= 2.8) or ln >= 6.5:
                scenes.append(cur); cur = []
        cur.append(w)
    if cur: scenes.append(cur)
    if len(scenes) > 1 and scenes[-1][-1]["oe"] - scenes[-1][0]["os"] < 1.5:
        last = scenes.pop(); scenes[-1] += last        # (was scenes[-2] += scenes.pop(): Python wrote the merge over the WRONG scene)
    bounds = [0.0] + [round((a[-1]["oe"] + b[0]["os"]) / 2, 3) for a, b in zip(scenes, scenes[1:])] + [D]
    # picture shot changes also start a scene when they fall in a pause (finished clips: product reveal, packshot, end card)
    for t in cj.get("shots", []):
        hit = next((w for w in words if w["os"] - 0.1 < t < w["oe"] + 0.1), None)
        if hit:                                    # never split a word: snap to its nearer edge (if close), else skip
            edge = min((hit["os"] - 0.05, hit["oe"] + 0.05), key=lambda e: abs(e - t))
            if abs(edge - t) > 0.35: continue
            t = round(edge, 3)
        if all(abs(t - b) >= 1.2 for b in bounds): bounds.append(t)
    bounds = sorted(bounds)
    while len(bounds) > 2 and bounds[-1] - bounds[-2] < 1.2: bounds.pop(-2)
    finished = cj.get("mode") == "finished"
    S = []
    for i in range(len(bounds) - 1):
        sc = [w for w in words if bounds[i] <= w["os"] < bounds[i+1]]
        S.append({"id": f"B{i+1}", "os": bounds[i], "oe": bounds[i+1], "text": " ".join(w["text"] for w in sc) or "(no speech: picture / sound only)",
                  "w0": sc[0]["i"] if sc else -1, "w1": sc[-1]["i"] if sc else -2, "overlays": [], "zooms": [], "cuts": [], "warnings": [],
                  "framing": 1.0 if finished else (zc["alternate_jump_cut_scale"] if i % 2 else 1.0)})   # no fake jump-zoom inside a finished shot
    scene_at = lambda t: next((s for s in S if s["os"] <= t < s["oe"]), S[-1])
    for c in cj["cuts"]:
        seg = next((x for x in cj["segments"] if x["src_s"] >= c["end"] - 0.01), None)
        t = seg["out_s"] if seg else D - 0.01
        scene_at(min(t, D - 0.01))["cuts"].append(c["id"])
    for x in warn: scene_at(x["t"])["warnings"].append(x["msg"])
    # ---- overlays ----
    cta_s = min(ac["cta_s"], D * 0.4) if kit.get("cta") else 0.0
    cta = {"os": round(D - cta_s, 3), "oe": D, "text": kit["cta"]["text"]} if kit.get("cta") else None
    cta_os = cta["os"] if cta else D
    ovl = []
    def free(a, b): return all(b <= o["os"] - 0.15 or a >= o["oe"] + 0.15 for o in ovl)
    def place(a, kind_dur, file, kind, why, word=None, quiet=False):
        dur = kind_dur
        for shift in sorted([x * 0.3 for x in range(-4, 14)], key=lambda x: (abs(x), x)):
            s0 = max(0.2, a + shift); e0 = min(s0 + dur, cta_os if kind != "coming_soon" else D)
            if e0 - s0 >= min(1.0, dur) and free(s0, e0):
                ovl.append({"id": f"O{len(ovl)+1}", "file": file, "kind": kind, "os": round(s0, 3), "oe": round(e0, 3), "why": why, "word": word}); return True
        if not quiet: warn.append({"t": a, "msg": f"could not place {file}: no free slot in this short video (it is NOT in the edit)"})
        return False
    plan_assets = list(assets)
    rm = ov.get("remove_assets", [])                      # [{"file":..}] or scene-level handled below
    pool, unmatched = [], []
    for a in plan_assets:
        if a["kind"] == "coming_soon": continue
        dur = ac["image_show_s"] if a["kind"] == "product" else min(a["clip_dur"] or ac["broll_max_s"], ac["broll_max_s"])
        best = max(((score(a["keywords"], w["text"]), -w["os"], w) for w in words), key=lambda x: (x[0], x[1]), default=(0, 0, None))
        if best[0] >= 0.7 and place(best[2]["os"] - 0.1, dur, a["file"], a["kind"], f"matches spoken word '{best[2]['text']}'", best[2]["text"], quiet=True): continue
        unmatched.append((a, dur))
    m = len(unmatched)
    sent_starts = [w["os"] for w in words if w["i"] in {s["w0"] for s in S}] or [0.5]
    for k, (a, dur) in enumerate(unmatched):
        target = D * (0.15 + 0.6 * (k + 0.5) / m); t0 = min(sent_starts, key=lambda x: abs(x - target))
        place(t0, dur, a["file"], a["kind"], "no keyword match: spread over the video (add Assets/keywords.json to pin it)")
    cs = next((a for a in assets if a["kind"] == "coming_soon"), None)
    if cs: place(max(0.2, D - cta_s - ac["coming_soon_show_s"]), ac["coming_soon_show_s"], cs["file"], "coming_soon", "end card asset (placed before the CTA / at the end)")
    # owner overrides per scene
    for sid, o in ov.get("scenes", {}).items():
        sc = next((s for s in S if s["id"] == sid), None)
        if not sc: continue
        if o.get("remove_assets"):
            ovl[:] = [x for x in ovl if not (sc["os"] <= x["os"] < sc["oe"]) or (isinstance(o["remove_assets"], list) and x["file"] not in o["remove_assets"])]
        for ad in o.get("add_assets", []):
            a = next((x for x in assets if x["file"] == ad["file"]), None)
            if a: ovl[:] = [x for x in ovl if x["file"] != a["file"] or x["kind"] == "coming_soon"]; place(sc["os"] + ad.get("offset", 0.3), ad.get("dur", ac["image_show_s"]), a["file"], a["kind"], f"owner request ({sid})")
    ovl.sort(key=lambda x: x["os"])
    for i, o in enumerate(ovl): o["id"] = f"O{i+1}"; scene_at(o["os"])["overlays"].append(o["id"])
    # ---- zooms ----
    Z, last = [], -9
    cand = [w for w in words if w["hl"]]
    if words and not any(w["os"] < 1.5 for w in cand): cand = [words[0]] + cand
    for w in cand:
        sc = scene_at(w["os"])
        if ov.get("scenes", {}).get(sc["id"], {}).get("no_zoom"): continue
        if w["os"] - last < 2.4 or w["os"] > cta_os - 0.5: continue
        Z.append({"os": round(max(0, w["os"] - 0.05), 3), "oe": round(w["os"] + zc["hold_s"], 3), "scale": zc["punch_scale"], "word": w["text"]})
        sc["zooms"].append(len(Z) - 1); last = w["os"]
    plan = {"fps": kit["canvas"]["fps"], "duration": D, "words": words, "captions": caps, "caption_style": kit["caption_style"], "style_why": style_why,
            "phrases": phrases(words, cap, cap["uppercase"]) if cap.get("mode") == "phrase" else [], "scenes": S, "overlays": ovl, "zooms": Z, "cta": cta, "style": kit.get("style", "neutral"),
            "assets": assets, "music": music, "warnings": warn, "aroll_src": p.aroll.name, "kit": {k: kit[k] for k in ("captions", "zoom", "glass_card", "colors", "cta", "canvas", "safe_zone")}}
    p.save("plan.json", plan); return plan


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); r = build(Project(a.project, a.raw, a.out))
    print(f"{len(r['captions'])} captions, {len(r['scenes'])} scenes, {len(r['overlays'])} overlays, {len(r['zooms'])} zooms, music={r['music']}, warnings={len(r['warnings'])}")
    for s in r["scenes"]: print(s["id"], f"{s['os']:.1f}-{s['oe']:.1f}", s["text"][:60], "| ov", s["overlays"], "cuts", s["cuts"])
    for o in r["overlays"]: print(o["id"], o["file"], o["kind"], o["os"], o["oe"], o["why"])
