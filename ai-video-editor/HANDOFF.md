# Handoff: AI Video Editor (written 15 Dec 2026, end of the first long session)

Read this first, then `README.md`, `WORKFLOW.md`, `editor/README.md`, `Brand Kit/brand-kit.md`. Run `bash ai-video-editor/tools/setup.sh` on a fresh container (installs ffmpeg tools, whisper.cpp, faster-whisper, Remotion kit, mediapipe + libegl1, selfie-segmenter and RNNoise models).

**Two isolated brand tracks (16 Dec 2026):** `# Brand 1: SRK Jewellers` (srk-ultra, Project 2; worked on in the SRK chat) and `# Brand 2: klayo` (klayo-ultra; last section). Shared by both: this header, `References/` (+ `References/analysis/`), `Raw Footage/` media pool, `tools/`, the `editor/` pipeline, `EVOLVING_BRAIN.md`. Never copy one brand's colours, claims or CTA into the other. Each chat edits only its own brand section.

## Who / how to talk
- Owner: Krishna. Report in Hindi/Hinglish, SHORT (he dislikes long answers). He pastes English briefs.
- He wants things done, not questions ("jo kaha hai usse karo bas"). Do not ask "can I / should I"; build what he asks.
- Honest limits still apply: never write a false product claim on screen (the jewellery is 1-gram gold PLATED: write "22K Look / 22K Plain Finish Look", never "Pure 22K" or "hallmarked"); numbers he did not say get an "Example" label.
- Never post or upload anything anywhere. Final files only into `Exports/`. Final render only after his approval (he approved Project 2 v1 with a thumbs-up).
- Repo: ffrastogi737-art/Faltu, branch `ccr-8c1babe8-9jk0db` only. Re-sync before push (`git fetch origin ccr-8c1babe8-9jk0db && git merge --no-edit FETCH_HEAD`), never force, no PRs. Do NOT touch `shorts-out/` (a separate factory session uses it).
- Token thrift: verify with stills / short clips, not repeated full renders.

## Projects
- Project 1 (`Raw Footage/Project 1`): KLAYO AI ad, final `Exports/Project 1_v1.mp4` delivered. Dashboard https://claude.ai/artifact/PxgyXXo3Q3WecSCDBQw1wt
- Project 2 (`Raw Footage/Project 2`): Shri Radha Krishna Jewellers (SRK), 1-gram gold-plated jewellery, 6 Netaji Street, Tilak Road, Dehradun; "from the House of Neeraj Jewellers" (Band Bazaar, 50 years; owner wrote Estd. 1976). Voice-over project (`project.json` "voiceover": the A-roll's own sound is broken). Final v1 (40.1 s) delivered: `Exports/Project 2_v1.mp4`. Dashboard https://claude.ai/artifact/8T3iy8UczH8ZjsHTToTB6J
  - Editor decisions live in `Raw Footage/Project 2/project.json` (timeline of shots, extras, caption style) and `Storyboards/Project 2/overrides.json` (word-level text_fix, cut_words with reasons).
  - Assets: main shot ARoll (ring tray 8.5-11.5 s shows price tags: never use; head turns away after 25.0 s), `broll-jewellery-tray.mp4` (blue box necklace: max 2 uses), `broll-jewellery-bust.mp4` (blue bottle visible: do not use), photos (necklace, mangalsutra x2, bangles, pendant-hand, earrings blue studs, gold octagon), Charmi earrings photos (third-party brand: do not use), `logo.png` (SRK crest, transparent), `Music.wav` (self-made royalty-free bed).
  - Owner fixes already applied: opens on "poore Bharat mein", caption "Band Bazaar" (he corrected it back), picture ends on the smile before the head turn.

# Brand 1: SRK Jewellers (srk-ultra) — untouched by the klayo chat

## THE OPEN TASK: build style "srk-ultra" (owner's universal brief for ALL SRK videos)
His brief (verbatim intent): elite motion-graphics retention reel, NOT talking head + B-roll + pill subtitles.
1. Triple-layer hook 0-2.5 s: punch-in + giant glowing/3D keyword ("22K", context: 22K LOOK) BEHIND the speaker's shoulders (depth mask), speed-ramped macro gold glint flash; mixed-typography kinetic title (editorial serif + heavy geometric sans) with metallic gold glow / subtle RGB chromatic aberration on power words; first syllable on frame 1.
2. Pattern interrupt every 1.5-2.5 s, never a static frame > 2 s, alternating:
   a) subject-masked depth layers: speaker in front, giant background typography / halftone dot grid / glowing gold rings behind;
   b) framed floating B-roll windows: macro jewellery in rounded, softly shadowed floating cards over a blurred or dark-luxury textured canvas, with sweeping gold/crimson accent lines;
   c) custom animated HUD cards (no generic badges): 50% Exchange Value Card (Buy ₹1,000 -> Bring back -> ₹500 value locked, label it "Example"); Jewellery Spec HUD / scanner (Zero Stone · 22K Plain Finish Look · Starts ₹250); live-typing search/chat prompt when introducing an offer.
