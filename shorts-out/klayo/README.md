# KLAYO promo (owner order 13 Dec 2026)
final.mp4: 1080x1920, 30 fps, 27 s, 14 MB. Engine: dedicated three.js scene in `project/` (not a catalogue template; PBR product model, label textures cut from the owner's photo by `project/tools/make_textures.py`).
Scenes: old routine (bowl, jar, spoon) -> new format reveal -> demo (CAP OFF, SEAL OFF, TWIST, SWIPE on a stylised skin-surface model) -> NO BOWL / ZERO MESS / TWIST. SWIPE. GO. -> hero (stick + carton on lavender pedestal, KLAYO, TRADITION, REIMAGINED., YOUR NEW GLOW RITUAL., COMING SOON.).
Audio: original music bed + SFX synthesised locally (`project/tools/make_audio.py`), no voice. No price/offer anywhere. QA: frames every 0.5 s checked (logo from the pack, spelling, caps land on the floor and stay, same product in every scene).
Rebuild: `cd project; python3 tools/make_textures.py; python3 tools/make_audio.py; CHROME=<chromium> SOFTWARE_GL=1 FPS=30 QS='&res=1&aa=4&shadow=2048' node tools/capture.mjs video renders/klayo.mp4`
Status: v1 HELD (private, superseded by final-v2.mp4, never goes public). See v2 section below.

See FIXES-v2.md for the owner's list of fixes (13 Dec): apply to the NEXT version only, do not re-render v1.

## v2 (owner order 13 Dec 2026, FIXES-v2.md applied)
final-v2.mp4: 1080x1920, 30 fps, 24 s, 12 MB. Same engine (`project/`, timeline in `project/src/timeline.json`; end-card text is in `main.js` draw(): COMING SOON + FOLLOW @tryklayo, pre-launch phase, NO price/offer).
Blocks: A hook 0-1.9 s (powder-puff burst, camera shake, fast stir) / reveal + B demo (CAP OFF, SEAL OFF, TWIST in 3/4 view with the dome rising, SWIPE with beveled glossy swatches + contact shadow) / benefits / C end-card 18.2-24 s. Badge sits at y 350 (below the top 15%), never covers the label; all text inside top 15% / bottom 20% safe zones; rim light + sway/float/push-in so nothing is static; SFX layer (puff, whoosh, pop, foil peel, ratchet clicks, creamy glide, impacts) synthesised in `project/tools/make_audio.py`. The 2 s real-skin PiP slot is left empty (owner's own footage only).
QA: frames every 0.4 s checked (spelling, logo, caps rest on the floor, label never covered, no price).
v2 voice (owner order 13 Dec): English duo, Kokoro af_heart (F) + am_michael (M), lines placed on their beats by `project/tools/make_voice.py` (own script, voice.py untouched): F "Still mixing your face mask?" / M "Meet the new-gen Multani Mitti." / F "No bowl." / M "Zero mess." / F "Twist." M "Swipe." F "Go." / M "Klayo. Tradition, reimagined." / F "Coming soon." Music and SFX duck under the voices (`make_audio.py`). Same picture as final-v2.mp4 (silent-voice version, YouTube 1yt2ODyYdFw private HELD). **final-v2-vo.mp4 = the v2 to publish.**

## STATUS 13 Dec 2026 (owner order, newest): LOCAL ONLY, NOTHING PUBLISHED
KLAYO videos are never uploaded or posted on the solo hype YouTube channel or @solohype_1; nothing is auto-posted. Files to review: `klayo-v2-female.mp4` (af_heart) and `klayo-v2-male.mp4` (am_michael); the owner posts on his own Instagram @tryklayo. Older files `final.mp4` (v1), `final-v2.mp4` (v2 without voice), `final-v2-vo.mp4` (duo, voice too quiet) are kept, not to be used.
Held / never public: YouTube v1 `tMHNaTgA29Q` (private, never had a publishAt; its send_later timer was deleted; publish-queue line HELD; perf.csv row public_ist blank; ig-queue `ig-klayo-promo` HELD). YouTube `1yt2ODyYdFw` (v2 without voice, uploaded private before this order): private, no queue line, never to be switched public.
