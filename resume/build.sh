#!/bin/sh
# Renders resume/resume.html to the PDF the site's résumé button downloads.
# Usage: sh resume/build.sh   (run from the repo root; needs Google Chrome and internet for the web fonts)
set -e
cd "$(dirname "$0")/.."
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf="public/assets/Shashank_Malviya_Principal_Mobile_Engineer.pdf" \
  "file://$(pwd)/resume/resume.html"
