# Open decisions

The final video and animation styles are still being developed, and the way videos are produced will in turn shape how animations are specified. This file records what is decided, what is open, and the constraints any choice should respect, so the structure of the repository does not have to change when the approach does.

## Fixed (structure-level)

- Fonts, tokens and palettes come only from `kit/`, synced one way from graphics-styles through the rights gate.
- Scene specs, instructables and catalog entries are text and live in git. Rendered video does not (GitHub Releases).
- Every published render has a catalog record that is enough to rebuild it: spec hash, kit version (from `kit/MANIFEST.json`), engine version, render command.
- Output must work with the existing slide and video tools: a poster frame or frame sequence for beamer, and a video file for lectures.

## Provisional (recorded 2026-12-11)

Proposed by the earlier animation work, where these choices were tried in practice. The code that tested them is now here (`engine/`, `scenes/string-modes/`), but only one scene exists, so none of this is fixed. Revisit when the first scene is built here; change a line freely, and move it to "Fixed" only when the owner says so.

- A clip is a pure function `frame(t)` that returns SVG, with seeded randomness passed in.
- Frames become images with `rsvg-convert`, then ffmpeg encodes them. One render gives three outputs: PDF frames for beamer `animate`, transparent WebM for OBS overlays, and MP4. System tools needed: librsvg and ffmpeg.
- The engine is Node and dependency-free (no npm packages).
- Look: "glowing wire" line style, with text that can be removed (a text-free variant for overlays).
- A scene is assembled from clip modules (`engine/scene-kit.mjs`, `makeScene`): a scene file, a words file with English and Finnish, and one module per clip with `spec` and `draw(e)`; the drawing comes from shared engine modules. Tried in `throws` and `ramp` (2026-12-14).
- Speed rule: nothing moves faster than about 650 px/s on a 1920 px wide frame.
- Fonts come from `kit/fonts` only. librsvg ignores `@font-face`, so the renderer must point fontconfig at `kit/fonts` alone (a `font=` option plus a private fontconfig file); system fonts such as Inter or Helvetica are not allowed. Implemented in `engine/render.sh` (private fontconfig) and the scenes' `font` option (default Kolumbus).
- Provenance: engine code and first scenes are original work written for the owner; they were added here with a register entry (MIT for code, CC BY 4.0 for text), not synced from graphics-styles.
- Out of scope for this repository for now: the browser presenter (bundles pdf.js, Apache-2.0, and a demo MP4) and any film or artifact links that cannot be rebuilt from the repository.
- Guides (written, in `instructables/`): making an animation (model first, speed rule, checks), using clips in talks (beamer `animate`, pdfpc, OBS overlay), and 3D models from photos. The photo guide must contain no reference photos and nothing traced from other people's images.

## Open

| Question | Options considered | Notes |
|---|---|---|
| How is a scene described? (provisional: pure `frame(t)` returning SVG, see above) | Pure function of time returning SVG; declarative timeline (YAML/JSON); an existing framework | A pure `frame(t)` fits the seeded, pure style of graphics-styles' engines and makes renders reproducible. |
| How are frames produced? | SVG to PNG with a headless browser; SVG to PNG with a rasteriser; browser canvas; native SVG animation (SMIL/CSS) | Browser rendering needs the fonts loaded from `kit/fonts` only, never system fonts, to be deterministic. |
| How is video encoded? | ffmpeg from a frame sequence; browser recording | ffmpeg from frames is reproducible. |
| Language of the engine | Node (matches graphics-styles' ES-module figure engines); Python (matches the font tools) | Leaning Node; Python only for font building. |
| Final look | Open | Depends on the video approach; revisit when a first scene exists. |

## How to record a decision

Move the row to "Fixed" with the date and a one-line reason. If it changes the repository structure, update `CONTENTS.md` in the same commit.
