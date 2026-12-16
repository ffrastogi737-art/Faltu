# EVOLVING BRAIN — what the editor has learned (append, never delete)

Shared by both brands; each entry says which brand it is for. Reference analysis lives in `References/analysis/`
(`metrics.json`, `<ref>-grid.jpg` 4x4 keyframes, `<ref>-cuts.jpg` one frame per cut); refresh with `python tools/ref_inspect.py`.

## 16 Dec 2026 — reference reels measured + inspected (for klayo-ultra, Brand 2)
| ref | len s | cuts/s | median shot s | longest static s | what it teaches |
|---|---|---|---|---|---|
| ref-01 | 54.7 | 0.07 | 11.7 | 2.1 | faceless scrapbook: big-head white-bordered cartoon cut-out on cream notebook lines, doodle stickers (stars, ?, hearts), small serif + blue italic marker words, props pop in (jar, sticky notes) |
| ref-02 | 49.9 | 0.50 | 1.6 | 1.1 | one bold all-caps word, lower centre, 1 word per beat |
| ref-03 | 9.7 | 0.52 | 1.2 | 0.1 | giant red editorial word BEHIND a seated person, red pixel-square wipes, small italic serif + heavy sans pair, framed cut-out cards |
| ref-04 | 56.9 | 0.25 | 2.0 | 1.3 | 16:9 talking head, red name card, boxed subtitle word |
| ref-05 | 52.7 | 0.36 | 0.9 | 1.8 | kinetic typography only: glitch/halftone words, stair wipes, step badges 01/02, phone UI, sunburst poster, crossed-out words |
| ref-07 | 29.6 | 0.91 | 0.5 | 0.2 | yellow graph-paper card scenes, sticky notes, flash wipes, giant yellow word over the speaker |
| ref-08 | 56.7 | 0.14 | 6.5 | 1.8 | screen recordings in gradient-bordered frames on gingham, serif titles |
| ref-09 | 46.3 | 0.28 | 2.8 | 0.0 | serif/script word behind the speaker, neon number behind, photo collage behind |
| ref-10 | 19.8 | 0.86 | 2.2 | 0.7 | maroon grid backdrop, cut-out speaker collage, framed TV, calendar, red italic word + small serif |
| ref-11 | 50.1 | 0.28 | 2.5 | 0.2 | full-frame B-roll, typed script words |
| ref-12 | 52.5 | 0 | 52.5 | 5.2 | one take + iOS glass widgets (the one slow ref; not our pace) |

Rules distilled for klayo-ultra:
1. **Pace:** the energetic refs cut every 0.5–2.2 s (median) and never hold a static frame longer than ~1.8 s (ref-05/08 max 1.8, ref-02 1.1, ref-07 0.2). => `max_static_s` 1.8, a visual event at least every 1.2–1.8 s, segment looks 2.2–4.2 s.
2. **Frame 1:** 8 of 11 refs have < 0.1 s of silence at the head (ref-03 0.13, ref-05 0.25). => speech on frame 1; the plan reports the residual lead (`ku.lead_s`).
3. **Depth:** ref-03/09/10 put the giant word BEHIND the person; that is the single most "premium" device. => 3 planes with a matte cut-out.
4. **Typography pairing:** heavy sans + small italic serif / script (ref-01/03/05/09/10) beats single-font captions. => sans + DM Serif italic yellow with navy outline, highlight bars, blue box.
5. **Cut-outs & scrapbook:** ref-01 (cream lines), ref-07 (yellow graph paper), ref-10 (maroon grid) — textured paper backgrounds switch with the beat. => 4 klayo textures (graph-blue, denim-stars, check-yellow, notebook-cream).
6. **Transitions:** pixel squares (ref-03), halftone/glitch + stair wipes (ref-05), flashes (ref-07). => whip-zoom, whip-pan, halftone, pixel, spring-match, cycled so two in a row never repeat.
7. **Loudness:** all refs sit at -14 LUFS (-14.0 … -14.4). => mix -14 LUFS.

## 16 Dec 2026 — klayo-ultra engine notes (Brand 2)
- Engine is data-driven: beats from words, shakes from audio transients (onset flux top 8 %), looks from shot tags / filenames. No timestamps are hardcoded.
- Price guard: on-screen tokens with currency signs, thousands separators or 3+ digit numbers are dropped (stand-in test caught "$5" from the speech; it is now blocked and flagged).
- Speaker band: the matte (person.webm) gives the head position every 0.5 s; text sits under the chin (68 %), lower (76 %) or, only when the face is low, at the top band.
- Faceless: edge-tts works in a cloud session only with the proxy CA (`SSL_CERT_FILE`) and `HTTPS_PROXY` passed to edge-tts (done in `klayo_ultra.tts`). Big-head sticker: neck band feathered, largest component only.
- Honest limits: the "speed ramp" in the hook is a speed-ramped glint/zoom move, not a retimed clip; the whip-pan motion blur is a horizontal SVG blur; a voice-over picture track (visuals.py) is graded and matted like an A-roll.
- Still open: no real klayo footage in the repo yet (Project 1 is the AI ad); product cut-out PNG with alpha is needed for the floating hook cut-out.
