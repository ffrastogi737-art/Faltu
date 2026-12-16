#!/usr/bin/env python3
"""One entry point.  python editor/edit.py <stage> --project 1
  all      transcribe -> cuts -> plan -> audio -> proxy preview -> storyboard dashboard (served on localhost)   [Step 6 prompt]
  revise   re-apply Storyboards/Project N/overrides.json (no re-transcribe) -> preview -> dashboard             ["We need changes in B2: ..."]
  final    final render, needs --owner-approved --version v1|v2                                               ["Scenes are approved, ..."]
"""
import argparse
from common import *
import transcribe, cutlist, plan, build_preview, storyboard, render_final


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("stage", choices=["all", "revise", "final", "transcribe", "cuts", "plan"])
    ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out"); ap.add_argument("--lang", default="auto")
    ap.add_argument("--port", type=int, default=8765); ap.add_argument("--version", default="v1"); ap.add_argument("--owner-approved", action="store_true")
    ap.add_argument("--force-transcribe", action="store_true"); ap.add_argument("--no-serve", action="store_true")
    a = ap.parse_args(); p = Project(a.project, a.raw, a.out)
    if p.cfg.get("assemble"):                  # multi-clip project: ARoll.mp4 is built from Clips/ by the editor's assemble list
        import assemble; assemble.build(p)
    if not p.aroll.exists(): sys.exit(f"ARoll not found in {p.raw}: put ARoll.mp4 there")
    if a.stage in ("all", "transcribe"):
        r = transcribe.transcribe(p, a.lang, a.force_transcribe); print(f"[1] transcribed {len(r['words'])} words, language {r['language']}")
    if a.stage in ("all", "revise", "cuts", "plan"):
        c = cutlist.build(p, p.overrides().get("restore_cuts", [])); print(f"[2] cuts: {c['stats']}, final length {c['out_duration']}s")
        pl = plan.build(p); print(f"[3] plan: {len(pl['scenes'])} scenes, {len(pl['overlays'])} overlays, {len(pl['zooms'])} zooms, warnings: {[w['msg'] for w in pl['warnings']]}")
    if a.stage in ("all", "revise"):
        build_preview.build(p, True); print("[4/5] proxy preview + scene clips done")
        storyboard.build(p); url = None if a.no_serve else storyboard.serve(p, a.port)
        print(f"[6] storyboard: {p.story/'index.html'}\n    open {url or '(not served)'}  -> WAIT for the owner's approval (no final render yet)")
    if a.stage == "final":
        if not a.owner_approved: sys.exit("Refusing: final render only after the owner says 'Scenes are approved, create the final video.' (then pass --owner-approved)")
        print(render_final.final(p, a.version))


if __name__ == "__main__":
    main()
