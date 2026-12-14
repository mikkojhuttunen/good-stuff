# Animations

General area for animations that are not tied to one course, and for the shared machinery that all course animations will use.

| Folder | What goes here |
|---|---|
| `scenes/` | One folder per scene. Scenes: `string-modes` (vibrating string), `laser-threshold` (how lasing starts, with a live applet), `laser-modes` (standing vs travelling waves, hole burning, mode locking), `lens-focusing` (traced rays: focus, aberration, Hermite-Gaussian modes through a lens, beamsplitter), `gaussian-beam` (propagation, focusing, cavity stability), `interference` (Michelson, fringes from the ray tracer's phase), `phonon-chain` (N = 15 mass chain: fixed, half-open and travelling modes, dispersion), `phonon-polarisations` (transverse and longitudinal modes, standing and travelling in +k, together), `phonon-diatomic` (acoustic and optical branches, travelling +k waves), `phonon-2d` (plane phonons in a 2D square lattice: along x, along y, oblique), `diffraction` (single and double slit, Fraunhofer), `grating` (N slits, envelope × interference), `rect-aperture` (2D rectangular opening), `airy` (circular aperture, Rayleigh limit), `xray-diffraction` (Bragg planes, basis and structure factor), `ewald` (Ewald construction, rotating crystal, cubic powder patterns), `diamond` (fcc with a two-atom basis: diamond and zinc blende, the missing 200 line), `laue` (Laue method: white beam, one Ewald circle per wavelength, transmission Laue pattern), `sparkle` (why a powder or snow field glitters: only grains at the right orientation reflect), `random-walk` (diffusion, Gaussian spreading), `decay` (random nuclei, exponential law, Bateman chain), `radon-chain` (Rn-222 chain with real half-lives: secular equilibrium on a log time axis, twelve single-atom lifelines), [`collisions`](scenes/collisions/) (elastic and perfectly inelastic collisions with mass ratios 1, 2, 10 and 100, first in the [high-school series](../themes/high-school-physics/ideas/)), [`water-waves`](scenes/water-waves/) (phase speed, long-wave approximation, tsunami generation, shoaling, excess volume, beach flooding, particle orbits and Stokes drift). |
| `engine/` | Shared code: `core.mjs` (palettes, glowing-wire drawing, kit-font text), `export-frames.mjs`, `build-player.mjs`, `line-styles.mjs` (hand-drawn line styles), `crystal.mjs` (cubic-cell drawing: projection, edges, atoms, bonds) and `physics/` (pure wave and ODE modules, planned list in its README) and `render.sh` (frames to PDF, PNG, WebM, MP4, with kit fonts only), `contact-sheet.sh` (frames to one picture for checking), `atoms.mjs` (course atoms and springs), `plot.mjs` (graphs), `png.mjs` (tiny PNG encoder for computed images embedded in a scene). Provisional, see `DECISIONS.md`. |
| `instructables/` | Short how-to guides: making, rendering and publishing an animation. |
| `catalog/` | One JSON record per published render: id, spec hash, kit and engine versions, render command, release URL, sha256. |

**Visual style guide:** [`STYLE-GUIDE.md`](STYLE-GUIDE.md) (the approved look, in numbers). New scene: copy `scenes/_template/`. Check a render with `engine/contact-sheet.sh`.

**Visual style rule:** strongly favour the drawing styles of the courses and of the scenes already built; reuse an engine helper (`atoms.mjs`, `plot.mjs`, `optics/`, `core.mjs`) before writing any new drawing code. The full rule and order of preference are in the [root README](../README.md#visual-style-reuse-before-you-invent).

**When a demo or animation is done, update the records** (scene README, `CONTENTS.md`, this file, `TODO.md`, idea-note status, `catalog/`, rights register): the checklist is in the [root README](../README.md#after-you-make-a-demo-or-animation-update-the-records).

Palettes: `nightlab`, `chalkboard`, `paper`, `slide`, and `bench` (white background, red rays, light-blue lenses with darker edges; use `--palette bench --style plain`).

Fonts and style files come from [`../kit/`](../kit/) and are never copied into scenes. Rendered video is never committed; see [`../PUBLISHING-RULES.md`](../PUBLISHING-RULES.md).

What to do next, and the demo round that comes first: [`TODO.md`](TODO.md).

Open design questions and the options considered: [`DECISIONS.md`](DECISIONS.md).
