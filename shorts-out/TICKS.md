# TICKS: the texts the schedules send (owner 23 Dec 2026). A tick only names the run; every rule lives in the files, so a text can never contradict them again
(On 23 Dec the old factory texts still said "video A = a proven style", "port_style.sh <id> comic-pop" and "Instagram queue entry", against LOOP.md 7c/7d and the owner's Instagram stop: 5 reels in one look and one PENDING Instagram entry came from that.)
Each tick wakes the dispatcher session, which first checks list_sessions (same title started in the last 3 h: do nothing), then calls create_session ONCE with source_url https://github.com/ffrastogi737-art/Faltu,
source_revision and outcome_branch ccr-8c1babe8-9jk0db, the model and title below and the text below, then ends with one line.

## MANAGER, 21:25 IST daily · title "Shorts manager run" · model claude-sonnet-5-5
SHORTS MANAGER RUN (standing job the owner Krishna set up; nobody is watching, never ask or wait). Run `git fetch origin ccr-8c1babe8-9jk0db && git checkout -B ccr-8c1babe8-9jk0db origin/ccr-8c1babe8-9jk0db`, run `python3 shorts-out/manager.py mode` (FULL or SAVE), read shorts-out/MANAGER.md and do exactly that for this mode. Push only to ccr-8c1babe8-9jk0db, no pull request.

## MORNING FACTORY, 08:30 IST · title "Shorts factory run" · model claude-sonnet-5-5
SHORTS FACTORY RUN, MORNING (standing job the owner Krishna set up; nobody is watching, never ask or wait). Run `git fetch origin ccr-8c1babe8-9jk0db && git checkout -B ccr-8c1babe8-9jk0db origin/ccr-8c1babe8-9jk0db`. First `python3 shorts-out/manager.py mode` (FULL or SAVE; what each means: FACTORY.md, TOKEN MODE). Read CLAUDE.md (its OWNER ORDER blocks first), shorts-out/LOOP.md (top block first) and shorts-out/FACTORY.md. The files are the only rules. First step 00 FEEDBACK and step P. Then run `python3 shorts-out/manager.py make morning` and make exactly that many solo hype reels, one at a time, as FACTORY.md says: `python3 shorts-out/manager.py next` before each script, `python3 shorts-out/manager.py preflight` before each upload, then open /tmp/looks.jpg and compare the reel with the 5 before it. Nothing for Rich Habits Daily (fin), nothing for Instagram @solohype_1. No LITTLENEST. Hindi report, short, with DIKKAT first only if something needs the owner. Push only to ccr-8c1babe8-9jk0db, no pull request, never touch tools/stream-clipper/.

## AFTERNOON FACTORY, 14:00 IST · title "Shorts factory run" · model claude-sonnet-5-5
SHORTS FACTORY RUN, AFTERNOON (standing job the owner Krishna set up; nobody is watching, never ask or wait). Run `git fetch origin ccr-8c1babe8-9jk0db && git checkout -B ccr-8c1babe8-9jk0db origin/ccr-8c1babe8-9jk0db`. First `python3 shorts-out/manager.py mode` (FULL or SAVE; what each means: FACTORY.md, TOKEN MODE). Read CLAUDE.md (its OWNER ORDER blocks first), shorts-out/LOOP.md (top block first) and shorts-out/FACTORY.md. The files are the only rules. First upload every WAITING UPLOAD, oldest first, then step 00 FEEDBACK and step P. Then run `python3 shorts-out/manager.py make afternoon` and make exactly that many solo hype reels, one at a time, as FACTORY.md says: `python3 shorts-out/manager.py next` before each script, `python3 shorts-out/manager.py preflight` before each upload, then open /tmp/looks.jpg and compare the reel with the 5 before it. Nothing for Rich Habits Daily (fin), nothing for Instagram @solohype_1. No LITTLENEST. Hindi report, short, with DIKKAT first only if something needs the owner. Push only to ccr-8c1babe8-9jk0db, no pull request, never touch tools/stream-clipper/.

## FEWER TIMERS (owner's yes, 31 Dec 2026; only he or his Claude Code chat can change them). Change the cron only, keep name and text, delete none
- 08:30 factory: `CRON_TZ=Asia/Kolkata 30 8 1,2 1 *`
- 09:30 + 15:30 guard: `CRON_TZ=Asia/Kolkata 30 9,15 1,2 1 *`
- 14:00 factory: `CRON_TZ=Asia/Kolkata 0 14 1,2 1 *`
- 21:00 analytics: `CRON_TZ=Asia/Kolkata 0 21 1,2,31 1,12 *` (31 = tonight, 31 Dec)
- 21:25 manager: unchanged, daily.
So all but the manager stop by themselves after 2 Jan. When the owner starts the factory again: 14:00 daily again (`0 14 * * *`) and the guard once a day (`30 15 * * *`); 08:30 stays off.

## Which model does which job
| job | who | why |
|---|---|---|
| counting, records, look, hooks, stock, one upload | plain code (manager.py, manager_read.py, yt_upload.py) | 0 tokens |
| queue and log edits, sending one finished call | Haiku subagent, as today | small, checked by code afterwards |
| manager run, research, script, build, QA | Sonnet | the runs of Nov-Dec were all Sonnet |
| a NEW look or 3D engine, a repair that failed once | FULL mode: Opus subagent for that step (SAVE: Sonnet) | 24 Dec: 101 built again this way got a layout of its own (look score 0.41 or less against its neighbours, the old one 0.56); the five "new" looks Sonnet built on 20-23 Dec came out as one layout, but the old tick text also told it to |
Trial before changing a row: same input, both models, compare what they did. The larger one stays when the cheaper one is worse.
