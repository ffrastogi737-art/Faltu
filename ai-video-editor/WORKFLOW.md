# Owner's workflow (from his Gemini guide, 14 Dec 2026). Prompts below are copy-paste.

Steps 1-4 (done by Claude): 5 folders; toolchain install (tools/setup.sh); Brand Kit from References (Brand Kit/brand-kit.md).
Step 5 (owner): `Raw Footage/Project 1/ARoll.mp4` (retakes allowed, Claude cuts them) + `Raw Footage/Project 1/Assets/` (KLAYO product PNGs, 3-5 s AI B-roll clips (no melting clay), Coming Soon card, `Music.mp3` copyright-free). Project 2, 3 ... for later reels.
Step 6 prompt (owner pastes it, with the project name):
```
Edit my new video project located in 'Raw Footage/Project 1':
1. Run Whisper transcription on 'ARoll.mp4' and automatically cut out dead-air pauses longer than 0.35s, filler words, and false starts/retakes.
2. Strictly follow all visual, font, color, and no-price rules saved in 'Brand Kit/brand-kit.md'.
3. Add punchy word-by-word kinetic captions in the 9:16 vertical safe zone, subtle punch-in zooms on key hooks, and place product images/B-rolls from 'Raw Footage/Project 1/Assets/' at matching timestamps.
4. Normalize spoken voice to -14 LUFS and duck 'Music.mp3' by -18dB underneath speech.

Deliverable: Build and open an interactive scene-by-scene Storyboard Review Dashboard inside 'Storyboards/' and wait for my approval before final rendering.
```
Step 7: owner reviews scenes B1, B2, B3 ... in the dashboard, writes Notes per scene, "Copy feedback for Claude"; then in chat: `We need changes in B2: <note>` -> Claude updates the code and refreshes the preview.
Step 8: owner approves; chat line `Scenes are approved, create the final video.` -> Remotion + FFmpeg render 1080x1920 mp4 into `Exports/`. "Request changes" with a reference screenshot -> v2.

Brand Kit prompt (already given, Claude executes once): analyse References (pacing, jump-cut speed, punch-in zooms, font hierarchy, audio ducking) and save `Brand Kit/brand-kit.md` for KLAYO: audio Hindi/Hinglish; captions punchy Hinglish/English word-by-word in the 9:16 safe zone; Sunset Orange #FF6B2B for highlight words, Pastel Lilac #C8A2E8 for cards/accents; STRICT: never any product price anywhere; end CTA text "Batch #01 Dropping Soon • Comment 'DROP' for Early Access".

## Standing rules (also from earlier KLAYO orders, shorts-out/klayo/FIXES-v2.md + STYLE-AND-SCRIPTS.md CLAIM CHECK)
- Never post or upload anything automatically; never on solo hype / @solohype_1 / any factory channel. Final mp4 only into Exports/, owner posts on his own @tryklayo.
- No price, no offer numbers, no medical/acne/"instant" claims, no net weight; ingredient names only as in shorts-out/klayo/INGREDIENTS.md.
- Never final-render before the owner approves the storyboard.

## Update 14 Dec (owner): pure editor
Default style is neutral (`Brand Kit/brand-kit.md`): no CTA / brand colours / no-price banner unless asked. The KLAYO rules above apply only when the owner says "KLAYO style" (`Raw Footage/Project N/project.json` `{"style": "klayo"}`). Any topic: new style from `Brand Kit/_template.md`.

## Start-of-project questions (owner 14 Dec 2026: "sawal puchna hai, jaise video me hai waise hi")
Overrides the earlier "decide yourself, no questions" for ONE moment only: at the start of a NEW project (before the first `edit.py all`), ask the owner the short question set below with AskUserQuestion (Hindi, options with a recommended first choice, he may skip any: a skipped question = the default in brackets, say which default was assumed). After that, no more questions: decide the rest yourself.
1. Caption style: word-pop [default] / subtitle-box / headline-slam / serif-accent (`project.json` `{"caption_style": "..."}`; no auto-select).
2. Highlight colour: yellow [default] / warm gold / orange-red / none.
3. Caption script: Roman Hinglish [default] / Hindi Devanagari.
4. Logo / brand name: none [default] / small logo in a corner (`Assets/logo.png`).
Colour, Devanagari and logo are not built yet: build the one(s) the owner picks (small changes in `plan.py` / `Edit.tsx`) before the first run. The owner said (14 Dec): nothing is being made now, the first project with this flow starts "kal se" (15 Dec) with a new video.
