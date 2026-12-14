"""Cheap style check: one still frame per caption style (no video render).  python editor/style_stills.py --project 1 [--t 4.3]
Writes work/style_<name>.png so the auto-picked style can be compared with the others before spending a full render."""
import argparse
from common import *
import plan as P, remotion_render as R

def stills(p, t=None):
    ov_path = p.overrides_path; old = ov_path.read_text() if ov_path.exists() else None; out = []
    try:
        for f in sorted(P.STYLES.glob("*.json")):
            ov = json.loads(old) if old else {}; ov["caption_style"] = f.stem; ov_path.write_text(json.dumps(ov))
            pl = P.build(p); tt = t if t is not None else next((w["os"] + 0.15 for w in pl["words"] if w["hl"]), pl["duration"] / 3)
            pub = R.prepare_public(p); props = p.work / "props_still.json"; props.write_text(json.dumps({"plan": pl}, ensure_ascii=False))
            png = p.work / f"style_{f.stem}.png"
            cmd = ["npx", "remotion", "still", R.REMOTION / "index.tsx", "KlayoEdit", png, f"--props={props}", f"--public-dir={pub}",
                   f"--frame={int(tt * 30)}", "--scale=0.5", "--log=error", "--overwrite"] + ([f"--browser-executable={CHROME}"] if CHROME else [])
            r = subprocess.run([str(c) for c in cmd], cwd=R.KIT, capture_output=True, text=True)
            if r.returncode: sys.exit(r.stderr[-1500:])
            out.append(png)
    finally:
        if old is None: ov_path.unlink(missing_ok=True)
        else: ov_path.write_text(old)
        P.build(p)                                   # restore the auto-picked plan
    return out

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out"); ap.add_argument("--t", type=float)
    a = ap.parse_args(); [print(x) for x in stills(Project(a.project, a.raw, a.out), a.t)]
