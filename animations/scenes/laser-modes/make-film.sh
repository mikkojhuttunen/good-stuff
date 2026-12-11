#!/usr/bin/env bash
# All five clips back to back as one MP4 (~52 s).  ./make-film.sh [style] [palette] [text 0|1] [lang]
set -euo pipefail
cd "$(dirname "$0")"; E=../../engine
st=${1:-glow}; pa=${2:-nightlab}; tx=${3:-1}; la=${4:-en}
seq="standing-vs-travelling hole-burning ring-no-holes several-modes mode-locked"
node $E/export-frames.mjs laser-modes.mjs --style "$st" --palette "$pa" --text "$tx" --lang "$la" --out film-frames >/dev/null
suf=$([ "$tx" = 0 ] && echo -notext || true); : > film-frames/list.txt
for c in $seq; do d=film-frames/$c-$st-$pa$suf; $E/render.sh "$d" mp4 >/dev/null; echo "file '$(basename $d).mp4'" >> film-frames/list.txt; done
out=laser-modes-film-$st-$pa$suf-$la.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i film-frames/list.txt -c copy "$out" && echo "$out"
