# KLAYO style (optional, v1, 14 Dec 2026)

> **Used ONLY when the owner says "KLAYO style"** (project.json `{"style": "klayo"}`). The default for every project is the neutral `brand-kit.md`. Everything below (orange/lilac, CTA text, no-price rule, ingredient list) belongs to KLAYO alone. Numbers: `klayo.json`.

> **Owner approval needed.** This file + `brand-kit.json` (same numbers, machine-readable; the edit pipeline reads the JSON) are the only style source for every KLAYO edit. Change a number in the JSON and every future project follows it.

## Summary for approval (30 seconds)
- **Look:** clean D2C skincare talking-head reel. A-roll (owner talking, Hindi/Hinglish) cut tight like the references (no pause over 0.35 s), with a visual change at least every 2 s (new word, zoom, card, B-roll).
- **Captions:** one word at a time, big white heavy sans (Archivo Black, 88 px, UPPERCASE, dark outline), **Sunset Orange #FF6B2B** on the highlight words (about 1 word in 4), pop-in spring. They sit at 72% of the height, inside the safe zone.
- **Cards:** product PNGs and Coming Soon card float on a **Pastel Lilac #C8A2E8 liquid-glass** card (blur 22 px, white 2 px border, 44 px radius). B-roll cutaways full-width in a glass frame, captions stay on top.
- **Zoom:** subtle punch-in 1.00 to 1.12 (5 frames, easeOutCubic) on hook / highlight words, max 4 per 10 s.
- **Audio:** voice **-14 LUFS**, music **ducked -18 dB** under speech (fast attack, 350 ms release).
- **End:** last 3 s glass bar with exactly `Batch #01 Dropping Soon • Comment 'DROP' for Early Access`.
- **Never:** any price/offer number, medical/acne/"instant" claims, net weight, unlisted ingredients. Nothing is posted anywhere.
- **Honest limits:** numbers below come from 4 short references measured with ffprobe/ffmpeg/whisper; zoom size and font size are visual estimates (marked "est.").

---

## 1. What the four references show (measured 14 Dec 2026)
| Ref | Format | Cuts (scene-detect 0.25) | Cut rate | Words/s (whisper) | Loudness (EBU R128) | What to borrow |
|---|---|---|---|---|---|---|
| ref-01 | 720x1280, 54.6 s, 2D animated character on paper background | 4 hard cuts, but a new sticker/overlay about every 2 s | 1 visual change / 2 s | 3.04 | I -14.4 LUFS, LRA 4.4, peak -0.1 dBFS | serif + hand-written blue **highlight word** on top of every line; stickers pop beside the speaker; zero dead air |
| ref-02 | 720x1280, 49.7 s, talking head + screen/B-roll cutaways | 26 cuts | 0.52 cuts/s (one per 1.9 s) | **4.05** (fastest) | I -14.1, LRA 3.0, peak -2.0 | **one-word captions, white heavy grotesk UPPERCASE, lower-middle (about 75% of height)**, a pinned POV title line at about 31% height, B-roll cutaway every 2-4 s that fills the frame while the word caption stays on it |
| ref-03 | 720x1280, 9.5 s, recruitment promo | 5 cuts | 0.52 cuts/s | 3.4 | I -14.0, LRA 2.4, peak -0.9 | **giant 3D-ish bold headline words** (red on white) slammed in, photo cards in rounded rectangles with pill tags, glass phone frame; text above the speaker, never over the face |
| ref-04 | 1276x718 (16:9), 56.8 s | 15 cuts | 0.26 cuts/s, plus constant on-screen text changes | 3.45 | I -14.1, LRA 1.8, peak +1.4 (clipped, do not copy) | burst captions, 2-4 words, white with **one coloured highlight word in a red box**; white "card" inserts with a small caption label under them; punch-in jump cuts on the talking head |

