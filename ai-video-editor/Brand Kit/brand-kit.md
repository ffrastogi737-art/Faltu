# Default editing style (neutral), v4, 15 Dec 2026 (v4: + ref-05 reel, ref-06 tutorial, ref-07..10 reels; style specs only, nothing rendered)

> **This is the default for every project.** It is a pure video editor: it edits exactly what the owner's footage and instructions say (cuts, captions, zooms, assets he supplied, audio) in the pacing and caption look learned from the References. **No brand, colour scheme, CTA text or price rule is added on its own.** A brand/topic style (e.g. `klayo.md`) is used only when the owner names it, or sets `"style"` in `Raw Footage/Project N/project.json`. An end CTA or any brand element appears only when the owner asks for it in that project (`"cta": "text"` in project.json, or a named style that has one). Numbers: `brand-kit.json` (same values, machine-readable).

## Summary
- **v4 (15 Dec, from 10 references):** every reference sits at -14 LUFS (target unchanged), cuts or a visual change every 1-2 s, 3.5-4.8 words/s, 0-3 pauses over 0.35 s. Two text layers are the shared pattern: a small calm subtitle at about 73% height + one key word/phrase set big in another font or colour (yellow, red, neon pink), often with a real-object sticker or a screenshot card. Looks now BUILT (15 Dec): `styles/keyword-card.json` (ref-07/10), `styles/serif-sticker.json` (ref-08/09), `styles/neon-stat.json` (ref-09), `styles/collage-red.json` (ref-10). Details: sections 8-10.
- Captions: always the word-pop default below. Other presets in `styles/` (subtitle-box, headline-slam, serif-accent) are used only when the owner asks (auto-select removed by the owner, 14 Dec 2026).
- **Captions:** one word at a time, white heavy sans (Archivo Black 88 px, UPPERCASE, dark outline), highlight word in neutral yellow `#FFD60A` (numbers, words that match an asset name, the hook word; max 28% of words), at 72% of the height, inside the safe zone.
- **Cuts:** pauses over 0.35 s, fillers, stutters and retakes removed (last clean take kept); every cut is listed with a reason and can be vetoed in the storyboard.
- **Zoom:** punch-in 1.00 to 1.12 (5 frames, easeOutCubic) on highlight words, max 4 per 10 s; alternate 1.00/1.08 framing between scenes; slow 1.00 to 1.04 push so there is no static frame.
- **Assets the owner supplies** (PNG, B-roll, cards) appear on frosted-glass white cards at the spoken word they match; B-roll as a full-width glass frame.
- **Audio:** voice -14 LUFS; `Music.mp3` ducked -18 dB under speech (about -32 LUFS), music -14 LUFS in gaps; final mix -14 LUFS.
- **Not added on its own:** end CTA, brand colours, taglines, price banners.

## 1. What the references show (measured 14 Dec 2026)
| Ref | Format | Cuts (scene-detect 0.25) | Cut rate | Words/s (whisper) | Loudness (EBU R128) | What to borrow |
|---|---|---|---|---|---|---|
| ref-01 | 720x1280, 54.6 s, 2D animated character on paper background | 4 hard cuts, but a new sticker/overlay about every 2 s | 1 visual change / 2 s | 3.04 | I -14.4 LUFS, LRA 4.4, peak -0.1 dBFS | serif + hand-written blue **highlight word** on top of every line; stickers pop beside the speaker; zero dead air |
| ref-02 | 720x1280, 49.7 s, talking head + screen/B-roll cutaways | 26 cuts | 0.52 cuts/s (one per 1.9 s) | **4.05** (fastest) | I -14.1, LRA 3.0, peak -2.0 | **one-word captions, white heavy grotesk UPPERCASE, lower-middle (about 75% of height)**, a pinned POV title line at about 31% height, B-roll cutaway every 2-4 s that fills the frame while the word caption stays on it |
| ref-03 | 720x1280, 9.5 s, recruitment promo | 5 cuts | 0.52 cuts/s | 3.4 | I -14.0, LRA 2.4, peak -0.9 | **giant 3D-ish bold headline words** (red on white) slammed in, photo cards in rounded rectangles with pill tags, glass phone frame; text above the speaker, never over the face |
| ref-04 | 1276x718 (16:9), 56.8 s | 15 cuts | 0.26 cuts/s, plus constant on-screen text changes | 3.45 | I -14.1, LRA 1.8, peak +1.4 (clipped, do not copy) | burst captions, 2-4 words, white with **one coloured highlight word in a red box**; white "card" inserts with a small caption label under them; punch-in jump cuts on the talking head |
| ref-05 | 540x960, 52.7 s, Hinglish voice-over over pure motion graphics (no face): app promo | 19 cuts | 0.36 cuts/s, but every 1-2 s a new word card or UI step | 3.2 (faster-whisper medium, Hindi) | I -14.2 | **kinetic typography cards**: small italic serif line + one giant condensed bold word ("woh bhi bas / ONE CLICK", "toh ab / EDITING KI / TENSION"); **lower-third subtitle with the current word in a red box**; phone UI mock-ups with numbered step badges (01, 02) and yellow pointer tags; flat brick-red and dark-brown grounds, one sunburst poster scene; crossed-out "NAHI." reveal; logo end card with a "Link neeche" pill |

