"""Unit checks for the cut logic (no media needed):  python editor/selftest_logic.py"""
from common import *
KIT = load_kit("klayo")   # KLAYO kit: has the price words
import cutlist

def mk(text, t0, step=0.3):
    out, t = [], t0
    for w in text.split():
        out.append({"w": w, "s": round(t, 2), "e": round(t + step - 0.05, 2)}); t += step
    return out, t

def run_case(parts):
    words, t = [], 0.0
    for txt, gap in parts:
        ws, t = mk(txt, t + gap); words += ws
    cutlist.mark_words(words, KIT); cutlist.retakes(words, KIT)
    return " ".join(w["w"] for w in words if not w["drop"]), [w["w"] for w in words if w["drop"]]

cases = [
 ("false start kept last take", [("aaj main aapko batata", 0), ("aaj main aapko batata hoon KLAYO kya hai", 1.0)], "aaj main aapko batata hoon KLAYO kya hai"),
 ("full retake of a sentence", [("ye KLAYO stick bilkul zero mess hai", 0), ("ye KLAYO stick bilkul zero mess hai", 1.2)], "ye KLAYO stick bilkul zero mess hai"),
 ("two different sentences same start: keep both", [("this is Hina", 0), ("this is the jar", 0.8)], "this is Hina this is the jar"),
 ("fillers", [("so um this is uh klayo hmm aa stick", 0)], "so this is klayo stick"),
 ("stutter", [("main main aapko batata hoon", 0)], "main aapko batata hoon"),
 ("phrase stutter", [("twist karo twist karo aur lagao", 0)], "twist karo aur lagao"),
 ("English article a is kept", [("a clay stick for a quick glow", 0)], "a clay stick for a quick glow"),
 ("price removed", [("it costs 249 rupees only", 0)], "it costs only"),
]
bad = 0
for name, parts, want in cases:
    got, dropped = run_case(parts); ok = got == want; bad += not ok
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else f"\n   got : {got}\n   want: {want}"))
raise SystemExit(bad)
