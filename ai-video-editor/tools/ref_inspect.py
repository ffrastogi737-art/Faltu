"""Inspect every reference reel: pacing / cut metrics + a keyframe grid PNG per reel (shared media pool, used by every brand).
python tools/ref_inspect.py [--refs References] [--out References/analysis]
Writes <out>/metrics.json, <out>/<ref>-grid.jpg (4x4 frames at even times, time-stamped) and <out>/<ref>-cuts.jpg (one frame
per detected cut). Metrics per reel: duration, size, scene cuts (ffmpeg scdet), cuts/s, mean / median / max shot length,
longest 'static' hold (frame-to-frame motion below a threshold), loudness (EBU R128), speech-free head (dead air at frame 1)."""
import argparse, json, re, statistics, subprocess
from pathlib import Path


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace")


def probe(f):
    d = json.loads(sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate", "-show_entries",
                       "format=duration", "-of", "json", str(f)]).stdout)
    v = next(s for s in d["streams"] if s["codec_type"] == "video"); n, dd = v["r_frame_rate"].split("/")
    return float(d["format"]["duration"]), v["width"], v["height"], float(n) / float(dd)


def cuts(f, thr=10.0):
    e = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-vf", f"scale=270:-2,scdet=threshold={thr}", "-an", "-f", "null", "-"]).stderr
    return [float(x) for x in re.findall(r"lavfi\.scd\.time:\s*([\d.]+)", e)]


def motion(f, fps=10):
    """mean abs luma difference between consecutive frames (sampled at 10 fps, 96 px wide) -> list of (t, diff)"""
    import numpy as np
    w, h = 96, 170
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    return [(round((i + 1) / fps, 2), float(x)) for i, x in enumerate(d)]


def longest_static(mo, thr=1.2):
    best, cur, start = 0.0, 0.0, 0.0
    for t, d in mo:
        if d < thr:
            cur += 0.1; best = max(best, cur)
        else:
            cur = 0.0
    return round(best, 2)


def loud(f):
    e = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    t = e[e.rfind("Summary:"):]
    m = re.search(r"I:\s+(-?[\d.]+)", t)
    return float(m.group(1)) if m else None


def head_silence(f):
    e = sh(["ffmpeg", "-hide_banner", "-nostats", "-t", "3", "-i", str(f), "-af", "silencedetect=n=-35dB:d=0.05", "-f", "null", "-"]).stderr
    m = re.search(r"silence_start:\s*(-?[\d.]+)\s.*?silence_end:\s*([\d.]+)", e, re.S)
    return round(float(m.group(2)), 2) if m and float(m.group(1)) <= 0.02 else 0.0


def grid(f, D, out, cols=4, rows=4, label=None):
    n = cols * rows; ts = [D * (i + 0.5) / n for i in range(n)]
    tmp = out.parent / "_tmp"; tmp.mkdir(exist_ok=True)
    for i, t in enumerate(ts):
        sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", str(f), "-frames:v", "1", "-vf",
            f"scale=240:426:force_original_aspect_ratio=decrease,pad=240:426:(ow-iw)/2:(oh-ih)/2,drawtext=text='{t:.1f}s':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6",
            str(tmp / f"{i:02d}.png")])
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "%02d.png"), "-vf", f"tile={cols}x{rows}:padding=4:color=black", "-frames:v", "1", "-q:v", "5", str(out)])
    for p in tmp.glob("*.png"): p.unlink()
    tmp.rmdir()


def cut_strip(f, cs, out, maxn=16):
    if not cs: return
    pick = cs if len(cs) <= maxn else [cs[round(i * (len(cs) - 1) / (maxn - 1))] for i in range(maxn)]
    tmp = out.parent / "_tmpc"; tmp.mkdir(exist_ok=True)
    for i, t in enumerate(pick):
        sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t + 0.08:.2f}", "-i", str(f), "-frames:v", "1", "-vf",
            f"scale=240:426:force_original_aspect_ratio=decrease,pad=240:426:(ow-iw)/2:(oh-ih)/2,drawtext=text='cut {t:.1f}s':x=6:y=6:fontsize=20:fontcolor=cyan:box=1:boxcolor=black@0.6",
            str(tmp / f"{i:02d}.png")])
    k = len(pick); cols = min(4, k); rows = (k + cols - 1) // cols
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "%02d.png"), "-vf", f"tile={cols}x{rows}:padding=4:color=black", "-frames:v", "1", "-q:v", "5", str(out)])
    for p in tmp.glob("*.png"): p.unlink()
    tmp.rmdir()


def main():
    ap = argparse.ArgumentParser(); root = Path(__file__).resolve().parent.parent
    ap.add_argument("--refs", default=str(root / "References")); ap.add_argument("--out", default=str(root / "References" / "analysis"))
    a = ap.parse_args(); refs, out = Path(a.refs), Path(a.out); out.mkdir(parents=True, exist_ok=True)
    res = {}
    for f in sorted(p for p in refs.iterdir() if p.suffix.lower() in {".mp4", ".mov", ".webm", ".m4v"}):
        D, w, h, fps = probe(f); cs = cuts(f); mo = motion(f)
        bounds = [0.0] + cs + [D]; shots = [round(b - a_, 2) for a_, b in zip(bounds, bounds[1:]) if b - a_ > 0.05]
        md = [d for _, d in mo]
        r = {"duration": round(D, 2), "size": f"{w}x{h}", "fps": round(fps, 2), "cuts": len(cs), "cuts_per_s": round(len(cs) / D, 3),
             "shot_mean_s": round(statistics.mean(shots), 2), "shot_median_s": round(statistics.median(shots), 2), "shot_max_s": max(shots),
             "longest_static_s": longest_static(mo), "motion_mean": round(statistics.mean(md), 2) if md else None,
             "lufs": loud(f), "head_silence_s": head_silence(f), "cut_times": [round(c, 2) for c in cs]}
        grid(f, D, out / f"{f.stem}-grid.jpg"); cut_strip(f, cs, out / f"{f.stem}-cuts.jpg")
        res[f.stem] = r
        print(f"{f.stem}: {D:.1f}s {w}x{h} cuts={len(cs)} ({r['cuts_per_s']}/s) shot mean {r['shot_mean_s']} med {r['shot_median_s']} max {r['shot_max_s']}"
              f" static_max {r['longest_static_s']}s motion {r['motion_mean']} lufs {r['lufs']} head_sil {r['head_silence_s']}")
    (out / "metrics.json").write_text(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