Findings that drive the numbers:
- **All four sit at -14 LUFS integrated** (LRA 1.8-4.4): target -14 LUFS, true peak -1.5 dBFS.
- **No pause above the whisper gap threshold exists in any reference** (0 gaps over 0.35 s in all four): that is the "tight" feel we copy; our cutter removes every gap over 0.35 s and leaves a 0.08 s breath so speech does not sound chopped.
- **Pace 3.0-4.05 words/s** spoken after cutting. Hinglish at this pace gives about 1 caption change every 0.25-0.33 s.
- **Visual change every ~2 s** (0.26-0.52 hard cuts per second plus overlays).
- Music ducking could not be measured: the references have no gaps between words to compare music level against. The -18 dB figure is the owner's brief; ducked music in the refs is not audible between words.
- Caption size (est.): ref-02 "STUDIO" is about 26% of the frame width for 6 letters, so cap-height is about 3% of frame height (about 60-70 px at 1080 wide). KLAYO uses **88 px** (about +25%) for Hinglish legibility on small phones.
- Punch-in (est., from frames): the talking head alternates between a wide framing and a roughly 8-12% tighter framing on jump cuts. KLAYO: alternate 1.00 / 1.08 on cuts, and a 1.12 punch-in on key words.

## 2. Format
- Canvas **1080x1920**, 9:16, **30 fps**, H.264 (yuv420p, CRF 18, AAC 192k).
- A-roll source of any aspect ratio is scaled to **cover** the canvas (centre crop, face kept in the upper-middle: crop focus y = 40%).
- Length target 20-45 s. CTA appears in the last 3 s.

