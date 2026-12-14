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


def build(p, restore=()):
    kit = BRAND; c = kit["cuts"]
    wj = p.j("words.json"); words = wj["words"]; dur = wj["duration"]
    mark_words(words, kit); retakes(words, kit)
    kept = [w for w in words if not w["drop"]]
    # kept runs -> segments
    runs, cur = [], []
    for w in kept:
        if cur and (w["s"] - cur[-1]["e"] > c["dead_air_s"] or any(words[x]["drop"] for x in range(cur[-1]["i"] + 1, w["i"]))):
            runs.append(cur); cur = []
        cur.append(w)
    if cur: runs.append(cur)
    segs = [[max(0, r[0]["s"] - c["pad_before_s"]), min(dur, r[-1]["e"] + c["pad_after_s"]), r[0]["i"], r[-1]["i"]] for r in runs]
    for k in range(1, len(segs)):                 # padded neighbours must not overlap
        if segs[k][0] < segs[k-1][1]:
            mid = (segs[k][0] + segs[k-1][1]) / 2; segs[k][0] = segs[k-1][1] = mid
    # cuts = complement, with reasons
    cuts, prev_end, prev_i = [], 0.0, -1
    bounds = [(s[0], s[1], s[2], s[3]) for s in segs] + [(dur, dur, len(words), len(words))]
    for s0, s1, fi, li in bounds:
        if s0 - prev_end > 0.02:
            dropped = [w for w in words[prev_i + 1:fi] if w["drop"]]
            gap = s0 - prev_end
            if dropped:
                reasons = sorted({w["drop"].split(" (kept")[0] for w in dropped})
                reason = "; ".join(reasons) + (f" + {gap:.2f}s total removed" if gap > 1 else "")
                text = " ".join(w["w"] for w in dropped)
            else:
                reason = ("leading silence" if prev_i < 0 else "trailing silence" if fi >= len(words) else "dead air") + f" {gap:.2f}s"
                text = ""
            cuts.append({"id": f"C{len(cuts)+1}", "start": round(prev_end, 3), "end": round(s0, 3), "reason": reason, "text": text,
                         "restored": False, "kind": "words" if dropped else "silence"})
        prev_end, prev_i = s1, li
    # owner vetoes: restore the cut span (kept as it was spoken)
    rest = [x for x in cuts if x["id"] in set(restore)]
    for x in rest:
        x["restored"] = True; segs.append([x["start"], x["end"], -1, -1])
    fps = kit['canvas']['fps']                    # snap to the output frame grid so audio and video stay frame-exact
    for s in segs: s[0] = math.floor(s[0] * fps + 1e-6) / fps; s[1] = min(dur, math.ceil(s[1] * fps - 1e-6) / fps)
    segs.sort(); merged = []
    for s in segs:
        if merged and s[0] <= merged[-1][1] + 0.001: merged[-1][1] = max(merged[-1][1], s[1]); merged[-1][3] = max(merged[-1][3], s[3])
        else: merged.append(s)
    out_t, S = 0.0, []
    for s0, s1, fi, li in merged:
        S.append({"src_s": round(s0, 3), "src_e": round(s1, 3), "out_s": round(out_t, 3), "out_e": round(out_t + s1 - s0, 3)}); out_t += s1 - s0
    # kept words with output times
    restored_spans = [(x["start"], x["end"]) for x in rest]
    KW = []
    for w in words:
        inrest = any(a <= w["s"] < b for a, b in restored_spans)
        if w["drop"] and not inrest: continue
        seg = next((s for s in S if s["src_s"] - 0.001 <= w["s"] < s["src_e"]), None)
        if not seg: continue
        os_ = seg["out_s"] + max(0, w["s"] - seg["src_s"]); oe = seg["out_s"] + min(seg["src_e"], w["e"]) - seg["src_s"]
        KW.append({"i": w["i"], "w": w["w"], "s": w["s"], "e": w["e"], "os": round(os_, 3), "oe": round(max(oe, os_ + 0.05), 3), "flag": w["flag"]})
    res = {"segments": S, "cuts": cuts, "words": KW, "out_duration": round(out_t, 3), "src_duration": dur,
           "stats": {"removed_s": round(dur - out_t, 2), "n_cuts": len(cuts), "kept_words": len(KW), "src_words": len(words)}}
    p.save("cuts.json", res); return res


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); p = Project(a.project, a.raw, a.out)
    r = build(p, p.overrides().get("restore_cuts", []))
    print(r["stats"], f"out {r['out_duration']}s")
    for x in r["cuts"]: print(x["id"], f"{x['start']:.2f}-{x['end']:.2f}", x["reason"], "|", x["text"][:50])
