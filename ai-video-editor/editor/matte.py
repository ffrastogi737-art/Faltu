"""Speaker cut-out (matte) for the 'behind' effect: text, key words, stickers and cards are drawn BETWEEN the background and the speaker
(ref-09 "Views don't sell homes" behind the person).  work/person.webm = cut_aroll.mp4 + a per-frame person mask as alpha (VP9 yuva420p).
Model: MediaPipe selfie segmenter (250 KB, downloaded by tools/setup.sh to tools/models/selfie_segmenter.tflite), runs on CPU (~25 ms/frame at 540x960).
Mask is soft-thresholded, blurred a little and smoothed over time so edges do not flicker.  Needs libegl1 (setup.sh installs it).
Limits: a hand in motion blur or clothes the colour of the background get a rough edge; a second person in frame is kept too."""
import argparse
from common import *

MODEL = TOOLS / "models" / "selfie_segmenter.tflite"


RVM = TOOLS / "models" / "rvm_mobilenetv3_fp32.onnx"


def build_rvm(p, src, out, mains):
    """RobustVideoMatting (recurrent, soft hair edges): only frames inside main shots get the speaker, every other frame is fully transparent
    (photos / B-roll are never cut out). The recurrent state is reset at every shot start so no ghost carries over a cut."""
    import numpy as np, cv2, onnxruntime as ort
    sess = ort.InferenceSession(str(RVM), providers=["CPUExecutionProvider"])
    cap = cv2.VideoCapture(str(src)); W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)); fps = cap.get(cv2.CAP_PROP_FPS) or 30
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "24", "-deadline", "realtime", "-cpu-used", "6", "-auto-alt-ref", "0", str(out)],
                           stdin=subprocess.PIPE)
    z = np.zeros((1, 1, 1, 1), np.float32); rec = [z] * 4; cur = None; n = 0; ratio = np.array([0.4], np.float32)
    while True:
        ok, fr = cap.read()
        if not ok: break
        t = n / fps; sh = next((k for k, (a, b) in enumerate(mains) if a - 0.02 <= t < b), None)
        if sh is None: a = np.zeros((H, W), np.uint8); cur = None
        else:
            if sh != cur: rec = [z] * 4; cur = sh
            sm = cv2.resize(fr, (540, int(540 * H / W)), interpolation=cv2.INTER_AREA)
            x = (cv2.cvtColor(sm, cv2.COLOR_BGR2RGB).transpose(2, 0, 1)[None] / 255.).astype(np.float32)
            _, pha, *rec = sess.run(None, {"src": x, "r1i": rec[0], "r2i": rec[1], "r3i": rec[2], "r4i": rec[3], "downsample_ratio": ratio})
            m = np.clip((pha[0, 0] - 0.08) / 0.84, 0, 1)
            a = (cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 1) * 255).astype("uint8")
        enc.stdin.write(np.dstack([fr, a]).tobytes()); n += 1
    cap.release(); enc.stdin.close(); enc.wait()
    if enc.returncode or not out.exists(): sys.exit("matte encode failed")
    print(f"matte (RVM): {n} frames, {len(mains)} main shots -> {out}"); return out


def build(p, force=False):
    out = p.work / "person.webm"; src = p.work / "cut_aroll.mp4"
    if out.exists() and not force and out.stat().st_mtime >= src.stat().st_mtime: return out
    vis = p.j("visuals.json"); pl = p.j("plan.json") or {}
    if pl.get("ultra") and vis and RVM.exists():
        try:
            import onnxruntime  # noqa
            if p.cfg.get("voiceover"): return build_rvm(p, src, out, [(s["os"], s["oe"]) for s in vis if s["kind"] == "main"])
        except ImportError: pass
    if pl.get("ultra") and RVM.exists():                       # talking-head / multi-clip: the speaker everywhere (window shots never draw him)
        try:
            import onnxruntime  # noqa
            cj = p.j("cuts.json"); return build_rvm(p, src, out, [(g["out_s"], g["out_e"]) for g in cj["segments"]])
        except ImportError: pass
    import numpy as np, cv2, mediapipe as mp
    from mediapipe.tasks import python as mpp
    from mediapipe.tasks.python import vision
    if not MODEL.exists(): sys.exit(f"{MODEL} missing: run tools/setup.sh")
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
        base_options=mpp.BaseOptions(model_asset_path=str(MODEL)), output_confidence_masks=True, output_category_mask=False))
    cap = cv2.VideoCapture(str(src)); W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)); fps = cap.get(cv2.CAP_PROP_FPS) or 30
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "24", "-deadline", "realtime", "-cpu-used", "6", "-auto-alt-ref", "0", str(out)],
                           stdin=subprocess.PIPE)
    prev = None; n = 0
    while True:
        ok, fr = cap.read()
        if not ok: break
        small = cv2.resize(fr, (540, int(540 * H / W)), interpolation=cv2.INTER_AREA)
        res = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(small, cv2.COLOR_BGR2RGB)))
        m = np.clip(res.confidence_masks[0].numpy_view().reshape(small.shape[0], small.shape[1]), 0, 1)
        m = np.clip((m - 0.4) / 0.35, 0, 1)                                   # soft threshold: kills the faint halo
        m = cv2.GaussianBlur(m, (0, 0), 1.6)
        if prev is not None: m = 0.6 * m + 0.4 * prev                          # temporal smoothing
        prev = m
        a = (cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 1) * 255).astype("uint8")
        enc.stdin.write(np.dstack([fr, a]).tobytes()); n += 1
    cap.release(); seg.close(); enc.stdin.close(); enc.wait()
    if enc.returncode or not out.exists(): sys.exit("matte encode failed")
    print(f"matte: {n} frames -> {out}"); return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--raw"); ap.add_argument("--out"); ap.add_argument("--force", action="store_true")
    a = ap.parse_args(); build(Project(a.project, a.raw, a.out), a.force)
