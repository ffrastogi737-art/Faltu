"""Link-to-frame reference learner (srk-ultra, 16 Dec 2026).

  python tools/analyze_refs.py                         # every References/*.mp4
  python tools/analyze_refs.py https://www.instagram.com/reel/XXXX/ References/ref-09.mp4 ...

An Instagram / YouTube URL is downloaded with the repo's own yt-dlp (tools/.venv, installed by setup.sh) into References/ref-NN.mp4
(the link is appended to References/links.md). A cloud IP is often rate-limited or asked to log in: the reason is printed and written to
References/notes/_download-log.md, never silent. Per video it writes:
  References/frames/<id>/t_<sec>.jpg       keyframes: every cut (+0.1 s) and an even 1.5 fps grid (git-ignored, regenerable)
  References/notes/<id>-sheet.jpg          one contact sheet of all keyframes, time-stamped (tracked: future sessions can SEE the reel)
  References/notes/<id>.md                 metrics block (auto) + "Frame-by-frame breakdown" written by Claude after looking (kept on re-runs)
  References/reference-dna.json            per-reel metrics + pooled rules (cut interval, motion / zoom speed, SFX/beat density) that
                                           srk-ultra experiments read (presets "exp_ref_rhythm" ...)
Metrics: cut timestamps (ffmpeg scdet), mean / median cut interval, longest static hold, optical-flow motion (px/s), zoom speed (%/s,
from flow divergence), pan speed, audio onset density (hits/s = SFX + beat + syllable attacks), loudness."""
import argparse, json, re, statistics, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REFS = ROOT / "References"; FR = REFS / "frames"; NOTES = REFS / "notes"; DNA = REFS / "reference-dna.json"
YTDLP = next((p for p in (ROOT / "tools/.venv/bin/yt-dlp", ROOT / "tools/.bin/yt-dlp") if p.exists()), "yt-dlp")
BEGIN, END = "<!-- metrics:begin (auto, tools/analyze_refs.py) -->", "<!-- metrics:end -->"


def sh(cmd, **kw):
    return subprocess.run([str(c) for c in cmd], capture_output=True, text=True, errors="replace", **kw)


def download(url):
    n = 1 + max([int(m.group(1)) for f in REFS.glob("ref-*.mp4") if (m := re.match(r"ref-(\d+)", f.stem))] or [0])
    out = REFS / f"ref-{n:02d}.mp4"
    r = sh([YTDLP, "--no-playlist", "-f", "mp4/bestvideo*+bestaudio/best", "--merge-output-format", "mp4", "-o", out, url], timeout=600)
    if r.returncode or not out.exists():
        err = (r.stderr or r.stdout)[-600:]
        why = ("rate-limited (HTTP 429) - this cloud IP is throttled, retry later or send the mp4" if "429" in err
               else "login required / private reel - send the mp4 into References/" if re.search(r"login|cookies|private|not available", err, re.I)
               else "blocked (HTTP 403) - send the mp4" if "403" in err else "download failed")
        NOTES.mkdir(parents=True, exist_ok=True)
        with open(NOTES / "_download-log.md", "a") as f: f.write(f"- {url}: {why}\n  ```\n  {err.strip()[-300:]}\n  ```\n")
        print(f"[download] {url}: {why}"); return None
    with open(REFS / "links.md", "a") as f: f.write(f"{url}  -> {out.name} (analyze_refs.py)\n")
    print(f"[download] {url} -> {out.name}"); return out


