> **STOPPED by the owner, 23 Dec 2026 (CLAUDE.md top). Make and publish nothing from this plan; it is kept for a restart.**

# Rich Habits Daily: channel plan (owner approved 2 Dec 2026)
Channel key `fin` (legacy rows `gta`). Disconnected from Composio 23 Dec 2026, channel UCO8lnJFO1TLtHPkn9cCNPng. English, USD, English captions (about 65 % of views US, 13 % India, then UK / DE / PH / CA). Goal: subscribers (monetization). Instagram: none for fin yet.

**Promise:** "One money habit, one business idea, one real number, every day."
**Flagship series:** "2027 Rich Habits Challenge: Day N": one tiny habit a day (save $1, cancel one subscription, ...), each Day ends "Day N+1 tomorrow, subscribe so you don't miss it" and a comment hook ("Comment DONE if you did Day N").

## Hard rules (platform + legal)
No promised returns, no get-rich-quick, no advice to buy a specific stock / coin / fund, no fake income or lifestyle claims, no affiliate or course sales. Every number from 2 reliable sources (script.json "sources"). Compound maths computed in code and labelled "illustration, assuming X % a year, not a promise". Description always ends "For education only. Not financial advice." and carries "Subscribe to Rich Habits Daily for one money habit every day." No AI "advisor" persona, no face. Honest titles.

## 10 formats (template = STYLE-LIBRARY / local style; hook shapes; comment hook)
1. **Daily small saving / compound illustration** (isotype, stack-split). Hook: "Save $5 a day. Here is the real number after 10 years." Comment: "What would you do with this? Comment your number."
2. **Zero-to-millions true founder story** (tall-tale 3D with models money / sack / cart / train / newspaper; or paper-atlas). Hook: "She started with $5,000 and no experience." 2 sources, no "you can too" promise. Comment: "Which founder next? A or B".
3. **Rich vs middle-class habits** (neon-versus / versus-split / myth-or-fact). Hook: "Same salary, two habits, one big gap." Comment: "Which side are you on?"
4. **$100-$1,000 side businesses** with real costs, profit and risk (top-5-countdown, comic-panels). Hook: "Start with $200: real costs, real profit, real risk." Comment: "Want the next one: lawn care or pressure washing?"
5. **Money myths** (myth-or-fact). Hook: "Myth: renting is throwing money away." Comment: "Myth or fact: comment which."
6. **How brands really make money** (stack-split, terminal, tall-tale). Hook: "Costco does not make money selling food." Comment: "Which brand next?"
7. **Quiz "you have $500: A, B or C?"** (quiz-countdown). Hook: "You find $500. A, B or C?" Comment: "A, B or C, vote below."
8. **Scam alerts** (breaking-desk, chat-story). Hook: "If you get this text, do not click." Comment: "Seen this one? Tell us."
9. **EMI / credit-card / subscription traps** (marker-board, isotype, stack-split). Hook: "$15 a month looks small. Ten years says otherwise." Comment: "Which subscription would you cancel?"
10. **New Year goal planner** (tier-list, comic-panels). Hook: "Pick one 2027 money goal. Here is how." Comment: "Comment your goal, we'll make that video next."

## Cadence
3 a day (solo takes 2). Mix per week: 2 formats from 1-3 (core), 1 from 4, 5, 6, 1 quiz/scam. Day-N challenge short at least 3 times a week. Every video: pinned comment with the comment hook; every description lists sources.
## Channel care
Description + keywords set via API 2 Dec 2026. Owner to do by hand: profile photo and banner (both still the GTA look), if not done.

## PREMIUM LOOK (owner 3 Dec 2026: "comic pop is for kids who watch GTA videos"; applies to EVERY fin video)
`fin` must look like a premium money guide: eye-catching at first glance, trustworthy, calm. Enforced in `pick_style.py` (`FIN_BANNED`: comic-pop, comic-panels, myth-or-fact, tall-tale, neon-versus, pixel-quest, stick-story, inside-out, stack-split, isotype, quiz-countdown, top-5-countdown, marker-board, paper-atlas, deep-dive, night-file and every other cartoon / kid look; solo is unchanged). Old fin videos 01-03 stay public as they are.
- **Palette:** near-black / deep navy (#03040A, #080E24, #0B1226), gold (#D4AF37, light #F3D98B, deep #8F6B1B) and ivory (#F6F0DF) accents; ONE emerald (#34C98E) for gains or crimson (#E5484D) for losses. Nothing neon, no rainbow.
- **Type:** big clean serif numbers (Playfair Display 800) and a geometric sans (Manrope) for labels and captions; kinetic word captions, no outlines (soft shadow + gold glow only).
- **Surfaces:** glass / matte cards with a hairline gold edge, no outlines or cartoon strokes. **Objects:** real 3D (gold bars, coins, cash stacks, coin-column charts, a glowing year sign, skyline) lit by a warm key + cool rim, shallow depth of field, bloom, subtle film grain, slow camera moves. **No cartoon people.**
- **Motion:** restrained: count-up numbers, bar / line growth, slow push / orbit; a thin gold progress line under the brand; the last line loops into the first (final 0.5 s dissolves to frame 0).
- **Template:** `lux-finance` (`styles/lux-finance`, STYLE.md). Also allowed for fin: `terminal` (data look) and library ids that are not on the ban list (check `pick_style.py fin match`). A new fin template must be built on the lux-finance base, never comic-pop.

## `manifest` format (owner 3 Dec 2026): calm affirmation loop, 15-25 s (longer allowed; line rules + hook library: affirmations.md and REFERENCE-manifest-script.md; EVERY manifest video opens with a spoken + on-screen hook in the first 2 s)
Dark gold / starry or skyline backdrop (3D gold dust, slow skyline, soft glow), a spinning gold coin, bars or a 2027 sign; ONE affirmation per video (2-4 short lines from `affirmations.md`), shown word by word with a calm slow warm voice (Chatterbox, exaggeration 0.3, tempo 0.9): "Repeat after me." + lines, then a second slow pass; the last line loops into the first; an on-screen counter "REPEAT 7 TIMES" with 7 dots ticking 1..7 over the video; a comment hook near the end ("Type 'I receive' if you said it"). Template = `lux-finance` kind `affirm` (scenes.json `mode: manifest`, `noCaptions`, `counter`, `hook`).
Rules: mindset wording only, NO promise of money or income, NO "this will make you rich", NO claim that watching or repeating works. Description ends "Affirmations for mindset and focus. Not financial advice. Results are not guaranteed." plus "Subscribe to Rich Habits Daily for one money habit every day." Music: only `music: "lux"` generated in code (mix.py), never a copyrighted track. 40+ different affirmations in `affirmations.md`, one used once, theme and look varied every video (authentic content rule). Category 27 or 22, no sources list needed (no facts), keep script.json "sources" saying so.

## DAILY MIX (7 Dec 2026: fin is now 1 video a day = the finance-education 'real number' video; the manifestation video only on a day with spare quota; the older 3-a-day mix below is kept for reference): of the 3 fin videos a day, **1 is a manifestation video and 2 are finance-education videos in the premium look**. Morning run: 1 fin = the education video (or the manifest when the day has none yet); afternoon run: 2 fin = 1 manifest + 1 education if the morning built the education one, else per what is missing. Solo stays 2. The Day-N challenge shorts and formats 1-10 above are education videos in the lux-finance look.