Findings that drive the numbers:
- **All four sit at -14 LUFS integrated** (LRA 1.8-4.4): target -14 LUFS, true peak -1.5 dBFS.
- **No pause above the whisper gap threshold exists in any reference** (0 gaps over 0.35 s in all four): that is the "tight" feel we copy; our cutter removes every gap over 0.35 s and leaves a 0.08 s breath so speech does not sound chopped.
- **Pace 3.0-4.05 words/s** spoken after cutting. Hinglish at this pace gives about 1 caption change every 0.25-0.33 s.
- **Visual change every ~2 s** (0.26-0.52 hard cuts per second plus overlays).
- Music ducking could not be measured: the references have no gaps between words to compare music level against. The -18 dB figure is the owner's brief; ducked music in the refs is not audible between words.
- Caption size (est.): ref-02 "STUDIO" is about 26% of the frame width for 6 letters, so cap-height is about 3% of frame height (about 60-70 px at 1080 wide). the default uses **88 px** (about +25%) for Hinglish legibility on small phones.
- Punch-in (est., from frames): the talking head alternates between a wide framing and a roughly 8-12% tighter framing on jump cuts. default: alternate 1.00 / 1.08 on cuts, and a 1.12 punch-in on key words.

## 2. Format
1080x1920, 9:16, 30 fps, H.264 yuv420p CRF 18, AAC 192k. A-roll of any aspect ratio is cover-cropped (crop focus y = 40%). Safe zone: nothing important in the top 15% (y < 288) or the bottom 20% (y > 1536); side margin 60 px.

## 3. Captions
Spoken language is whatever the owner speaks (Hindi/Hinglish/English). On-screen words follow the speech word by word in Roman letters (Devanagari from whisper is transliterated to Roman Hinglish; wrong spellings are fixed per scene on request). Font Archivo Black (bundled), 88 px, uppercase, 7 px dark stroke + soft shadow, 1 word per caption (words of 2 letters or less are merged with the next, max 2), spring pop 0.82 to 1.0 in 4 frames, highlight word overshoots to 1.14. Shown from the word start until the next word (min 0.12 s).

## 4. Cuts, pacing, zooms
Dead air > 0.35 s cut (0.08 s breath kept; pad 0.03 s before, 0.05 s after); fillers (um, uh, umm, hmm, aa, matlab-type) removed; immediate repeats keep the last; retakes (word-level similarity >= 0.72, same first word, within 12 s) keep the last take; a visual change at least every 2 s; hard cuts or a 6-frame slide, never over 0.25 s.

## 5. Cards and assets
Glass card: `rgba(255,255,255,0.22)`, blur 22 px, 2 px white border, radius 44 px, soft shadow. Product/image card 48% wide at the upper right (centre 70%, 34%) so the face stays visible, floating 14 px bob; B-roll 86% wide frame (y 17%-58%), up to 3.0 s; image shown 1.9 s. An asset is placed on the first spoken word matching its filename (or `Assets/keywords.json`); unmatched assets are spread evenly so each is used once. The owner's own text/brand on his assets is never altered.

## 6. Audio
Voice: high-pass 80 Hz, light de-noise, 3:1 compressor, two-pass loudnorm I=-14, TP=-1.5. Music: -14 LUFS in gaps, -18 dB duck under speech (envelope from exact word times, attack 40 ms, release 350 ms), 1 s fade-out.

