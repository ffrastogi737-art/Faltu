"""Remotion render helper (used by build_preview.py = low-res proxy, and render_final.py = full 1080x1920)."""
from common import *

REMOTION = ROOT / "editor/remotion"
KIT = TOOLS / "remotion-kit"


def prepare_public(p):
    """Remotion's public dir = work/ : cut_aroll.mp4 (made by audio.py), assets/ and fonts/ copied in."""
    pub = p.work
    for sub, src in (("assets", p.assets_dir), ("fonts", REMOTION / "fonts")):
        d = pub / sub; d.mkdir(exist_ok=True)
        for f in src.glob("*"):
            if f.is_file() and (not (d / f.name).exists() or f.stat().st_mtime > (d / f.name).stat().st_mtime): shutil.copy2(f, d / f.name)
    if not (REMOTION / "node_modules").exists(): (REMOTION / "node_modules").symlink_to(KIT / "node_modules")
    return pub


def render(p, out, scale=1.0, crf=18, show_safe_zone=False, label="render"):
    pub = prepare_public(p)
    plan = p.j("plan.json")
    props = p.work / "props.json"; props.write_text(json.dumps({"plan": plan, "showSafeZone": show_safe_zone}, ensure_ascii=False))
    cmd = ["npx", "remotion", "render", REMOTION / "index.tsx", "KlayoEdit", out, f"--props={props}", f"--public-dir={pub}", f"--scale={scale}",
           f"--crf={crf}", "--codec=h264", "--concurrency=4", "--log=error", "--overwrite", "--pixel-format=yuv420p", "--color-space=bt709"]
    if CHROME: cmd += [f"--browser-executable={CHROME}"]
    r = subprocess.run([str(c) for c in cmd], cwd=KIT, capture_output=True, text=True)
    if r.returncode != 0 or not Path(out).exists():
        sys.exit(f"remotion {label} FAILED:\n{r.stdout[-1500:]}\n{r.stderr[-2500:]}")
