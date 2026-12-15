"""Stage 2: build the cut list from words.json.
Cuts removed: PRICE words (brand rule), fillers, stutters/repeats, retakes/false starts (keep the LAST take), dead air > 0.35 s.
Every cut gets an id (C1..) + reason so the owner can veto it (overrides.json: {"restore_cuts": ["C3"]}).
Output: work/cuts.json = {segments (source->output time map), cuts, words (kept words with output times), out_duration}"""
import argparse, math, re
from difflib import SequenceMatcher
from common import *

FILLER_RE = re.compile(r"^(a{2,}h*|ah+|u+h+m*|u+m+|h+m+|m{2,}|e+r+m*|uh+|um+|hmm+|mm+|er+m*|uhm+)$")   # NOT a single 'a' (English article)
FILLERS = {"matlab", "mtlb", "basically", "उम", "हम्म", "आ", "अ", "ए", "अम", "उह"}
SOFT_FILLERS = {"matlab", "mtlb", "basically", "मतलब"}      # only a filler when isolated by a pause


def is_price(w, kit):
    if not kit["forbidden"].get("price_words"): return False      # neutral style: prices are the owner's words, kept (bug: 250 was cut on Project 2)
    n = norm(w)
    return n in kit["forbidden"]["price_words"] or bool(re.fullmatch(r"\d{3,}", n)) or "₹" in w


def mark_words(words, kit):
    c = kit["cuts"]; n = len(words)
    for i, w in enumerate(words):
        w["i"] = i; w["drop"] = None; w["flag"] = None; nw = norm(w["w"])
        for lst in ("claim_words",):
            if nw in kit["forbidden"][lst]:
                w["flag"] = f"CLAIM WARNING: '{nw}'"
        if is_price(w["w"], kit):
            w["drop"] = "PRICE (brand rule)"
    # fillers
    for i, w in enumerate(words):
        if w["drop"]: continue
        nw = norm(w["w"]); prev = words[i-1] if i else None; nxt = words[i+1] if i+1 < n else None
        iso = (prev is None or w["s"] - prev["e"] > 0.12) or (nxt is None or nxt["s"] - w["e"] > 0.12)
        if nw in SOFT_FILLERS:
            if iso: w["drop"] = f"filler '{nw}'"
        elif FILLER_RE.match(nw) or nw in FILLERS:
            w["drop"] = f"filler '{nw}'"
    # stutters / immediate repeats (n-gram n=1..6): drop the FIRST copy
    live = [w for w in words if not w["drop"]]
    for nn in range(6, 0, -1):
        k = 0
        while k + 2 * nn <= len(live):
            a = [norm(x["w"]) for x in live[k:k+nn]]; b = [norm(x["w"]) for x in live[k+nn:k+2*nn]]
            if a == b and (nn > 1 or len(a[0]) > 1) and all(x["drop"] is None for x in live[k:k+nn]):
                for x in live[k:k+nn]: x["drop"] = f"repeated {'word' if nn == 1 else 'phrase'} '{' '.join(a)}'"
                live = [x for x in live if not x["drop"]]; k = max(0, k - nn)
            else:
                k += 1
    return words


def chunks_of(words, gap):
    ch, cur = [], []
    for w in words:
        if w["drop"]: continue
        if cur and (w["s"] - cur[-1]["e"] > gap or re.search(r"[.?!]$", cur[-1]["w"])):
            ch.append(cur); cur = []
        cur.append(w)
    if cur: ch.append(cur)
    return ch


def weq(a, b):
    return a == b or (len(a) >= 4 and len(b) >= 4 and SequenceMatcher(None, a, b).ratio() >= 0.8)


def lcs_ratio(a, b):
    """word-level similarity (fuzzy word equality, order kept): 2*LCS/(len a + len b)"""
    L = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)):
            L[i+1][j+1] = L[i][j] + 1 if weq(a[i], b[j]) else max(L[i][j+1], L[i+1][j])
    return 2 * L[-1][-1] / (len(a) + len(b))


