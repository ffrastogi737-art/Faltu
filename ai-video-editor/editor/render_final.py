"""FINAL render (1080x1920 H.264 mp4 into Exports/). Run ONLY after the owner says: "Scenes are approved, create the final video."
Refuses to run without --owner-approved. Supports v2/v3 re-renders (--version v2) after more feedback (overrides.json is re-applied)."""
import argparse, datetime
from common import *
import audio, cutlist, plan as planner, remotion_render


def final(p, version="v1"):
    cutlist.build(p, p.overrides().get("restore_cuts", [])); pl = planner.build(p)     # re-apply the latest feedback
    if p.kit["forbidden"]["price_words"]:      # only styles with a no-price rule (KLAYO)
        bad = [c["text"] for c in pl["captions"] if re.search(r"\d{3,}|\u20b9|\brs\b|\bprice\b|\bmrp\b", c["text"], re.I)]
        if bad: sys.exit(f"STOP: price-like caption text {bad}: fix before rendering (style rule: never any price)")
    if p.kit.get("cta") and (not pl["cta"] or pl["cta"]["text"] != p.kit["cta"]["text"]): sys.exit("STOP: CTA text differs from the style kit")
    audio.build(p)
    p.exports.mkdir(parents=True, exist_ok=True)
    silent = p.work / "final_silent.mp4"; out = p.exports / f"Project {p.n}_{version}.mp4"
    remotion_render.render(p, silent, scale=1.0, crf=18, label="final")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", p.work / "mix.m4a", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-t", pl["duration"], "-movflags", "+faststart", out])
    info = probe(out); lu = measure_lufs(out)
    rep = {"file": str(out), "w": info["w"], "h": info["h"], "duration": round(info["duration"], 2), **lu, "version": version, "rendered": datetime.datetime.utcnow().isoformat() + "Z"}
    (p.exports / f"Project {p.n}_{version}.json").write_text(json.dumps(rep, indent=1))
    return rep


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out")
    ap.add_argument("--version", default="v1"); ap.add_argument("--owner-approved", action="store_true", help="pass ONLY after the owner wrote: Scenes are approved, create the final video.")
    a = ap.parse_args()
    if not a.owner_approved: sys.exit("Refusing to render: the owner has not approved the storyboard yet (see README).")
    print(final(Project(a.project, a.raw, a.out), a.version))
