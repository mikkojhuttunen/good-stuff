# Open decisions

The final video and animation styles are still being developed, and the way videos are produced will in turn shape how animations are specified. This file records what is decided, what is open, and the constraints any choice should respect, so the structure of the repository does not have to change when the approach does.

## Fixed (structure-level)

- Fonts, tokens and palettes come only from `kit/`, synced one way from graphics-styles through the rights gate.
- Scene specs, instructables and catalog entries are text and live in git. Rendered video does not (GitHub Releases).
- Every published render has a catalog record that is enough to rebuild it: spec hash, kit version (from `kit/MANIFEST.json`), engine version, render command.
- Output must work with the existing slide and video tools: a poster frame or frame sequence for beamer, and a video file for lectures.

## Open

| Question | Options considered | Notes |
|---|---|---|
| How is a scene described? | Pure function of time returning SVG; declarative timeline (YAML/JSON); an existing framework | A pure `frame(t)` fits the seeded, pure style of graphics-styles' engines and makes renders reproducible. |
| How are frames produced? | SVG to PNG with a headless browser; SVG to PNG with a rasteriser; browser canvas; native SVG animation (SMIL/CSS) | Browser rendering needs the fonts loaded from `kit/fonts` only, never system fonts, to be deterministic. |
| How is video encoded? | ffmpeg from a frame sequence; browser recording | ffmpeg from frames is reproducible. |
| Language of the engine | Node (matches graphics-styles' ES-module figure engines); Python (matches the font tools) | Leaning Node; Python only for font building. |
| Final look | Open | Depends on the video approach; revisit when a first scene exists. |

## How to record a decision

Move the row to "Fixed" with the date and a one-line reason. If it changes the repository structure, update `CONTENTS.md` in the same commit.
