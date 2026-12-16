"""Multi-clip projects (srk-ultra Day 2, 16 Dec 2026): build Raw Footage/Project N/ARoll.mp4 from several camera clips, as the editor's
project.json "assemble" list says, BEFORE the normal pipeline (transcribe -> cuts -> plan) runs on it.

  "assemble": [{"clip": "1000061960.mp4", "ss": 0.0, "to": 11.0,
                "replace": [{"from": 8.5, "to": 10.5, "clip": "1000061961.mp4", "ss": 15.0}],      # picture only, clip time
                "ramp": [{"from": 6.5, "to": 13.5, "speeds": [1.35, 0.55, 1.25], "split": [0.3, 0.4, 0.3]}]}]   # picture only
Clips live in Raw Footage/Project N/Clips/. The audio of every piece is the clip's own sound, untouched (replacements and speed ramps only
change the PICTURE, the voice stays in sync with its words). A ramp keeps its length: sum(split_i * speed_i) must be ~1 (checked).
Phone HDR clips (HLG / PQ) are tone-mapped to SDR here (visuals.HDR_TO_SDR) before anything else.
Word times: if project.json "clip_words" points to a JSON {clip: [{"w","s","e"}...]} (clip time), words.pinned.json is written for the
assembled timeline so the long transcription is not run twice."""
import argparse
from common import *


def _seg(src, ss, dur, out, speed=1.0, fps=30, hdr=False):
    vf = (__import__("visuals").HDR_TO_SDR if hdr else "") + f"setpts=(PTS-STARTPTS)/{speed},fps={fps},format=yuv420p"
    run(["ffmpeg", "-y", "-loglevel", "error", "-ss", ss, "-t", dur * speed, "-i", src, "-an", "-vf", vf, "-t", dur, "-c:v", "libx264", "-preset", "veryfast",
         "-crf", 15, "-g", 15, out])


def pieces_video(clips, pc):
    """list of (src, ss, dur, speed) covering the piece [ss, to) in the piece's own time"""
    a, b = pc["ss"], pc["to"]; events = []
    for r in pc.get("replace", []):
        events.append((r["from"], r["to"], ("rep", r)))
    for r in pc.get("ramp", []):
        events.append((r["from"], r["to"], ("ramp", r)))
    events.sort(key=lambda e: e[0]); out, t = [], a
    for s0, s1, (kind, r) in events:
        s0, s1 = max(a, s0), min(b, s1)
        if s1 <= t: continue
        if s0 > t: out.append((clips / pc["clip"], t, s0 - t, 1.0))
        if kind == "rep" and not r.get("speeds"):
            out.append((clips / r["clip"], r["ss"], s1 - s0, 1.0))
        elif kind == "rep":                                     # replacement shot with its own speed ramp (e.g. finger-drape macro 135% -> 55% -> 125%)
            sp, spl = r["speeds"], r.get("split", [1 / len(r["speeds"])] * len(r["speeds"])); src_t = r["ss"]
            for v, fct in zip(sp, spl):
                d = (s1 - s0) * fct; out.append((clips / r["clip"], src_t, d, v)); src_t += d * v
        else:
            sp, spl = r["speeds"], r.get("split", [1 / len(r["speeds"])] * len(r["speeds"]))
            assert abs(sum(x * y for x, y in zip(sp, spl)) - 1) < 0.03, f"ramp must keep its length: {sp} x {spl}"
            src_t = s0
            for v, f in zip(sp, spl):
                d = (s1 - s0) * f; out.append((clips / pc["clip"], src_t, d, v)); src_t += d * v
        t = s1
    if t < b: out.append((clips / pc["clip"], t, b - t, 1.0))
    return out


