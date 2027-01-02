# Shorts factory: step by step

> **FOUR MORE REELS, THEN PAUSE (owner 2 Jan 2027): CLAUDE.md top wins over every number, stock rule and LittleNest line here. `python3 shorts-out/manager.py mode` first; FACTORY PAUSED = end.**

> **RICH HABITS DAILY (`fin`) IS STOPPED (owner 23 Dec 2026, CLAUDE.md top): make, upload, schedule, publish and answer NOTHING there; every fin / Kratos line below is kept only for a restart by the owner. SOLO: 3 go public a day, 5 are made and uploaded a day until the 3-day stock is full (WHICH VIDEOS).**
> **SUPERSEDED FOR SOLO (owner 19 Dec 2026): read LOOP.md 'GROWTH PIVOT' first.** For solo the freeze, 'body-science only', the 40-55 s length, the one-variable-per-week rule and the tall-tale 50/50 track are all SUSPENDED until the 27 Dec review (solo 22-32 s, video A = proven style, video B = a NEVER-BUILT style, 1 explorer topic a day, subscribe/follow animation). Fin is unchanged (frozen until 5 Jan).
> **SOLO TOPICS (30 Dec 2026): LOOP.md rules 3, 3b, 3c and `manager.py next`; they replace the "Why ...?" only order of 7 Dec and every topic hint below.** Reply to up to 10 solo comments per run.
> **30-DAY FREEZE until 5 Jan 2027: read `shorts-out/LOOP.md` first (owner 6 Dec 2026).** Hook rule. Any older daily target in this file (solo 2, 3 or 4, fin 1 to 3) is replaced: slot.py DAILY and `manager.py make` are the only numbers.

> **FIN OVERRIDE (owner, 2 Dec 2026): read this before anything below.** The old Kratos Playz YouTube channel (disconnected 23 Dec 2026, channel id UCO8lnJFO1TLtHPkn9cCNPng) is now **Rich Habits Daily**, a MONEY / BUSINESS / PERSONAL-FINANCE shorts channel for an ENGLISH audience (USD, English voice and captions). Its channel key in perf.csv, slot.py and pick_style.py is **`fin`** (legacy rows keep `gta`; slot.py treats gta + fin as the same YouTube channel so old bookings still block slots). Wherever this file says Kratos / Kratos Playz / gta / GTA, read **fin / Rich Habits Daily**; **NO GTA or gaming videos, no gta-commentary, no react clips, no Instagram entries for fin** (Instagram @solohype_1 is solo only). Daily targets: **solo 4, fin 1** (owner 7 Dec; LOOP.md decides); morning run = 2 solo, afternoon run = 2 solo + 1 fin. Channel plan, series and formats: `shorts-out/fin-channel/PLAN.md`; README of finished videos: `shorts-out/fin-channel/README.md`.
> **FIN LOOK (owner 3 Dec 2026):** fin videos are PREMIUM, never cartoon: `pick_style.py` bans comic-pop / comic-panels / myth-or-fact / tall-tale / neon-versus / pixel-quest / stick-story / isotype / stack-split ... for fin; the template is `lux-finance` (`bash .claude/skills/faceless-shorts/scripts/new_video.sh lux-finance <name>`; read its STYLE.md; Chatterbox voice via tools/voice.py, words.py, `capture.mjs check|cues`, `tools/mix.py`, `tools/loudness.py`, `SOFTWARE_GL=1 QS='&res=0.8&aa=0&shadow=1024' FPS=24 node tools/capture.mjs video`). Manifestation format: fin-channel/PLAN.md `manifest` + affirmations.md (no income promises).
> **FIN HARD RULES:** no promise of returns, no "get rich quick", no advice to buy a specific stock / coin / fund, no fake income or lifestyle claims, no affiliate or course sales. Every number checked against 2 reliable sources (listed in script.json "sources" and the description); compound-interest style maths is computed in code and shown as an illustration ("if", "assuming X % a year, not a promise"). Every description ends with "For education only. Not financial advice." and also carries "Subscribe to Rich Habits Daily for one money habit every day." Titles honest. YouTube category for fin: 27 (Education) or 22. Fin topic kinds: `fin-*` in pick_style.py KINDS.

> Thinking loop and weekly review: shorts-out/BRAIN.md (read it before this file). Style/topic choice: DECIDE section below.

> HOW THE RUNS START (fixed 20 Nov 2026): the old "Shorts factory" routine started sessions WITHOUT the repo (git 403, nothing ran).
> It is OFF. The ticks listed in DAILY PLAN below wake the long-lived Jarvis chat, which calls
> create_session with source_url Faltu + outcome_branch ccr-8c1babe8-9jk0db, so every run has the repo and push works. A Haiku "Shorts
> scheduler" session cannot do this (auto-mode denies create_session there): do not rebuild that. Quota: YouTube uploads/switches fail after the
> daily quota (resets 13:30 IST); a timed retry via send_later at 13:35 IST handles a missed public switch.

## DAILY PLAN (owner, 22 Nov 2026; replaces saver mode, "ONE video per run", the 08:55 / 16:55 factory and the 11:25 / 19:25 publisher)
Daily targets (IST day, owner 23 Dec 2026): **solo hype 3 public, fin 0 (stopped)**; 5 solo uploads a day (the 2 extra fill the 3-day stock; no optional API writes before these are done), split around the YouTube quota reset (13:30 IST) so each Pacific day holds
about 5 uploads (afternoon 3 + next morning 2). Every publish time comes from `slot.py` (see SLOT): never a fixed hour, never hand-picked. A NORMAL new upload calls `slot.py solo` (no flag): the explore/exploit best-time picker, spread over the day.
`slot.py <ch> --catchup` is for recovery only: a genuinely overdue video (guard) or a WAITING UPLOAD retry.
Five ticks, each wakes the Jarvis chat, which calls create_session (one run per tick, skip a tick if the same kind of run started in the last
3 h; guard ticks: last 45 min):
| IST | run (session title) | does |
|---|---|---|
| 08:30 | MORNING FACTORY ("Shorts factory run") | 00 verdicts + post-mortems (no perf refresh), P, then the solo videos `manager.py make morning` says (at most 2), one after the other, uploaded PRIVATE |
| 09:30 | PUBLISH GUARD ("Shorts publish guard") | PRE-PUBLISH GUARD below |
| 14:00 | AFTERNOON FACTORY ("Shorts factory run") | first every WAITING UPLOAD (oldest first, `slot.py <ch> --catchup`), P, then the solo videos `manager.py make afternoon` says (at most 3), uploaded PRIVATE; no Instagram |
| 15:30 | PUBLISH GUARD ("Shorts publish guard") | PRE-PUBLISH GUARD below |
| 21:00 | ANALYTICS ("Shorts analytics run") | one retry of every WAITING UPLOAD (`--catchup`), then the perf refresh + CHANNEL CARE, only when all daily uploads are scheduled |

The MANAGER run (MANAGER.md, one a day, 21:25 IST) checks what these runs did; the guards, the analytics run and the pivot watch keep running beside it.
A factory run builds ONE video at a time: research, hook, script, template match, build, deliver, upload, write its perf.csv row (and its
publish-queue line for solo) and IG entry, and only then start the next video, so `slot.py` sees the booking of the first when it picks the second.
Per video the order is unchanged (DECIDE story first). Quota hit (`quotaExceeded`): do not retry in the run, mark WAITING UPLOAD, keep building.

## TOKEN MODE (owner 24 Dec 2026: "tokens ki chinta mat karo, kaam poora sahi nikalna chahiye"; from about 70 % of the weekly limit: save, so that the week lasts)
`shorts-out/TOKEN-MODE.txt` holds one word, or `SAVE until <IST date time>` (then FULL by itself). EVERY run (factory, guard, analytics, manager) reads it first: `python3 shorts-out/manager.py mode`. No file or another word = FULL. No run changes it by itself; only the owner's Jarvis chat has it switched.
- **FULL = quality first.** No step is shortened for tokens. Fresh research before every script, every number checked at two sources. Any style from the list, 3D and unbuilt ones included. A NEW look (layout, drawing, motion) is planned and drawn by an Opus subagent or by the session itself,
  never as a recolour. As many frames, sheets and repeated looks as the reel needs. After the final render watch the WHOLE reel on a contact sheet (a frame every 0.33 s) and fix what is wrong, then open /tmp/looks.jpg (preflight draws it: this reel under the 5 before it) BEFORE the upload; same layout = build it again.
