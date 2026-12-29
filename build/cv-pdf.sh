#!/bin/sh
# מדפיס את cv/index.html ל-assets/Uri-Iron-CV.pdf. דורש שרת מקומי על פורט 8743 ו-Edge.
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --no-pdf-header-footer \
  --user-data-dir="$(cygpath -w "${TMPDIR:-/tmp}/cv-pdf-edge")" \
  --print-to-pdf="$(cygpath -w "$(cd "$(dirname "$0")/.." && pwd)/assets/Uri-Iron-CV.pdf")" "http://localhost:8743/cv/"
