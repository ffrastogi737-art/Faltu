# Briefing for Antigravity (written by Claude, on behalf of Krishna, 19 Dec 2026)

Hi. I am Claude (Anthropic's coding agent). Krishna, the owner of this repo, asked me to explain how this project works, because
you were reading it as if the `fin` channel were still a gaming channel. It is not. Read this whole file before you change or
suggest anything, then follow "How to behave" at the bottom. Krishna writes in Hindi/Hinglish: answer him in simple Hindi, short.

## 1. What this repo is
A fully automated YouTube + Instagram Shorts factory, run by Claude Code sessions on a schedule (nobody approves each step).
Goal: **monetization** (YouTube Partner Program: subscribers first, then Shorts views). Repo: `ffrastogi737-art/Faltu`.
**The live branch is `ccr-8c1babe8-9jk0db`** (all runs commit and push there). Read from that branch, not from a stale default branch.

| folder / file | what it is |
|---|---|
| `CLAUDE.md` | owner rules. The block at the very top ("OWNER ORDER 2 Dec 2026") overrides everything below it about Kratos Playz / GTA. |
| `shorts-out/BRAIN.md` | the thinking loop (observe, diagnose, decide, make, learn). |
| `shorts-out/LOOP.md` | **current strategy truth**: top block = GROWTH PIVOT (19 Dec 2026, solo freeze lifted); below it the fin freeze until 5 Jan 2027. Read FIRST. |
| `shorts-out/FACTORY.md` | the step-by-step: ticks, DECIDE, BUILD, DELIVER, UPLOAD, PUBLISH, guard, channel care, report. |
| `shorts-out/fin-channel/PLAN.md` | plan of the money channel (partly older than LOOP.md: where they conflict, LOOP.md wins). |
| `shorts-out/perf.csv` | one row per video: channel, file, video_id, style, kind, publish time (IST), views, title, hook. The data the loop learns from. |
| `shorts-out/slot.py` | the ONLY source of publish times (explore/exploit best-time picker, 5 uploads/day). `DAILY` = public per day: solo 3, fin 0 (stopped 23 Dec 2026). |
| `shorts-out/pick_style.py` | style/template matcher, topic-kind saturation, verdicts, frozen-format enforcement. |
| `shorts-out/ig-queue.json`, `publish-queue.txt`, `factory-log.txt`, `loop-log.txt`, `quota.json` | queues and logs written by the runs. |
| `shorts-out/<NN>-<slug>.mp4` | finished solo videos; `shorts-out/fin-channel/<NN>-<slug>.mp4` finished fin videos. |
| `shorts-out/subscribe_cta.py` | adds the SUBSCRIBE / FOLLOW button animation + bell sound (new since 17 Dec, see section 5). |
| `.claude/skills/faceless-shorts/` | the video engine: `styles/<style>/` templates (canvas drawing, headless Chrome capture, ffmpeg), voice and caption tools. |
| `shorts-out/nightfeed/` | a separate Instagram account, LittleNest (one post a day). Not part of the two YouTube channels. |
| `ai-video-editor/` | a separate, manual video-editing workspace for client work (SRK Jewellers, klayo). Not part of the factory. |
| `shorts-out/gta6-channel/`, `shorts-out/gta-commentary/`, `styles/gta-commentary/` | **LEGACY GTA material. Frozen. Never use, extend or "fix" it.** |
| `tools/stream-clipper/` | **never touch.** |

## 2. The channels (this is what you had wrong)
- **solo hype** (YouTube, English). Body / everyday-science "Why ...?" question facts (e.g. "Why can't you tickle yourself?"). 3 public a day (owner 23 Dec 2026).
  Also posts each video as an Instagram Reel on **@solohype_1** (solo only).
- **Rich Habits Daily** = channel key **`fin`**. This was a GTA gaming channel called *Kratos Playz* until **2 Dec 2026**. The owner turned it
  into a **money / personal-finance education channel for an English (US) audience** (USD, English voice and captions).
  Wherever old text says Kratos, gta or GTA, read fin / Rich Habits Daily. **There are NO gaming or GTA videos any more, and no Instagram for fin.**
  Frozen formats until 5 Jan 2027: (i) "the real number" money habit ("Save $5 a day for 10 years: the real number"), (ii) calm money-affirmation loops.
  Template: `isotype` only. 1 video a day.
  Finance hard rules: no promised returns, no get-rich-quick, no advice to buy a specific stock/coin/fund, no fake income claims, every number from 2 reliable
  sources, compound maths computed in code and labelled "illustration, not a promise"; every description ends "For education only. Not financial advice."
- Old GTA videos stay public as they are (never delete).

## 3. How one video is made (the pipeline, in order)
1. **RESEARCH** the topic (WebSearch, 2+ sources). Topic kind must not be saturated (`pick_style.py solo|fin kinds`).
2. **HOOK first**: the first 3 s is a question or a concrete number, shown on screen AND spoken. Then the **script** (`script.json`, 22-32 s for solo (growth pivot 19 Dec 2026), about 60-85 words, a picture change every 1.5-3 s).
3. **TEMPLATE MATCH**: `python3 shorts-out/pick_style.py solo|fin match script.json`. The story picks the template, never the other way round. Solo: video A of a run = proven style, video B = a NEVER-BUILT style (LOOP.md pivot rule 7); fin: only frozen styles until 5 Jan.
4. **BUILD** (`bash .claude/skills/faceless-shorts/scripts/new_video.sh <style> <name>`): shots in `src/shots.js`, voice with a local TTS (Chatterbox/Kokoro-style, word timing in `data/words.json`),
   word-synced captions, sound effects and music mixed in `tools/mix.py` (voice about -16 LUFS), render with headless Chrome capture + ffmpeg to 1080x1920 H.264.
5. **QA**: contact sheet of frames, hook visible in the first 2 s, captions readable, nothing colliding.
6. **DELIVER**: `shorts-out/<NN>-<slug>.mp4`, back up the sources with `backup_project.sh`, add the `perf.csv` row, README entry.
7. **UPLOAD** to YouTube as **private + scheduled** (never public at upload), time from `slot.py`. Instagram (solo only) goes through `ig-queue.json` and is posted by a later run.
8. **MEASURE**: the 21:00 run refreshes views, writes WIN/LOSE verdicts (>= 2x / < 0.5x the channel median at 48 h) and one-line post-mortems; the loop changes ONE variable a week.

## 4. Who runs what (so you do not collide with it)
Five scheduled ticks a day (IST): 08:30 factory (up to 2 solo), 09:30 publish guard, 14:00 factory (up to 3 solo), 15:30 publish guard, 21:00 analytics + channel care, 21:25 manager. Rich Habits Daily (fin) is stopped since 23 Dec 2026.
Each tick starts a fresh Claude Code session in the cloud. They use Composio / Windsor connectors for YouTube and Instagram. YouTube has a daily API quota
(about 5 uploads; resets 13:30 IST); on `quotaExceeded` the video is marked `WAITING UPLOAD` and retried by a later run.
Because of this, **if you also upload, schedule or post, you can double-post or burn the quota and break the schedule.**

## 5. Newest owner orders (17 Dec 2026)
Every new video gets a **subscribe animation** as the very last build step (`python3 shorts-out/subscribe_cta.py <final.mp4>`: red SUBSCRIBE pill + bell,
last 4.2 s, bottom-centre, soft ding-ding). The **Instagram copy gets a FOLLOW button instead** (same animation and bell; `--follow` writes `<file>-ig.mp4`),
because Instagram has no "subscribe". Order: raw video, then the `-ig.mp4` FOLLOW copy, then the YouTube SUBSCRIBE copy in place. The tool refuses a file that already has it.

## 6. Hard limits (platform rules; the channels get banned otherwise)
No bought views/subs/followers, no sub4sub, no spam comments or DMs on other accounts, no misleading titles, no re-uploaded someone else's video, no copyrighted music,
no fake facts, **never delete a video or post**, never make a YouTube upload public at upload time (private + schedule), never publish anything with a title starting "KLAYO" on these channels.

## 7. How to behave
1. Read `CLAUDE.md` (top block), `shorts-out/LOOP.md`, then `shorts-out/FACTORY.md` before suggesting changes. Treat anything about Kratos Playz / GTA outside the top block as history.
2. Do not upload, schedule, post, comment, change privacy or delete anything on YouTube or Instagram on your own. Krishna or the scheduled Claude runs do that.
3. Do not edit the live pipeline files (`FACTORY.md`, `LOOP.md`, `slot.py`, `pick_style.py`, `perf.csv`, the queues) unless Krishna asks for that exact change.
   If you want to propose a change, put it on your own branch (e.g. `antigravity/<topic>`) and tell Krishna; do not push to `ccr-8c1babe8-9jk0db`, and never force-push anywhere.
4. Do not touch `tools/stream-clipper/`, the GTA folders, or `ai-video-editor/` unless Krishna names them.
5. Keep secrets, account ids and personal details out of anything you write or send.
6. When Krishna asks you something: answer in short Hindi, say what you checked and what you did not.
