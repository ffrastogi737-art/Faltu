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
    raw = json.loads(Path(f"{base}.json").read_bytes().decode("utf-8", errors="replace")); out = []; depth = 0   # whisper.cpp -ml 1 can cut a Devanagari letter in half: invalid UTF-8
    for x in raw["transcription"]:
        t = x["text"].strip()
        if "\ufffd" in t: continue                                # half a letter: faster-whisper supplies the real word
        # non-speech tags ([MUSIC PLAYING], (chimes), *sigh*) can be split over several tokens: skip everything inside the brackets
        opened = t.count("[") + t.count("(") + t.count("*") % 2 * (depth == 0); closed = t.count("]") + t.count(")") + t.count("*") % 2 * (depth > 0)
        inside = depth > 0 or opened > 0
        depth = max(0, depth + opened - closed)
        if not t or inside: continue
        if not norm(t) and out: out[-1]["w"] += t; continue      # bare punctuation token -> glue to previous word
        if norm(t): out.append({"w": t, "s": x["offsets"]["from"] / 1000, "e": x["offsets"]["to"] / 1000})
    return out, raw["result"].get("language")


def junk(t):
    """whisper hallucination: a 'word' of 25+ letters or a short syllable repeated many times"""
    n = norm(t)
    return len(n) > 25 or any(n.count(n[i:i+2]) >= 5 for i in range(0, max(0, len(n) - 1)))


def fw_words(wav, lang, prompt=None, spans=None):
    """faster-whisper medium (if installed by setup.sh) for the whole file: on Project 1 its word times matched the audio
    (checked by transcribing short slices), whisper.cpp small was 0.3-0.9 s off and heard the intro music as speech time.
    It may skip a lone interjection ('Hmm'): the caller adds whisper.cpp words that fall where it heard nothing."""
    try:
        import numpy as np, wave
        from faster_whisper import WhisperModel
    except Exception:
        return None, None
    with wave.open(str(wav)) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768   # array: avoids the av file-open bug
    m = WhisperModel(os.environ.get("FW_MODEL", "medium"), device="cpu", compute_type="int8")
    forced = lang != "auto"
    # A forced language (hi) on the whole 115 s voice-over of Project 2 dropped 20-30 s of speech: then run it per chunk (<= 25 s, cut at pauses)
    chunks = [(0.0, len(x) / 16000)]
    if forced and spans:
        chunks, cur = [], None
        for a, b in spans:
            if cur and b - cur[0] <= 25: cur[1] = b
            else:
                if cur: chunks.append(tuple(cur))
                cur = [a, b]
        if cur: chunks.append(tuple(cur))
    out, lang_out = [], None
    for a, b in chunks:
        a0, b0 = max(0, a - 0.2), b + 0.2
        segs, info = m.transcribe(x[int(a0 * 16000):int(b0 * 16000)], word_timestamps=True, language=None if not forced else lang,
                                  vad_filter=False, condition_on_previous_text=False, initial_prompt=prompt)
        lang_out = lang_out or info.language
        for sg in segs:
            for w in sg.words or []:
                t = w.word.strip()
                if norm(t) and not junk(t) and not re.fullmatch(r"[\[(*].*", t):
                    out.append({"w": t, "s": round(a0 + float(w.start), 3), "e": round(a0 + float(w.end), 3), "src": "faster-whisper"})
    return out, lang_out


