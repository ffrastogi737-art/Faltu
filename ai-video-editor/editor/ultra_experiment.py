"""srk-ultra experiment loop: render the SAME beats under 2-3 experiment presets (Brand Kit/styles/srk-ultra.json "experiments")
and tile them into one comparison sheet, so Claude can look, score and keep the winner (log in EXPERIMENT_LOG.md).
  python editor/ultra_experiment.py --project 2 --variants baseline exp_kinetic_hook exp_ref_rhythm [--t 0.5 1.4 2.9 10.4]
Times default to the key beats of the plan (hook, first window, first depth shot after the hook, first HUD module).
Writes work/exp/<variant>/fNNNNN.jpg + work/exp/compare.jpg. The project's chosen preset stays whatever project.json "experiment" says."""
import argparse
from common import *
import plan as planner, ultra, ultra_stills


def key_times(pl):
    sh = pl.get("shots", []); t = [0.5, 1.4]
    w = next((s for s in sh if s["treat"] == "window"), None); d = next((s for s in sh if s["treat"] == "depth" and s["os"] > 3), None)
    m = next(iter(pl.get("modules", [])), None)
    t += [w["os"] + 0.6] if w else []; t += [d["os"] + 0.7] if d else []; t += [m["os"] + 1.2] if m else []
    return t


def variant_plan(p, name):
    pj = p.raw / "project.json"; cfg = json.loads(pj.read_text()); old = cfg.get("experiment")
    try:
        cfg["experiment"] = None if name == "baseline" else name; pj.write_text(json.dumps(cfg, indent=1, ensure_ascii=False))
        p.cfg = cfg; planner.build(p); return ultra.enrich(p)
    finally:
        cfg["experiment"] = old
        if old is None: cfg.pop("experiment", None)
        pj.write_text(json.dumps(cfg, indent=1, ensure_ascii=False)); p.cfg = cfg


def compare(p, variants, times):
    import cv2, numpy as np
    rows = []
    for v in variants:
        pl = variant_plan(p, v); fs = ultra_stills.stills(p, times, 0.35, plan=pl, out=p.work / "exp" / v)
        ims = [cv2.imread(str(f)) for f in fs]
        ims = [cv2.resize(i, (240, 427)) for i in ims if i is not None]
        lab = np.zeros((427, 150, 3), np.uint8); cv2.putText(lab, v.replace("exp_", ""), (6, 210), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
        rows.append(np.hstack([lab] + ims))
    out = p.work / "exp" / "compare.jpg"; cv2.imwrite(str(out), np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])
    planner.build(p); ultra.enrich(p)                                    # back to the project's own preset
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="2"); ap.add_argument("--variants", nargs="+", default=["baseline", "exp_kinetic_hook", "exp_ref_rhythm"])
    ap.add_argument("--t", type=float, nargs="*"); a = ap.parse_args(); p = Project(a.project)
    print(compare(p, a.variants, a.t or key_times(p.j("plan.json"))))
