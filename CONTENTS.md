# Contents and status

Kept by hand; update it when the structure changes. Status as of 2026-12-11.

## Map

```
README.md              entry point and how to use
CONTENTS.md            this file
LICENSE.md             which licence applies where
PUBLISHING-RULES.md    what may enter the public repository
LICENSES/              licence texts (MIT, CC BY 4.0)
rights/                REGISTER.json: the rights register
tools/                 check-public, sync-kit, tests
kit/                   vendored style kit (read-only, gated sync)
courses/
  _idea-template.md
  FYS-240-Optics/ideas/
  FYS-310-Solid-state-physics/ideas/
  FYS-501-Laser-physics/ideas/
themes/
  physics-of-music/ kinematics/ statistical-physics/ nuclear-physics/ waves-and-oscillations/   (each with ideas/)
animations/
  DECISIONS.md         open design decisions and options
  scenes/string-modes/ vibrating string
  scenes/laser-threshold/ how lasing starts (clips, live applet)
  scenes/laser-modes/  modes, hole burning, mode locking
  engine/              core.mjs, export-frames, build-player, line styles, render.sh
  engine/physics/      waves, ode, kinematics, mechanics, fourier, optics/ (tracer 1D-3D, parts, Gaussian beams); pure, tested; more planned in its README
  instructables/       making-an-animation, slides-and-obs, 3d-models-from-photos
  catalog/             records of published renders (spec hash, versions, URL)
.github/               CI that runs the checks; pull request checklist
FYS_1400_Optics.pdf    2021 upload, rights unrecorded (awaiting owner decision)
```

## Status

| Area | State |
|---|---|
| Publishing guard (`check-public`) | Working, tested. CI runs it on every push and pull request. |
| Gated sync (`sync-kit`) | Working, tested. **Currently blocks everything**: see below. |
| `kit/` | Main font: Kolumbus (5 files in `kit/fonts/kolumbus/`, cleared by graphics-styles record `fonts:kolumbus`, CC BY 4.0, 2026-12-11; relies on the owner's statement that it is self-made). Also hand-drawn fonts in `kit/fonts/doodle/` (14 files: Openhand, Openhand Deco, Doodle Hand R and O, with their OFL texts; record `docs:doodle-style-fonts`, OFL-1.1). AAAS Teen tokens synced (3 files in `kit/tokens/`: `aaas-teen.style.json`, `aaas-teen.css`, `aaas-teen-ui.css`), cleared by `aaas-teen:tokens` (2026-12-11, CC BY 4.0). `kit/aaas-teen/aaas-teen.js` (drawing helpers, MIT), `kit/primitives/shapes.mjs` (shape geometry, MIT), `kit/styles/nursery.style.json` (nursery picture-book style tokens, CC BY 4.0). No palettes yet. |
| `FYS_1400_Optics.pdf` | Left in place by owner decision (old version, to be deleted later). Stays `review-required`; `check-public --strict` fails on it until it is removed. |
| Course idea notes | Folders and template ready; no ideas yet. |
| Animation engine and first scene | `animations/engine/` (line styles, render script with kit-fonts-only fontconfig) and `animations/scenes/` with nine scenes: string-modes, laser-threshold, laser-modes, lens-focusing, gaussian-beam, interference (traced optics), phonon-chain, random-walk, decay; palette bench (white, red rays, light-blue lenses). Provisional (`animations/DECISIONS.md`). Needs Node 22, rsvg-convert and ffmpeg. The kit fonts have superscript digits and signs (U+2070 to U+207E), so scenes print real superscripts. |
| Instructables | Three guides written (making an animation, slides and OBS, 3D models from photos). Videos go to GitHub Releases with a catalog entry. |

## Extending the kit

1. Get the source cleared in graphics-styles (`rights/figure-rights.json`), at its current revision.
2. Add an entry to `kit/sync-map.json`.
3. Run `node tools/sync-kit.mjs --source ../graphics-styles`.

Not yet in the map, because graphics-styles has no rights record for them: the `aaas-teen/` style guide and preview, `palettes/`, the pen engines (hand-drawn lines), and all other styles. Whenever a cleared source changes in graphics-styles, its record must be renewed before the next sync, otherwise the sync blocks and removes it from `kit/`.
