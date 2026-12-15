"""Shared helpers for the edit pipeline: paths, style kit (neutral by default), ffmpeg/ffprobe wrappers."""
import json, os, re, shutil, subprocess, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent            # ai-video-editor/
TOOLS = ROOT / "tools"
os.environ["PATH"] = f"{TOOLS/'.bin'}:{os.environ['PATH']}"
WHISPER_MODEL = TOOLS / "whisper.cpp/models" / f"ggml-{os.environ.get('WHISPER_MODEL','small')}.bin"
KITS = ROOT / "Brand Kit"


def load_kit(style=None, cta=None):
    """Style kit: Brand Kit/<style>.json ('neutral'/None = brand-kit.json, the default). cta (text) switches an end CTA on in any style."""
    name = "brand-kit" if style in (None, "", "neutral", "brand-kit") else str(style).lower()
    f = KITS / f"{name}.json"
    if not f.exists(): sys.exit(f"style '{style}' not found: create Brand Kit/{name}.json (copy _template.json)")
    kit = json.loads(f.read_text())
    if cta:
        kit["cta"] = {**{"highlight": None, "highlight_color": "#FFD60A", "fill": "rgba(255,255,255,0.3)", "size_px": 64, "y_pct": 58, "font": "Archivo Black"}, **(kit.get("cta") or {}), "text": cta}
    return kit

CHROME = next((str(p) for p in sorted(Path("/opt/pw-browsers").glob("chromium_headless_shell-*/*/chrome-headless-shell"))), None)
VIDEO_EXT = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp"}
AUDIO_EXT = {".mp3", ".wav", ".m4a", ".aac"}


class Project:
    """Folder layout for one project. `raw` may be anywhere (self-tests use a scratch dir)."""
    def __init__(self, n, raw_dir=None, out_dir=None):
        self.n = str(n)
        self.raw = Path(raw_dir) if raw_dir else ROOT / "Raw Footage" / f"Project {n}"
        self.story = Path(out_dir) if out_dir else ROOT / "Storyboards" / f"Project {n}"
        self.work = self.story / "work"
        self.work.mkdir(parents=True, exist_ok=True)
        self.exports = ROOT / "Exports" if not out_dir else Path(out_dir) / "Exports"
        self.aroll = next((p for p in sorted(self.raw.glob("ARoll.*")) if p.suffix.lower() in VIDEO_EXT), self.raw / "ARoll.mp4")
        self.assets_dir = self.raw / "Assets"
        self.overrides_path = self.story / "overrides.json"
        pj = self.raw / "project.json"                      # {"style": "klayo", "cta": "optional end CTA text"}; absent = neutral style, no CTA
        self.cfg = json.loads(pj.read_text()) if pj.exists() else {}
        self.kit = load_kit(self.cfg.get("style"), self.cfg.get("cta"))
        # voice-over projects: the speech comes from Assets/<voiceover> (A-roll sound broken / recorded apart); the picture is built by visuals.py
        self.speech = self.assets_dir / self.cfg["voiceover"] if self.cfg.get("voiceover") else self.aroll

    def j(self, name, default=None):
        p = self.work / name
        return json.loads(p.read_text()) if p.exists() else default

    def save(self, name, obj):
        (self.work / name).write_text(json.dumps(obj, ensure_ascii=False, indent=1))

    def overrides(self):
        return json.loads(self.overrides_path.read_text()) if self.overrides_path.exists() else {}


def run(cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, errors="replace", **kw)   # whisper.cpp prints half Devanagari letters
    if r.returncode != 0:
        sys.exit(f"FAILED: {' '.join(map(str, cmd))[:300]}\n{r.stderr[-1500:]}")
    return r


def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,duration",
             "-show_entries", "format=duration", "-of", "json", path])
    d = json.loads(r.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    return {"duration": float(d["format"]["duration"]), "w": v and v["width"], "h": v and v["height"], "has_audio": a is not None,
            "has_video": v is not None}


def norm(w):
    """lower-case word without punctuation (keeps Devanagari letters, digits, and hyphens inside words)."""
    return re.sub(r"[^\w\-ऀ-ॿ₹]", "", w.lower().replace("’", "'")).strip("-_")


def measure_lufs(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    t = r.stderr[r.stderr.rfind("Summary:"):]
    g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", t).group(1))
    return {"lufs": g("I"), "lra": g("LRA"), "peak": g("Peak")}


# ---- Devanagari -> readable Roman Hinglish (captions only; whisper may answer Hindi in Devanagari) ----
_C = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह", ["k","kh","g","gh","n","ch","chh","j","jh","n","t","th","d","dh","n","t","th","d","dh","n","p","f","b","bh","m","y","r","l","v","sh","sh","s","h"]))
_C.update({"क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "r", "ढ़": "rh", "फ़": "f", "य़": "y"})
_V = {"अ": "a", "आ": "a", "इ": "i", "ई": "i", "उ": "u", "ऊ": "u", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "o", "ऋ": "ri"}
_M = {"ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ृ": "ri"}


def roman(word):
    if not re.search(r"[ऀ-ॿ]", word):
        return word
    sy = []                         # syllables: [consonant, vowel-or-None-for-inherent-a]
    for ch in unicodedata.normalize("NFC", word):
        if ch in _C: sy.append([_C[ch], "a*"])
        elif ch == "\u093c" and sy: sy[-1][0] = {"j": "z", "d": "r", "dh": "rh", "k": "q", "ph": "f", "f": "f"}.get(sy[-1][0], sy[-1][0])
        elif ch in _V: sy.append(["", _V[ch]])
        elif ch in _M and sy: sy[-1][1] = _M[ch]
        elif ch == "्" and sy: sy[-1][1] = ""               # halant
        elif ch in "ंँ" and sy: sy[-1][1] = (sy[-1][1] if sy[-1][1] != "a*" else "a") + "n"
        elif ch == "ः" and sy: sy[-1][1] += "h"
        elif ch.isdigit() or ch in ".,?!-'": sy.append([ch, ""])
    vs = [k for k, s in enumerate(sy) if s[1] == "a*"]            # schwa deletion: word end, then flanked medial ones
    if sy and sy[-1][1] == "a*" and len(sy) > 1: sy[-1][1] = ""
    for k in range(len(sy) - 2, 0, -1):
        if sy[k][1] == "a*" and sy[k-1][1] not in ("", None) and sy[k+1][1] not in ("",): sy[k][1] = ""
    return "".join(c + ("a" if v == "a*" else v) for c, v in sy)