def build(p, force=False):
    A = p.cfg.get("assemble")
    if not A: return None
    clips = p.raw / "Clips"; out = p.raw / "ARoll.mp4"
    if out.exists() and not force and out.stat().st_mtime > (p.raw / "project.json").stat().st_mtime and (p.work / "assemble.json").exists(): return out
    import visuals
    tmp = p.work / "asm"; tmp.mkdir(parents=True, exist_ok=True)
    for f in tmp.glob("*"): f.unlink()
    vl, al, k = [], [], 0
    for i, pc in enumerate(A):
        for src, ss, d, sp in pieces_video(clips, pc):
            o = tmp / f"v{k:03d}.mp4"; _seg(src, ss, d, o, sp, hdr=visuals.is_hdr(src)); vl.append(f"file '{o}'"); k += 1
        ao = tmp / f"a{i:03d}.wav"
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", pc["ss"], "-t", pc["to"] - pc["ss"], "-i", clips / pc["clip"], "-vn", "-ac", 1, "-ar", 48000, ao])
        al.append(f"file '{ao}'")
    (tmp / "v.txt").write_text("\n".join(vl) + "\n"); (tmp / "a.txt").write_text("\n".join(al) + "\n")
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", 0, "-i", tmp / "v.txt", "-f", "concat", "-safe", 0, "-i", tmp / "a.txt",
         "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", out])
    # word times on the assembled timeline (from per-clip transcripts, clip time)
    cw = p.cfg.get("clip_words")
    if cw:
        src = json.loads((p.raw / cw).read_text()); words, off = [], 0.0
        for pc in A:
            anc = [w for w in src.get(pc["clip"], []) if pc["ss"] - 0.02 <= w["s"] < pc["to"] - 0.05]
            if pc.get("text") and anc:
                # the editor's own Roman-Hinglish line (whisper mis-hears this shop audio): its words are spread over the span whisper
                # heard speech in, by letter count, so captions stay in time with the voice
                a0, a1 = anc[0]["s"], min(anc[-1]["e"], pc["to"]); toks = pc["text"].split(); L = sum(len(x) + 1 for x in toks); acc = 0
                for x in toks:
                    s0 = a0 + (a1 - a0) * acc / L; acc += len(x) + 1; e0 = a0 + (a1 - a0) * acc / L
                    words.append({"w": x, "s": round(off + s0 - pc["ss"], 3), "e": round(off + e0 - pc["ss"] - 0.02, 3), "src": "editor line", "piece": pc["clip"]})
            else:
                for w in anc:
                    words.append({"w": w["w"], "s": round(off + w["s"] - pc["ss"], 3), "e": round(off + min(w["e"], pc["to"]) - pc["ss"], 3), "src": "faster-whisper", "piece": pc["clip"]})
            off += pc["to"] - pc["ss"]
        ck = 0
        for i, w in enumerate(words):
            if i and w["s"] - words[i - 1]["e"] > 0.5: ck += 1
            w["chunk"] = ck
        spans, cur = [], None
        for w in words:
            if cur and w["s"] - cur[1] < 0.6: cur[1] = w["e"]
            else:
                if cur: spans.append(cur)
                cur = [w["s"], w["e"]]
        if cur: spans.append(cur)
        res = {"language": "hi", "duration": round(off, 3), "words": words, "speech_spans": spans, "refined": True,
               "aligner": "faster-whisper medium per clip, mapped by editor/assemble.py"}
        (p.story / "words.pinned.json").write_text(json.dumps(res, ensure_ascii=False, indent=1)); (p.work / "words.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
    joins, o, spans, ramps = [], 0.0, [], []
    for i, pc in enumerate(A):
        L = pc["to"] - pc["ss"]
        if pc.get("treat"): spans.append({"os": round(o, 3), "oe": round(o + L, 3), "treat": pc["treat"]})
        for r in pc.get("replace", []):
            if r.get("speeds"): ramps.append(round(o + r["from"] - pc["ss"], 3))
            if r.get("treat"): spans.append({"os": round(o + r["from"] - pc["ss"], 3), "oe": round(o + r["to"] - pc["ss"], 3), "treat": r["treat"]})
        for r in pc.get("ramp", []): ramps.append(round(o + r["from"] - pc["ss"], 3))
        o += L
        if i < len(A) - 1: joins.append(round(o, 3))
    (p.work / "assemble.json").write_text(json.dumps({"joins": joins, "spans": spans, "ramps": ramps, "pieces": [{"clip": pc["clip"], "ss": pc["ss"], "to": pc["to"]} for pc in A]}, indent=1))
    print(f"assemble: {len(A)} pieces, {k} picture segments -> {out} ({probe(out)['duration']:.1f}s)")
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="4"); ap.add_argument("--force", action="store_true")
    a = ap.parse_args(); build(Project(a.project), a.force)
