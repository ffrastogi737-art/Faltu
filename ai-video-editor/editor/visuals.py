"""Picture track for voice-over projects (project.json {"voiceover": "voiceover.m4a"}): the speech comes from the voice-over, so the
A-roll is not cut by words. Instead the cut voice-over length is filled with shots in turn:
  main shot (A-roll, played forward, pieces of about 3 s)  <->  insert (B-roll piece or photo with a slow Ken Burns move).
The last ~3 s of the main shot are kept for the ending. Cut points are moved into the nearest pause between words (never mid-word).
When the material runs out, photos come back as close-up crops (different corner, tighter zoom) so nothing repeats exactly.
Writes work/cut_aroll.mp4 (silent, 1080x1920, 30 fps) and work/visuals.json (the shot list, shown to the owner in the storyboard).
Note: the main shot's lips are not synced to the voice-over (it was recorded apart); pieces stay short so it reads as a cutaway."""
import argparse
from common import *

MAIN_PIECE, INSERT, PHOTO, END_KEEP = 2.2, 2.6, 2.4, 3.0   # short main pieces: the voice-over is not lip-synced


def snap(t, words, lim=0.6):
    """move a cut to the middle of the nearest pause between two words (within lim s)"""
    best, bd = t, lim
    for a, b in zip(words, words[1:]):
        mid = (a["oe"] + b["os"]) / 2
        if abs(mid - t) < bd: best, bd = mid, abs(mid - t)
    return best


