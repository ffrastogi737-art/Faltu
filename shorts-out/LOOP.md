# LOOP: 30-day freeze + growth loop (owner Krishna, 6 Dec 2026: "no views, no subs ... no mistakes")
The mistake was changing too much at once: fin switched GTA -> fin on 2 Dec and changed look 5 times in 4 days, so nothing was learned.
Read this FIRST in every run (BRAIN.md and FACTORY.md step 00 point here). Nobody approves anything; the CLAUDE.md hard limits stay.

## OWNER ORDER 7 Dec 2026: FOCUS ON SOLO (overrides sections b and c where they conflict)
Owner: "ek pe focus karna chahiye", fin barely gets views, solo grows. Changes (this week's ONE variable for solo = topic family):
- Volume: solo 4 a day, fin 1 a day (`slot.py` DAILY). Morning run = 2 solo, afternoon run = 2 solo + 1 fin. Fin stays alive in its frozen formats, nothing is deleted.
- Solo topics: ONLY body / everyday-science "Why ...?" question facts (perf.csv 7 Dec: body-science median 918, n=18; history 219, n=8; psychology-myth 195, n=4; animals 278; invasive-species 110). No history, animals, invasive-species, psychology-myth, weird-jobs this week.
- Comments: reply to up to 10 genuine viewer comments per run on solo (was 3); replies were not happening. Read them for topic requests and write the asks into loop-log.txt.
- Instagram @solohype_1 continues for solo winners only.

## a. FREEZE until 5 Jan 2027
No new channel, no niche change, no new style for fin or solo. Allowed: new topics, hooks and lines INSIDE the frozen formats. `pick_style.py` enforces it
(FIN_FROZEN / SOLO_FROZEN, auto-expires after 5 Jan 2027). A real strike / claim / ban or a platform rule change is the only reason to break it; log why.

## b. Frozen formats
- SOLO: body / psychology / everyday-science "Why ...?" question facts. Styles (best verdict medians in perf.csv): inside-out (median 1,149, n=6), myth-or-fact (903, n=3), comic-pop (780, n=6), isotype (390, n=3).
- FIN: ONE template = `isotype`. Data: 01-five-dollars (isotype) 234 views = 5.1x the fin median 46; lux-finance n=8 median 23 (0.5x); stack-split 52 and paper-atlas 86 are n=1.
  `isotype` is removed from FIN_BANNED (premium-only ban lifted for it, comment in pick_style.py). TWO content formats only: (i) "the real number" money habit (Save $5 a day for 10 years: the real number);
  (ii) money affirmation / manifestation loops. No founder stories, no new templates until the data says so.
  Note for the 5 Jan review: lux-story founder stories are the best fin videos (339 and 959 views, n=2). They are outside the two frozen formats, so they wait; they are the first candidate to add.
  The old lux-finance affirmations (171, 46, 34, 40 views) are the proof that look is not the only problem: hooks and topics must carry it too.

## c. Volume
solo 4 a day, fin 1 a day (`slot.py` DAILY = {'solo': 4, 'fin': 1}, owner 7 Dec; the only source of times). Solo has the audience; fin gets fewer, frozen-format videos.

## d. Measure every video at 48 h
`python3 shorts-out/loop_ratio.py` (ratio = views / channel median; solo 429, fin 46, recompute weekly from perf.csv; rows without public_ist are skipped; add `24` as 2nd arg for a provisional 24 h view).
WIN >= 2x, LOSE < 0.5x. Every LOSE gets a ONE-LINE post-mortem in shorts-out/loop-log.txt naming ONE cause (hook | topic | title | slot | voice) and ONE change to try next.
Only ONE variable changes per week per channel (hook shape OR topic family OR slot). Everything else stays as it was; the change list lives in loop-log.txt.

## e. Hook rule (from the winners)
The 3-second hook is a question or a concrete number first, on screen AND spoken ("Why can't you tickle yourself?", "Save $5 a day for 10 years: the real number").
Data: solo question hooks median 932 (n=21) vs 339 (n=20) for the rest. Before upload check the first 2 seconds of every video (frame at 0.0-2.0 s shows the hook text, the voice starts the hook within 0.3 s).

## f. Retention check (21:00 analytics run)
Per video read averageViewDuration and views vs subscribers (Composio YOUTUBE_QUERY_ANALYTICS, dimensions video; no rows -> Windsor). Put them in loop-log.txt (`RET | file | avgViewSec | views | subsGained`).
High views, no subscribers -> needs a stronger subscribe reason (a series, "Part 2 tomorrow"). Low views, good retention -> better hook / title.

## g. Weekly review (Sundays)
Top 3 and bottom 3, what the winners share, the single change for next week, in loop-log.txt (newest block at the top of the WEEK section).

## Honest status (6 Dec 2026)
Reach: about 27k total views on solo (46 videos) and about 2k on fin (13 videos). Monetization (YouTube Partner Program, fetched 6 Dec from https://support.google.com/youtube/answer/72851):
1,000 subscribers AND either 4,000 public watch hours in 12 months OR 10 million public Shorts-feed views in 90 days; also 2-Step Verification, no active strikes, an AdSense account, a country where YPP exists; the review takes about 1 month.
The page also announces updated YPP terms from 1 Feb 2027 (accept in Studio by 31 Jan 2027). Re-check the page before relying on these numbers (it may list a lower tier). We are far from both: 10M Shorts views is ~400x our recent solo reach.
No tool can promise results. The plan only learns faster with fewer wasted videos.