3. Kinetic typography: 1-3 word groups in the centre-lower safe zone, varied scale/weight, solid crimson/gold highlight bars behind key phrases, scale-pop with ease-out overshoot, crisp drop shadows.
4. Warm luxury grade (gold glows, skin natural); SRK crest subtle top-right (existing per-shot logic moves it left/hides it when the head is there); sharp Location & CTA END-CARD (6, Netaji Street, Tilak Road, Dehradun · Neeraj Jewellers Legacy · 50% Exchange); SFX on every text pop / UI slide / whip-zoom / card reveal (whooshes, mechanical clicks, subtle bass drops, shimmer hits) under upfront EQ'd vocals and a 10-15 % beat.

Design already decided (nothing written to code yet, the session was interrupted right before):
- New style file `Brand Kit/styles/srk-ultra.json` with captions mode "punch" (phrases of max 3 words), flag `plan.ultra`.
- Put an `UltraEdit` composition inside `editor/remotion/Edit.tsx` (reuse `fam`, `t2f`, `useBaseScale`, `Person`, `Logo`, `Extra`); `Edit` returns it when `plan.ultra`.
- Per-shot treatment from `visuals.py` into `plan.shots`: main shots = "depth" (giant bg word + halftone or gold rings, speaker cut-out from `work/person.webm` on top, Person only during main shots); photo/B-roll = "window" (blurred copy as background + dark vignette + framed rounded card + animated accent lines). Timeline items may carry `"bg": "22K"`, `"decor": "rings"|"halftone"`, `"treat"`.
- Hook: punch-in 1.18 -> 1.0 in 12 frames, giant "22K" behind the speaker, front title serif italic + heavy sans "22K LOOK" with gold gradient and red/cyan offset shadows, diagonal glint sweep + sparkle at 0.2 s.
- Whip-zoom on every picture cut (scale bump + short blur), whoosh.
- HUD extras to add in `Extra`: `exchange` (3 animated steps, lock icon, "Example"), `scanner` (corner brackets + sweeping scan line + spec rows typing in); reuse `search` for the typing prompt.
- End card: `project.json "endcard": {"dur": 2.4}`; plan duration = cut length + end card; base video wrapped in a Sequence of the cut length; music runs under the end card.
- Grade in `visuals.render_piece` with ffmpeg (eq + selectivecolor yellows + colorbalance highlights) when `"grade_ff": "luxe"`; drop the CSS grade then.
- SFX in `audio.build_sfx`: add synthesized click, bass drop (80->35 Hz), shimmer (high sine cluster); events = picture cuts, highlight-bar caption pops, extras starts, hook start, end card.
- Then: plan Project 2 with srk-ultra, build proxy, check many stills incl. transitions, publish the dashboard (same artifact URL), report in short Hindi, wait for approval before the final (would be `--version v2`).

## Commit message ending (current attribution)
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_011Dzy9rkujQKy7CFA71cHcw