def shot_list(p, D, words):
    """pins (project.json "pins": [{"word": "w172", "files": [...], "each": 1.5}]) put chosen photos / clips exactly on a spoken word;
    the rest of the time is filled main shot <-> insert in turn."""
    main = probe(p.aroll)["duration"]
    pins = p.cfg.get("pins", [])
    pinned = {f for pn in pins for f in pn["files"]}
    vids = [f for f in sorted(p.assets_dir.glob("*")) if f.suffix.lower() in VIDEO_EXT and f.name not in pinned]
    pics = [f for f in sorted(p.assets_dir.glob("*")) if f.suffix.lower() in IMAGE_EXT and f.stem.lower() != "logo" and f.name not in pinned]
    vpieces = []
    for v in vids:
        d = probe(v)["duration"]; n = max(1, int(d // INSERT))
        vpieces += [{"src": v.name, "kind": "broll", "ss": round(k * d / n, 2), "len": min(INSERT, d / n)} for k in range(n)]
    photos = [{"src": f.name, "kind": "photo", "ss": 0, "len": PHOTO, "zoom": 1.0} for f in pics]
    ins = []
    while vpieces or photos:
        if vpieces: ins.append(vpieces.pop(0))
        if photos: ins.append(photos.pop(0))
    ins += [{"src": f.name, "kind": "photo", "ss": 0, "len": PHOTO, "zoom": 1.45, "focus": k % 3} for k, f in enumerate(pics)]   # close-up crops
    st = {"m": 0.0, "i": 0, "n": 0}
    main_end_start = max(0, main - END_KEEP)
    def fill(t0, t1, ending):
        out, t = [], t0
        while t < t1 - 0.05:
            left = t1 - t
            if ending and left <= END_KEEP + 2.0:            # the main shot closes the video (its last seconds), never a sliver
                out.append({"src": p.aroll.name, "kind": "main", "ss": round(max(0, main - left), 2), "len": left}); break
            use_main = st["n"] % 2 == 0 and st["m"] + MAIN_PIECE <= main_end_start
            if use_main or st["i"] >= len(ins):
                if st["m"] + MAIN_PIECE > main_end_start: st["m"] = 0.0          # material ran out: reuse the main shot from the top
                s = {"src": p.aroll.name, "kind": "main", "ss": round(st["m"], 2), "len": min(MAIN_PIECE, left)}; st["m"] += MAIN_PIECE
            else:
                s = dict(ins[st["i"]]); st["i"] += 1; s["len"] = min(s["len"], left)
            out.append(s); st["n"] += 1; t += s["len"]
        return out
    # pin windows in output time
    wins = []
    for pn in sorted(pins, key=lambda x: x.get("os", 0)):
        t = pn.get("os")
        if pn.get("word"):
            i = int(str(pn["word"]).lstrip("w")); w = next((x for x in words if x["i"] == i), None); t = w["os"] if w else None
        if t is None: continue
        each = pn.get("each", 1.5); a = snap(max(0, t - 0.1), words, 0.4); b = min(D, a + each * len(pn["files"]))
        wins.append((a, b, pn, each))
    shots, t = [], 0.0
    for a, b, pn, each in wins:
        if a > t: shots += fill(t, a, False)
        for k, f in enumerate(pn["files"]):
            kind = "broll" if Path(f).suffix.lower() in VIDEO_EXT else "photo"
            shots.append({"src": f, "kind": kind, "ss": 0, "len": min(each, b - a - k * each), "zoom": 1.0, "pinned": True})
        t = b
    shots += fill(t, D, True)
    # snap free cut points into word pauses (pinned ones stay), recompute lengths so the total is exactly D
    edges, acc = [0.0], 0.0
    for s in shots[:-1]:
        acc += s["len"]; edges.append(acc if s.get("pinned") else snap(acc, words))
    edges.append(D)
    for k in range(1, len(edges)): edges[k] = max(edges[k], edges[k - 1] + 0.4)
    edges[-1] = D
    for s, x, y in zip(shots, edges, edges[1:]): s["os"], s["oe"], s["len"] = round(x, 3), round(y, 3), round(max(0.3, y - x), 3)
    return shots


GRADES_FF = {   # ffmpeg colour grades (style "ultra.grade_ff"): luxe = warm luxury contrast, gold pushed, crushed shadows, skin kept natural
    "luxe": "eq=contrast=1.09:saturation=1.08:gamma=0.97,colorbalance=rs=0.015:bs=-0.035:rh=0.03:gh=0.012:bh=-0.04,"
            "selectivecolor=yellows='0 0.03 0.10 0':whites='0 0 0.04 0',curves=all='0/0 0.10/0.05 0.5/0.5 0.9/0.93 1/1'",
}


# phone HDR (HLG / PQ) -> SDR BEFORE any grade, so iPhone / Android HDR clips never wash out (Square Explainer kit's non-Mac path, ffmpeg zscale)
HDR_TO_SDR = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"


def is_hdr(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer", "-of", "default=nw=1:nk=1", str(path)],
                       capture_output=True, text=True)
    return r.stdout.strip().split(",")[0] in ("arib-std-b67", "smpte2084")


def render_piece(p, s, out, W, H, fps, grade=None):
    src = p.assets_dir / s["src"] if s["kind"] != "main" else p.aroll
    pre = HDR_TO_SDR if s["kind"] != "photo" and is_hdr(src) else ""
    cover = pre + f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}" + (f",{GRADES_FF[grade]}" if grade in GRADES_FF else "")
    if s["kind"] == "photo":
        n = max(2, int(round(s["len"] * fps))); z0 = s.get("zoom", 1.0); z1 = z0 + 0.08
        fx = ["iw/2-(iw/zoom/2)", "iw*0.28-(iw/zoom/2)", "iw*0.72-(iw/zoom/2)"][s.get("focus", 0)] if z0 > 1 else "iw/2-(iw/zoom/2)"
        vf = (f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
              f"zoompan=z='{z0}+{z1-z0}*on/{n}':x='{fx}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={fps},setsar=1")
        run(["ffmpeg", "-y", "-loglevel", "error", "-loop", 1, "-i", src, "-vf", vf, "-frames:v", n, "-c:v", "libx264", "-preset", "veryfast", "-crf", 17, "-pix_fmt", "yuv420p", out])
    else:
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", s["ss"], "-t", s["len"], "-i", src, "-an", "-vf", f"fps={fps},{cover},setsar=1",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", 17, "-pix_fmt", "yuv420p", out])


