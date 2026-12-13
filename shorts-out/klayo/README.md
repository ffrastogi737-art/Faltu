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

## Default KLAYO grade (owner request 13 Dec 2026: richer, more contrast, less washed out)
Final ffmpeg grade for EVERY KLAYO video (also in `project/tools/KLAYO_GRADE.txt`): `eq=contrast=1.15:saturation=1.2:gamma=0.92, curves all '0/0 0.2/0.16 0.5/0.49 0.8/0.83 1/1', vignette=PI/7, unsharp 5:5:1.0 (luma only)`, encode x264 crf 17 (about 21 MB for 24 s). Checked: logo, Rajasthani label, all text still crisp, pack orange stays orange (saturation 1.28 turned it red, so 1.2 was kept), no crushed blacks. v2 files: `klayo-v2-female.mp4` / `klayo-v2-male.mp4` are graded; the earlier versions are `klayo-v2-female-ungraded.mp4` / `klayo-v2-male-ungraded.mp4`.

## Hook videos (owner order 13 Dec 2026; STYLE-AND-SCRIPTS.md; LOCAL ONLY, never uploaded or queued)
Engine: `project/` with `?hook=N&card=teaser|prebook` (config: `project/src/hooks.json`; blocks A hook 0-1.8 s / B demo 1.8-9.9 s / C end-card 9.9-14 s; end-card text from variables). Audio: `project/tools/make_audio_hook.py N card` (English female af_heart, procedural SFX, music ducked, voice 9-20 dB over the bed). Render: `project/tools/render_hooks.sh`. Graded with the default KLAYO grade. Carton texture without the net weight (`tex/carton_front_nw.png`); the weight is not printed anywhere in these 8 videos.
| file | script | end-card | status |
|---|---|---|---|
| klayo-s1-teaser.mp4 | #1 shattered bowl (hook: bowl + brush shatter, red X, "STOP.") | 5-MIN GLOW. ZERO MESS. / COMING SOON / FOLLOW @tryklayo | READY, local only |
| klayo-s1-prebook.mp4 | #1 | EARLY BIRD ₹249 (MRP ₹299) / LINK IN BIO | READY, saved unused |
| klayo-s2-teaser.mp4 | #2 5-minute countdown (timer 05:00, progress bar: TWIST & SWIPE / ALOE + GLYCERIN + KAOLIN / WASH OFF. 5-MIN GLOW.) | 5-MIN GLOW. TWIST. SWIPE. GO. / COMING SOON / FOLLOW @tryklayo | READY, local only |
| klayo-s2-prebook.mp4 | #2 | EARLY BIRD ₹249 (MRP ₹299) / LINK IN BIO | READY, saved unused |
| klayo-s4-teaser.mp4 | #4 speed race (split screen NORMAL FACE PACK vs KLAYO STICK, 3-2-1-GO) | UPGRADE YOUR SKINCARE ROUTINE. / COMING SOON / FOLLOW @tryklayo | READY, local only |
| klayo-s4-prebook.mp4 | #4 | EARLY BIRD ₹249 (MRP ₹299) / LINK IN BIO | READY, saved unused |
| klayo-s9-teaser.mp4 | #9 value anchor, owner version (CANCELLED salon bill, counter to 25+ GLOW SESSIONS IN ONE STICK, MADE IN INDIA / PARABEN-FREE) | SALON-STYLE 5-MIN GLOW AT HOME. 25+ SESSIONS IN ONE STICK. / COMING SOON / FOLLOW @tryklayo (no price) | READY, local only |
| klayo-s9-prebook.mp4 | #9 | UNDER ₹10 PER SESSION. / EARLY BIRD ₹249 (MRP ₹299) / LINK IN BIO | READY, saved unused |
Claim check applied: only pack claims; "Instant glow", "zero tightness", "dry and cracked", "8 per use", salon bill amount and net weight are NOT used; the comparison is only "NORMAL FACE PACK" (generic). Known small points: in #9 the first words "SALON-STYLE" overshoot the frame edge for ~0.1 s during the slam; in #4 the swipe chip is numbered 3.