RETAKE_CUES = {"dobara", "dubara", "dobaara", "दोबारा", "दुबारा", "दबारा", "दूबारा", "दबार"}


def cue_retakes(words, gap=0.5):
    """the owner says 'dobara' (again) before a retake: drop that cue word and the sentence chunk spoken just before it"""
    for i, w in enumerate(words):
        n = norm(w["w"])
        if (n in RETAKE_CUES or (n[:1] == "द" and "बार" in n and len(n) <= 7)) and not w["drop"]:
            w["drop"] = "retake cue 'dobara'"
            j = i - 1
            while j >= 0 and words[j]["drop"]: j -= 1
            k = j
            while k >= 0 and not words[k]["drop"] and (k == j or words[k + 1]["s"] - words[k]["e"] <= gap): k -= 1
            for x in words[k + 1:j + 1]: x["drop"] = "retake before 'dobara' (kept the take after it)"


def false_starts(words, kit, look=12, maxw=4):
    """a short broken start ('aur hamari aapko ...') followed by a fuller sentence that reuses its words: drop the short one"""
    ch = chunks_of(words, kit["cuts"]["retake_gap_s"])
    for i, a in enumerate(ch):
        if len(a) > maxw: continue
        b = next((c for c in ch[i+1:i+4] if len(c) > maxw), None)          # the next full sentence (skip other short scraps)
        if not b or b[0]["s"] - a[-1]["e"] > look: continue
        A = [norm(x["w"]) for x in a]; B = [norm(x["w"]) for x in b[:6]]
        scrap = len(A) == 1 and len(A[0]) <= 2 and b[0]["s"] - a[-1]["e"] < 3          # a lone half-word ('ar') just before a sentence
        if scrap or sum(1 for t in A if any(weq(t, u) or (len(t) <= 2 and u.startswith(t[:1])) for u in B)) * 2 >= len(A):
            for x in a: x["drop"] = f"false start (said fully at {b[0]['s']:.1f}s)"


def retakes(words, kit):
    """A chunk whose words are said again by a LATER chunk (same opening, same words in order) is a false start / earlier take: drop it, keep the last.
    Compared at word level over the length of the earlier chunk, so two different sentences that merely start alike ("this is Hina." / "this is the jar") are kept."""
    c = kit["cuts"]; ch = chunks_of(words, c["retake_gap_s"])
    i = 0
    while i < len(ch):
        best = None; A = [norm(x["w"]) for x in ch[i]]
        for j in range(i + 1, min(i + 4, len(ch))):
            if ch[j][0]["s"] - ch[i][-1]["e"] > c["retake_lookahead_s"]: break
            B = [norm(x["w"]) for x in ch[j]]
            if len(A) < 2 or len(B) < 2: continue
            k = min(len(A), len(B)); sim = lcs_ratio(A[:k], B[:k])
            if A[0] != B[0] and not weq(A[0], B[0]): continue                      # a retake restarts with the same first word
            if (k >= 3 and sim >= c["retake_similarity"]) or (k == 2 and sim == 1.0):
                best = j
        if best:
            for cc in ch[i:best]:
                for w in cc:
                    w["drop"] = f"retake / false start (kept the later take at {ch[best][0]['s']:.1f}s)"
            i = best
        else:
            i += 1


