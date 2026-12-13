# Making an animation

The workflow used for the string-modes scene (`../scenes/string-modes`). Status: provisional, see `../DECISIONS.md`.

## 1. Model first
Write down the physics you will draw and what you simplify, before any drawing code. Put it in the scene's README: the formula, what is exaggerated (amplitude, slow-down), what is left out. Say the slow-down on screen ("shown 1000 times slower").

Bookkeeping rules that catch most physics mistakes: energy is conserved at every split (R + T = 1); light leaves a boundary only where it hits it; a quantity that changes needs a visible cause.

## 2. A clip is a pure function
`frame(opts)` returns the SVG of one moment `t`; nothing else. The same options give the same SVG (no `Math.random`, no clock). Options everyone shares: `style`, `palette`, `text`, `lang`, `font`, `transparent`. Colours are roles (`ground`, `string`/`main`, `ink`, `accent`), never fixed colours inside drawing code. Fonts are family names from `kit/fonts`.

Mode clips last a whole number of cycles so they loop without a seam. Words are optional (`text=0`): put them in LaTeX or OBS where they are easy to edit.

## 3. The look
"Glowing wire" on a dark ground (palette `nightlab`), `chalk`, `strobe` and `plain` variants, and the hand-drawn line styles from `../engine/line-styles.mjs` (`pencil`, `nib`, `beads`, `grain`). A white `slide` palette matches beamer slides. Take colours and line weights from `kit/tokens` when a clip must match other course material.

## 4. The speed rule
Anything that travels (waves, pulses, photons) moves at most about a third of the frame width per second: roughly 650 px/s on a 1920 px frame; 400 to 500 is comfortable. A scene traverse takes at least about 2 s. Show fewer cycles rather than faster ones. Compute the fastest speed in px/s before rendering.

## 5. Render
Needs Node 22, `rsvg-convert` (librsvg) and ffmpeg. From the scene folder:

```bash
node tools/export-frames.mjs --clips harmonics --style chalk --palette slide --text 0
```

```bash
../../engine/render.sh frames/harmonics-chalk-slide-notext pdf mp4
```

`render.sh` gives rsvg-convert a fontconfig that lists only `kit/fonts`, so text never falls back to a system font. Outputs: PDF frames (beamer `animate`), PNG frames, WebM with alpha (OBS, editors), MP4. Rendered video is never committed; see `../../PUBLISHING-RULES.md`.

## 6. Checks before you publish
- `node --test "animations/**/*.test.mjs"` passes (determinism, loop seam, font option).
- `pdffonts` on one PDF frame lists only kit fonts (Kolumbus by default; Openhand, Doodle Hand if chosen).
- Look at a contact sheet of the frames; check Finnish and English text, the text-free variant, and a transparent render over a dark and a light ground.
- Fastest travelling thing is under the speed limit.
- The README states what is exaggerated or left out.
- `node tools/check-public.mjs --strict`, then publish the video as a Release asset and add a catalog entry.

## Last step: update the records

Before you finish, work through the checklist in the root README, section "After you make a demo or animation: update the records" (scene README and test, CONTENTS, animations README, TODO, idea-note status, catalog entry, rights register).

After pushing good-stuff, run `node tools/sync-sister-repos.mjs` and commit the result in the Course-materials and graphics-styles checkouts (checklist item 9 in the root README).
