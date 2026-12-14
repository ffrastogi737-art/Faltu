# Toolchain (installed 14 Dec 2026, all tested)

Install / repair on any fresh container: `bash ai-video-editor/tools/setup.sh` (idempotent, ~2 min; `WHISPER_MODEL=medium` for a more accurate Hindi model).
Binaries, venv, node_modules and models are git-ignored; this script is the source of truth.

| Tool | Version | Where | Tested |
|---|---|---|---|
| FFmpeg | 6.1.1 (system) | `ffmpeg` | cut / loudnorm / render |
| whisper.cpp | multilingual `small` model | `.bin/whisper-cli` | auto language, word-level timestamps |
| yt-dlp | 2026.12.12 | `.bin/yt-dlp` | installed (reference downloads only: see rules) |
| Remotion | 4.0.550 | `remotion-kit/` | 1080x1920 test render OK |
| HyperFrames | 0.10.43 (HeyGen) | `hyperframes-kit/` | init + render OK |

`export PATH=/home/user/Faltu/ai-video-editor/tools/.bin:$PATH`

## Commands
- Word timestamps (Hindi/Hinglish): `ffmpeg -i in.mp4 -ar 16000 -ac 1 a.wav && whisper-cli -m whisper.cpp/models/ggml-small.bin -f a.wav -l auto -ml 1 -sow -ojf -of out` (json has per-word offsets in ms; use `-l hi` to force Hindi).
- Cut pauses: `ffmpeg -i in.mp4 -af silenceremove=...` or cut by the whisper word gaps. Audio level: `-af loudnorm=I=-14:TP=-1.5:LRA=11`.
- Reference download: `yt-dlp -f "bv*[height<=1080]+ba/b" -o "../References/%(title)s.%(ext)s" URL`.
- Remotion captions: `cd remotion-kit && npx remotion render src/index.tsx <CompId> out.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (no `--chromium-options` flag exists in Remotion 4.0.550).
- HyperFrames: `cd hyperframes-kit && PUPPETEER_EXECUTABLE_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx hyperframes init <name> && npx hyperframes render <name> -o out.mp4` (init also installs its own agent skills; "liquid glass" cards = build as an HTML/CSS composition with `backdrop-filter`, or check `hyperframes catalog`).

## Rules
- yt-dlp only for reference/study or videos the owner owns; never re-upload someone else's video as ours (CLAUDE.md hard limit).
- Nothing here posts anywhere. Finished videos go to `../Exports/`, the owner reviews first.
- Browser paths above are for this cloud image; on another machine drop the browser flags.