def activity(p, dur):
    """Per 0.1 s window: audio level (dBFS), picture change (YDIF on a 96 px proxy) -> work/activity.json (cached).
    Used to tell real dead air (silent AND nothing happening) from sound effects, music and on-screen action."""
    a = p.j("activity.json")
    if a and a.get("src") == str(p.aroll) and abs(a.get("dur", 0) - dur) < 0.01: return a
    import numpy as np, wave
    wav = p.work / "aroll16k.wav"
    if not wav.exists(): run(["ffmpeg", "-y", "-loglevel", "error", "-i", p.speech, "-vn", "-ar", 16000, "-ac", 1, wav])
    with wave.open(str(wav)) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    n = 1600; k = len(x) // n
    db = (20 * np.log10(np.sqrt((x[:k*n].reshape(k, n) ** 2).mean(1)) + 1e-9)).round(1).tolist()
    mf = p.work / "ydif.txt"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(p.aroll), "-an", "-vf",
                    f"scale=96:-2,fps=10,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file={mf}", "-f", "null", "-"])
    t = mf.read_text() if mf.exists() else ""
    ts = [float(v) for v in re.findall(r"pts_time:([\d.]+)", t)]; yd = [float(v) for v in re.findall(r"YDIF=([\d.]+)", t)]
    motion = [0.0] * len(db)
    for tt, v in zip(ts, yd):
        i = int(round(tt * 10))
        if 0 <= i < len(motion): motion[i] = v
    a = {"src": str(p.aroll), "dur": dur, "step": 0.1, "db": db, "motion": motion}
    p.save("activity.json", a); mf.unlink(missing_ok=True); return a


def classify(act, c):
    """sound[i]: an SFX / music / voice event above the clip's own noise floor; scene[i]: near a scene change / dissolve."""
    import numpy as np
    db = np.array(act["db"]); mo = np.array(act["motion"] or [0.0])
    live = db[db > -120]
    floor = float(np.percentile(live, 20)) if len(live) else -90
    thr = max(c.get("sound_min_db", -45), floor + c.get("sound_above_floor_db", 12))
    sound = db > thr
    med = float(np.median(mo)) if len(mo) else 0
    spike = mo > max(c.get("scene_ydif_min", 15), 3 * med)
    scene = np.zeros(len(db), bool)
    for i in np.nonzero(spike)[0]: scene[max(0, i - 5): i + 6] = True       # +-0.5 s around a scene change
    return sound, scene, mo, {"noise_floor_db": round(floor, 1), "sound_thr_db": round(thr, 1), "motion_median": round(med, 2)}


