#!/bin/sh
# Renders one day's vertical video (1080x1920) from a post file.
# Usage: sh video/daily.sh video/posts/2026-12-30-startup.json   -> video/out/daily/2026-12-30-startup.mp4
# Narration is generated first from each beat's "say" line (vo/make.py, offline); beats stretch to fit it.
# The post's "caption" is written next to it as a .txt, ready to paste.
set -e
POST="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
cd "$(dirname "$0")"
NAME="$(basename "$POST" .json)"
mkdir -p out/daily
PROPS="$(pwd)/out/daily/$NAME.props.json"
"${KOKORO_HOME:-$HOME/.cache/kokoro}/.venv/bin/python" -I vo/make.py "$POST" "$PROPS"
npx remotion render Daily "out/daily/$NAME.mp4" --props="$PROPS" --codec=h264 --crf=20 --gl=angle \
  --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --chrome-mode=chrome-for-testing
node -e 'const p=require(process.argv[1]); require("fs").writeFileSync(process.argv[2], p.caption||"")' "$POST" "out/daily/$NAME.txt"
echo "out/daily/$NAME.mp4"
