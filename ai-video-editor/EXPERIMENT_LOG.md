# srk-ultra experiment log (Brand 1: SRK Jewellers)
Every experiment: Hypothesis -> Motion/Cut change -> Visual self-audit score -> Keep / Discard -> Next. Presets live in
`Brand Kit/styles/srk-ultra.json` "experiments"; a project picks one with `project.json {"experiment": "<name>"}`.
Compare variants without a render: `python editor/ultra_experiment.py --project N --variants baseline exp_a exp_b` -> `work/exp/compare.jpg`
(same beats, one row per variant). Scores: 1-5 for (1) clean masking + no face / logo / UI overlap, (2) 22K gold luster + text contrast,
(3) scroll-stopping motion craft vs the reference notes (`References/notes/`). Evidence sheets go to `experiments/`.

## 2026-12-16 · E1 · Project 2 · hook + first window + first depth + scanner beats (0.5, 1.4, 2.9, 4.3, 10.9 s)
Sheet: `experiments/2026-12-16_p2_hook-window.jpg` (rows top to bottom: baseline, exp_kinetic_hook, exp_ref_rhythm, exp_hud_cards).

| Variant | Change | Mask / overlap | Gold + contrast | Motion craft | Total | Verdict |
|---|---|---|---|---|---|---|
| baseline | metal 3D word, crimson/gold bar captions, framed window card + 2 satellites, cadence 1.5 s | 5 | 4 | 4 | 13 | reference |
| exp_kinetic_hook | hollow outline 22K filled by a light band (ref-05 outline->fill), boxed navy captions, stronger glint, punch 1.0->1.20->1.08 | 5 | 3 (hollow word loses the 22K luster; boxes add a heavy slab on the chest) | 4 | 12 | discard |
| exp_ref_rhythm | near full-bleed window (0.94 W, ref-11 full-frame B-roll), no satellites, cadence 1.3 s (reference DNA: a visual event every 0.6-1.3 s), 6-frame whips | 5 | 5 (jewellery about 1.6x bigger, gold reads like a hero product shot) | 5 | 15 | KEEP -> Project 2 |
| exp_hud_cards | rotating conic gold/crimson rim on HUD cards | 5 | 4 | 4 (rim barely visible on a phone) | 13 | discard (no gain) |

Why the losers lost: the hollow outline makes "22K" read as a thin line over a busy shop background; boxed captions cover more of the
chest than the bar wipe without a contrast gain (the bar + shadow already reads); the HUD rim change is too small to notice at phone size.

## Next experiments (queued, from the reference notes)
1. `exp_collage_burst`: ref-09 2.5 s photo collage burst around the speaker as a second hook (jewellery cut-outs tile in and fall away).
2. `exp_light_leak`: ref-07 warm light-leak burn as an alternative to every 3rd whip.
3. `exp_neon_numbers`: ref-09 neon glow on 50% / Rs 250 / 50+ instead of metallic only (test contrast over the gold shop background).
4. Scanner rows: ref-11 hand-drawn gold circle around the row being said.