def logo_sides(p, shots, pl):
    """per talking-head shot: is the top-right logo box on the speaker (person mask from the selfie segmenter, 3 frames per shot)?
    then try top-left, else hide the logo for that shot. Photos / B-roll keep top-right."""
    c = pl["kit"]["captions"]; W, H = pl["kit"]["canvas"]["w"], pl["kit"]["canvas"]["h"]
    sz = c.get("logo_main_px") or c.get("logo_px") or 120; top = c.get("logo_main_top", 190); m = 44
    boxes = {"right": (W - m - sz, top, W - m, top + sz), "left": (m, top, m + sz, top + sz)}
    try:
        import cv2, numpy as np, mediapipe as mp
        from mediapipe.tasks import python as mpp
        from mediapipe.tasks.python import vision
        seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
            base_options=mpp.BaseOptions(model_asset_path=str(TOOLS / "models" / "selfie_segmenter.tflite")), output_confidence_masks=True, output_category_mask=False))
    except Exception:
        return ["right"] * len(shots)
    cap = cv2.VideoCapture(str(p.work / "cut_aroll.mp4")); out = []
    for s in shots:
        if s["kind"] != "main": out.append("right"); continue
        hit = {"right": 0.0, "left": 0.0}
        for f in (0.05, 0.3, 0.5, 0.7, 0.95):
            cap.set(cv2.CAP_PROP_POS_MSEC, (s["os"] + f * (s["oe"] - s["os"])) * 1000); ok, fr = cap.read()
            if not ok: continue
            sm = cv2.resize(fr, (540, 960)); r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(sm, cv2.COLOR_BGR2RGB)))
            mk = cv2.resize(r.confidence_masks[0].numpy_view().reshape(960, 540), (W, H))
            for k, (x0, y0, x1, y1) in boxes.items():
                pad = 70; hit[k] = max(hit[k], float((mk[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad] > 0.3).mean()))
        # strict: a clear margin (70 px) around the logo, hair edges count (mask > 0.3); 5 frames per shot
        out.append("right" if hit["right"] < 0.005 else "left" if hit["left"] < 0.005 else "none")
    cap.release(); seg.close(); return out


def timeline_shots(p, D, words, tl):
    """editor-chosen picture: project.json "timeline": [{"at": s, "src": file, "ss": s, "zoom": z, "focus": 0|1|2}], each shot runs to the next 'at'
    (snapped into a word pause), the last to the end. src "ARoll" = the main shot."""
    shots = []
    ats = [snap(x["at"], words, 0.3) if x["at"] > 0 else 0.0 for x in tl] + [D]
    for x, a, b in zip(tl, ats, ats[1:]):
        if b - a < 0.3: continue
        src = p.aroll.name if x["src"] in ("ARoll", "main") else x["src"]
        kind = "main" if src == p.aroll.name else ("broll" if Path(src).suffix.lower() in VIDEO_EXT else "photo")
        shots.append({"src": src, "kind": kind, "ss": x.get("ss", 0), "zoom": x.get("zoom", 1.0), "focus": x.get("focus", 0),
                      "os": round(a, 3), "oe": round(b, 3), "len": round(b - a, 3)})
    return shots


def build(p):
    cj = p.j("cuts.json"); pl = p.j("plan.json") or {}; D = cj["out_duration"]
    W, H, fps = p.kit["canvas"]["w"], p.kit["canvas"]["h"], p.kit["canvas"]["fps"]
    words = pl.get("words") or cj["words"]
    shots = timeline_shots(p, D, words, p.cfg["timeline"]) if p.cfg.get("timeline") else shot_list(p, D, words)
    tmp = p.work / "vis"; tmp.mkdir(exist_ok=True)
    for f in tmp.glob("*.mp4"): f.unlink()
    lst = []
    for k, s in enumerate(shots):
        o = tmp / f"{k:03d}.mp4"; render_piece(p, s, o, W, H, fps, ((pl.get("ultra") or {}).get("grade_ff"))); lst.append(f"file '{o}'")
    (tmp / "list.txt").write_text("\n".join(lst) + "\n")
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", 0, "-i", tmp / "list.txt", "-t", D, "-c:v", "libx264", "-preset", "veryfast",
         "-crf", 16, "-g", 15, "-bf", 0, "-pix_fmt", "yuv420p", "-an", p.work / "cut_aroll.mp4"])
    p.save("visuals.json", shots)
    pl = p.j("plan.json")                    # transitions and whooshes go on the PICTURE cuts in a voice-over project
    if pl is not None:
        if pl["kit"]["captions"].get("transition"): pl["cut_times"] = [s["os"] for s in shots[1:]]
        sides = logo_sides(p, shots, pl)
        pl["shots"] = [{"os": s["os"], "oe": s["oe"], "kind": s["kind"], "logo": sd} for s, sd in zip(shots, sides)]   # logo never on the speaker's head
        p.save("plan.json", pl)
    print(f"visuals: {len(shots)} shots, {sum(1 for s in shots if s['kind'] == 'main')} main / {sum(1 for s in shots if s['kind'] != 'main')} inserts, {D:.1f}s")
    return shots


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="2"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); build(Project(a.project, a.raw, a.out))
