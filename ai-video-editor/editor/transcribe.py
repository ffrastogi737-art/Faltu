"""Stage 1: whisper.cpp word-level transcription of ARoll (Hindi/Hinglish, auto language) -> work/words.json"""
import argparse, json
from common import *

def silences(wav, db=-30, d=0.25):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", f"silencedetect=noise={db}dB:d={d}", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r)]
    en = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", r)]
    if len(st) > len(en): en.append(1e9)
    return [(max(0, a), b) for a, b in zip(st, en)]


def speech_spans(sil, dur, merge_gap=0.5, min_len=0.2):
    """Speech spans = complement of silences. Spans closer than merge_gap are joined; every real pause >= merge_gap starts a new chunk."""
    spans, t = [], 0.0
    for a, b in sil:
        if a - t > 0.05: spans.append([t, a])
        t = b
    if t < dur - 0.05: spans.append([t, dur])
    m = []
    for s in spans:
        if m and s[0] - m[-1][1] < merge_gap: m[-1][1] = s[1]
        else: m.append(s)
    return [s for s in m if s[1] - s[0] >= min_len]


def whisper_words(wav, lang):
    base = Path(str(wav) + ".out")
    run(["whisper-cli", "-m", WHISPER_MODEL, "-f", wav, "-l", lang, "-ml", 1, "-sow", "-mc", 0, "-ojf", "-of", base])
    raw = json.loads(Path(f"{base}.json").read_text()); out = []
    for x in raw["transcription"]:
        t = x["text"].strip()
        if not t or (t[0] in "[(" and t[-1] in "])"): continue
        if not norm(t) and out: out[-1]["w"] += t; continue      # bare punctuation token -> glue to previous word
        if norm(t): out.append({"w": t, "s": x["offsets"]["from"] / 1000, "e": x["offsets"]["to"] / 1000})
    return out, raw["result"].get("language")


def transcribe(p, lang="auto", force=False):
    """Whisper is run PER SPEECH CHUNK (split at real pauses). Reason: whisper silently drops a repeated sentence when it sees
    a retake in one pass, and its word times smear over pauses. Per-chunk runs keep every take and give tight times."""
    out = p.work / "words.json"
    if out.exists() and not force:
        return json.loads(out.read_text())
    dur = probe(p.aroll)["duration"]
    wav = p.work / "aroll16k.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", p.aroll, "-vn", "-ar", 16000, "-ac", 1, wav])
    sil = silences(wav); spans = speech_spans(sil, dur)
    words, langs = [], []
    for k, (a, b) in enumerate(spans):
        a0, b0 = max(0, a - 0.15), min(dur, b + 0.15)
        cw = p.work / f"chunk{k}.wav"
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", a0, "-to", b0, "-i", wav, "-af", "apad=pad_dur=0.6", cw])
        ws, lg = whisper_words(cw, lang); langs.append(lg)
        for w in ws:       # chunk time -> source time; snap word edges to the measured silences/span
            w["s"] = round(min(max(a0 + w["s"], a - 0.05), b), 3); w["e"] = round(min(max(a0 + w["e"], w["s"] + 0.04), b + 0.05), 3)
            w["chunk"] = k
        words += ws
        for f in (cw, Path(str(cw) + ".out.json")): f.unlink(missing_ok=True)
    # inside a chunk whisper times are fine but may overlap: enforce monotonic order
    for x, y in zip(words, words[1:]):
        if y["s"] < x["e"] and y["chunk"] == x["chunk"]: x["e"] = max(x["s"] + 0.04, y["s"])
    res = {"language": max(set(langs), key=langs.count) if langs else None, "duration": dur, "words": words, "speech_spans": spans}
    out.write_text(json.dumps(res, ensure_ascii=False, indent=1))
    return res

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--lang", default="auto")
    ap.add_argument("--force", action="store_true"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); r = transcribe(Project(a.project, a.raw, a.out), a.lang, a.force)
    print(f"{len(r['words'])} words, language={r['language']}, {r['duration']:.1f}s")
