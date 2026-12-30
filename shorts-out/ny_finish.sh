#!/bin/bash
# The New Year specials of 31 Dec 2026 are written and drawn; this adds the channel voice and makes the finished file.
#   bash shorts-out/ny_finish.sh 114-short-year        (then 115-firework-chest, 116-fresh-start; earliest slot first)
# Needs the factory computer: Chatterbox in /root/cbx, Whisper, Chrome. All pictures and sounds hang on the spoken words, so they re-time themselves.
set -eu
N="${1:?usage: ny_finish.sh <name>}"; D="$(cd "$(dirname "$0")" && pwd)"; K="$D/../.claude/skills/faceless-shorts"; P="/root/faceless-shorts/$N"; export CHROME="${CHROME:-/opt/pw-browsers/chromium}"
[ -x /root/cbx/bin/python ] || { echo "no channel voice here (/root/cbx): run $K/scripts/cloud_bootstrap.sh first, never use another voice" >&2; exit 1; }
STYLE=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["look"]["style"])' "$D/formats/$N/script.json")
[ -d "$P" ] || bash "$K/scripts/new_video.sh" "$STYLE" "$N"
cp -r "$D/formats/$N/script.json" "$D/formats/$N/src" "$P/"; rm -f "$P/data/"*.wav; cd "$P"
/root/cbx/bin/python "$K/scripts/cbx_voice.py" . 0.7 1.08
"$K/scripts/py" "$K/scripts/words.py" .
if [ -n "${NODE_CANVAS:-}" ]; then R="node tools/render_node.mjs"; $R cues; else R="node tools/capture.mjs"; $R check; $R cues; fi
"$K/scripts/py" tools/mix.py .
$R video renders/raw.mp4
ffmpeg -y -v error -i renders/raw.mp4 -i data/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest renders/av.mp4   # both renderers end here with the same sound
python3 "$D/subscribe_cta.py" renders/av.mp4 renders/cta.mp4
ffmpeg -y -v error -i renders/cta.mp4 -c copy -map_metadata 0 -movflags +faststart "$D/$N.mp4"
bash "$D/backup_project.sh" "$N"; python3 "$D/manager.py" preflight "$D/$N.mp4"
echo "NEXT: read data/words.txt against script.json (every word spoken?), open /tmp/looks.jpg, then FACTORY.md DELIVER + UPLOAD (upload.json is ready, its time is set) with perf.csv, README, publish-queue, hooks and one NEW STYLE line in experiments.txt"
