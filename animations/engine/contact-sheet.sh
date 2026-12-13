#!/usr/bin/env bash
# Contact sheet of a rendered clip: look at the picture before you trust the code.
#   animations/engine/contact-sheet.sh <frames-dir-with-png> <out.png> [columns] [frame numbers ...]
# Default: 4 frames spread evenly over the clip, 2 columns, each scaled to 960 px wide. Needs ffmpeg.
# Make the PNG frames first with render.sh <dir> png.
set -euo pipefail
dir=${1:?frames dir (the one that holds png/)}; out=${2:?output png}; cols=${3:-2}; shift 3 2>/dev/null || shift $# 
png="$dir/png"; [ -d "$png" ] || { echo "no $png: run render.sh $dir png first" >&2; exit 1; }
files=("$png"/f_*.png); n=${#files[@]}
if [ $# -gt 0 ]; then idx=("$@"); else idx=(1 $((n/3)) $((2*n/3)) $((n-2))); fi
args=(); filt=""; i=0
for f in "${idx[@]}"; do args+=(-i "$(printf '%s/f_%04d.png' "$png" "$f")"); filt+="[$i]scale=960:-1[s$i];"; i=$((i+1)); done
rows=""; row=0; k=0
while [ $k -lt $i ]; do
  take=$((i-k<cols?i-k:cols)); ins=""; for ((j=0;j<take;j++)); do ins+="[s$((k+j))]"; done
  if [ $take -gt 1 ]; then filt+="${ins}hstack=inputs=$take[r$row];"; else filt+="${ins}null[r$row];"; fi
  rows+="[r$row]"; row=$((row+1)); k=$((k+take))
done
if [ $row -gt 1 ]; then filt+="${rows}vstack=inputs=$row"; else filt+="${rows}null"; fi
ffmpeg -loglevel error -y "${args[@]}" -filter_complex "$filt" "$out"
echo "contact sheet: $out ($i frames)"
