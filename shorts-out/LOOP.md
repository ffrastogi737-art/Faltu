# LOOP: 30-day freeze + growth loop (owner Krishna, 6 Dec 2026: "no views, no subs ... no mistakes")
The mistake was changing too much at once: fin switched GTA -> fin on 2 Dec and changed look 5 times in 4 days, so nothing was learned.
Token mode first: `python3 shorts-out/manager.py mode` (FULL or SAVE; FACTORY.md, TOKEN MODE). Read this FIRST in every run (BRAIN.md and FACTORY.md step 00 point here). Nobody approves anything; the CLAUDE.md hard limits stay.

## GROWTH PIVOT, OWNER ORDER 19 Dec 2026 (overrides the solo freeze, the solo topic limit and the solo length in FACTORY; fin stays frozen until 5 Jan)
Owner (19 Dec): "views 1,000 par atak jaate hain, 3 mahine mein 20-25 subscribers; topics badlo ya naye topics daalo, market research karo, apne aap ko dhaalo."
**Data (perf.csv + analytics, 18 Dec):** solo 84 videos, median 988, best 1,354: the top 15 all sit at 1,140-1,354 and 15 of the last 20 stop at 1,030-1,174 = one test batch of about 1,100 viewers and then nothing.
Watch time 14-41 s per view, subscribers about 0.1 per 1,000 views (28 subs on 61k views). Same template (inside-out 38 of 84) and same topic family for weeks. Fin: median 57.
**Market research (WebSearch, 19 Dec; creator and vendor blogs, no official YouTube numbers):** (1) a Short is tested on a small seed audience and pushed only if viewed-vs-swiped-away and retention are strong: hook and length are the lever;
good targets quoted: 70%+ viewed, early swipe-away under 30-40%; 15-35 s completes best; a loop ending helps; keep the CTA to 1-2 s. (2) YouTube's July 2026 clarification of the inauthentic-content policy lists generic, repetitive, template-based videos as a Partner Program risk
(AI voice alone is not the trigger; mass-produced sameness is). (3) Subscribers come from a next step: a recognisable series and a reason to come back, not from a spoken "please subscribe". (4) Fast niches quoted: did-you-know facts, psychology "bias of the day", quizzes, "what if"; finance has the best RPM.
(5) Monetization reality: Shorts ad revenue needs 10M Shorts views in 90 days (rules from Feb 2027, existing partners grandfathered); the 500-subscriber tier needs 3M Shorts views in 90 days. We are at about 60k, so only a real breakout counts.
**New rules (from 20 Dec, replacing the freeze for solo; `pick_style.py` solo freeze ended 19 Dec):**
1. LENGTH: solo 22-32 s, not 40-55 s. At the present voice speed that needs 85-95 words (24 Dec: 72-84 words gave 20.7-23.7 s); check ffprobe shows 22 s or more (preflight's 20 s is only slack, not the target). Hook text on screen and spoken inside the first second. No intro, no spoken "follow/subscribe" outro (the animation and bell are the only CTA). The last line loops back to the first.
2. NOT A TEMPLATE FARM: never the same opening shot twice in a row; every script carries one concrete specific (a number, a named study, a date, a place) from 2 sources and its own angle. Pick the style with `pick_style.py solo match` from the WHOLE catalog (tall-tale, comic-panels, marker-board, myth-or-fact, comic-pop, inside-out; chalk-talk stays BANNED).
3. TOPICS, NEW STRATEGY 30 Dec 2026 (owner: "channel wahin atka hua hai ... strategy ko change kar, research karke"; starts with the first reel after the three New Year specials; replaces the old mix of 4 in 5 "Why ...?" and the x- explorer slot):
   the 3 reels of a day are one of each family, and `manager.py next` prints whose turn it is with ready topics: `s-doit` (something people do to their body, and what it does inside), `s-hidden` (a small part, hole or mark in the body or an everyday thing), `s-myth` (a thing everybody believes, and it is not so). Write that name as `kind` in perf.csv.
   NO plain "Why do you <feel or do something automatic>" topic any more (shiver, blush, yawn, ears ring, nose runs), and none of these worn-out ones: blinking, space without a suit, tickling, popcorn, cracking knuckles.
   Why (YouTube search, public Shorts of the last 3 weeks, 30 Dec, share above 5,000 views): plain body "why" 1 % (n=217), "what happens if you do it" and "stop doing it" 16 % (n=286), hidden part 8 % (n=52), object secret 7 % (n=255), broken belief 6 % (n=169). Most small channels stop at 1,000-1,300, as we do: that is the first test, not a fault of this channel; channels of 3 to 900 subscribers got 20,000 to 1.9 million with the new kinds.
   It shows which topics get through elsewhere, not a promise. Take the TOPIC only: own script, own pictures, 2 sources. No gore, no medical advice, nothing dangerous to try.
3b. FIRST LINE, at most 10 words: the thing itself is the first or second noun, and the odd part is already said in it. Better one the viewer can check on himself this second ("Look at the corner of your eyelid. That dot is a hole."). Not a warm-up, not "Did you know", not a riddle that hides the subject. The first picture shows that thing big, with the spot marked.
   The title says the same oddity as a plain statement ("There Is A Hole In Your Eyelid", "Blue Eyes Are Not Blue"); a question only when the question itself is odd. The two-hook test of `manager.py next` goes on inside this rule.
3c. VERDICT: after 6 reels of a family (48 h old): median stay (engagedViews / views; the old reels: 48 %) and best views. None above 2,500 and stay not better than 48 %: drop the family and give its place to the best one. If all three fail by 14 Jan, the topic was not the cause: say so in the report and test the next thing. One above 2,500: rule 8. Goal of the owner (30 Dec): 100 subscribers by 31 Jan 2027, from 37; at about 0.5 per 1,000 views, ours and theirs alike, that is about 125,000 views.
4. SUBSCRIBE REASON: description line "Something you never noticed about yourself, every day. Subscribe for tomorrow's." (from 31 Dec's next reel on) plus the same series name in every title suffix-free (titles stay honest, under 60 chars). The first-comment question is optional and comes last (pinning is not possible through the API).
5. MEASURE (21:00 run, LOOP f): per video avgViewSec / video length: target >= 70 %; write `RET` lines; a video under 50 % gets a post-mortem naming hook | length | topic. Weekly (Sunday): compare explorer families, lengths and styles; keep what wins.
6. FIN IS STOPPED (owner 23 Dec 2026, CLAUDE.md top): nothing is made, uploaded or published for it. Every fin line in this file waits for a restart by the owner.
7. NEW STYLES ONLY FOR THE TEST (owner 19 Dec, correcting the first version of this rule: "jo styles pehle se bane hain unmein se nahi chunna, naye styles jo abhi tak bane hi nahi, unmein se chun aur bana"): the owner does not like the styles we already have.
   Each factory run builds its solo videos in turn as: video A = the usual body-science video in an existing proven style (the control), video B = a style that has NEVER been built before, so 2 brand-new styles a day.
   How to pick the new style for B: run `python3 shorts-out/pick_style.py solo match script.json`, take the highest-scoring row tagged UNPORTED (a library id from STYLE-LIBRARY.md that is not in LOCAL/PORTED: for example blueprint, evidence-board, timeline-rail, parchment-map, storybook, zine-collage, shadow-puppets, woodcut-tale, rubber-hose-reel, sticker-pop, doc-cinema, paper-craft, clay-diorama; 2D first, 3D only when time allows; chalk-talk stays BANNED);
   if none fits the script, INVENT a new look and name it. Build it now, on a base whose layout differs from the last 5 reels, not comic-pop (7c): `bash .claude/skills/faceless-shorts/scripts/port_style.sh <id> <base>`, edit its src/shots.js and make_script.py, write STYLE.md, `capture.mjs check` + a contact sheet, add the id to LOCAL and PORTED in pick_style.py (run `python3 shorts-out/pick_style.py --test`), log `NEW STYLE <id>` in experiments.txt. Never copy a library source file into the repo; never reuse a style already built for this slot.
   Verdicts are automatic (`pick_style.py solo --verdicts`): a new style at >= 1.5x the solo median after 2 videos joins the normal rotation, < 0.5x is dropped. The existing styles are only the control and the 3 old winners stay as they are.
7b. ENGINE VARIETY (owner wants truly new styles, checked 20 Dec): blueprint, glitch-pack and evidence-board are new SKINS on the comic-pop engine. From now at least one new style a day must also change the shot layout or camera/motion (not only colours and background), and a caption must never repeat the on-screen burst text (87-funny-bone showed 'NOT A BONE' twice).
7c. ONE LOOK PER REEL (owner 23 Dec 2026, overrides the control / same-style allowances in 2, 7 and 7b): no solo reel may use a style that any of the last 5 reels used (`pick_style.py` blocks it; TBD / WAITING rows count), and it must look different from those 5 (layout, font, motion, drawing), not be a recolour of the comic-pop engine. New styles: port from a non-comic-pop base, or rebuild the layout and motion; compare contact sheets before rendering.
7d. ROUND-ROBIN THROUGH THE WHOLE LIBRARY (owner 23 Dec 2026; overrides "proven style as control" in 7, the 2-a-day allowance in 2 and the existing-styles note): EVERY solo reel, both A and B, takes a style from the list `pick_style.py solo match` prints (unused in this round, 3D included). Unused and unbuilt: build it now; slow render is no reason to skip (token mode SAVE: the list has no 3D styles, FACTORY.md TOKEN MODE). When all are used the round restarts. 3D styles: port from a 3D engine (`port_style.sh <id> deep-dive`), not comic-pop. Caption-only or clip-format ids: use their look only, never third-party footage. Build so the pipeline stays working: after any engine change run `pick_style.py --test` and `capture.mjs check`; if something breaks, fix it in the same run and check again before the next video. A style that cannot be made to work after a real try: note the error in experiments.txt, take the next one from the list, and say so in the report.
7d2. TOPIC BEFORE ROUND (owner 24 Dec 2026, overrides 7d where they clash): using up the unused styles is never a reason for a look that does not suit the topic (102: a coding window on sunburn; 99: a game screen on a paper cut). The round now runs only over the looks that suit the script, and `pick_style.py solo fit` must say LOOK OK before the build (FACTORY.md 5c).
7e. SOUND PER REEL (owner 23 Dec 2026): choose the effects that fit each reel's action, do not repeat one fixed set. Where none fits, synthesize a new one in Python (numpy, like mix.py) and keep it in `.claude/skills/faceless-shorts/scripts/py/sfx_extra.py` for reuse. The Money-boss .wav pack stays unused (no licence found) until the owner decides.
7f. ORDER OF CHOICE (owner 23 Dec): best TOPIC first, script second, then the best-fitting style among the unused ones (top of the `pick_style.py solo match` list). From round 2 the tool drops styles under 0.5x the median and lets 1.5x+ styles return inside the round.
7g. LESSONS (owner 23 Dec, from his own editing and research; use what fits animated fact Shorts; measure with the RET lines and say in the report what was changed):
   (the manager adds MEASURED lines at the end of this block, from numbers only; `python3 shorts-out/manager.py next` prints them before every script)
   - HOOK stops the scroll with fear of loss, a direct "you", a broken belief, an open loop, or a number / confession. Shapes: "Everyone says __. They're wrong." / "__ doesn't work the way you think." / "If your __ does this ..." / "You're not __. You're just __." Vary the shape reel to reel; deliver what the hook promises.
   - RETENTION: one of his reels lost viewers at about 6 s, so give a new reason to stay before that (visual change, twist, partial answer). Trial (not yet measured): open on the most striking object.
   - EDITING: no cut every 2 s, no effect pile-up, every change has a reason; each spoken line ends before the cut; an example effect he names is not a fixed recipe; voices must not sound robotic.
   - SOUND: effects about 6 dB under the voice and on a visible action; code-made effects can sound AI-made, so keep them soft, short, natural and few.
   - TRIAL, satisfying / ASMR topics (creator reports, no hard numbers): 15-34 s (exception to 22-32 s), macro view, one repeated motion, text only.
   - MEASURED (23 Dec, 69 solo reels of 300+ views): the share of viewers who do not swipe away at the start (engagedViews / views) goes with the views (r = 0.51); how much of the reel is watched hardly does (r = 0.13). Do: put the effort into the first second.
   - MEASURED (23 Dec): the comic-pop style keeps 41 % of viewers (n=9), inside-out 49 % (n=34). Do: do not open a new style on the comic-pop circle + caption layout.
   - MEASURED (23 Dec, first weeks): "Why ...?" hooks keep 48 % (n=39), statements 45 % (n=18), "you" 42 % (n=8): the gaps are inside the noise, so no hook type has won yet.
8. BREAKOUT RULE: a solo video above 2,500 views at 48 h (twice the ~1,100 ceiling) or above 2 subscribers per 1,000 views is a breakout. The next two factory runs build 2 more videos with the same family, hook shape and style (a different topic inside it), and the report says so as good news. Log it in experiments.txt as BREAKOUT.
Owner to-do (not for the runs): request a higher YouTube Data API quota (the form in Google Cloud Console) so that more than 5 uploads a day fit; the default branch of the repo still points to an old branch (set it to ccr-8c1babe8-9jk0db).

> **Sections OWNER ORDER 7 Dec, a, b (SOLO line), d (one variable per week) below are SUSPENDED FOR SOLO from 19 Dec until the 27 Dec review (the GROWTH PIVOT block above replaces them). They still apply to FIN until 5 Jan 2027.**

## OWNER ORDER 7 Dec 2026: FOCUS ON SOLO (overrides sections b and c where they conflict)
Owner: "ek pe focus karna chahiye", fin barely gets views, solo grows. Changes (this week's ONE variable for solo = topic family):
- Volume (23 Dec 2026): solo 3 public a day (`slot.py` DAILY), 5 made a day until the 3-day stock is full (`manager.py make`). Fin is stopped, nothing is deleted.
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
solo 3 public a day, fin 0 (`slot.py` DAILY, owner 23 Dec; the only source of times). How many a run makes: `manager.py make`.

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