## 8. Typography / motion-graphics look (from ref-05, available on request)
Learned 14 Dec 2026 from ref-05. Use it when the owner asks for a "typography reel" / "motion graphics" look, or names ref-05; it does not replace the default captions above on talking-head videos.
- **Word cards** (no face on screen, or between talking-head shots): 2-3 lines centred; a small *italic serif* lead-in (about 56 px, e.g. Playfair Display Italic) over **one giant condensed bold word** (about 200-260 px, Anton / Bebas Neue style, UPPERCASE), sometimes split over two colours. One card per 1-2 s, hard cut or 6-frame scale-in; the key word slams in at 1.15 to 1.0.
- **Subtitles** in the lower third (about 88% of height), sentence case, white 34-40 px, **current word in a filled red box** (karaoke style), 4-6 words visible.
- **Palette (est. from frames):** brick red `#C8432B`, dark brown ground `#2A1A16` with a soft vignette, cream `#F3EEE6`, tag yellow `#F5B731`; one purple sunburst scene for a "wow" moment.
- **Explainer devices:** numbered step badges (red circle 01, 02 + small label at the top left), phone UI mock-up centre frame, yellow pointer tags ("Send", "Kuch bhi likho"), a red diagonal strike across the "old way" before a big "NAHI." reveal.
- **End:** logo card on cream with a pill button ("Link neeche"), only if the owner asks for an end CTA (rule above: no CTA on its own).
- Pace about 3.2 words/s, 3 pauses over 0.35 s in 52 s, -14 LUFS: same targets as the default.
Status: written down, not yet built into the Remotion composition; the first project that asks for this look gets it built (word-card + boxed-subtitle components) and shown in the storyboard first.

## 9. ref-06 (owner's Claude video-editing tutorial, Hindi): style hints from its transcript only
Source youtu.be/2f7qW3ICqIY, 14 Dec 2026. Only the spoken words were available (video not downloadable), so these are what the speaker SAYS the Claude-made edit looks like, not measured. Use as soft guidance; confirm when the real file is in References/.
- **Captions in English** even when the speech is Hindi (he asked for "Hindi but English captions"); important word (e.g. "Claude") **bigger**, the rest smaller beneath it. Colour tone chosen from references, "warm gold" was his pick.
- **Liquid-glass cards** with animation (checklist card placed where the caption sits, bigger on request), "new elements" added in a second pass when he pasted reference screenshots.
- **Sound effects + music + transitions** all added by Claude; animated 3D logo / "Claude Edit" button intro behind the head.
- **Cuts:** retakes and wrong lines removed automatically (shown red in the storyboard); music file dropped in `Assets/`.
- Not built yet: English captions for Hindi speech (translate), key-word-big + rest-small layout, animated intro. Built because of this video: SFX, red cut marks on the dashboard.

## 10. Four more reels (ref-07 to ref-10, measured/seen 14 Dec 2026)
| Ref | Format / length | Loudness | Pace | What it does (seen in 24 frames each + transcript) |
|---|---|---|---|---|
| ref-07 | 1440x1080 file, 29.6 s, Hindi+English | -14.1 LUFS, peak -1.5 | 4.8 w/s, 0 pauses > 0.35 s, ~29 hard cuts | talking head with tiny word-by-word subtitle low in frame; **giant lime-yellow key words alone on a pale cream screen** ("to", "12k", "friends."); photo / analytics-stat / profile **cards on cream** as cutaways; orange flash transition |
| ref-08 | 720x1280, 56.7 s, English list "5 ways" | -14.2, peak +0.4 (clipped, do not copy) | 3.56 w/s, 3 pauses | **serif pale-yellow key phrase** at the top ("Scrolling intentionally", "Pomodoro timer") + a small **real-object sticker** (to-do pad, hourglass, clock, calendar); big number "3."; small sans subtitle at ~73%; **full-screen phone screen recordings** with purple/orange gradient border and a **blue gingham backdrop**; whip-blur transitions |
| ref-09 | 540x960, 46.3 s, English, luxury real estate | -14.1, peak -0.7 | 3.79 w/s, 1 pause | **three different locations** as jump-cut variety; **mixed serif + sans key words** in one phrase ("Views" red serif, "don't sell homes." grey serif); **neon magenta glowing stat numbers** (74%, 73%) on the speaker; screenshot collage; white flash transition; thin small subtitles; Instagram logo sticker |
| ref-10 | 1916x1078 file, 19.8 s, English | -14.1, peak -1.2 | 3.55 w/s, 0 pauses | **dark maroon collage background**: speaker cut-out with sticky notes, retro phone, TV frame, calendar card with trophy, magazine covers; red bold sans key words ("multiple", "brand", "three", "expected", "guys"), white thin subtitles; big red "100K"; blur whips |

