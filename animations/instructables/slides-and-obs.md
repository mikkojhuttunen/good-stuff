# Using clips in talks: slides, pdfpc and OBS

Four ways to get a clip in front of an audience, from simplest to most robust for recordings. All start from the frames that `tools/export-frames.mjs` writes and `engine/render.sh` converts.

## 1. Inside the PDF: beamer `animate`
Vector frames embedded in the slide. After `\input{frames/clips.tex}`:

```latex
\stringclip[width=.8\linewidth,autoplay,loop]{harmonic3-chalk-slide-notext}
```

One clip per click works with `\only<n>{...}` overlays. Each mode clip loops seamlessly. Plays in Acrobat, PDF-XChange and Okular; other viewers show only the first frame (set `poster=`). Needs `\usepackage{animate}` and two pdflatex runs. A working example: `scenes/string-modes/beamer/string-modes-demo.tex`.

## 2. pdfpc with a linked MP4
`\movie[autostart,loop]{...}{clip.mp4}` (package `multimedia`). pdfpc plays the video on the slide when you enter it; the PDF stays small.

## 3. OBS overlay of a transparent WebM
The most robust way for recordings. Export with `--transparent 1 --text 0`, render `webm` (alpha kept). In OBS add a Media Source, tick "Restart playback when source becomes active" and loop. Give the source a show/hide hotkey (Settings, Hotkeys) or a Stream Deck button: showing it restarts the clip in sync with what you say. Leave an empty area on the slide where the overlay sits.

## 4. OBS live player (browser)
Build `player.html` (`node tools/build-player.mjs`), add it as a Browser Source, 1920x1080, "Refresh browser when scene becomes active". One OBS scene per animation (slide capture plus overlay); switch scenes with hotkeys. The player only gets keys through Interact, so let scene switches do the timing. In a browser the `font` option needs that font installed or loaded by the page.

## Or edit afterwards
Record the talk with clean slides, then lay the WebM clips over it in Kdenlive, Shotcut or DaVinci Resolve. Exact timing, and a clip can be redone without re-recording.

## Tips
Keep clips looping and put the words in the slide, so a clip never has to end at a cue. Time sequences with the `hold` option. Put a cue mark in your notes where the overlay should appear.

Not included here: a single-file HTML presenter that plays clips inside a beamer PDF. It bundles a third-party PDF library and demo video, and stays outside this repository for now (`../DECISIONS.md`).
