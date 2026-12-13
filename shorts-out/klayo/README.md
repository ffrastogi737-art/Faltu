# KLAYO promo (owner order 13 Dec 2026)
final.mp4: 1080x1920, 30 fps, 27 s, 14 MB. Engine: dedicated three.js scene in `project/` (not a catalogue template; PBR product model, label textures cut from the owner's photo by `project/tools/make_textures.py`).
Scenes: old routine (bowl, jar, spoon) -> new format reveal -> demo (CAP OFF, SEAL OFF, TWIST, SWIPE on a stylised skin-surface model) -> NO BOWL / ZERO MESS / TWIST. SWIPE. GO. -> hero (stick + carton on lavender pedestal, KLAYO, TRADITION, REIMAGINED., YOUR NEW GLOW RITUAL., COMING SOON.).
Audio: original music bed + SFX synthesised locally (`project/tools/make_audio.py`), no voice. No price/offer anywhere. QA: frames every 0.5 s checked (logo from the pack, spelling, caps land on the floor and stay, same product in every scene).
Rebuild: `cd project; python3 tools/make_textures.py; python3 tools/make_audio.py; CHROME=<chromium> SOFTWARE_GL=1 FPS=30 QS='&res=1&aa=4&shadow=2048' node tools/capture.mjs video renders/klayo.mp4`
Status: QUEUED: YouTube tMHNaTgA29Q (private) goes public 14 Dec 09:00 IST (https://youtube.com/watch?v=tMHNaTgA29Q); Instagram ig-klayo-promo PENDING (14 Dec 09:15 IST, account instagram_osiery-fun)

See FIXES-v2.md for the owner's list of fixes (13 Dec): apply to the NEXT version only, do not re-render v1.
