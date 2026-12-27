#!/usr/bin/env bash
# Builds slides.pdf and handout.pdf. Needs node, rsvg-convert and xelatex.
set -euo pipefail
cd "$(dirname "$0")"; root=../../../..; rm -rf build; mkdir -p build
node $root/animations/engine/export-frames.mjs ../forces-and-motion.mjs --steps 1 --lang fi --palette bench --style plain --set character=none,bare=1 --out build/f >/dev/null
for d in build/f/*-steps-plain-bench; do c=$(basename "$d" -steps-plain-bench); $root/animations/engine/render.sh "$d" pdf >/dev/null; for i in 0 1 2 3 4; do cp "$d/pdf/f_000$i.pdf" "build/$c-$((i + 1)).pdf"; done; done
mkdir -p build/fonts; cp $root/kit/fonts/kolumbus/Kolumbus{,_bold}_variable-Regular.otf build/fonts/
cp $root/animations/placeholders/character-slot.sty .; node $root/animations/placeholders/make-slots.mjs characters.json; node make-clips.mjs fi
for i in 1 2; do xelatex -interaction=nonstopmode -halt-on-error slides.tex >build/log.txt; done
sed 's/aspectratio=169,11pt/aspectratio=169,11pt,handout/' slides.tex > handout.tex
for i in 1 2; do xelatex -interaction=nonstopmode -halt-on-error handout.tex >build/log-handout.txt; done
grep -E "Missing character|Overfull" build/log.txt || echo "no missing characters, no overfull boxes"
