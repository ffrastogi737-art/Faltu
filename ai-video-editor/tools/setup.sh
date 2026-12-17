#!/usr/bin/env bash
# Idempotent installer for the AI Video Editor toolchain. Everything lives in this folder (tools/.bin, tools/.venv, tools/whisper.cpp, tools/remotion-kit, tools/hyperframes-kit).
# Binaries/models are git-ignored: on a fresh container just run `bash ai-video-editor/tools/setup.sh` again.
set -euo pipefail
T="$(cd "$(dirname "$0")" && pwd)"; cd "$T"; mkdir -p .bin
echo "== 1 FFmpeg (system) =="; ffmpeg -version | head -1 || { apt-get install -y ffmpeg; }
echo "== 3 yt-dlp (venv) =="
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -U yt-dlp && ln -sf "$T/.venv/bin/yt-dlp" .bin/yt-dlp && .bin/yt-dlp --version
pip install -q faster-whisper mediapipe onnxruntime || true
(apt-get update -q >/dev/null 2>&1; apt-get install -y -q libegl1 libgles2 >/dev/null 2>&1) || true   # mediapipe needs libEGL
mkdir -p models; [ -f models/rnnoise-sh.rnnn ] || curl -sL -o models/rnnoise-sh.rnnn https://raw.githubusercontent.com/richardpl/arnndn-models/master/sh.rnnn   # noise removal
 [ -f models/selfie_segmenter.tflite ] || curl -sL -o models/selfie_segmenter.tflite https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite  # speaker cut-out ('behind' effect)   # word aligner (medium model downloads on first use)
[ -f models/rvm_mobilenetv3_fp32.onnx ] || curl -sL -o models/rvm_mobilenetv3_fp32.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx   # srk-ultra speaker matte (soft hair edges)
[ -f models/blaze_face_short_range.tflite ] || curl -sL -o models/blaze_face_short_range.tflite https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite   # srk-ultra face safe zones
echo "== 2 whisper.cpp (build + multilingual model) =="
[ -d whisper.cpp ] || git clone -q --depth 1 https://github.com/ggml-org/whisper.cpp whisper.cpp
if [ ! -x whisper.cpp/build/bin/whisper-cli ]; then (cd whisper.cpp && cmake -B build -DCMAKE_BUILD_TYPE=Release >/dev/null && cmake --build build -j"$(nproc)" --config Release --target whisper-cli >/dev/null); fi
ln -sf "$T/whisper.cpp/build/bin/whisper-cli" .bin/whisper-cli
M="${WHISPER_MODEL:-small}"   # multilingual (NOT .en): handles Hindi + Hinglish. use WHISPER_MODEL=medium for more accuracy (1.5 GB)
[ -f whisper.cpp/models/ggml-$M.bin ] || bash whisper.cpp/models/download-ggml-model.sh "$M"
echo "== 4 Remotion =="
mkdir -p remotion-kit && cd remotion-kit
[ -f package.json ] || npm init -y >/dev/null
npm i --silent remotion @remotion/cli @remotion/captions @remotion/install-whisper-cpp react react-dom 2>&1 | tail -2
npx remotion versions | head -3; cd "$T"
echo "== 5 HyperFrames (HeyGen) =="
mkdir -p hyperframes-kit && cd hyperframes-kit
[ -f package.json ] || npm init -y >/dev/null
npm i --silent hyperframes 2>&1 | tail -2
npx hyperframes --version || true; cd "$T"
echo "DONE. Add to PATH:  export PATH=$T/.bin:\$PATH"