## Setup for srk-ultra (15 Dec 2026, owner: setup only, no video/style/proxy built yet; waiting for go-ahead)
Installed + smoke-tested in the container (NOT committed, re-install on a fresh container):
- `bash tools/setup.sh` (ffmpeg 6.1 with arnndn/loudnorm/zoompan/selectivecolor/colorbalance, whisper.cpp small, Remotion 4 (`compositions` lists KlayoEdit), mediapipe selfie segmenter, RNNoise): all OK.
- faster-whisper **medium** (int8, cached in ~/.cache/huggingface): OK on numpy audio (the pipeline's path). Note: passing a FILE path fails (`av` 19 vs faster-whisper 1.2.1 `metadata_errors`); transcribe.py passes arrays, so no change needed.
- Better speaker matte: `pip install onnxruntime` + `curl -sSL -o tools/models/rvm_mobilenetv3_fp32.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx` (RobustVideoMatting, GPL-3.0 code / model weights, soft hair edges; tested on a ref-09 frame: clean alpha).
- Fonts (OFL, from npm @fontsource 5.1.0 via cdn.jsdelivr.net) in `tools/fonts-extra/`: montserrat 800/900, cinzel 700, cormorant-garamond 700 italic, playfair-display 900 italic, bebas-neue, jetbrains-mono 700, inter 800. URL: `https://cdn.jsdelivr.net/npm/@fontsource/<pkg>@5.1.0/files/<pkg>-latin-<w>-<style>.woff2`.
- SFX: none downloaded on purpose (copyright-safe): sub-bass thud, shimmer cluster, mechanical click, whoosh are synthesized in numpy (smoke test OK, -17 LUFS raw).

# Brand 2: klayo (klayo-ultra) — the klayo chat's section
State 16 Dec 2026 (Step 1 of the owner's klayo brief done; Step 2 questions sent; NO klayo video / proxy built yet, waiting for his answers).
- Brief (owner, 16 Dec): universal "klayo-ultra" style for klayo, Rajasthani Multani Mitti Twist-Up Clay Mask Stick 40g, Build in Public Series. Rules + palette: `Brand Kit/klayo-brand-kit.md` (ZERO price anywhere, no "100% Pure" / cure claims / ®).
- Built: `Brand Kit/styles/klayo-ultra.json` (registered next to the other styles: project.json `{"style": "klayo", "caption_style": "klayo-ultra"}`), `editor/klayo_ultra.py` (beats, transients, shot tags -> plan.ku; compliance guard; layered SFX; warm grade; subject bands; edge-tts storyteller; big-head sticker maker; `check` + `stills`), `editor/remotion/KlayoUltra.tsx` (Edit.tsx hands over when plan.ku exists). Small additive hooks only in plan.py / audio.py / Edit.tsx (srk code paths unchanged). Fonts added: montserrat 900, dm-serif-display italic, caveat 700, jetbrains-mono 700.
- Reference study: `python tools/ref_inspect.py` -> `References/analysis/` (metrics + grids); learnings in `EVOLVING_BRAIN.md`.
- Tested only with stills on throw-away stand-ins (ref-02 talking head; faceless TTS + sticker): hook, HUD, poll, windows, scrapbook, wipes, end card, price guard ("$5" blocked).
- Media for klayo in the repo: `Raw Footage/Project 1/ARoll.mp4` (17.1 s KLAYO AI ad, 1080x1920; no Assets), read-only klayo renders in `shorts-out/klayo/` (product-photo.png 1254x1254, final*.mp4, klayo-s*-teaser/prebook.mp4, klayo-v2-*.mp4; never edit shorts-out). No real footage / product cut-out PNG yet.
- Next (Step 3, after the owner answers): new `Raw Footage/Project 3` for klayo (never reuse Project 2 = SRK), build the proxy with klayo-ultra, `klayo_ultra.py check` + `stills` (masking, no cropped pack, no face/UI overlap, zero price, contrast), republish the klayo dashboard at the SAME artifact URL as Project 1 (https://claude.ai/artifact/PxgyXXo3Q3WecSCDBQw1wt), Hindi report, final only after approval.
- edge-tts in a cloud session: run with `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt` (handled in code).