What all four share, and what the default may borrow (not built unless the owner names the look):
- **Loudness -14 LUFS in 4 of 4** (now 9 of 9 references): the target stays.
- **Two text layers:** a small calm subtitle line (about 70-75% height) plus **one key word/phrase set big, in another font or colour** (yellow, red, neon pink) and often with a **real-object sticker or UI/screenshot card** for the thing being named.
- **Visual change every 1-2 s** (cut, card, new location, or a whip-blur / flash transition); 0-3 pauses over 0.35 s in 20-57 s; pace 3.5-4.8 words/s.
- **Backdrops for cutaway cards:** pale cream, blue gingham, dark maroon, tinted gradient border around screen recordings.
- **Stats as glowing neon numbers** (ref-09), and stats / profiles shown as cards (ref-07, ref-10).
Status: the four looks are built (15 Dec) as `styles/keyword-card|serif-sticker|neon-stat|collage-red.json`; the owner picks one with `caption_style` in project.json; more references add more.

## 11. ref-11 (15 Dec 2026): cinematic talking head + B-roll cutaways
50.1 s English, -14.1 LUFS (peak -1.7), 3.78 words/s, no pause over 0.35 s, about 15 scene cuts. Seen in 24 frames + transcript:
- **Two shot types alternate:** the speaker at a window (graded teal/warm, 3 slightly different framings from jump cuts), and **dark cinematic B-roll cutaways** (lounge, uni library, laptop, room at night) that fill the frame for 1-3 s while the voice continues.
- **Text:** small white sentence-case subtitle low in frame (about 80% height), and on B-roll cutaways a **bold white sans key word with a thin lead-in line above** ("creative / PRODUCTION", "We write your / SCRIPTS", "I'd rather build you a / LONG-TERM"), placed beside the subject, not over the face.
- **UI inserts:** dark mock-ups of a video call with two faces, a design-system board with a red circled label ("All Reels Format"), a comment-list card sliding in (left-bottom), on near-black backdrops.
- **Words on screen change every 1-2 s**; the voice never pauses (0 gaps), so the tight feel comes from cutting every pause.
- Maps onto existing pieces: key word + lead-in = `keyword`-style layered text; B-roll from `Assets/` = `broll` glass frame (or full-frame, a possible option); UI inserts = owner's screenshots as cards. Nothing new to build; a **full-frame B-roll option** (no glass card, key word beside it) is the one gap, noted for when a project needs it.

## 12. ref-12 (15 Dec 2026): letterbox + pinned title + iOS glass widgets
52.5 s English, -14.1 LUFS, 2.89 words/s, **one take, 0 hard cuts** (the variety comes only from graphics). The 16:9 video sits in the middle of the 9:16 frame on black, a **two-line bold title is pinned above it for the whole video** ("Don't start an agency if you are a freelancer"), a small logo top-right of the band. Every sentence gets an **iOS-style dark glass widget** on the right side of the band: toggle switches turning green, notification cards with a red app icon ("headache", "overhead expenses"), a segmented control (Freelancer / Founder), a search bar typing the phrase, a Yes/No card with a red accent word, a slider, and full-screen beats: a grid of person icons with one red ("A lot of people / don't understand"), a big blurred-in word on a dark red glow ("glamorous"), a red pill button with an arrow ("until you're / ready for that"). No word-by-word captions.
Built (15 Dec): `"layout": "letterbox"` + `"title": "..."` in project.json, and extras `toggle`, `notify`, `segment`, `search`, `yesno`, `slider`, `people`, `bigword`, `button` (see editor/README.md).

## 7. Universal rules (every project, every style)
1. **Never post, upload or schedule anything.** Final files go to `Exports/` only; the owner posts himself.
2. **No final render before the owner approves the storyboard** ("Scenes are approved, create the final video.").
3. **Never re-upload someone else's video as the owner's own;** only footage the owner supplied.
4. **No medical / skin-result claims** are added; if the owner's speech contains such words (acne, pimples, cure, treat, detox, dermatologist...) the storyboard flags a CLAIM WARNING for the owner to decide.
5. Never invent facts, numbers or text the owner did not say or supply; captions are his words.
6. Style-specific rules (colours, CTA, price rule, ingredient lists) apply only when that style is selected: see `klayo.md`.