def build(p, restore=()):
    """Timeline at 10 ms. A span is CUT when it is a dropped word (filler / repeat / retake / price) or DEAD AIR.
    Dead air = no kept word AND no sound event (SFX, music) AND no scene change, longer than dead_air_s.
    'finished' clips (an AI ad / already edited video: speech covers < 50 % of it, or project.json {"mode": "finished"}) keep
    every non-speech stretch that carries sound, a scene change or on-screen action WHOLE: cutting inside it would chop the
    picture story (product reveal, end card). 'talking' (raw talking-head A-roll) cuts every pause between words (coughs, clicks and room noise included)."""
    kit = p.kit; c = kit["cuts"]
    wj = p.j("words.json"); words = wj["words"]; dur = wj["duration"]
    speech = sum(w["e"] - w["s"] for w in words)
    mode = p.cfg.get("mode") or ("talking" if p.cfg.get("voiceover") else ("finished" if speech < 0.5 * dur else "talking"))
    act = activity(p, dur); sound, scene, motion, levels = classify(act, c)
    mark_words(words, kit); cue_retakes(words); retakes(words, kit); false_starts(words, kit)
    for cw in p.overrides().get("cut_words", []):   # editor / owner decision on a span of words: {"from": i, "to": j, "reason": "..."}
        for w in words[cw["from"]:cw["to"] + 1]: w["drop"] = cw.get("reason", "cut on request")
    R = 100; N = int(math.ceil(dur * R)) + 1
    def W(t): return min(N, max(0, int(round(t * R))))
    def win(t): return min(len(sound) - 1, max(0, int(t * 10)))
    # isolated interjection ('Hmm' as a reaction between actions) in a finished clip is a sound of the scene, not a filler
    if mode == "finished":
        for i, w in enumerate(words):
            if w["drop"] and w["drop"].startswith("filler"):
                pv = words[i-1]["e"] if i else -9; nx = words[i+1]["s"] if i + 1 < len(words) else 9e9
                if w["s"] - pv > 0.6 and nx - w["e"] > 0.6: w["drop"] = None; w["note"] = "kept: isolated reaction sound in a finished clip"
    drop = [False] * N; prot = [False] * N; inword = [False] * N
    for i, w in enumerate(words):
        pb, pa = (0, 0) if w["drop"] else (c["pad_before_s"], c["pad_after_s"])
        for k in range(W(w["s"] - pb), W(w["e"] + pa)): inword[k] = True
        if w["drop"]:
            e = w["e"]
            if i + 1 < len(words) and words[i+1]["drop"] and words[i+1]["s"] - e < 1.5: e = words[i+1]["s"]   # a dropped run is cut whole
            for k in range(W(w["s"]), W(e)): drop[k] = True
        else:
            for k in range(W(w["s"] - c["pad_before_s"]), W(w["e"] + c["pad_after_s"])): prot[k] = True
    dead = [False] * N; kept_gaps = []
    k = 0
    while k < N:                                   # every stretch without words
        if inword[k]: k += 1; continue
        j = k
        while j < N and not inword[j]: j += 1
        a, b = k / R, j / R
        ws = range(win(a), win(max(a, b - 0.001)) + 1)
        has_sound = any(sound[i] for i in ws); has_scene = any(scene[i] for i in ws)
        mot = sum(motion[i] for i in ws) / max(1, len(ws))
        if mode == "finished" and (has_sound or has_scene or mot >= c.get("action_ydif", 3.0)):
            why = ", ".join(x for x in ("sound effect / music" if has_sound else "", "scene change" if has_scene else "",
                                         f"on-screen action (motion {mot:.1f})" if mot >= c.get("action_ydif", 3.0) else "") if x)
            if b - a > c["dead_air_s"]: kept_gaps.append({"start": round(a, 2), "end": round(b, 2), "reason": f"not cut: {why}"})
        else:
            ws_ = list(range(win(a), win(max(a, b - 0.001)) + 1))
            loud = sum(1 for i in ws_ if sound[i]) / max(1, len(ws_))
            if b - a > 0.6 and loud > 0.4 and not any(drop[x] for x in range(k, j)):
                # real voice with no transcript (whisper missed 'aapne pehen rakhi ho' on Project 2 and it was cut as dead air): keep, flag
                kept_gaps.append({"start": round(a, 2), "end": round(b, 2), "reason": f"not cut: voice heard ({loud:.0%} loud) but no transcript, check the captions here"})
            else:
                for kk in range(k, j): dead[kk] = True  # raw talking-head A-roll: every pause between words is dead air (as before)
        k = j
    cutm = [(drop[k] or dead[k]) and not prot[k] for k in range(N)]
    # cut runs; pure dead-air runs must be longer than the allowed pause (pads already left a breath)
    runs, k = [], 0
    while k < N:
        if not cutm[k]: k += 1; continue
        j = k
        while j < N and cutm[j]: j += 1
        has_drop = any(drop[x] for x in range(k, j))
        if has_drop or (j - k) / R > c["dead_air_s"] - c["pad_before_s"] - c["pad_after_s"]: runs.append((k / R, min(dur, j / R)))
        k = j
    cuts = []
    for s0, s1 in runs:
        dropped = [w for w in words if w["drop"] and w["s"] < s1 and w["e"] > s0]
        gap = s1 - s0
        if dropped:
            reasons = sorted({w["drop"].split(" (kept")[0] for w in dropped})
            reason = "; ".join(reasons) + (f" + {gap:.2f}s total removed" if gap > 1 else "")
            text = " ".join(w["w"] for w in dropped)
        else:
            reason = ("leading silence" if s0 < 0.02 else "trailing silence" if s1 >= dur - 0.02 else "dead air") + f" {gap:.2f}s"
            text = ""
        cuts.append({"id": f"C{len(cuts)+1}", "start": round(s0, 3), "end": round(s1, 3), "reason": reason, "text": text,
                     "restored": False, "kind": "words" if dropped else "silence"})
    rest = [x for x in cuts if x["id"] in set(restore)]
    for x in rest: x["restored"] = True
    # kept segments = complement of the active cuts, snapped to the frame grid so audio and video stay frame-exact
    fps = kit['canvas']['fps']; segs, t = [], 0.0
    for x in [x for x in cuts if not x["restored"]]:
        if x["start"] > t: segs.append([t, x["start"]])
        t = x["end"]
    if t < dur: segs.append([t, dur])
    for s in segs: s[0] = math.floor(s[0] * fps + 1e-6) / fps; s[1] = min(dur, math.ceil(s[1] * fps - 1e-6) / fps)
    segs = [s for s in segs if s[1] - s[0] > 0.5 / fps]
    merged = []
    for s in sorted(segs):
        if merged and s[0] <= merged[-1][1] + 0.001: merged[-1][1] = max(merged[-1][1], s[1])
        else: merged.append(s)
    out_t, S = 0.0, []
    for s0, s1 in merged:
        S.append({"src_s": round(s0, 3), "src_e": round(s1, 3), "out_s": round(out_t, 3), "out_e": round(out_t + s1 - s0, 3)}); out_t += s1 - s0
    restored_spans = [(x["start"], x["end"]) for x in rest]
    KW = []
    for w in words:
        inrest = any(a <= w["s"] < b for a, b in restored_spans)
        if w["drop"] and not inrest: continue
        seg = next((s for s in S if s["src_s"] - 0.001 <= w["s"] < s["src_e"]), None)
        if not seg: continue
        os_ = seg["out_s"] + max(0, w["s"] - seg["src_s"]); oe = seg["out_s"] + min(seg["src_e"], w["e"]) - seg["src_s"]
        KW.append({"i": w["i"], "w": w["w"], "s": w["s"], "e": w["e"], "os": round(os_, 3), "oe": round(max(oe, os_ + 0.05), 3), "flag": w["flag"]})
    shots, i = [], 0                               # picture shot changes (dissolve / cut) in OUTPUT time, for scene splitting
    spike = [mo > max(c.get("scene_ydif_min", 15), 3 * levels["motion_median"]) for mo in motion]
    while i < len(spike):
        if not spike[i]: i += 1; continue
        j = i
        while j < len(spike) and spike[j]: j += 1
        t = (i + j) / 2 / 10
        seg = next((s for s in S if s["src_s"] <= t < s["src_e"]), None)
        if seg: shots.append(round(seg["out_s"] + t - seg["src_s"], 2))
        i = j
    notes = kept_gaps + [{"start": w["s"], "end": w["e"], "reason": w["note"] + f" '{w['w']}'"} for w in words if w.get("note")]
    res = {"segments": S, "cuts": cuts, "kept_gaps": sorted(notes, key=lambda x: x["start"]), "words": KW, "out_duration": round(out_t, 3),
           "src_duration": dur, "mode": mode, "levels": levels, "shots": shots,
           "stats": {"removed_s": round(dur - out_t, 2), "n_cuts": len(cuts), "kept_words": len(KW), "src_words": len(words), "mode": mode}}
    p.save("cuts.json", res); return res


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); p = Project(a.project, a.raw, a.out)
    r = build(p, p.overrides().get("restore_cuts", []))
    print(r["stats"], f"out {r['out_duration']}s")
    for x in r["cuts"]: print(x["id"], f"{x['start']:.2f}-{x['end']:.2f}", x["reason"], "|", x["text"][:50])
    for x in r["kept_gaps"]: print("KEPT", f"{x['start']:.2f}-{x['end']:.2f}", x["reason"])
