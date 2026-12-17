# klayo brand kit (Brand 2) — owner brief 16 Dec 2026, LOCKED guardrails

> Brand 2 of this editor. Brand 1 (SRK Jewellers: `brand-kit.md`, `styles/srk-ultra*`, `Raw Footage/Project 2`) is a separate track: never mix their rules, colours or projects.
> Style engine: `styles/klayo-ultra.json` + `editor/klayo_ultra.py` + `editor/remotion/KlayoUltra.tsx`. Older klayo v1 caption look (`klayo.md/.json`) stays for reference; `klayo.json` is still the base kit (canvas, safe zone, audio numbers) that klayo-ultra extends.

## Product
**klayo** — Rajasthani Multani Mitti Twist-Up Clay Mask Stick, 40g. **Build in Public Series** (Day 1, Day 2 ...).
Ingredients (owner list, `shorts-out/klayo/INGREDIENTS.md`): Bikaner/Barmer Rajasthani Multani Mitti, Kaolin Clay, Aloe Vera, Glycerin, Niacinamide.
Features: Airtight Inner Cap · 5-Min Oil & Pore Control · Zero Mess · Non-Drying · Twist-Up Stick.
Handle: **@tryklayo**.

## Palette (only these)
| Token | Hex | Use |
|---|---|---|
| Sunset Orange | `#FF6B2B` | primary accent, highlight bars, CTA pill, HUD reticle |
| Pastel Lilac | `#C8A2E8` | card rims, glass, secondary CTA, ribbons |
| Warm Butter / Sandstone Cream | `#FFF6E9` | paper, browser window, light text on dark |
| Deep Navy Ink | `#14213D` | depth canvas, text outline, telemetry panel |
| Highlight Yellow | `#FFE66D` | italic script word (dark outline), sticky notes |
| Electric Blue | `#1E6BFF` | highlight box, graph-paper lines, option badges |
| Editorial Crimson | `#D90429` | wipe bars, stamp ("MESS: 0%"), pixel wipe |

## Type (OFL fonts in `editor/remotion/fonts/`)
Heavy geometric sans **Montserrat 900** (words, monumental background word) · expressive **DM Serif Display italic** in `#FFE66D` with a navy outline (the contrast word) · **Caveat** (sticky notes) · **JetBrains Mono** (HUD telemetry). 1–3 words per beat, in the safe zone, never on a face, never in the bottom 20 % (Reels/Shorts UI).

## STRICT rules (the engine enforces them; `python editor/klayo_ultra.py check --project N` audits)
1. **ZERO PRICE REVEAL.** No price or rupee figure anywhere: script, voice, captions, HUD, end card (no ₹20/₹249/₹299/₹349, no cost numbers, no currency signs, no "price/MRP/keemat"). The engine drops any such token from the screen and flags spoken ones (cut or re-record).
2. **No "100% Pure", no medical / cure claims, no ® symbol.** Approved wording: "Rajasthani Multani Mitti", "Zero Mess", "5-Min Oil & Pore Control", "Non-Drying".
3. Nothing is posted or uploaded anywhere. Final render only after the owner approves the proxy.

## Reconciled with older notes (say so to the owner)
- "40g" / "40G TWIST-UP STICK": the 14 Dec standing rule said "no net weight"; the 16 Dec brief names the 40g stick and the HUD telemetry line explicitly, so it is allowed now (newer owner brief wins).
- "5-Min Oil & Pore Control": INGREDIENTS.md (13 Dec) banned "oil control / pore" benefit words; the 16 Dec brief makes it approved wording. Used as written by the owner, nothing stronger.
- Micro-motion limit: the brief says both "1.2–1.8 s" and "never static > 1.8 s"; srk notes in HANDOFF say 2.0 s. klayo uses the stricter **1.8 s** (max static gap checked per plan).

## The look (klayo-ultra, learned from the reference reels: see `ai-video-editor/EVOLVING_BRAIN.md`)
- **Hook 0–2.5 s:** first syllable on frame 1; spring punch 100 → 116 % overshoot → settle; speed-ramped glint + sparkle; 3-plane depth: picture (z0) → monumental gradient keyword (KLAYO / ZERO MESS / 5-MIN GLOW / DAY 1 / hook word) behind the shoulders at 0.4x parallax (z10) → speaker / product cut-out (z30) → lilac-rimmed glass cards + klayo cut-outs floating with sin(t) (z40).
- **Zero-Boredom Law:** nothing holds longer than 1.8 s; whip-zoom / whip-pan with directional motion blur, halftone and pixel wipes, spring match-cuts, micro camera-shake on vocal transients.
- **Components:** Formula & Mess-Free HUD (scanner reticle + light sweep + typed telemetry + MESS: 0% stamp) · Packaging Poll engine (retro browser tab, 4 options 1 Frosted Pouch / 2 Cylinder Tube / 3 Clear Box / 4 Metal Tin, cursor clicks, sticky-note pile-up) · floating multi-window B-roll canvas on deep navy with kinetic ribbons · community end card (COMMENT 1–4 / COMMENT 'DROP' / FOLLOW @TRYKLAYO, clicking cursor, spring bounce).
- **Faceless / scrapbook:** male AI storyteller (edge-tts `en-US-AndrewMultilingualNeural` or `en-IN-PrabhatNeural`, rate +4 %), 1.35x big-head white-bordered stickers at 8 fps stop-motion wiggle, switching textures (blue graph grid, denim stars, yellow check, cream notebook lines).
- **Grade:** warm D2C contrast (orange / lilac / sandstone pop, skin natural). **Sound:** whooshes on whips, clicks/pops on UI, risers into the hook-out and end card, sub-bass thud on slams, EQ'd upfront voice, beat at 10–14 % (12 % default).

## Project setup (project.json)
```json
{"style": "klayo", "caption_style": "klayo-ultra",
 "ku": {"hook_word": "ZERO MESS", "poll": {"word": "vote", "dur": 4.2}, "faceless": false,
        "shots": [{"word": "w12", "tag": "hud"}, {"word": "katori", "tag": "windows", "files": ["katori-chaos.mp4"]}]}}
```
Asset filenames tag themselves: `product*/klayo*/stick*` -> HUD, `katori*/spoon*/mess*/bts*/broll*` -> windows, `sticker*` -> scrapbook, `cutout*/product*.png` (transparent) -> floating cut-out in the hook.
