# Animations

General area for animations that are not tied to one course, and for the shared machinery that all course animations will use.

| Folder | What goes here |
|---|---|
| `scenes/` | One folder per scene. Scenes: `string-modes` (vibrating string), `laser-threshold` (how lasing starts, with a live applet), `laser-modes` (standing vs travelling waves, hole burning, mode locking), `lens-focusing` (traced rays: focus, aberration, Hermite-Gaussian modes through a lens, beamsplitter), `gaussian-beam` (propagation, focusing, cavity stability), `interference` (Michelson, fringes from the ray tracer's phase), `phonon-chain` (normal modes and dispersion of a mass chain), `phonon-polarisations` (transverse and longitudinal modes together), `random-walk` (diffusion, Gaussian spreading), `decay` (random nuclei, exponential law, Bateman chain). |
| `engine/` | Shared code: `core.mjs` (palettes, glowing-wire drawing, kit-font text), `export-frames.mjs`, `build-player.mjs`, `line-styles.mjs` (hand-drawn line styles) and `physics/` (pure wave and ODE modules, planned list in its README) and `render.sh` (frames to PDF, PNG, WebM, MP4, with kit fonts only). Provisional, see `DECISIONS.md`. |
| `instructables/` | Short how-to guides: making, rendering and publishing an animation. |
| `catalog/` | One JSON record per published render: id, spec hash, kit and engine versions, render command, release URL, sha256. |

Palettes: `nightlab`, `chalkboard`, `paper`, `slide`, and `bench` (white background, red rays, light-blue lenses with darker edges; use `--palette bench --style plain`).

Fonts and style files come from [`../kit/`](../kit/) and are never copied into scenes. Rendered video is never committed; see [`../PUBLISHING-RULES.md`](../PUBLISHING-RULES.md).

What to do next, and the demo round that comes first: [`TODO.md`](TODO.md).

Open design questions and the options considered: [`DECISIONS.md`](DECISIONS.md).
