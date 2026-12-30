# vhs-camcorder: a year (or a life) seen as one home-video tape, 9:16
Own 2D canvas engine (no WebGL, about 30 s to render). First use: solo 114-short-year.
- Look: flat bright clips under a camcorder overlay: `osd(t, mode, stamp, {tear})` = REC / PLAY / REW / FF, orange date stamp, corner brackets, scan lines, a rolling noise band, torn lines on every cut.
- Captions: heavy white Inter with a pink and cyan split on the spoken word (`CAP` in src/shots.js).
- Kit: `house(y)` (a year in fast forward), `hills friend city road desk phone kite bike sea`, `blank` (blue tape), `snow` (static), `tile()` shows any clip in a small window, `weeks()` = 52 small windows, `cassette()`, `clock()`, `stampIn()`.
- Suits: memory, time, childhood, habits, nostalgia, "what your brain keeps". Not for body organs or physics.
- Every cut and sound hangs on a spoken word in `build()` (`Wd('word', line)`): change the script and those words must be there, or the boot fails on purpose.
- Pitfall: people are flat figures; keep them under y 1330 or the date stamp covers them.
