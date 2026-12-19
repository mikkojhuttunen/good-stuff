# string-modes: vibrating-string clips for slides, OBS and video

Separate, regenerable clips of one string: fundamental, shortened string, harmonics 2–4,
a harmonic sequence and a summary. Every clip takes the same options, so text, colours
and drawing style are switches, not baked in.

- `src/string-modes.mjs`: the engine. Pure, dependency-free ES module (Node 22+ and
  browser); `frame(opts)` returns `{ svg, counts, box, dur }` for one time `t`;
  deterministic, no external resources, colours as roles.
- `player.html` (not committed; build it with `node tools/build-player.mjs`): one self-contained page with the engine inlined.
  Use it in a browser or as an OBS Browser Source. In a browser the `font` option needs that font installed or loaded by the page; the PDF, PNG, WebM and MP4 renders take it from `kit/fonts`.
- `tools/export-frames.mjs`: SVG frames, a `frames.json` per clip and `frames/clips.tex` for beamer.
- `../../engine/render.sh`: SVG frames → PDF frames (beamer `animate`), PNG, WebM with alpha (OBS, editors), MP4.
- `beamer/string-modes-demo.tex`: three working ways to put clips on beamer slides.

Physics as drawn: an ideal string fixed at both ends, harmonic n has
y = A sin(nπx/L) cos(2π n f₁ t), f₁ ∝ 1/L at fixed tension. The amplitude is
exaggerated (20 % of the length by default) and time is slowed (1000× by default).

## Options (engine, player URL and exporter use the same names)

| Option | Values | Default |
|---|---|---|
| `clip` (or a name from `CLIPS`) | `fundamental`, `half-length`, `half-mode`, `harmonic2`–`harmonic4`, `harmonics`, `summary`; or raw `mode`, `shorten`, `sequence`, `summary` | `fundamental` |
| `n` | harmonic (mode), highest harmonic (sequence, summary) | 1 / 4 |
| `len`, `lenFrom`, `lenTo` | vibrating fraction of the string | 1, 1 → 0.5 |
| `style` | `glow`, `chalk` (dashed envelope, boiling line), `strobe` (snapshots), `plain`, and the line styles `pencil`, `nib`, `beads`, `grain` (`../../engine/line-styles.mjs`); `layers: {glow, trails, envelope, nodes, strobe, chalk}` overrides single layers | `glow` |
| `line`, `line.<option>` | the main line in any line style (`style=chalk&line=nib&line.angle=60`) | – |
| `palette` | `nightlab`, `chalkboard`, `paper`, `slide` (white), or `{ground, string, ink, accent}` (player: `colors=0F1420,F2B84B,E8ECF2,5CC8D7`) | `nightlab` |
| `font` | family name from `kit/fonts` (`Kolumbus`, `Openhand`, `Doodle Hand R`, `Doodle Hand O`, ...); only kit fonts are visible to the renderer | `Kolumbus` |
| `text` | words on or off (off = put your own words in LaTeX or OBS) | on |
| `lang` | `en`, `fi` | `en` |
| `labels` | `[title, sub]` to replace the built-in words | – |
| `transparent` | no background: OBS overlays, WebM with alpha | off |
| `amp`, `slow`, `f1`, `hold` | amplitude fraction, slow-down factor, real fundamental (Hz), seconds per harmonic in `harmonics` | 0.2, 1000, 330, 3 |

Mode clips last a whole number of slowed cycles, so they loop without a seam.

## Quick recipes

```bash
# all clips, chalk style on white, no words (for beamer slides that carry their own words)
node tools/export-frames.mjs --style chalk --palette slide --text 0
for d in frames/*-chalk-slide-notext; do ../../engine/render.sh "$d" pdf; done

# overlay video with transparency for OBS or a video editor
node tools/export-frames.mjs --clips harmonics --transparent 1 --text 0
../../engine/render.sh frames/harmonics-glow-nightlab-notext-alpha webm
```

Player URLs (open in a browser, or paste into an OBS Browser Source):

```
player.html?seq=fundamental,half-length,harmonics,summary&style=chalk&palette=chalkboard
player.html?clip=harmonic3&transparent=1&text=0
player.html?clip=harmonics&lang=fi&hold=4
```

Keys: Space pause · → / PgDn next clip · ← / PgUp previous · R restart · T text · B background ·
S style · C colours · 1–8 harmonic · H help. A presentation clicker sends PgDn/PgUp, so it steps the clips.

## Syncing animations with your speech: options

1. **Inside the PDF (beamer `animate`).** Vector frames embedded in the slide;
   `\stringclip[width=.8\linewidth,autoplay,loop]{harmonic3-chalk-slide-notext}` after
   `\input{frames/clips.tex}`. Sync is per slide and overlay: one clip per click (see the demo).
   Plays in Acrobat, PDF-XChange and Okular; static first frame elsewhere (set `poster=`).
2. **pdfpc + linked MP4.** `\movie[autostart,loop]{…}{clip.mp4}` (package `multimedia`). pdfpc
   plays it on the slide when you enter it; the PDF stays small.
3. **OBS, transparent video over the slide (most robust for recordings).** Media Source with the
   `.webm` (alpha kept), "Restart playback when source becomes active", loop on. Give the source a
   Show/Hide hotkey (Settings → Hotkeys) or a Stream Deck button: showing it restarts the clip in sync
   with what you say. Leave an empty area on the beamer slide where the overlay sits.
4. **OBS, live player.** Browser Source, URL `file:///…/player.html?clip=…&transparent=1&text=0`,
   1920×1080, "Refresh browser when scene becomes active". One OBS scene per animation (slide capture
   + overlay); switch scenes with hotkeys. The player only gets keys through Interact, so let scene
   switches do the timing.
5. **Edit afterwards.** Record the talk with clean slides, then lay the WebM clips over it in
   Kdenlive, Shotcut or DaVinci Resolve: exact timing, and you can redo a clip without re-recording.

Tips: keep clips looping and words in the slide, so a clip never has to end at a cue; time
sequences with `hold`; put a cue mark (e.g. ▶) in your speaker notes where the overlay should appear.

Rights: original code and drawings written for the project owner; MIT for code, CC BY 4.0 for the rest (see `rights/REGISTER.json`).

The bench palette follows the FYS-310 course line style with the shared Kolumbus heading and a red string on white.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `fundamental` at 0.0, 0.379, 0.758, 1.515 s. Half a period reverses the displacement.
* `half-length` at 0.0, 1.7, 2.4, 3.75 s. Halving the length doubles the frequency.
* `half-mode` at 0.0, 0.189, 0.379, 0.758 s. How else could we produce this pitch?
* `harmonic2` at 0.0, 0.189, 0.379, 0.758 s. How else could we produce this pitch?
* `harmonic3` at 0.0, 0.126, 0.253, 0.505 s. Three half wavelengths fit on the string.
* `harmonic4` at 0.0, 0.095, 0.189, 0.379 s. Compare the frequency with the fundamental.
* `harmonics` at 1.5, 3.75, 6.5, 9.38 s. Four loops give four times the fundamental.
* `summary` at 0.5, 1.5, 3.0, 4.5 s. How are pitch and loop count related?