def probe(f):
    d = json.loads(sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate", "-show_entries", "format=duration", "-of", "json", f]).stdout)
    v = next(s for s in d["streams"] if s["codec_type"] == "video"); a, b = v["r_frame_rate"].split("/")
    return float(d["format"]["duration"]), v["width"], v["height"], round(float(a) / float(b), 2)


def cuts(f, thr=10.0):
    e = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vf", f"scale=270:-2,scdet=threshold={thr}", "-an", "-f", "null", "-"]).stderr
    return [round(float(x), 2) for x in re.findall(r"lavfi\.scd\.time:\s*([\d.]+)", e)]


def flow(f, fps=6, w=180):
    """optical flow between consecutive frames: per-step motion magnitude (px of a 1080-wide frame per s), zoom (%/s, + = push in), pan (px/s)"""
    import numpy as np, cv2
    cap = cv2.VideoCapture(str(f)); src_fps = cap.get(cv2.CAP_PROP_FPS) or 30; step = max(1, round(src_fps / fps)); prev = None; k = 0; out = []
    while True:
        ok, fr = cap.read()
        if not ok: break
        if k % step == 0:
            g = cv2.cvtColor(cv2.resize(fr, (w, int(w * fr.shape[0] / fr.shape[1]))), cv2.COLOR_BGR2GRAY)
            if prev is not None:
                fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
                H, W = g.shape; yy, xx = np.mgrid[0:H, 0:W]; rx, ry = xx - W / 2, yy - H / 2; rn = np.sqrt(rx ** 2 + ry ** 2) + 1e-6
                radial = (fl[..., 0] * rx + fl[..., 1] * ry) / rn                          # outward flow = zoom in
                sc = 1080 / W * fps
                out.append({"t": round(k / src_fps, 2), "mag": float(np.sqrt((fl ** 2).sum(-1)).mean() * sc),
                            "zoom": float((radial / rn).mean() * fps * 100), "pan": float(fl[..., 0].mean() * sc)})
            prev = g
        k += 1
    cap.release(); return out


def onsets(f):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    if len(x) < 16000: return 0.0, None
    hop = 160; n = len(x) // hop; rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-10); lg = 20 * np.log10(rms)
    d = np.maximum(0, np.diff(lg, prepend=lg[0])); thr = max(6.0, np.percentile(d, 97)); hits, last = 0, -1
    for i in range(1, n - 1):
        if d[i] >= thr and d[i] >= d[i - 1] and d[i] >= d[i + 1] and i - last >= 12 and lg[i] > lg.max() - 40: hits += 1; last = i
    lu = re.findall(r"I:\s+(-?[\d.]+) LUFS", sh(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"]).stderr)
    return round(hits / (n / 100), 2), (float(lu[-1]) if lu else None)                                     # the last "I:" is the summary


def keyframes(f, rid, dur, cut_t, fps=1.5):
    d = FR / rid; d.mkdir(parents=True, exist_ok=True)
    for x in d.glob("*.jpg"): x.unlink()
    ts = sorted({round(i / fps, 2) for i in range(int(dur * fps) + 1) if i / fps < dur - 0.05} | {round(min(dur - 0.05, c + 0.1), 2) for c in cut_t})
    for t in ts:
        sh(["ffmpeg", "-v", "error", "-y", "-ss", t, "-i", f, "-frames:v", 1, "-vf", "scale=270:-2", "-q:v", 4, d / f"t_{t:06.2f}.jpg"])
    return ts


def sheet(rid, ts, cut_t, cols=8):
    """contact sheet: every keyframe with its time; frames right after a cut get a red label"""
    import cv2, numpy as np
    ims = []
    for t in ts:
        im = cv2.imread(str(FR / rid / f"t_{t:06.2f}.jpg"))
        if im is None: continue
        im = cv2.resize(im, (150, int(150 * im.shape[0] / im.shape[1])))
        cut = any(abs(t - (c + 0.1)) < 0.06 for c in cut_t)
        cv2.rectangle(im, (0, 0), (74, 20), (0, 0, 200) if cut else (0, 0, 0), -1)
        cv2.putText(im, f"{t:.1f}{'C' if cut else ''}", (3, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1, cv2.LINE_AA); ims.append(im)
    if not ims: return None
    h = max(i.shape[0] for i in ims); ims = [cv2.copyMakeBorder(i, 0, h - i.shape[0], 0, 0, cv2.BORDER_CONSTANT) for i in ims]
    while len(ims) % cols: ims.append(np.zeros_like(ims[0]))
    grid = np.vstack([np.hstack(ims[r:r + cols]) for r in range(0, len(ims), cols)])
    out = NOTES / f"{rid}-sheet.jpg"; cv2.imwrite(str(out), grid, [cv2.IMWRITE_JPEG_QUALITY, 72]); return out


def analyze(f):
    rid = f.stem; dur, W, H, fps = probe(f); ct = cuts(f)
    shots = [b - a for a, b in zip([0.0] + ct, ct + [dur])]
    fl = flow(f); mags = [x["mag"] for x in fl]; zooms = [x["zoom"] for x in fl]; pans = [abs(x["pan"]) for x in fl]
    # longest stretch with no cut and almost no motion = a static hold
    hold, run, still = 0.0, 0.0, statistics.median(mags) * 0.25 if mags else 0
    for x in fl:
        run = run + 1 / 6 if x["mag"] < max(4.0, still) and not any(abs(x["t"] - c) < 0.2 for c in ct) else 0.0; hold = max(hold, run)
    dens, lufs = onsets(f)
    ts = keyframes(f, rid, dur, ct); sh_ = sheet(rid, ts, ct)
    m = {"id": rid, "file": f.name, "duration": round(dur, 2), "size": [W, H], "fps": fps, "cuts": ct, "n_cuts": len(ct),
         "cut_interval_mean": round(dur / (len(ct) + 1), 2), "cut_interval_median": round(statistics.median(shots), 2), "shot_max": round(max(shots), 2),
         "motion_px_s": round(statistics.mean(mags), 1) if mags else 0, "zoom_pct_s_mean": round(statistics.mean(zooms), 2) if zooms else 0,
         "zoom_pct_s_p90": round(sorted(abs(z) for z in zooms)[int(len(zooms) * 0.9)] if zooms else 0, 2), "pan_px_s": round(statistics.mean(pans), 1) if pans else 0,
         "static_hold_max_s": round(hold, 2), "audio_hits_per_s": dens, "lufs": lufs, "keyframes": len(ts), "sheet": sh_.name if sh_ else None}
    note = NOTES / f"{rid}.md"; block = BEGIN + "\n" + "\n".join(f"- {k}: {v if k != 'cuts' else ', '.join(map(str, v)) or 'none'}" for k, v in m.items()) + "\n" + END
    old = note.read_text() if note.exists() else f"# {rid}\n\n{BEGIN}\n{END}\n\n## Frame-by-frame breakdown\n(to write: look at {rid}-sheet.jpg)\n"
    note.write_text(re.sub(re.escape(BEGIN) + ".*?" + re.escape(END), lambda _: block, old, flags=re.S))
    print(f"[{rid}] {dur:.1f}s, {len(ct)} cuts (every {m['cut_interval_mean']}s), motion {m['motion_px_s']} px/s, zoom p90 {m['zoom_pct_s_p90']}%/s, "
          f"hold {m['static_hold_max_s']}s, {dens} audio hits/s -> {note.relative_to(ROOT)}")
    return m


def pool(refs):
    """pooled pacing rules the experiments use (median over reels; talking-head one-takes with no cuts are kept apart)"""
    cut_reels = [r for r in refs.values() if r["n_cuts"] >= 3]
    med = lambda k, rs: round(statistics.median([r[k] for r in rs]), 2) if rs else None
    return {"cut_interval_median_s": med("cut_interval_mean", cut_reels), "fastest_cut_interval_s": min((r["cut_interval_mean"] for r in cut_reels), default=None),
            "static_hold_median_s": med("static_hold_max_s", list(refs.values())), "zoom_p90_median_pct_s": med("zoom_pct_s_p90", list(refs.values())),
            "audio_hits_per_s_median": med("audio_hits_per_s", list(refs.values())), "reels_with_cuts": len(cut_reels), "reels": len(refs)}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("items", nargs="*"); a = ap.parse_args()
    NOTES.mkdir(parents=True, exist_ok=True); FR.mkdir(parents=True, exist_ok=True)
    files = []
    for it in a.items or [str(x) for x in sorted(REFS.glob("*.mp4"))]:
        if re.match(r"https?://", it):
            f = download(it)
            if f: files.append(f)
        else: files.append(Path(it) if Path(it).exists() else REFS / it)
    dna = json.loads(DNA.read_text()) if DNA.exists() else {"refs": {}, "visual_rules": {}}
    for f in files: dna["refs"][f.stem] = analyze(f)
    dna["pooled"] = pool(dna["refs"]); DNA.write_text(json.dumps(dna, indent=1, ensure_ascii=False))
    print("pooled:", dna["pooled"])


if __name__ == "__main__":
    main()