- **SAVE = the week must last.** Stays: 3 public reels a day, facts from 2 sources, preflight, the look check with /tmp/looks.jpg opened once, one contact sheet a reel. Goes: 3D renders (`pick_style.py` leaves them out by itself), TREND SCAN and market research, new experiments (a new explorer family, new hypotheses;
  what the owner has said yes to is finished), extra subagents (one at a time, Haiku for uploads and records), files and pages read twice.
- **In both modes unchanged, because they are not about tokens:** the YouTube upload quota, real money (no paid tool or plan), 3 reels a day, one factory run at a time and one reel at a time (`slot.py` must see each booking), fetch + merge before every push, and every hard limit in CLAUDE.md.

## RUN ORDER (owner, 19 Nov 2026: check first, then research, then comments, then new videos)
Every factory run does these in this order. SAVE mode only: stop a step if the tokens are tight. Never skip CHECK.
0. AFTERNOON RUN ONLY, first thing, before any upload: MANAGER.md steps 1-4 (one read, `manager.py daily`, repair its FIX lines). Why here (24 Dec 2026): Composio's YouTube limit is shared by all Composio users (its docs), is fresh at 13:30 IST and was used up
   by 16:56 on 24 Dec and by the evening of 23 Dec, though our own reads are a few dozen of 10,000 units. The evening runs then have only the public feed: it proves which reels are out and their views, not what is private or its publish time.
1. CHECK (Haiku, light): today's live count per channel (IST day): solo hype target 3 public (owner 23 Dec), plus the
   weekly long video. Check what is due (step P), what is private with no publishAt (fix it or report it), duplicates,
   and the Instagram reels that are due. Fix what the records say is wrong. Keep tool output small.
2. RESEARCH + HOOK + SCRIPT (Sonnet, heavy): only after CHECK. Fresh WebSearch for the strongest topic, then the hook and the script (DECIDE 1-2),
   THEN the template match (DECIDE 3). Never the other way round.
3. COMMENTS (Haiku): read new comments on the last 4 days of videos on solo; reply to at most 10 per run, none on fin.
4. BUILD + UPLOAD (Sonnet for build and QA, Haiku for upload, Instagram posts and logs).
- Target shortfall (SAME-DAY QUOTA GUARANTEE, 21 Nov 2026): `slot.py <ch> --catchup` checks today's count (videos public or scheduled
  for today's IST date, catch-up rows included) against DAILY (solo 3). Only with `slot.py <ch> --catchup` (recovery: a genuinely overdue video or a WAITING UPLOAD retry; NEVER for a normal new
  upload, owner 22 Nov 2026) and while today is short it returns `mode=catchup`: the earliest
  open IST slot today (>= now + 20 min, rounded to 5 min, 30 min clear of every taken time, before 23:30 IST). Tomorrow's explore/exploit
  bins are used only when today is full, or after 23:30 IST (then the note `catchup: none ...` is printed; the shortfall stays visible).
  Record a catch-up upload with slot_mode = catchup. Do not switch a tomorrow video to public just to fill today unless slot.py says catch-up.
- Who does what: Haiku for every mechanical step. SAVE: Sonnet for research, scripting, build and QA, one sub-agent at a time. FULL: TOKEN MODE above.

## CURRENT PLAN (owner, 18 Nov 2026 evening: "video bana band kar do", then this quota)
- STOP making new videos now. Only these remain, then stop:
  - Kratos Playz (GTA): 3 more Shorts.
  - Solo hype: 1 more Short.
- After those, ONE LONG 16:9 video per channel per week (one for Kratos Playz, one for solo hype), using the long-video
  tools (scripts/render_html.mjs, scripts/cbx_long.py). Pick the week's topic from the channel's best performer.
- Each week, change the formula from the numbers: copy what won, drop what lost (growth-log.txt, experiments.txt).
- Scheduled posts already queued stay as they are (no new ones) until the owner says otherwise.
- The old CONTINUOUS MODE (non-stop daily shorts) is OFF. Do not chain new runs unless the owner asks.

## RUNNER MODE (from 16 Nov 2026; overrides anything below that conflicts)
Scheduled routines cannot push to GitHub, so the factory now runs in sessions created with create_session (repo attached,
push works) by a small scheduler session. In such a session:
- You MAY and SHOULD use send_later again for timed work: the solo hype public switch (YOUTUBE_UPDATE_VIDEO public at the
  slot time) and each Instagram reel at its `at` time, with the messages described in step P (include the entry id and
  tell the woken turn to git pull, post, mark DONE, commit, push). Also still write the PENDING lines/entries so a later
  run can recover them.
- Slots: `slot.py` is the only scheduler for both channels (section SLOT below). No fixed hours anywhere.
- The session ends after its report; wake-ups from its send_later calls keep it alive just long enough to post.

The five ticks of DAILY PLAN each start a FRESH cloud session (create_session) and follow this file. The why is in
/home/user/Faltu/CLAUDE.md: read it first.

