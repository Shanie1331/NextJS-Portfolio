#!/bin/sh
# Renders the résumé (default) or the open letter to PDF.
#   sh resume/build.sh          -> public/assets/Shashank_Malviya_Principal_Mobile_Engineer.pdf (the site's résumé button)
#   sh resume/build.sh letter   -> resume/Shashank_Malviya_How_I_Work.pdf (for LinkedIn; the site does not serve it)
# Run from anywhere; needs Google Chrome and internet for the web fonts.
set -e
cd "$(dirname "$0")/.."
if [ "$1" = "letter" ]; then SRC=resume/letter.html; OUT=resume/Shashank_Malviya_How_I_Work.pdf
else SRC=resume/resume.html; OUT=public/assets/Shashank_Malviya_Principal_Mobile_Engineer.pdf; fi
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf="$OUT" "file://$(pwd)/$SRC"
