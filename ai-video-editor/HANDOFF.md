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
- Project 2 (`Raw Footage/Project 2`): Shri Radha Krishna Jewellers (SRK), 1-gram gold-plated jewellery, 6 Netaji Street, Tilak Road, Dehradun; "from the House of Neeraj Jewellers" (Band Bazaar, 50 years; owner wrote 50+ Years of Trust). Voice-over project (`project.json` "voiceover": the A-roll's own sound is broken). Final v1 (40.1 s) delivered: `Exports/Project 2_v1.mp4`. Dashboard https://claude.ai/artifact/8T3iy8UczH8ZjsHTToTB6J
  - Editor decisions live in `Raw Footage/Project 2/project.json` (timeline of shots, extras, caption style) and `Storyboards/Project 2/overrides.json` (word-level text_fix, cut_words with reasons).
  - Assets: main shot ARoll (ring tray 8.5-11.5 s shows price tags: never use; head turns away after 25.0 s), `broll-jewellery-tray.mp4` (blue box necklace: max 2 uses), `broll-jewellery-bust.mp4` (blue bottle visible: do not use), photos (necklace, mangalsutra x2, bangles, pendant-hand, earrings blue studs, gold octagon), Charmi earrings photos (third-party brand: do not use), `logo.png` (SRK crest, transparent), `Music.wav` (self-made royalty-free bed).
  - Owner fixes already applied: opens on "poore Bharat mein", caption "Band Bazaar" (he corrected it back), picture ends on the smile before the head turn.

# Brand 1: SRK Jewellers (srk-ultra) — untouched by the klayo chat

## srk-ultra: BUILT 16 Dec 2026, Project 2 proxy (v2) waiting for the owner's approval
Owner brief (universal for ALL SRK videos): agency-grade motion-graphics reel, no basic cuts / static slides / pill subtitles. Built as a data-driven engine
(nothing hard-coded to Project 2 timestamps):
- `Brand Kit/styles/srk-ultra.json`: captions mode "punch" + an `ultra` block (palette, hook, keyword `bg_rules`, keyword-fired HUD `modules`, end card,
  `grade_ff: luxe`, sfx level). Any project: `project.json {"caption_style": "srk-ultra"}`; per-project override `{"ultra": {...}}` (merged over the style).
- `editor/ultra.py`: `attach` (plan.py) = 1-3 word caption beats (break at punctuation / pauses, a number keeps its next word), giant-word timeline from
  keywords (min hold 2.6 s), HUD modules fired on their spoken keyword, end-card length; `enrich` (audio.py, after picture + voice) = shot treatment
  (main = depth, photo/B-roll = window), camera beats (picture cuts -> whips; voice transients from voice.wav + key words -> micro punches; drift fill so
  nothing is still > 1.8 s; stamp slams), SFX cue list, jewellery cut-outs (gold keyed off dark velvet; busy-background photos skipped), asset shapes.
- `editor/remotion/Ultra.tsx` (`UltraEdit`, used when plan.ultra): 3 planes (giant metallic 3D word at 0.4x parallax -> speaker cut-out -> floating
  gold-rimmed glass cards), hook spring punch 1.0->1.16->1.07 + speed-ramped glint + sparkles, whip zoom/pan with real directional blur + gold streak,
  window shots = asset in its own shape inside a gold frame over navy #070D19 + blur + gold/crimson ribbons + 2 floating cut-out cards, HUDs: purity
  scanner (on a window), 50% exchange value engine (counters, bar, stamp slam + shake, "Example"), 50+ Years of Trust card, Rs 250 price; captions = heavy sans +
  italic serif power word on a wiping crimson/gold bar with chromatic edge; crest only on depth shots; end card (crest, name, 50+ Years of Trust, typed address +
  map pin, 50% Exchange chip). A lower HUD squeezes the window card upward (no overlap).
- Matte: RobustVideoMatting ONNX (`tools/models/rvm_mobilenetv3_fp32.onnx`, setup.sh) on main shots only, state reset per shot; MediaPipe fallback.
- Grade: ffmpeg `luxe` on the main shot (visuals.GRADES_FF). SFX: synthesized whoosh / sub thud / shimmer / click / tick / pop (audio.ultra_sfx), -24 dB.
- Checks without a render: `python editor/ultra_stills.py --project 2 --t 0.5 10.3 ...` (one bundle, many frames). Dashboard has an "srk-ultra" box
  with key frames (storyboard.ultra_info).
- Honesty choices: "22K" always with "LOOK"; exchange middle step says "BRING IT BACK", not "return anytime" (the spoken 6-month condition was cut);
  "Example" label on the Rs 1,000 -> Rs 500 math.
- Project 2 transcript is now PINNED: `Storyboards/Project 2/words.pinned.json` (faster-whisper medium, lang hi). The first session's transcript was
  lost with the container; overrides.json word numbers were remapped onto the pinned one by word alignment (all owner cuts/fixes kept; length 40.7 s +
  2.8 s end card). transcribe.py copies the pinned file into work/ on a fresh container.
- Proxy published at the same dashboard URL (version 6; version 7 = the 16 Dec upgrade below). NEXT: owner feedback -> overrides -> `edit.py revise`; final only after approval:
  `edit.py final --project 2 --owner-approved --version v2`.

## srk-ultra upgrade 16 Dec 2026 (owner: PDF kit Part B + reference learner + NO year)
- **Owner rule: never show any founding / establishment year or "Estd." line.** Always "50+ Years of Trust" (cards / end card), "50 YEARS" (giant
  word / counter), "50 साल का भरोसा" (Hindi). Removed from the style, end card, dashboard labels and this file.
- **Owner rule (mobile, containers reset): everything learned must live in tracked files and be pushed before the session ends**:
  `References/notes/<id>.md` (+ `<id>-sheet.jpg` contact sheet), `References/reference-dna.json`, `EXPERIMENT_LOG.md`, `experiments/*.jpg`, this file.
- From the owner's "Square Explainer - Fast Cut" PDF (unpacked in a temp folder, deleted after; its 1:1 square / grey stage / no-music
  rules NOT adopted, we stay full-screen 9:16 navy + crimson + gold):
  1. 17 kit SFX in `Brand Kit/sfx/` (kit-made / Earshot MIT, see LICENSE.md) + `editor/sfx_mix.py` = the kit's non-destructive mix: the cut
     voice (`work/voice.wav`, already trimmed at the speech start) is never re-processed; music bed (0.22 in gaps, ~12 % under speech) + SFX
     cues are only added; a cue that would poke above voice peak + 1 dB is trimmed alone; one static gain to -14 LUFS. Cue list =
     `ultra.sfx_recipe` (kit sounds + our synth gold shimmer / sub thud), sheet in `work/mix.cues.txt`.
  2. Word-level cadence: every gap longer than `cadence_s` (1.5 s; 1.3 s in exp_ref_rhythm) gets a camera beat snapped to the nearest spoken
     word start (`plan.beat_on_word`, 100 % on Project 2); kinetic words and HUD cards already fire on word times.
  3. HDR -> SDR (`visuals.HDR_TO_SDR`, ffmpeg zscale + hable, the kit's non-Mac path) before the luxe grade when a clip is HLG / PQ.
     Face boxes: `ultra.faces` (MediaPipe face detector `tools/models/blaze_face_short_range.tflite`, every 0.2 s on main shots) ->
     `Ultra.tsx faceAt / clearY` keep captions, front cards, HUD cards and x-ray words below the face (camera transform applied).
  4. Motion blocks restyled navy + gold: detail highlighter (gold loupe on the densest gold detail of a photo window + highlighter label,
     module "highlight"), x-ray negative punch words (module "xray", difference blend + 2-frame negative flash, not on a whip), smooth counters
     (giant words "50 YEARS", "50%", "Rs 250" roll up; legacy card 0 -> 50+), comment-to-DM CTA inside the end card ("Comment GOLD or RATE",
     endcard.dm, end card now 3.8 s).
- Reference learner: `python tools/analyze_refs.py [URL | References/x.mp4 ...]` (yt-dlp download from Instagram works from this cloud IP on
  16 Dec; failures are logged to `References/notes/_download-log.md`). 11 reels analysed; pooled DNA: cuts every ~3 s median but a new visual
  event every 0.6-1.3 s, text behind the presenter, serif italic + sans for luxury, neon numbers, collage burst as a 2nd hook.
- Experiments: presets in `srk-ultra.json "experiments"`, compare with `python editor/ultra_experiment.py --project 2 --variants ...`.
  E1 (16 Dec): winner `exp_ref_rhythm` (near full-bleed jewellery windows, cadence 1.3 s) -> Project 2 `"experiment": "exp_ref_rhythm"`.
  Next queued in `EXPERIMENT_LOG.md` (collage burst, light leak, neon numbers, hand-drawn circle).
- Exchange card middle step stays "BRING IT BACK" (not "RETURN ANYTIME": the spoken 6-month condition was cut; owner told why).

## SRK Day 2 reel = Project 4 (16 Dec 2026, proxy waiting for the owner's approval)
- Owner sent 4 phone clips (VID_20261216_202038 / 202617 / 203707 / 203845 = his names 1000061960 / 61 / 66 / 67, matched by length;
  1000061964 bloopers not sent). Stored in `Raw Footage/Project 4/Clips/`. Project 3 stays reserved for the klayo track.
- New: `editor/assemble.py` builds ARoll.mp4 from several clips per project.json "assemble" (editor's line picks in clip time, picture-only
  "replace" incl. speed ramps, own audio untouched) + writes `Storyboards/Project 4/words.pinned.json`. Whisper (medium) mis-hears this
  noisy shop audio, so every piece carries the editor's Roman-Hinglish "text" (captions), timed over the span whisper heard speech in.
  `clip_words.json` = word anchors (faster-whisper medium on denoised audio, VAD; clip 60 70-81 s from the plain run).
- srk-ultra now handles talking / multi-clip projects: `ultra.auto_shots` = every assembled line join is a cut (whip), and a stretch of
  >= 0.7 s with no face (camera on the jewellery) becomes a WINDOW of the own footage (src "@aroll"); RVM matte over the whole cut.
  New modules: callout (crimson / spec highlighter line), bigword (SONA BHI FAIL behind the window or the speaker + gold particles),
  guarantee (6-month card: steps + gold seal on the spoken "50%"), location (pin card to the end). Keys: until_word, stamp_word, until_end.
  Preset `exp_pill_rhythm` = exp_ref_rhythm + boxed (pill) captions, as his brief asked. No end card on Day 2 (brief ends on the CTA).
- White box lids / price tags removed by picture replacement: 66 7.2-8.8 (not in the cut anyway), 66 29.2-31.6 (replaced by bridal
  necklace + handheld bangles 35.0-37.4), 66 34.2-34.9, 67 12.0-14.4 (dropped line) and 67 14.05-14.7 (chain tray from 61).
- Length: his "keep" ranges add up to ~124 s of speech; the brief's 46-52 s is not reachable without dropping whole messages. Editor cut to
  58.5 s keeping every act (dropped: "har gali ke andar milti hai", a repeated "door se" line, "sona aur isko koi pehchaan nahi sakta",
  "jaise is type ke haar / kade", the example list "chain / set kharab", "apne haath mein leke khud test karne"). Owner told which lines
  could go next for ~52 s.
- DRAFT 2 (16 Dec, owner rejected draft 1: cheap repeated "tit-tit" SFX, same tray clip 5x, bridal piece under Rs 250, guarantee card
  over his mouth, scanner text collision). Now 50.8 s, dashboard version 9 at the same URL, waiting for approval (no final yet).
  - SFX: 15 old kit files moved to `Brand Kit/sfx/_quarantine/` (see `Brand Kit/sfx/AUDIT.md`); new `Brand Kit/sfx/luxury/` buckets
    (whoosh_soft / whoosh_fast / whoosh_whip / shimmer_gold / click_subtle / thud_deep, 2-3 variants, made by `tools/make_luxury_sfx.py`).
    `sfx_mix.py`: least-used variant not in the last 4 cues, never the same file twice in a row, >= 2.2 s between cues (asserted),
    gains re voice peak thud -18, whoosh/shimmer -20, click -22, 30 ms fades; music bed -28 dB under speech. Voice -14 LUFS, highpass 80.
    `ultra.sfx_recipe` = 7-9 intentional cues only (hook, photo 1, ramp, scanner, climax, 50 YEARS, price, stamp, pin). Cue sheet:
    `Storyboards/Project 4/work/mix.cues.txt`.
  - Photos: project.json "pins" (image, word, after, dur / until) become floating gold windows (Ken Burns, light sweep) over the blurred
    canvas; 1000061983 chains box, 1000061987 rope (under scanner, `prefer_photo`), 1000051904 bead chain (under Rs 250),
    1000061991 bangles, 1000051898 pendant set (guarantee card sits on it, never on the face). Ring 1000051753 kept for Day 3 in
    `Raw Footage/_Day3 hold/`. SONA BHI FAIL climax = handheld chain (61 @ 25.7 s).
- DRAFT 3 (16 Dec, owner rejected draft 2 as hyper-chopped: cuts every 1-1.5 s, words cut mid-sentence, face cropped by punch-ins,
  1-s B-roll flashes mid-sentence). Dashboard version 10, 55.7 s, 11 shots (mostly 4-7 s), waiting for approval.
  - New project switch `ultra.pace = "calm"` (ultra.py + Ultra.tsx): no face-detector @aroll windows (only editor spans / pins),
    no whip / emph / drift beats, adjacent same-source shots merged, camera = slow 0 -> 2.5 % push per shot (face + shoulders kept),
    soft slam shake only, no hook front cards. `ultra.sfx_max_db` caps every SFX bucket (-20 here). Pins: `start_piece` snaps a photo
    to the start of its assembled line.
  - Full sentences restored (word ends checked with faster-whisper): 61 to 32.9 ("...iske bagal mein rakhna"), 66 to 6.85
    ("...shop chala rahe hain"), 67 14.05-17.08 ("...50% wapsi ke hum le lete hain"); closing line has no picture replace (the old one
    flashed a blue tray on "Shri Radha Krishna").
  - Raw take 60 @ 79.3-80 has his head out of frame, so the finger drape (slow-mo 0.63 / 0.84) runs on under "ye plating wali
    jewellery hai"; "bagal mein rakh doge... same to same" sits on the handheld side-by-side chains (61 @ 25.0).
  - Known: 60 @ 2-3.5 s he holds the chain up to the lens (his own continuous take, kept).
  - APPROVED by the owner 16 Dec; FINAL rendered: `Exports/Project 4_v1.mp4` (1080x1920, 30 fps, 55.68 s, -14 LUFS; mp4 is gitignored,
    sent to the owner in chat). Not posted anywhere.

## Commit message ending (current attribution)
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_011Dzy9rkujQKy7CFA71cHcw

## Setup for srk-ultra (15 Dec 2026; RVM + onnxruntime now in setup.sh, fonts copied into editor/remotion/fonts)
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
