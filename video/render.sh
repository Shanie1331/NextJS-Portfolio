#!/bin/sh
# Renders the hero phone's app-demo loop and its poster into ../public/media.
# Usage: sh video/render.sh   (uses the installed Google Chrome)
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=../public/media
mkdir -p "$OUT"
npx remotion render PhoneDemo "$OUT/phone-demo.mp4" --codec=h264 --crf=26 --muted --browser-executable="$CHROME" --chrome-mode=chrome-for-testing
npx remotion still PhoneDemo "$OUT/phone-demo-poster.webp" --frame=75 --image-format=webp --browser-executable="$CHROME" --chrome-mode=chrome-for-testing
