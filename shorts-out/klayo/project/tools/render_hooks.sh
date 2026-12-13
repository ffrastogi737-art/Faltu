#!/bin/bash
# Renders the 4 hook videos (teaser + prebook): shared part 0-10 s once, end-card 10-14 s per card, silent; audio muxed afterwards.
cd "$(dirname "$0")/.." || exit 1
export CHROME=${CHROME:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome} SOFTWARE_GL=1 FPS=30 NOAUDIO=1
mkdir -p renders/hk ../
for h in ${HOOKS:-1 2 4 9}; do
  QS="&hook=$h&card=teaser&res=1&aa=4&shadow=2048" node tools/capture.mjs video renders/hk/h$h-A.mp4 0 10 || exit 1
  for c in teaser prebook; do
    QS="&hook=$h&card=$c&res=1&aa=4&shadow=2048" node tools/capture.mjs video renders/hk/h$h-B-$c.mp4 10 14 || exit 1
    printf "file 'h$h-A.mp4'\nfile 'h$h-B-$c.mp4'\n" > renders/hk/list-$h-$c.txt
    ffmpeg -v error -y -f concat -safe 0 -i renders/hk/list-$h-$c.txt -c copy renders/hk/h$h-$c-silent.mp4 || exit 1
    ffmpeg -v error -y -i renders/hk/h$h-$c-silent.mp4 -i data/hook/h$h-$c.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../klayo-s$h-$c.mp4 || exit 1
    echo "DONE h$h $c"
  done
done
echo ALLDONE
