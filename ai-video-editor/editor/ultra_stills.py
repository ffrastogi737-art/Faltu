"""srk-ultra visual check without a video render: python editor/ultra_stills.py --project 2 --t 0.2 1.0 2.4 ... (seconds) [--scale 0.5]
Writes Storyboards/Project N/work/stills/fNNNNN.jpg (one Remotion bundle for all frames)."""
import argparse
from common import *
import remotion_render as R


def stills(p, times, scale=0.5, plan=None, out=None):
    pub = R.prepare_public(p); pl = plan or p.j("plan.json"); props = p.work / "props_still.json"; props.write_text(json.dumps({"plan": pl}, ensure_ascii=False))
    out = Path(out) if out else p.work / "stills"; out.mkdir(parents=True, exist_ok=True)
    env = {**os.environ, **({"CHROME": CHROME} if CHROME else {})}
    r = subprocess.run(["node", str(R.REMOTION / "stills.cjs"), str(pub), str(props), str(out), str(scale)] + [str(int(round(t * 30))) for t in times],
                       cwd=R.REMOTION, capture_output=True, text=True, env=env)
    if r.returncode: sys.exit(r.stderr[-3000:])
    return [Path(x) for x in r.stdout.splitlines() if x.strip()]


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="2"); ap.add_argument("--t", type=float, nargs="+", required=True); ap.add_argument("--scale", type=float, default=0.5)
    a = ap.parse_args(); [print(x) for x in stills(Project(a.project), a.t, a.scale)]
