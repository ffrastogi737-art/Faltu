"""Build a throw-away stand-in project (NOT committed) from a reference clip, to test the whole pipeline.
   python editor/make_selftest.py /tmp/selftest ['{"style":"klayo"}']      then:   python editor/edit.py all --raw /tmp/selftest/raw --out /tmp/selftest/out
The A-roll has a false start, a 0.9 s and a 0.7 s dead-air gap and a spoken price (words of the reference clip)."""
import sys
from common import *
d = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/klayo_selftest"); (d / "raw/Assets").mkdir(parents=True, exist_ok=True)
ref = ROOT / "References/ref-02.mp4"; V = ["-c:v", "libx264", "-preset", "veryfast", "-crf", 20, "-r", 30, "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", 44100, "-ac", 2]
def ff(*a): run(["ffmpeg", "-y", "-loglevel", "error", *a])
ff("-ss", 0, "-t", 2.0, "-i", ref, *V, d / "p1.mp4"); ff("-ss", 0, "-t", 5, "-i", ref, *V, d / "p2a.mp4"); ff("-ss", 5, "-t", 9, "-i", ref, *V, d / "p2b.mp4")
ff("-ss", 2, "-i", ref, "-frames:v", 1, d / "fr.png")
for n, t in (("s1", 0.9), ("s2", 0.7)):
    ff("-loop", 1, "-framerate", 30, "-i", d / "fr.png", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", t, "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", d / f"{n}.mp4")
(d / "l.txt").write_text("".join(f"file {n}.mp4\n" for n in ("p1", "s1", "p2a", "s2", "p2b")))
ff("-f", "concat", "-i", d / "l.txt", "-c", "copy", d / "raw/ARoll.mp4")
A = d / "raw/Assets"
for name, col, txt in (("klayo-stick.png", "0xFF6B2B", "STICK"), ("product-box.png", "0x8844cc", "BOX"), ("coming-soon.png", "0xC8A2E8", "COMING SOON")):
    ff("-f", "lavfi", "-i", f"color=c={col}:s=700x900,format=rgba", "-vf", f"drawtext=text='{txt}':fontsize=90:fontcolor=white:x=(w-tw)/2:y=(h-th)/2:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "-frames:v", 1, A / name)
ff("-f", "lavfi", "-i", "testsrc2=s=720x1280:r=30:d=4", "-pix_fmt", "yuv420p", A / "broll-business.mp4")
ff("-f", "lavfi", "-i", "sine=f=220:d=70", "-af", "volume=0.5,tremolo=f=2:d=0.4", A / "Music.mp3")
(d / "raw/project.json").write_text(sys.argv[2] if len(sys.argv) > 2 else "{}")   # e.g. '{"style":"klayo"}' or '{"cta":"Follow for more"}'
(A / "keywords.json").write_text('{"broll-business.mp4":["business","month"],"klayo-stick.png":["build","design"]}')
print("stand-in ready:", d)