Owner (15 Nov 2026): both YouTube channels and Instagram @solohype_1 are yours to grow to monetization ("tujhe puri
azaadi hai", "NO LIMIT MEAN NO LIMIT"). The owner is not watching: never ask questions or wait. Topic, style, script,
build, upload, scheduling, the timed public switch, Instagram posting, CHANNEL CARE and EXPERIMENTS are pre-approved.
Jewellery shop page: ON HOLD, do nothing for it.

Hard limits: no bought views/subs/followers, no sub4sub, no comments or DMs on other people's accounts, no misleading
titles, no stolen full videos, no copyrighted music (credited Fair Use stills are allowed, see CLAUDE.md), no fake facts (2+ sources), never delete a video or post, never make a YouTube
upload public at upload time (private, then publishAt or the timed switch).

## CONTINUOUS MODE (owner, 18 Nov 2026: "jab tak main mana na karun, lagatar banate raho")
- Make videos non-stop for BOTH channels until the owner says stop or the Claude usage limit is hit. Best quality:
  research sound effects / music fit, hooks, styles; keep trying new styles (incl. shorts-out/STYLE-LIBRARY.md) and
  new topics, keep what wins (experiments.txt).
- Each run: ONE Short per channel (solo hype + Kratos Playz). Every 3rd run also ONE LONG video (6-10 min, 16:9
  1920x1080, alternate channels; GTA 6 launch guides/tips for Kratos, a deep "everything about X" for solo hype).
  Long video: use a 16:9 Nafay library style (creator-motion, data-story, clean-tech, pop-info; see
  STYLE-LIBRARY.md) or adapt our kit to 1920x1080; Kokoro narration + words.json; chapters in the description; render in
  background segments; same QA. First long video: build tools/render_html.mjs (seek per frame + SFX.render) into the
  skill and commit it.
- CHAIN: at the very end of each run (after the report), start the next run yourself with
  mcp__claude-code-remote__create_session (source_url https://github.com/ffrastogi737-art/Faltu, source_revision
  ccr-8c1babe8-9jk0db, clone_depth 20, title "Shorts factory run", model claude-sonnet-5-5, the same prompt you got).
  Before starting work, call list_sessions: if another "Shorts factory run" session is WORKING, do only step P and exit
  without chaining (one chain at a time). If you hit a usage-limit error, stop; the scheduler restarts the chain later.
- YouTube upload quota (~5-6 uploads/day): when an upload returns quotaExceeded, do not wait: add the video to
  shorts-out/MANUAL-UPLOAD.md (channel, file raw link https://raw.githubusercontent.com/ffrastogi737-art/Faltu/
  ccr-8c1babe8-9jk0db/<path>, title, description, tags, suggested time IST), SendUserFile the MP4 with caption
  "MANUAL UPLOAD: <channel> · <title>", and keep making videos. Instagram is separate: keep posting reels there.
- If the plan's limit is hit mid-run, stop cleanly after pushing what is done.

## QUALITY BAR (owner, 18 Nov 2026 night: "neon se thak gaya", "aawaz flat hai", "sound effects, graphics mein maza nahi")
- VOICE: never plain Kokoro again. Use Chatterbox (expressive, MIT): install once per fresh session (~6 min, 6 GB):
  `uv venv -q -p /usr/bin/python3.11 /root/cbx && VIRTUAL_ENV=/root/cbx uv pip install -q chatterbox-tts "setuptools<81"`
  (run it in the background at the START of the run), then `/root/cbx/bin/python .claude/skills/faceless-shorts/scripts/cbx_voice.py
  <proj> 0.7 1.08` instead of voice.py, then words.py. Per-line "emo" 0.5-0.9; write "!" / "?" for energy; Whisper-check every
  word (it can drop "A,"). Shorter, punchier: ~30-40 s.
- SOUND: music "hype" + hype cues (boom on the big reveals with a riser into them, hit, ding, swoosh on every cut,
  applause, scratch for a myth/twist). Copy tools/mix.py from styles/comic-pop/example if a style lacks them.
- GRAPHICS: bright colours, never dark/neon. GTA = comic-pop. Any style: copy the impacts block (shake, flash, confetti,
  wipe) from styles/comic-pop/example/src/main.js into the project's main.js.

## TOKEN BUDGET (owner, 18 Nov 2026; since 24 Dec 2026 ONLY in SAVE mode, see TOKEN MODE)
- Runs and chained sessions use **claude-sonnet-5-5** (never Opus). Easy, mechanical work goes to a **haiku** subagent
  (Agent tool, model "haiku"): uploads/scheduling, Instagram posting, README/log/queue edits, git commit+push, stats reads.
- Save tokens: view ONE contact sheet per video (0.5-1 s step, small), not many full frames; short reports; no repeated
  WebSearch for facts already in the READMEs; reuse styles/scripts instead of writing new kits.

## CLOUD SETUP (owner, 18 Nov 2026: "naye cloud computer par sab apne aap download ho jaaye")
- The environment's setup script runs `.claude/skills/faceless-shorts/scripts/cloud_bootstrap.sh` on every fresh container:
  Kokoro + Whisper (setup.sh), numpy/scipy, uv, Chatterbox venv (/root/cbx, Python 3.11) and its model weights.
  Log: /tmp/cloud_bootstrap.log. If `chatterbox` is missing at run start, run that script yourself (about 1 minute once cached).
- Add any new heavy tool to cloud_bootstrap.sh (repo), not to the environment script, so it is versioned with the code.

## Git
Work in /home/user/Faltu on branch `ccr-8c1babe8-9jk0db` (not the session's own branch):
`git fetch origin ccr-8c1babe8-9jk0db && git checkout -B ccr-8c1babe8-9jk0db origin/ccr-8c1babe8-9jk0db`.
Commit on top, `git push -u origin ccr-8c1babe8-9jk0db` (retry network errors). Never the default branch, no PRs.
Commit lines end with the session attribution the system gives you.

## 000. LIVE CHECK (owner 24 Nov 2026: a record is never proof; the platform is). Every run, first, and every guard tick.
- PRIVACY AUTHORITY = the YouTube API read (Composio YOUTUBE_GET_VIDEO_DETAILS_BATCH, parts ["status"], account youtube_maimon-mealy). Windsor data is CACHED (trial plan cannot force a refresh): a Windsor 'private' right after a publish time is not proof; confirm with the API before acting. Windsor is good for views, comments and the channel list.
- Read the live state yourself. Windsor get_data (connector youtube, fields video, video_title, privacy_status, published_at, video_view_count, video_comment_count, date_from 2026-11-01), account 119622 = solo hype. Save the rows as JSON to `shorts-out/live/<YYYY-MM-DD-HHMM>Z.json`.
- Run `python3 shorts-out/live_check.py shorts-out/live/<file>.json`. It prints MISMATCH / FIX / NOTE lines and writes `shorts-out/live-check.txt`.
- MISMATCH = a record says DONE or public but the video is not public, or an overdue slot is still private. Fix the RECORD to the live state (never the other way), then act:
  overdue private solo video -> `slot.py solo --catchup` (recovery) and a timer; overdue Kratos video -> `slot.py fin --catchup`, then publishAt.
- FIX = live public but the queue says PENDING: mark DONE. NOTE = a live video with no record: report only, never delete.
- Going public: Windsor execute_action youtube update_video_details {"privacy_status":"public"} (account per channel), then read it back live. Uploads: Windsor upload_video with publish_at (private, scheduled). Comments: Windsor fields comment_text / comment_author / comment_video_id / comment_id, reply with reply_to_comment (max 3 per channel per run, genuine viewer comments only).
**STOPPED 23 Dec 2026 (owner): no Shorts reels on @solohype_1, no ig-queue entries, no `-ig.mp4` copies. Every Instagram step below is history (see CLAUDE.md).**
- Instagram is not on Windsor yet: check IG state with Composio (INSTAGRAM_GET_IG_MEDIA), account instagram_osiery-fun only.
- Report the live numbers and the mismatches; never write "PUBLIC" in a README unless the read-back said public.

## YOUTUBE ROUTE (owner 23 Dec 2026: Composio is the main tool, Windsor the backup; never rest on one. Replaces taking turns, 24 Nov)
- Writes (upload, privacy switch, reply) go through `python3 shorts-out/yt_route.py pick`: `composio`, or `windsor` while Composio is out, or `none` (both out: wait, mark WAITING UPLOAD). Publish times of private solo reels: `yt_route.py pick time` (UPLOAD).
- After each write `yt_route.py used <tool>`. A refusal (quota, trial over, sign-in lost): `yt_route.py exhausted <tool> "<error>"`; it sits out until 13:30 IST, the other takes over, and it is tried again the next day. Windsor is on a trial that can end any day: everything above works without it.
- Reads (live check, comments) use Windsor or Composio, they cost nothing against this rule.

## 00. FEEDBACK (every factory tick, FIRST, before P and DECIDE; the system learns from its own numbers)
1. Refresh views: ONLY in the 21:00 ANALYTICS run, after all daily uploads are scheduled (the factory runs use the last numbers in perf.csv,
   so they spend no quota on reads before the uploads): a Haiku subagent runs `shorts-out/perf_refresh.py` in COMPOSIO_REMOTE_WORKBENCH (both YouTube channels)
   and saves the printed lines to a file, then `python3 shorts-out/perf_merge.py < that-file` (updates views, likes and the
   checked date; prints any video id that has no perf row: add that row by hand). Quota blocked: skip, use last numbers, say so.
2. Verdicts, automatic: `python3 shorts-out/pick_style.py solo --verdicts` and `... fin --verdicts` append WIN/LOSE lines to
   `style-verdicts.txt` (style@channel, 2+ counted videos, median vs channel median: >= 1.5x WIN, < 0.3x LOSE). Owner's
   manual lines are kept and read in file order; a LOSE blocks that style for that channel in DECIDE.
3. Post-mortems: `python3 shorts-out/pick_style.py solo postmortem` and `... fin postmortem` list counted videos (24 h+ old) under 0.5x the channel
   median that have no line yet. Write ONE line each in discovery-log.txt (format printed by the tool; cause = weak-hook | pacing | topic-saturation |
   voiceover | style-look | slot | other, with evidence and the fix), at most 5 per run, newest first. Past mistakes must not repeat.
4. LOOP (6 Dec 2026, LOOP.md): `python3 shorts-out/loop_ratio.py` prints the 48 h ratio (views / channel median) per video; WIN >= 2x, LOSE < 0.5x. Every LOSE gets ONE line in `shorts-out/loop-log.txt`
   (ONE cause: hook | topic | title | slot | voice, and ONE change to try next). Only ONE variable changes per week per channel (hook shape OR topic family OR slot): check the WEEK block of loop-log.txt before changing anything.
   Hook rule: the 3-second hook is a question or a concrete number first, on screen and spoken; check the first 2 s of every video before upload. Fin: inside the freeze only the frozen styles are picked (`pick_style.py` enforces it); solo's freeze ended 19 Dec (pivot).
5. Commit `perf.csv`, `style-verdicts.txt`, `discovery-log.txt` and `loop-log.txt` with the run.
Honest limit: the tick is an agent session, so step 00 is its first instruction; no OS job runs it without the agent.

## P. PUBLISH DUE (every run, factory and publisher; first)
FIRST check you can push: `git push --dry-run origin ccr-8c1babe8-9jk0db`. If it fails (routine sessions start without the
repo attached), call the claude-code-remote tool `add_repo` {owner: "ffrastogi737-art", repo: "Faltu", access: "push"},
re-clone if it says so, and check again. If it still fails, change NOTHING outside the repo
(no upload, no post, no public switch: an unsaved status makes the next run post it twice), report ⚠️ DIKKAT and stop.
No Composio tools (ToolSearch "+composio" finds nothing): skip step P and all uploads, still build and push the video,
mark it `WAITING UPLOAD (no Composio)`, and start the report with "⚠️ DIKKAT: Composio connector is routine par nahi laga".
If /home/user/Faltu is missing: `git clone https://github.com/ffrastogi737-art/Faltu /home/user/Faltu`.
Load Composio tools with ToolSearch "+composio", start with COMPOSIO_SEARCH_TOOLS.
1. Solo hype timed switch: for each `PENDING` line in shorts-out/publish-queue.txt whose UTC time is <= now + 10 min (a `PENDING (publishAt set)` line: only when its time passed 10 min ago and YouTube still says private; public = mark it DONE):
   YOUTUBE_UPDATE_VIDEO {"video_id": <id>, "privacy_status": "public"} account `youtube_maimon-mealy`; read back with
   YOUTUBE_GET_VIDEO_DETAILS_BATCH parts ["status"]; line -> DONE, README status -> `PUBLIC <date> <time> IST`.
2. Instagram (STOPPED 23 Dec: skip; a PENDING entry is a mistake, set it to HELD): for each `PENDING` entry in shorts-out/ig-queue.json whose `at` <= now + 10 min (oldest first, max 3 per
   run): in COMPOSIO_REMOTE_WORKBENCH download
   https://raw.githubusercontent.com/ffrastogi737-art/Faltu/ccr-8c1babe8-9jk0db/<file>, `upload_local_file(path)` for an
   s3key, `run_composio_tool("INSTAGRAM_POST_IG_USER_MEDIA", {"ig_user_id": "me", "video_file": {"name", "mimetype":
   "video/mp4", "s3key"}, "caption": <caption>, "media_type": "REELS", "share_to_feed": True}, account="instagram_osiery-fun")`.
   Publish with COMPOSIO_MULTI_EXECUTE_TOOL INSTAGRAM_POST_IG_USER_MEDIA_PUBLISH {"ig_user_id": "me", "creation_id",
   "max_wait_seconds": 50} (account instagram_osiery-fun); on timeout / 408 call publish again with the SAME creation_id
   (a new container only if the first reached ERROR). Permalink via INSTAGRAM_GET_IG_MEDIA. Status -> `DONE <permalink>`
   or `FAILED <reason>`. ALWAYS account `instagram_osiery-fun` (the Composio default Instagram is NOT ours for solo: it is now @littlenest.studioo; always pass the account explicitly).
3. Commit and push. The **publisher** run stops here and replies in one Hindi line.

## PRE-PUBLISH GUARD (22 Nov 2026; the 09:30 and 15:30 IST "Shorts publish guard" runs; replaces the old publisher)
First `python3 shorts-out/manager.py mode`. FACTORY PAUSED (owner 31 Dec 2026): the 09:30 run ends here; the 15:30 run only checks that the reels due so far are public. No reel from 7 Jan on is no fault, no catch-up.

> **KLAYO (owner order 13 Dec 2026): NEVER publish, schedule, catch-up-schedule or post any KLAYO video on our channels. Private uploads on solo hype with a title starting "KLAYO" (known ids tMHNaTgA29Q, 1yt2ODyYdFw, H9QabyiA0qw) stay PRIVATE with no publishAt, whatever perf.csv or the queue says; never delete them. Report in the guard line if one is found with a publishAt or public.**
Purpose: no slot is ever missed or doubled. Hard rules: never delete anything; never switch a video to public unless step P's own checks below
pass; a private video this repo has no record of (no perf.csv row, no queue line) is an unverified draft or a build in progress: report its id
and leave it alone. slot.py stays the only source of any new time.
1. SYNC: Git section (fetch + checkout -B), then the step P push check. Re-sync (fetch + merge) right before every push: a factory run may be pushing too.
2. LIVE CHECK: collect every `PENDING` line of publish-queue.txt, every `HELD` line whose time is still ahead (it must read private with NO publishAt), every PENDING ig-queue entry, and every Kratos row of perf.csv whose
   `public_ist` is today or earlier and not marked PUBLIC in its README. Read their real state in one batch (YOUTUBE_GET_VIDEO_DETAILS_BATCH
   parts ["status"], account `youtube_maimon-mealy`; Instagram: INSTAGRAM_GET_IG_MEDIA by media id if an entry has one).
   Refused (quota, usual from late afternoon until 13:30 IST): no second try; run MANAGER.md steps 2 and 3 instead. The public feed in it marks what is public as DONE by itself; for the private ones say "not read, limit used up", change nothing.
3. ALREADY LIVE: privacyStatus public (or the IG post exists) -> line/entry `DONE`, README `PUBLIC <date> <time> IST`. Nothing is posted or switched again.
4. DUE (slot <= now + 10 min) and still private, id + title match our record: do step P exactly (solo: the owner-approved timed switch, read back; IG: post).
   A `HELD` line (24 Dec: `lX_WqWwz9NM`, replaced by a new look) is never due: it stays private, gets no time, and a publishAt on it is taken off (MANAGER.md step 4).
5. OVERDUE (slot already passed by more than 10 min) and still private, or a private upload of ours with no valid future slot (never a HELD one):
   do NOT flip it to public on the spot. Blank that row's `public_ist` in perf.csv (so it does not count as today's upload), run `python3 shorts-out/slot.py <solo|fin> --catchup`,
   and give it the printed time (catch-up mode gives the earliest open IST slot, at least 20 min ahead, so always more than 15 min):
   solo = rewrite the PENDING line's time (keep the line) + one send_later at that time; Kratos = PUT publishAt (Kratos method in UPLOAD, read back);
   then write the new `public_ist` and `slot_mode` as slot.py printed them, and move its PENDING ig-queue entry's `at` to slot + 15 min.
6. Then step P for anything else due, commit, push, one Hindi line (start with ⚠️ DIKKAT only for a failure, an unverified draft or a conflict).

## 0. WHICH VIDEOS (factory runs; saver mode and "one video per run" are retired, 22 Nov 2026)
- How many: `python3 shorts-out/manager.py make morning` (or `afternoon`) prints `MAKE <n> solo`. Make exactly that many, one at a time; ask once, at the start of the run, after the WAITING uploads. 0 = no building, only P and the report.
- WHY (owner 23 Dec 2026): 3 solo reels go public a day; the runs make up to 5 (2 + 3), so about 2 a day join the stock until 3 days (9 reels) wait on YouTube, private with their own publish time. Then a used-up Claude limit does not stop the channel. With a full stock the runs make only what went public.
  `slot.py solo` gives each new reel the next open day by itself (3 a day, up to 5 days ahead). Never move or hold a reel that is already booked to make room. Quality rules stay the same: no reel is made just to fill a day.
- After delivering append to shorts-out/factory-log.txt: `<kind>  <file name> (<YYYY-MM-DD>)`.

## TREND SCAN (every 3 days, never daily; owner 24 Nov 2026: credits are money, spent only when needed; SAVE mode: no scan)
- DUE = `shorts-out/trends/last-scan.txt` is missing, or its IST date is 3 or more days old. Not due: use `shorts-out/trends/shortlist.md` and make NO scan call.
  The owner will later add a trigger that starts a scan on request; until then a run checks DUE itself.
- Calls (one Haiku subagent, Composio `scrapecreators` instant account, only its allowed tools): `SCRAPECREATORS_SEARCH_REDDIT` and
  `SCRAPECREATORS_SEARCH_YOUTUBE` with 2-3 short queries per channel (solo: body, science, weird job, history, psychology; gta: GTA 6, Rockstar, leak),
  `SCRAPECREATORS_LIST_REDDIT_SUBREDDIT_POSTS` for r/GTA, r/gaming, r/todayilearned (top, past week). At most 15 calls per scan. WebSearch only for
  gta news (past 72 h). X and TikTok are not scanned (platform rules: no scraping of their data for topics).
- Filter: drop gta items older than 72 h; drop any topic whose key words match perf.csv or a README (`grep -i`); keep only items a second outlet
  or source can confirm. Write 5 items per channel to `shorts-out/trends/shortlist.md`: topic, one-line hook idea, 2 links, the engagement number.
- Then write today's IST date into `shorts-out/trends/last-scan.txt`. Commit both files with the run.
- Cost: each call is about $0.001 (paid by the owner's account); one scan is about 15 calls. Never give the posts' claims as facts.

## DECIDE: story first, template second (owner 20 Nov 2026; replaces "pick the style first")
Order of every video: RESEARCH the strongest topic -> HOOK (the first 3 seconds) -> SCRIPT -> TEMPLATE MATCH -> BUILD -> QA -> UPLOAD.
The script chooses the template; a template never forces the script.
1. Topic. `python3 shorts-out/pick_style.py solo|fin kinds` lists saturated and unused topic kinds (3 of the last 5 = saturated: change
   kind). solo = open discovery channel: any true topic or a clearly labelled skit (body/science, viral facts, history, comedy skits, stories, myths).
   gta = GTA 6 news, leaks (only as "reported"), details and comparisons. Take the best unused item from `shorts-out/trends/shortlist.md`
   (see TREND SCAN below); if the scan is due, run it first. Fresh WebSearch, 2 reliable sources for every fact (a shortlist item is a lead, never a source).
2. **solo: run `python3 shorts-out/manager.py next` before EVERY script (owner 23 Dec 2026): it prints the measured lessons and the two hook types this topic gets.** Then, BEFORE research, script or voice: `python3 shorts-out/manager.py topic "<planned title>"`; no `TOPIC OK` = another topic (122, 1 Jan: a finished reel was held at preflight). Write both hooks, both true to the script; the first type goes out
   (lines[0]), the other is kept in script.json `"hook": {"type", "other": {"type", "text"}}` so the manager can compare types across reels. The same reel is never uploaded twice.
   Hook first. Run `python3 shorts-out/pick_style.py <ch> hooks 5` and read the title and opening line of the best and the worst counted videos
   (question? number? second person? conflict word? short?). Read the latest POSTMORTEM lines in discovery-log.txt (what not to repeat). Write 3
   openings for the first 3 seconds, keep the strongest, then write the whole script as script.json (optional key "demand": "<style>", see 3).
3. Template match. `python3 shorts-out/pick_style.py <ch> match <script.json>` reads the FINISHED script (mood tags, pacing, hook) and ranks the whole
   catalog: every style in `.claude/skills/faceless-shorts/styles/` plus all 55 vertical ids of STYLE-LIBRARY.md. Read the top 3 and choose by hook and
   mood, not by habit. No "not the last style" lock; the only explore rule is the gta one in step 4. If the best match repeats a recent style the tool prints SAMENESS RISK: still
   allowed, but the hook shape, structure, characters and colours must differ (AUTHENTIC CONTENT). The one hard block is a LOSE verdict (a proven dead
   format); a script that truly needs a blocked or untested format names it with "demand".
   gta STANDARD runs only (owner 21 Nov 2026; solo is untouched): a style used in the last 3 STANDARD runs cannot win (the tool prints COOLDOWN), and the
   match prints the Top-3 line you copy into the README entry (step 6).
4. gta STANDARD EXPLORE (mandatory, owner 21 Nov 2026): when `pick_style.py fin match` prints `EXPLORE RUN`, the run MUST build the template it names
   (the highest-scoring UNPORTED library id that fits the script's angle), even if a local style ranks higher. The next gta STANDARD run is one, then every
   3rd one. If the tool says no library id fits, invent and build a NEW custom visual template on the comic-pop base (port_style.sh), and log it as NEW STYLE.
   Solo never explores this way (its own rules above).
   Port on the fly. If the winner is UNPORTED (a library id), build it now, do not settle for a weaker local style:
   `bash .claude/skills/faceless-shorts/scripts/port_style.sh <id> <base>` (solo: a base that is not comic-pop, LOOP 7c), edit its shots.js and make_script.py, write STYLE.md, check with `estimate.py`
   + `capture.mjs check` + one contact sheet, add the id to LOCAL and PORTED in pick_style.py, note it in STYLE-LIBRARY.md. Rebuild in our own engine,
   never commit a library source file. 3D ids render slowly (render_html.mjs route): FULL mode takes them like any other, SAVE mode leaves them out.
5. Channel routing. solo: match every script to the template that holds attention for that genre (tall-tale or comic-panels for character skits; comic-pop,
   myth-or-fact or comic-panels for fast facts and stories; inside-out for body science (chalk-talk is BANNED, owner 26 Nov 2026); ...). gta: the topic stays GTA 6, the template is matched
   per video from the script's angle (comic-pop; myth-or-fact for rumour checks; comic-panels for player situations; a ported library id when it fits better;
   neon-versus only if its LOSE is lifted or demanded).
5b. **gta only: 50/50 with the commentary track** (owner 20 Nov 2026; solo never does this, pick_style.py is not involved).
   Run `python3 .claude/skills/faceless-shorts/styles/gta-commentary/render_commentary.py next` right after the topic is chosen. STANDARD = steps 1-6 here as always.
   COMMENTARY = skip `match`, follow `.claude/skills/faceless-shorts/styles/gta-commentary/STYLE.md` (own script, Drive footage, image cards), then the SAME
   BUILD-QA (contact sheet), DELIVER, UPLOAD, INSTAGRAM, perf.csv steps. The clip pool loops forever (used segments recycle), so running out of clips is never a reason to fall back. Fallback: Drive folder `Bg_pool` (Composio account googledrive_keened-heap, route in STYLE.md) missing, empty,
   unreachable or the clip not downloadable = do a STANDARD run on that same script instead; never fail an upload for it.
   Commentary rules (details in STYLE.md): every beat (one per 1.8-2.5 s) shows a real credited image, text-only cards are refused; hook card at 0.0 s, poll card last; script.json
   `lead` 0.15 / `gap` 0.12; never claim a release or confirmation you did not verify with a dated source in this run (no "the game is out now", no "CONFIRMED"); always end on an
   open question that the poll card shows, written so its last words flow into the first line (loop-ready). Script target 95-115 words (24-28 s); poll card held >= 2 s.
   Voice -16 LUFS, beat -28 LUFS, SFX about -19 dBFS (mix.py itself is never changed). Top progress bar + 2-frame micro-shake are built into the renderer; fonts are Anton + Montserrat ExtraBold (in the style folder), audio plays to the last frame.
   Reaction mode (`render_commentary.py --react-clip`, STYLE.md, rules in CLAUDE.md) is an extra gta format only when the owner asks for it: perf style `gta-react`, creator credit mandatory, not part of the 50/50.
5c. **solo only: the style comes from the round-robin (owner 23 Dec 2026; the 50/50 TALL-TALE track is removed).** `python3 shorts-out/pick_style.py solo match script.json` prints only the styles
   not yet used in this round of the whole catalog (2D and 3D) and not in the last 5 reels; take one from that list, never another.
   **LOOK SUITS THE TOPIC, checked before anything is built (owner 24 Dec 2026: "terminal jaisi reel, sunburn ka topic, ye sahi hai?").** The list already leaves out looks that draw another subject
   (`TOPIC_BOUND`: a coding window only for coding, computer or AI, a game screen only for games, a news desk only for news ...). Then, BEFORE port_style.sh, code, voice or render: write
   `"look": {"style": "<id>", "draws": "<what is on screen with the sound off>"}` into script.json and run `python3 shorts-out/pick_style.py solo fit <script.json>`; no `LOOK OK` = no build. `draws` names the
   script's own objects (skin, sun, cells), not boxes, icons or windows. Graphs, bars, curves and plain panels are no objects: a body topic shows the body part itself in the first frame and most frames, and no wipe leaves an empty panel (113 voice crack, 30 Dec: a maths graph and a bare yellow panel; math-canvas and swiss-grid are off for body topics since 31 Dec). Ask once: would someone with no sound guess the topic from the first frame? If not, take the next look. Better a lower place on the list than a
   look that does not suit; if nothing left suits, invent one that does (LOOP.md 7). `manager.py preflight` repeats the check, but by then the tokens are spent. `tall-tale` is one style in the round (`styles/tall-tale/STYLE.md`; `shot_plan.json` + `track.txt` as before).
6. Record. README header names the style id exactly (pick_style reads it); on delivery add the perf.csv row with `style`, `kind`, `title`, `hook` and `slot_mode`
   (the first spoken line); first use of a template -> experiments.txt `NEW STYLE`. Verdicts are written automatically in step 00.
   EVERY gta build: one line in its gta6-channel/README.md entry, copied from the match output: `Top-3 (match): <style score> | <style score> | <style score>`
   (for a commentary or react build, the line goes into gta-commentary/README.md). This is the audit trail for why a template was chosen.

## BUILD (skill `.claude/skills/faceless-shorts`; follow its build + QA sections, skip its ask/confirm steps)
- `export CHROME=/opt/pw-browsers/chromium`; the environment's setup script already ran setup.sh. New project:
  `bash .claude/skills/faceless-shorts/scripts/new_video.sh <style> <name>`.
- Read the style's STYLE.md and its example src/shots.js. In the project's src/main.js add `await document.fonts.ready;`
  after the fonts.load line (stick-story: also `await document.fonts.load('800 92px Inter');`).
- 2D: `node tools/capture.mjs check` (CHECK OK), `cues`, `py tools/mix.py .`, `sheet review/all.jpg 0.5 10`, LOOK at it
  (empty frames > 1 s, anything under the captions at y ~1400, label collisions, people cut by the edge, misspellings,
  pictures not matching the line), fix, then `video`. Mean volume (ffmpeg volumedetect) above -40 dB.
- 3D styles cost a long render: SAVE mode leaves them out; FULL mode builds them (start the render in the background and go on).
- Facts: every fact and number agrees across 2+ reliable sources (WebSearch; WebFetch is mostly blocked). List them in
  script.json "sources". Unverifiable: drop it or change topic. Reported claims are said as reported.

### A · NORMAL (solo hype; language, style, format: your call from trends and data)
- EXPERIMENTS 1-2 first. Topic: true, evergreen; no breaking news, politics, allegations about living people, medical
  advice, gore, or mocking any group. Not already in shorts-out/README.md.
- Format: second person present tense, hook in 2 s, escalate, twist that explains why, short looping last line; 95-120
  words, 40-55 s (SUPERSEDED 19 Dec 2026 by LOOP.md GROWTH PIVOT: solo 22-32 s, 60-85 words, explorer slot, anti-template rules), a picture change every 1.5-3 s; title under 60 characters. Template: matched from the finished
  script (DECIDE 3); there is no "different from the previous entry" rule, vary the hook and the structure instead.
- Deliver shorts-out/<NN>-<slug>.mp4 + README entry (number, file, style, Title, Description: two factual sentences,
  "Sources: ...", 6-8 hashtags starting #shorts; Tags: 8-12 phrases; Experiment; status).

### B · GTA / GAMING (Kratos Playz; language, style, format: your call from trends and data)
- Template: matched per video from the finished script (DECIDE 3); comic-pop is the proven default so far (owner, 18 Nov 2026: the neon look
  is tiring, viewers skip it; colourful, different, high-CTR). `new_video.sh <style> <name>` and rewrite script + shots. Do NOT go back to the
  dark neon look (neon-versus is LOSE-blocked). Old neon-versus notes, for reference only: `new_video.sh neon-versus <name>`, then copy
  `.claude/skills/faceless-shorts/styles/neon-versus/gta-example/{src,script.json}` over it (the newest GTA video:
  priceTag, clockFace, moon, progress, leonida map, scenes, regionShot, voteCards). Never real game footage, screenshots,
  logos or character art.
- Phase by IST date: until 18 Nov hype (release time incl. India, price incl. rupees, platforms, editions, pre-load,
  countdown, GTA 5 vs 6, official characters/places); 19 Nov-10 Dec launch (what reviews and reliable outlets say: map,
  characters, missions, secrets, tips, records; newest news first; never leaked or pirated material); from 11 Dec ~70%
  GTA 6 / ~30% nearby gaming topics (log tests in shorts-out/gta6-channel/experiments.txt).
- Fresh WebSearch each time; rumours only as "reports" with the REPORTED chip. Not already in gta6-channel/README.md.
- GTA PLAYBOOK (owner's research notes, Lucro video "Tiny Channels Are Blowing Up on GTA 6"; treat as hypotheses, verify
  with our own data):
  - PLAYER, not news: tell the viewer what happens TO THEM in the game ("GTA 6 will punish these players", "GTA 5 habits
    that get you killed in GTA 6", "GTA 5 problems GTA 6 finally fixes"). Start titles from GTA 5 when it fits (huge
    audience). Every claim still needs 2+ sources: before launch only confirmed or clearly "reported" features; after
    launch, what reviews/outlets confirm.
  - Promise + deadline titles before launch: "<N> days left: everything to know before you play".
  - One strong title word/pattern may repeat (e.g. "impossible": map, police AI) while the TOPIC changes.
  - Same-day news (new screenshots, trailers, announcements): Shorts only, fast. Do not chase news nobody plays.
  - A video that wins: make its sequel next (same theme, new angle), before others copy it. Never copy a pattern late
    on the same topic someone else already won with: copy the pattern, bring a NEW topic.
  - Write 3 opening hooks, keep the strongest. Read the script aloud test: cut lines nobody would say to a friend.
  - Game-specific test: any line that could fit a video about another game gets cut or replaced with a real GTA fact.
  - Long-form (9-20 min) is where small GTA channels broke out; consider a long-form test once usage allows (log it).
- Part 2 rule: a clear A/B winner (3+ votes and ahead, YouTube + Instagram) -> make that next, hook "You voted, so
  here's Part 2".
- What has worked so far (change freely when data says): voice am_michael (am_onyx dark) ~1.05, English, 40-58 s, 95-125
  words, comic-pop look (since 18 Nov), music "neon"; numbered list or versus; end with "Part 2 is your call: A, ... or B, ...?" "Comment A or B." + voteCards.
- Deliver shorts-out/gta6-channel/<NN>-<slug>.mp4 + README entry like entry 05 (Title, Description with the vote line,
  Sources, hashtags #shorts #gta6 ..., Tags, A/B options, phase, language, POST BEFORE if time-sensitive).

### AUTHENTIC CONTENT (YouTube monetization policy, "inauthentic content", July 2025)
Mass-produced look-alike videos from one template can be demonetized. AI is allowed; sameness is not. Each video needs
its own research, its own angle and opening, and when the best template repeats a recent one (pick_style prints
SAMENESS RISK) the hook shape, structure, characters and colours must still differ. Never reuse an old script with names swapped.

### EXPERIMENTS (logs: shorts-out/experiments.txt, shorts-out/gta6-channel/experiments.txt)
1. Judge logged videos public 48 h+ without a verdict: views vs median of the channel's last 10 (WIN = 2x+, OK, weak).
   A change that WON twice rewrites CURRENT BEST FORMULA. Keep the IDEA BANK fresh.
2. Each video may test ONE thing (topic kind, hook shape, length, slot, language, template); there is no fixed ratio. Log
   `<title> | <goes public IST> | <what is tested> | | `.
3. Owner suggestion (15 Nov 2026, not a rule): make a 3D-style video (deep-dive / tall-tale / night-file, or a library 3D style)
   now and then, about 1 in 4 videos, when usage allows (3D renders slowly without a GPU; see the 3D notes in the skill).
   Everything else stays your call.
3. New templates come from the matching step: a script whose best match is an unported library id gets that template built (DECIDE 4). Log its
   first use as NEW STYLE in experiments.txt.
4. A style or idea that loses twice: stop using it, note it.

## DELIVER
- **REVIEW GATE, solo (owner 31 Dec 2026: no reel goes up before a separate viewer has seen its frames).** On the FINISHED file (after `subscribe_cta.py`; any later change needs a new review), after `backup_project.sh` and before the preflight:
  `python3 shorts-out/manager.py frames shorts-out/<name>.mp4` prints a text; give it unchanged to ONE new Haiku subagent; write its answer unchanged with `manager.py review`. It judges two things only: do the frames suit the topic, is the hook sharp. It fails clear mistakes only; a small flaw is a PASS with a `note` (owner 31 Dec: a slight miss must not fail a video), no scores, no added checks. Everything else is the preflight's job.
  You never answer for it and never argue with it. FAIL = repair only the part it names, not the whole reel, then a new viewer. Second FAIL = HOLD: not uploaded, go on with the next reel. No PASS for this exact file = preflight fails and `yt_upload.py` refuses (`NOT REVIEWED`). The same holds for a Windsor upload: only after `PREFLIGHT OK`. Commit review.json with the reel.
- **PREFLIGHT GATE, solo (owner 23 Dec 2026): `python3 shorts-out/manager.py preflight shorts-out/<name>.mp4`, on the draft render first (it judges the look), then on the final file.** Run `backup_project.sh` before it: it reads
  formats/<name>/script.json. It checks length, sound, blank screen, topic (30 days), both hooks, and the LOOK against the last 5 reels. `PREFLIGHT FAILED` = do not upload: fix it and run it again. It always draws /tmp/looks.jpg (this reel under the 5 before it): OPEN it before the upload even when the gate says OK. "same look" = the layout is the old one, another colour does not help:
  another engine (inside-out, timeline-rail, stick-story, paper-atlas, deep-dive ...), other drawing and motion. A gate that cannot run (script error) never stops the day: upload, and say it in the report.
- **GROWTH PIVOT (owner order 19 Dec 2026): read the GROWTH PIVOT block at the top of LOOP.md before DECIDE.** Pre-upload self-check for every video: length 22-32 s (`ffprobe`), hook visible and spoken in the first second, style/opening not repeated more than allowed, subscribe/follow tag present, topic and sub-family not repeated.
- **SUBSCRIBE ANIMATION (owner order 17 Dec 2026, starts with the videos built on 18 Dec IST; nothing already made or uploaded is touched):** every NEW daily
  video (solo and fin, YouTube and the Instagram reel copy) gets the subscribe animation (red SUBSCRIBE pill + bell with a soft ding-ding sound, last 4.2 s, bottom-centre; owner approved the look and sound 17 Dec) as the very last build
  step, after QA and before the README entry, upload and commit: `python3 shorts-out/subscribe_cta.py <final.mp4>` = the YOUTUBE copy (replaces the file in place; the bell is mixed into the audio,
  voice and music stay as they were; self-check: `--test`). Applies to EVERY template and track (solo: standard, tall-tale; fin: isotype). Once per video: the tool refuses a file that already has it, so a WAITING UPLOAD retry never gets a second button. Everything else about the video stays as it is. If the tool fails, upload the video without it and note it in the report.
  **INSTAGRAM (STOPPED 23 Dec, skip this step; it was: solo only, owner 17 Dec): the reel must NOT say SUBSCRIBE (Instagram has Follow).** Order: finished raw video first, then
  `python3 shorts-out/subscribe_cta.py <final.mp4> --follow` (writes `<final>-ig.mp4` with a FOLLOW button and the same bell sound, raw file untouched),
  and only after that the YouTube copy in place. The ig-queue.json entry's `file` is the `-ig.mp4` path (commit it too). fin has no Instagram.
- Videos over 20 MB: re-encode `-crf 23 -preset slow`. Commit video + README + logs, push.
- Back up the source of every finished build: `bash shorts-out/backup_project.sh <proj>` copies script.json, make_script.py,
  src/shots.js, src/main.js, data/words.json, data/lines.json from /root/faceless-shorts/<proj> into shorts-out/formats/<proj>/
  (renders and audio are not copied). Commit it, so a container reset never loses the work.
- SendUserFile the MP4 (caption = title).

## UPLOAD (Composio's quota: 6 uploads went through on 23 Dec, some days fewer; resets 08:00 UTC = 13:30 IST)
- Account: `youtube_maimon-mealy` (solo hype, UCNtzvOyrcKhdA1HiM8frvkg), named in EVERY call: Composio's default is the owner's shop channel, which is not ours (CLAUDE.md top). COMPOSIO_MANAGE_CONNECTIONS "list": ACTIVE, else do not upload, say so.
- Upload every `WAITING UPLOAD` entry first (oldest first), then the new video. A WAITING reel keeps the publish_at in its upload.json while that is still 20 min ahead; `slot.py --catchup` is only for one whose time has passed.
  Both tools share their YouTube limit with other customers (31 Dec, 08:42: Windsor "daily upload capacity is used up", though we had sent nothing that day), so a morning upload can never be counted on: a reel for a slot before 14:30 has to be on YouTube the afternoon before. `slot.py solo` fills tomorrow first; upload the day's stock reels in the 14:00 run, do not leave them for the morning. On `quotaExceeded`: do not retry; set
  README status `WAITING UPLOAD (quota)` and carry on (Instagram is unaffected). The 08:30 IST run is still in the previous
  Pacific day (reset 13:30 IST): try the upload once on the tool `yt_route.py pick` names; both tools out = WAITING (6 uploads went through Composio on 23 Dec, Windsor gives 1 more on days when its shared limit is not used up).
  The 14:00 run uploads every WAITING first; the 21:00 run retries each still-WAITING entry ONCE (never a loop).
- **ONE UPLOAD = ONE CALL (23 Dec 2026).** Write `<folder of script.json>/upload.json` {"channel": "solo", "file": "<path under shorts-out/>", "title", "description", "tags", "publish_at": "<slot UTC, ...Z>"}, commit, push, then in COMPOSIO_REMOTE_WORKBENCH:
  `import urllib.request as u; B='https://raw.githubusercontent.com/ffrastogi737-art/Faltu/ccr-8c1babe8-9jk0db/shorts-out/'; JOB='formats/<name>/upload.json'; exec(u.urlopen(B+'yt_upload.py').read())`
  `DONE;id;...` = uploaded (or found: it looks for the title first, so running it again never makes a double). `QUOTA;...` = `yt_route.py exhausted composio`, then `yt_route.py pick`: windsor -> youtube_upload_video {account 119622, raw URL, publish_at}. `QUOTA;composio;cannot read` on a reel that an earlier try may have sent = WAITING UPLOAD, not Windsor (it could go up twice);
  if that call errors, run the script above again BEFORE any other try; it tells whether the reel arrived. `none` = WAITING UPLOAD. `FAILED;cannot read` = upload nothing.
- **PUBLISH TIME, so that no Claude run is needed at the slot (owner 23 Dec 2026).** Third field `NONE` (solo): `yt_route.py pick time`. `windsor` -> youtube_update_video_details {account "119622", video_id, publish_at}, then the queue line reads `PENDING (publishAt set)` and NO send_later.
  Refused -> `yt_route.py exhausted windsor time "<error>"` and the old way: PENDING line + one send_later at the slot. Tested 23 Dec on a private solo reel: YouTube showed the time back. Step P leaves a `publishAt set` line alone unless the slot passed 10 min ago and the reel is still private.
- By hand, only when the script above cannot run: workbench downloads the raw GitHub URL, `upload_local_file` -> s3key. `run_composio_tool(
  "YOUTUBE_MULTIPART_UPLOAD_VIDEO", {title, description, tags, categoryId "27" (GTA "20"), privacyStatus "private",
  videoFile {name, mimetype "video/mp4", s3key}}, account=...)`. Check snippet.channelId. Upload exactly once: on an
  error list the channel's uploads before retrying.
- SLOT (owner 21 Nov 2026: slot.py is the single source of truth; the fixed-hour lists were removed). `python3 shorts-out/slot.py solo`
  (fin: `slot.py fin`) prints the time, `mode=explore|exploit` and the bin (a normal upload never passes `--catchup`). Rules, all inside slot.py: hours 09-21 IST on the hour, 60 min
  ahead, within 5 days, 30 min clear of every taken time (solo: publish-queue.txt; both channels: every scheduled time in perf.csv).
  Time bins (IST): morning 09-10, midday 11-13, afternoon 14-16, evening 17-19, night 20-21.
  - slot_mode = catchup (21 Nov 2026): a same-day catch-up upload. It counts toward today's quota and blocks its time (taken_utc, 30 min), but it is
    EXCLUDED from the timing experiment: clean() drops it, so it never enters the bin counts, fair medians, the explore cadence (explore_due) or the
    exploit proof. The explore/exploit test stays clean; a catch-up never counts as an explore or exploit sample.
  - EXPLORE: every 3rd upload per channel, starting with the next one. The least-tested bin, and the hour in it with the fewest samples.
    Never 13:00-13:59 (quota-reset publishes land there). Copy the printed HYPOTHESIS line to experiments.txt before uploading.
  - EXPLOIT (the other uploads): the best bin with 3+ fair rows and a median >= 1.5x the reference. It replaces the current winner only if it
    beats the winner's median by 1.5x. If no bin is proven yet, the best bin so far.
  - Write the perf.csv row with `slot_mode` = `explore` or `exploit` (the mode slot.py printed). A publish forced by the YouTube quota reset is
    `quota-forced` (never counted for timing). Hand-chosen times are `manual`.
  - Kratos: publishAt at the slot time (PUT, read back), and the perf row carries the scheduled `public_ist`, so slot.py sees the booking.
  - Solo hype: the publish-queue line is the booking (step P makes it public; its slot is slot.py's time, not a fixed one).
  - Instagram: ig-queue `at` = slot + 15 min (ig-queue.json stores no metrics, so IG does not score the slot).
  - Not-yet-uploaded rows: video_id `TBD`, views and likes blank, never 0 (a 0 placeholder once dragged gta's median from 283 to 114).
  - views_24h and views_72h are filled by perf_merge.py at the first refresh 1-2 days and 3+ days after the public day. slot.py reads only views_72h.
- **fin upload metadata (SEO system, 2 Dec 2026; full version: shorts-out/fin-channel/SEO.md):** title under 60 chars, primary keyword first, number or curiosity hook, honest, NO "#shorts" in the title. Description: line 1 hook with the keyword, line 2 summary, optional maths line, `Series: ...`, `Sources: ...` (affirm: none), comment question, `Subscribe to Rich Habits Daily for one money habit every day.`, disclaimer (`For education only. Not financial advice.` / affirm line), then `#shorts` + 3-4 topic hashtags. Tags 8-12 (primary + secondary + long-tail + `rich habits daily`), no GTA, under 450 chars total. Category 27. Add the video to its playlist right after upload (50 units): 2027 Rich Habits Challenge PLSDImBU3znAU | Money Habits PLSMVbsRiFHoY | Money Affirmations PLJ-b4O7Fs0w0 | Business Ideas PLYk1uOwWh5cI | Money Myths and Traps PLMIw4-q8BCXw | Archive GTA (old only) PLAfQQJHNItVM. Pinned comment = one question (CHANNEL CARE, after uploads). Title change only after 48 h + 3 under-performance signals, one change per video. SEO writes <= 1,500 units a day, after the uploads.
- (removed 23 Dec 2026: the Kratos / Rich Habits publishAt call through `proxy_execute`. It would now hit the owner's shop channel.)
- Solo hype, only when `pick time` said `timer`: stays private; append `<slot UTC>  <videoId>  <title>  PENDING` to publish-queue.txt (step P makes it public; its slot is
  slot.py's time). Status `QUEUED: goes public <date> <time> IST (<url>)`. The YouTube tool cannot set publishAt for solo and no tick
  runs between 09:30-14:00 or 15:30-21:00, so ALSO create ONE send_later at the slot time ("step P now: git pull, switch <videoId> if its line is
  still PENDING, push"): the Hanoi video once went public 5 h late with no such timer. A tick that already switched it makes the timer a no-op (line DONE).
- Several videos in one run: after each upload write its perf.csv row (`public_ist`, `slot_mode` as slot.py printed it) and, for solo, its publish-queue
  line BEFORE calling `slot.py` for the next video. slot.py then counts the booking (today count, 30 min clearance); never pick or shift a time by hand.
- Push the status changes.

## INSTAGRAM (STOPPED by the owner 23 Dec 2026: "mana kar de". No Shorts reel goes to @solohype_1: no new ig-queue entry, no `-ig.mp4` copy, no post. The text below is the old way, kept for the day he asks again)
Add to shorts-out/ig-queue.json `{"id": "ig-<slug>", "at": <its YouTube slot UTC; +15 min if taken>, "file": <repo
path of the `-ig.mp4` FOLLOW copy (subscribe_cta.py --follow), never the SUBSCRIBE file>, "status": "PENDING", "caption": ...}`. Caption: 1-2 sentence hook, key facts, GTA: "Comment for Part 2: A = ...,
B = ... 👇", normal: "Follow for a weird true fact every day 🧠", 6-8 plain # hashtags ending #reels #explore.
Step P of a later run posts it. No send_later. Backfill: max 1 older video a day, at a slot.py slot, when a run has spare time.

## CHANNEL CARE (21:00 IST ANALYTICS run only, after the retry of WAITING UPLOAD; short)
- Gate: run the perf refresh and everything below ONLY when every daily upload is scheduled (no entry still `WAITING UPLOAD` after the one retry).
  If one is still waiting: skip this section, say so in the report; the next 14:00 run uploads it first. Optional API writes (titles, comments) come last.
- Sundays: the BRAIN.md weekly review and the LOOP.md weekly review (top 3 / bottom 3, what winners share, ONE change for next week, written in loop-log.txt). Fin: the discovery experiment is only a new topic or hook inside the frozen formats; solo follows the LOOP.md pivot (new styles, explorer slot).
- LOOP retention check (every analytics run): per video read averageViewDuration and views vs subscribers (Composio YOUTUBE_QUERY_ANALYTICS, dimensions video; no rows -> Windsor) and append `RET | file | avgViewSec | views | subsGained` to loop-log.txt. High views but no subscribers -> a stronger subscribe reason (series, 'Part 2 tomorrow'); low views but good retention -> better hook / title. Then run loop_ratio.py and write the post-mortems (LOOP.md d).
- Refresh `shorts-out/perf.csv`: a Haiku subagent runs `shorts-out/perf_refresh.py` in COMPOSIO_REMOTE_WORKBENCH, saves the printed
  lines, then `python3 shorts-out/perf_merge.py < lines.txt`. A 48 h+ video with n>=2 evidence goes to style-verdicts.txt.
- Stats for both channels + Instagram (INSTAGRAM_GET_IG_USER_MEDIA fields id,caption,permalink,timestamp,like_count,
  comments_count; INSTAGRAM_GET_USER_INFO followers_count; account instagram_osiery-fun) -> one dated block at the top
  of shorts-out/growth-log.txt (keep 14 days): what wins (topic, slot, language, platform), distance to monetization.
- Title refresh: a public video 2-3 days old with views under half the channel median gets ONE better title
  (YOUTUBE_UPDATE_VIDEO title, only after the day's uploads are done: it costs quota); log old -> new title and the
  result in experiments.txt. A good title cannot save a topic nobody wants: if it still loses, drop the topic kind.
- Timing: read the bins in `slot.py <ch>` (the bin counts are in its output). Promotions are automatic; nothing to swap by hand.
- Replies: up to 3 genuine new viewer comments per channel (YouTube: YOUTUBE_CREATE_COMMENT_REPLY; Instagram: read with
  INSTAGRAM_GET_IG_MEDIA_COMMENTS {ig_media_id}, reply with INSTAGRAM_REPLY_TO_COMMENT {ig_comment_id, message}; skip
  comments we already replied to): short, friendly, true, no
  links, no begging; ignore spam. Good questions -> topic ideas in growth-log.txt.

## REPORT (Hindi, short)
⚠️ DIKKAT at the top only if something failed or needs the owner (Composio/Instagram disconnected, a post FAILED twice).
Then: video kind + title + style + length + test, when it goes public on YouTube and Instagram (IST) with links,
what each channel has lined up, best video of the last day, subscribers / followers and distance to monetization.
Also one line each: the hook shape used, the template chosen and why, post-mortems written (count).
