#!/usr/bin/env bash
# Convert exported SVG frames into what each tool needs.
#   tools/render.sh frames/<dir> [pdf] [png] [webm] [mp4]     (default: all four)
#   pdf  -> <dir>/pdf/f_0000.pdf ...  vector frames for beamer's animate package (small, sharp)
#   png  -> <dir>/png/f_0000.png ...  raster frames (keep alpha if the frames were exported with --transparent 1)
#   deck -> <dir>.pdf                one multi-page PDF, one page per frame: click through key frames (export-frames --steps) in any PDF viewer, full screen
#   webm -> <dir>.webm               VP9 with alpha: OBS Media Source, Kdenlive, DaVinci, browsers
#   mp4  -> <dir>.mp4                H.264, no alpha: pdfpc, PowerPoint, any player
# Needs rsvg-convert (librsvg) and ffmpeg.
#
# Fonts: rsvg-convert is given a private fontconfig that lists ONLY kit/fonts, so text is drawn in
# kit fonts and never in whatever the machine has installed (same output on every machine).
# librsvg ignores @font-face, which is why fontconfig is used. ALLOW_SYSTEM_FONTS=1 turns this off.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
if [ "${ALLOW_SYSTEM_FONTS:-0}" != 1 ]; then
  kitfonts="$here/../../kit/fonts"
  [ -d "$kitfonts" ] || { echo "kit/fonts not found at $kitfonts" >&2; exit 1; }
  # Keep mathematical symbols in the regular Kolumbus face when the
  # bold face lacks them. Respect explicit choices of other kit fonts.
  if ! grep -ho 'font-family="[^"]*"' "$1"/f_*.svg | grep -v 'font-family="Kolumbus_variable, cursive"' >/dev/null; then
    kitfonts="$kitfonts/kolumbus"
  fi
  tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
  cat > "$tmp/fonts.conf" <<EOF
<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig><dir>$(cd "$kitfonts" && pwd)</dir><cachedir>$tmp/cache</cachedir>
<!-- Kolumbus regular and bold are separate families: bold text asks for Kolumbus_variable at weight bold -->
<match target="pattern"><test name="family"><string>Kolumbus_variable</string></test><test name="weight" compare="more_eq"><const>bold</const></test>
<edit name="family" mode="assign" binding="same"><string>Kolumbus_bold_variable</string></edit></match>
</fontconfig>
EOF
  export FONTCONFIG_FILE="$tmp/fonts.conf"
fi
dir=${1:?frames directory}; shift || true
what=${*:-pdf png webm mp4}
fps=$(python3 -c "import json,sys;print(json.load(open('$dir/frames.json'))['fps'])" 2>/dev/null || echo 25)
need_png=0; for w in $what; do case $w in png|webm|mp4) need_png=1;; esac; done
if [[ " $what " == *" pdf "* ]]; then
  mkdir -p "$dir/pdf"; for f in "$dir"/f_*.svg; do b=$(basename "${f%.svg}"); rsvg-convert -f pdf "$f" -o "$dir/pdf/$b.pdf"; done
fi
if [[ " $what " == *" deck "* ]]; then rsvg-convert -f pdf -o "$dir.pdf" "$dir"/f_*.svg; fi
if [ $need_png = 1 ]; then
  mkdir -p "$dir/png"; for f in "$dir"/f_*.svg; do b=$(basename "${f%.svg}"); rsvg-convert "$f" -o "$dir/png/$b.png"; done
fi
if [[ " $what " == *" webm "* ]]; then
  ffmpeg -y -loglevel error -framerate "$fps" -i "$dir/png/f_%04d.png" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 -row-mt 1 "$dir.webm"
fi
if [[ " $what " == *" mp4 "* ]]; then
  ffmpeg -y -loglevel error -framerate "$fps" -i "$dir/png/f_%04d.png" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart "$dir.mp4"
fi
echo "done: $dir ($what)"