## 3. Language
- **Spoken audio:** Hindi / Hinglish (the owner's own voice). Never replace or dub it.
- **On-screen captions:** punchy Hinglish written in Roman letters or English, word by word. Whisper may return Devanagari for Hindi words: transliterate to Roman Hinglish for captions (pipeline option `--script roman`; Claude fixes spelling per scene on request). Keep brand words in English: KLAYO, Multani Mitti, Zero Mess, 5-Min Glow.

## 4. Safe zones (1080x1920)
- Keep **top 15% (y < 288 px)** and **bottom 20% (y > 1536 px)** free of text and CTA (Reels/Ads UI covers them).
- Side margin **60 px**. Text box max width **86%** (929 px).
- Captions centre at **y = 72%** (1382 px). CTA bar centre at **y = 58%** (1114 px, bar about 200 px tall) so it stays above the captions and clears the bottom 20%.
- Product card centre (70%, 34%), Coming Soon card centre y = 46% (72% wide), B-roll frame y from 17% to 58%.

## 5. Captions (word-by-word kinetic)
| Property | Value |
|---|---|
| Font | **Archivo Black** (bundled in `editor/remotion/fonts/`), fallback Inter 800 |
| Size | 88 px, UPPERCASE, letter-spacing 0, line-height 1.0 |
| Colour | #FFFFFF, **highlight words #FF6B2B** |
| Outline / shadow | 7 px #1A1423 stroke, shadow 0 6px 18px rgba(0,0,0,.45) |
| Words per caption | 1 (merge words of 2 letters or less with the next one: max 2 words) |
| Timing | caption appears at the word's start and stays until the next word starts (no flicker); min 0.12 s |
| Entry | spring pop, scale 0.82 to 1.0 in 4 frames; highlight words overshoot to 1.14 |
| Highlight rule | brand words (list in JSON), numbers, words matching an asset name, plus the first content word of the hook; max **28%** of words. Orange only on highlights |
| Never | captions over the face (the 72% line sits at chest height in a talking head), more than 2 lines, price text |

## 6. Cuts, pacing, zooms
- **Dead air:** every pause **> 0.35 s** is cut, a **0.08 s** breath is kept. Padding: 0.03 s before a word, 0.05 s after (= the 0.08 s breath).
- **Fillers removed:** um, uh, umm, hmm, mm, aa/aaa, ah, er, and Hinglish fillers (matlab, basically, "तो" stutters, उम, हम्म, आ) when they are filler (isolated or short). Immediate repeated words ("main main") keep the last one.
- **Retakes / false starts:** a later take of the same opening words (word-level similarity >= 0.72, same first word, within 12 s) replaces the earlier ones: **the last clean take is kept**. Every cut is listed with a reason in the storyboard so the owner can veto it.
- **Visual change at least every 2.0 s:** caption highlight, zoom, card or B-roll.
- **Punch-in zoom:** scale 1.00 to **1.12** in 5 frames, easeOutCubic, hold 0.9 s, ease back 6 frames; only on hook/highlight words; max 4 per 10 s; zoom origin on the face (50%, 38%). Alternate cut framing 1.00 / 1.08 across consecutive scenes; a slow 1.00 to 1.04 push-in runs through long scenes so there is never a static frame.
- **Transitions:** hard cut by default; a 6-frame (0.2 s) slide/whip on scene changes into a B-roll; never longer than 0.25 s; no star-wipes or spins.

## 7. Overlay cards and assets
- **Liquid-glass card (Pastel Lilac):** background `rgba(200,162,232,0.28)`, `backdrop-filter: blur(22px) saturate(1.4)`, border `2px solid rgba(255,255,255,0.55)`, radius **44 px**, shadow `0 18px 60px rgba(26,20,35,0.35)`, inner top highlight `inset 0 2px 0 rgba(255,255,255,0.6)`. Entry: scale 0.9 to 1.0 plus fade over 8 frames (spring), exit 6 frames fade.
- **Product PNG:** on a glass card at the upper right (card width 48% of the canvas, centre x 70%, centre y 34%) so the speaker's face stays visible, 5-8 degree gentle float (bob 14 px, sine, 2.4 s period) so it is never static; shown **1.9 s**.
- **B-roll clip (3-5 s, AI generated):** full-width glass frame (86% width, 44 px radius) at y 17% to 58%, plays up to **3.0 s**; captions stay on top; owner's A-roll audio continues underneath.
- **Coming Soon card:** shown 2.0 s near the end, before the CTA bar.
- **Matching rule:** an asset appears at the first spoken word that matches its filename keywords (e.g. `stick.png` on "stick", `bowl.mp4` on "bowl"). Unmatched assets are spread across scene starts so every asset is used once. Optional `Assets/keywords.json` `{ "file.png": ["word", ...] }` overrides the guess.
- **Colour use:** orange only for highlight words and small accent dots; lilac for cards, the CTA bar and thin accents; white text, dark ink #1A1423 for outlines; off-white #FFF8F2 for plain backgrounds.

## 8. Audio
- Voice chain: high-pass 80 Hz, light de-noise (afftdn nf=-25), compressor 3:1, **loudnorm I=-14 LUFS, TP=-1.5, LRA=11** (two-pass).
- Music (`Music.mp3`): normalised to **-14 LUFS** when nobody speaks (intro/outro/gaps), **ducked -18 dB** while speech is present (= about -32 LUFS, i.e. 18 dB under the voice), gain envelope built from the exact word times (attack 40 ms, release 350 ms), fade out last 1.0 s. Music loops or is trimmed to length. If it is too quiet/loud the owner says so and Claude changes `audio.music_open_lufs` / `music_duck_db` in `brand-kit.json`.
- Final mix integrated loudness should land within -14 +/- 1 LUFS.

## 9. End card / CTA
- Exact text (never reworded): **`Batch #01 Dropping Soon • Comment 'DROP' for Early Access`**
- Last 3.0 s, lilac glass bar, Archivo Black 64 px, white text with "DROP" in orange, bar centred at y = 58%. Keep the speaker visible above it.

## 10. Standing rules (never broken)
1. **No price anywhere**: no number with rupee/Rs/INR, no "MRP", "only 249", "offer", "discount", "sasta" in captions, cards or CTA. If the spoken audio says a price, the cutter removes that span and flags it (reason `PRICE (brand rule)`); the owner can veto only by saying so in plain words.
2. **No medical / skin-result claims**: no acne, pimples, cure, treat, detox, pores, dermatologist, "instant", "tan removal". Such words in speech are flagged in the storyboard as a CLAIM WARNING for the owner to decide (they are not auto-cut).
3. **No net weight** (no grams / gm / "g") anywhere.
4. **Ingredient names only from `shorts-out/klayo/INGREDIENTS.md`** (Rajasthani Multani Mitti, Kaolin clay, Glycerin, Aloe vera, Niacinamide): names only, no benefit words. Niacinamide only if the owner says so for that video or the final label shows it.
5. Allowed pack claims only: 5-Min Glow, Zero Mess, Non-Drying, Aloe + Glycerin + Kaolin, Made in India, Paraben-Free, Rajasthani Multani Mitti. Competitors stay generic ("normal face pack"), never a named brand.
6. **Never post, upload or schedule anything.** Final files go to `Exports/` only; the owner posts on his own @tryklayo. Never on solo hype or any factory channel.
7. **No final render before the owner approves the storyboard** ("Scenes are approved, create the final video").
