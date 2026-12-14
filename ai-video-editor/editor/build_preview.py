"""Stage 5: low-res PROXY preview of the exact same composition (Remotion, scale 0.35) + per-scene clips and posters.
This is NOT the final render (that is render_final.py and needs the owner's approval)."""
import argparse
from common import *
import audio, remotion_render


def build(p, force_audio=True):
    plan = p.j("plan.json")
    if force_audio or not (p.work / "mix.m4a").exists(): audio.build(p)
    media = p.story / "media"; shutil.rmtree(media, ignore_errors=True); media.mkdir(parents=True)
    silent = p.work / "preview_silent.mp4"
    remotion_render.render(p, silent, scale=0.35, crf=28, label="preview")
    full = media / "full.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", p.work / "mix.m4a", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", 26,
         "-g", 15, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-t", plan["duration"], "-movflags", "+faststart", full])
    for s in plan["scenes"]:
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", s["os"], "-to", s["oe"], "-i", full, "-c:v", "libx264", "-preset", "veryfast", "-crf", 27, "-c:a", "aac", "-b:a", "80k",
             "-movflags", "+faststart", media / f"{s['id']}.mp4"])
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", (s["os"] + s["oe"]) / 2, "-i", full, "-frames:v", 1, "-q:v", 4, media / f"{s['id']}.jpg"])
    for o in plan["overlays"]:      # tiny thumbnails of the assets for the dashboard
        src = p.assets_dir / o["file"]; dst = media / f"asset_{Path(o['file']).stem}.jpg"
        if not dst.exists():
            run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-frames:v", 1, "-vf", "scale=160:-2", dst])
    return media


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out"); ap.add_argument("--reuse-audio", action="store_true")
    a = ap.parse_args(); print(build(Project(a.project, a.raw, a.out), not a.reuse_audio))