def refine_times(words, wav, max_shift=0.35):
    """whisper.cpp (small) word times drift by 0.2-0.3 s around pauses (seen on Project 1: 'Oh' late, "what's"/"this" early).
    Snap a word START to the nearest voice onset (10 ms RMS rising above loud-speech level - 18 dB and staying there 60 ms) within
    +-max_shift, keeping the order; then end every word at the next word's start or where its voice drops (whichever first).
    Words with no clear onset nearby (inside continuous speech) keep whisper's time. Original times stay in ws/we."""
    import numpy as np, wave
    with wave.open(str(wav)) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    n = 160; k = len(x) // n
    db = 20 * np.log10(np.sqrt((x[:k*n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    sp = np.concatenate([db[int(w["s"] * 100):int(w["e"] * 100) + 1] for w in words]) if words else db
    thr = float(np.percentile(sp, 95)) - 18 if len(sp) else -30
    on = db > thr; onsets = []
    for i in range(6, len(on) - 6):
        if on[i] and not on[i-1] and on[i:i+6].all() and not on[i-6:i].any(): onsets.append(i / 100)
    for w in words: w.setdefault("ws", w["s"]); w.setdefault("we", w["e"])
    prev_s = -1
    for i, w in enumerate(words):
        cand = [o for o in onsets if abs(o - w["ws"]) <= max_shift and o > prev_s + 0.05
                and (i + 1 >= len(words) or o < words[i+1]["ws"] + 0.1)]
        if cand: w["s"] = round(min(cand, key=lambda o: abs(o - w["ws"])) - 0.02, 3)
        prev_s = w["s"]
    for i, w in enumerate(words):
        nxt = words[i+1]["s"] if i + 1 < len(words) else 9e9
        e = max(w["we"], w["s"] + 0.08)
        j = int(w["s"] * 100) + 8                      # voice end: first 80 ms run below threshold after the start
        while j + 8 < len(on) and on[j:j+8].any() and j / 100 < e + 0.3: j += 1
        e = min(e, j / 100 + 0.05) if j / 100 > w["s"] + 0.08 else e
        w["e"] = round(max(w["s"] + 0.08, min(e, nxt)), 3)
    return words


def transcribe(p, lang="auto", force=False):
    """Whisper is run PER SPEECH CHUNK (split at real pauses). Reason: whisper silently drops a repeated sentence when it sees
    a retake in one pass, and its word times smear over pauses. Per-chunk runs keep every take and give tight times."""
    out = p.work / "words.json"
    pin = p.story / "words.pinned.json"          # a project's transcript is pinned once the owner's overrides refer to its word numbers
    if pin.exists() and not force and not out.exists(): shutil.copy(pin, out)
    if out.exists() and not force:
        res = json.loads(out.read_text())
        if not res.get("refined") and (p.work / "aroll16k.wav").exists():
            refine_times(res["words"], p.work / "aroll16k.wav"); res["refined"] = True; out.write_text(json.dumps(res, ensure_ascii=False, indent=1))
        return res
    dur = probe(p.speech)["duration"]
    wav = p.work / "aroll16k.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", p.speech, "-vn", "-ar", 16000, "-ac", 1, wav])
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
    fw, fl = fw_words(wav, lang, p.cfg.get("prompt"), spans)
    if fw:                                         # faster-whisper words lead; keep a whisper.cpp word only where faster-whisper heard nothing
        words = [w for w in words if not junk(w["w"])]
        extra = [w for w in words if not any(f["s"] - 1.5 < w["e"] and w["s"] < f["e"] + 1.5 for f in fw)]   # same word mistimed by whisper.cpp is NOT extra
        for w in extra: w["src"] = "whisper.cpp"
        words = sorted(fw + extra, key=lambda w: w["s"]); langs = [fl]
        ck = 0
        for i, w in enumerate(words):              # chunk id = new chunk after a pause > 0.5 s (retake logic uses it)
            if i and w["s"] - words[i-1]["e"] > 0.5: ck += 1
            w["chunk"] = ck
        aligner = "faster-whisper " + os.environ.get("FW_MODEL", "medium") + " (+ whisper.cpp for missed words)"
    else:
        refine_times(words, wav); aligner = "whisper.cpp + onset snap"
    res = {"language": max(set(langs), key=langs.count) if langs else None, "duration": dur, "words": words, "speech_spans": spans,
           "refined": True, "aligner": aligner}
    out.write_text(json.dumps(res, ensure_ascii=False, indent=1))
    return res

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--project", default="1"); ap.add_argument("--lang", default="auto")
    ap.add_argument("--force", action="store_true"); ap.add_argument("--raw"); ap.add_argument("--out")
    a = ap.parse_args(); r = transcribe(Project(a.project, a.raw, a.out), a.lang, a.force)
    print(f"{len(r['words'])} words, language={r['language']}, {r['duration']:.1f}s")


def translate_words(p):
    """English word list (translate task) for caption_lang "english": [{w, s, e}] in source time, cached in work/words_en.json."""
    f = p.work / "words_en.json"
    if f.exists(): return json.loads(f.read_text())
    try:
        import numpy as np, wave
        from faster_whisper import WhisperModel
    except Exception:
        return None
    wav = p.work / "aroll16k.wav"
    with wave.open(str(wav)) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    m = WhisperModel(os.environ.get("FW_MODEL", "medium"), device="cpu", compute_type="int8")
    segs, _ = m.transcribe(x, task="translate", word_timestamps=True)
    out = [{"w": w.word.strip(), "s": round(float(w.start), 3), "e": round(float(w.end), 3)} for sg in segs for w in (sg.words or []) if norm(w.word)]
    f.write_text(json.dumps(out, ensure_ascii=False, indent=1)); return out
