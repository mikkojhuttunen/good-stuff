# Animations

General area for animations that are not tied to one course, and for the shared machinery that all course animations will use.

| Folder | What goes here |
|---|---|
| `scenes/` | One folder per scene. Scenes: `string-modes` (vibrating string), `laser-threshold` (how lasing starts, with a live applet), `laser-modes` (standing vs travelling waves, hole burning, mode locking), `lens-focusing` (traced rays: focus, aberration, Hermite-Gaussian modes through a lens, beamsplitter), `gaussian-beam` (propagation, focusing, cavity stability), `interference` (Michelson, fringes from the ray tracer's phase), `phonon-chain` (N = 15 mass chain: fixed, half-open and travelling modes, dispersion), `phonon-polarisations` (transverse and longitudinal modes, standing and travelling in +k, together), `phonon-diatomic` (acoustic and optical branches, travelling +k waves), `phonon-2d` (plane phonons in a 2D square lattice: along x, along y, oblique), `diffraction` (single and double slit, Fraunhofer), `grating` (N slits, envelope × interference), `rect-aperture` (2D rectangular opening), `airy` (circular aperture, Rayleigh limit), `xray-diffraction` (Bragg planes, basis and structure factor), `ewald` (Ewald construction, rotating crystal, cubic powder patterns), `diamond` (fcc with a two-atom basis: diamond and zinc blende, the missing 200 line), `laue` (Laue method: white beam, one Ewald circle per wavelength, transmission Laue pattern), `sparkle` (why a powder or snow field glitters: only grains at the right orientation reflect), `ice-halos` (22° halo, 46° halo and sundogs from hexagonal ice crystals), `rainbow` (primary and secondary rainbow from a water drop: Descartes' minimum deviation, the sky seen from the ground, the bow sinking as the sun climbs, Airy theory with supernumerary bows, bow colours against drop size), `fogbow` (exact Lorenz-Mie scattering by water drops: Mie against Airy, from rainbow to fogbow, the whole scattering pattern with the glory), `bow-polarisation` (why the rainbow is polarised: Brewster angle in the back reflection, exact degree of polarisation, a rotating polarising filter), `sky-polarisation` (Rayleigh scattering: the polarisation pattern of the blue sky, the 90° band over the zenith, a rotating filter on the sky), `multiple-scattering` (a polarised Monte Carlo of the sky: the orders of scattering, the weaker polarisation and the neutral points of Arago, Babinet and Brewster), `sky-colour` (why the sky is blue and the sunset red: λ⁻⁴ scattering, a spherical atmosphere with haze and ozone, the blue hour), `green-flash` (atmospheric refraction, the flattened setting sun, dispersion and the green flash), `aurora-particles` (solar wind, the magnetosphere, particles guided to the poles, the auroral oval), `aurora-atoms` (level diagrams of O and N₂, the colour layers by height, quenching), `lunar-eclipse` (umbra and penumbra, the bent and reddened light of the red Moon), `solar-eclipse` (the Moon's shadow, Baily's beads, the diamond ring, the corona, the path of totality), `crepuscular-rays` (sunbeams in perspective, the antisolar point, forward scattering in haze), `mirage` (ray-traced road mirage, ducting in an inversion, the Novaya Zemlya Sun), `aurora-border` (the pink lower border: N₂ first positive bands, quenching), `airglow` (the emission layers, the Van Rhijn effect, what the eye and a camera see), `mirage-flash` (the green flash with a temperature inversion: per-wavelength ray maps, rim height and duration), `twilight-sky` (the whole sky in twilight, how fast it darkens, white nights by latitude), `noctilucent` (ice clouds at 83 km: geometry, colour, season), `earth-shadow` (the Earth's shadow and the Belt of Venus in the twilight sky: 3D single scattering, the shadow height, the rising edge), `random-walk` (diffusion, Gaussian spreading), `decay` (random nuclei, exponential law, Bateman chain), `radon-chain` (Rn-222 chain with real half-lives: secular equilibrium on a log time axis, twelve single-atom lifelines), [`collisions`](scenes/collisions/) (elastic and perfectly inelastic collisions with mass ratios 1, 2, 10 and 100, first in the [high-school series](../themes/high-school-physics/ideas/)), [`water-waves`](scenes/water-waves/) (phase speed, long-wave approximation, tsunami generation, shoaling, excess volume, beach flooding, particle orbits and Stokes drift), [`throws`](scenes/throws/) (throw straight up, dropped against thrown sideways, launch angles 30° and 60° with the same range, the 45° farthest throw; high-school series), [`ramp`](scenes/ramp/) (energy on a ramp: blocks on three paths; rolling cans with a thin and a thick liquid, with a lump-in-a-drum model in `engine/physics/rolling.mjs`), [`timbre`](scenes/timbre/) (a note built one harmonic at a time; sawtooth, square, triangle at one pitch), [`beats`](scenes/beats/) (two close tones; the piano scale against pure ratios in cents), [`pipes`](scenes/pipes/) (standing air waves in an open pipe and a pipe closed at one end, with a pressure clip; physics of music, `engine/physics/music.mjs`). |
| `engine/` | Shared code: `core.mjs` (palettes, glowing-wire drawing, kit-font text), `export-frames.mjs`, `build-player.mjs`, `line-styles.mjs` (hand-drawn line styles), `crystal.mjs` (cubic-cell drawing: projection, edges, atoms, bonds) and `physics/` (pure wave and ODE modules, planned list in its README) and `render.sh` (frames to PDF, PNG, WebM, MP4, with kit fonts only), `contact-sheet.sh` (frames to one picture for checking), `atoms.mjs` (course atoms and springs), `plot.mjs` (graphs; axes and ticks go through the line style `axisStyle`, default `plain`), `png.mjs` (tiny PNG encoder for computed images embedded in a scene). Mechanics drawing modules (course look): `vectors.mjs` (TikZ `vector` stealth arrows, dotted guides), `arrows.mjs` (arrows with a pluggable tip, bent shafts, both ends; hand-drawn tips come from a look module via `--set arrowTip=...`), `surfaces.mjs` (hatched ground and slopes, the TikZ `interface` style), `bodies.mjs` (shaded blocks, cans with a pool), `bars.mjs` (stacked energy bars), `trace.mjs` (any curve in the kit's hand-drawn line styles, option `line`). One look switch for polishing: `export-frames.mjs --look <module.mjs> --set axisStyle=marker,line=pencil` loads a look module that registers extra line styles (the private `graphics-styles/animation-look/marker-axes.mjs` registers `marker`, the hand-drawn axis of the hsqrt look). Key-frame slides: a scene exporting `keyCount` (clips with `keys`, see `scenes/throws/`) runs `export-frames.mjs --steps`, and `render.sh <dir> deck` joins the frames into one multi-page PDF for click-through teaching. `scene-kit.mjs` builds a scene from clip modules (`makeScene`): see `scenes/_template-modular/`. Provisional, see `DECISIONS.md`. |
| `instructables/` | Short how-to guides: making, rendering and publishing an animation. |
| `catalog/` | One JSON record per published render: id, spec hash, kit and engine versions, render command, release URL, sha256. |

**Visual style guide:** [`STYLE-GUIDE.md`](STYLE-GUIDE.md) (the approved look, in numbers). New scene: copy `scenes/_template-modular/` (a scene made of clip modules, words and the shared drawing modules; `throws` and `ramp` are built this way) or the older single-file `scenes/_template/`. Check a render with `engine/contact-sheet.sh`.

**Visual style rule:** strongly favour the drawing styles of the courses and of the scenes already built; reuse an engine helper (`atoms.mjs`, `plot.mjs`, `optics/`, `core.mjs`) before writing any new drawing code. The full rule and order of preference are in the [root README](../README.md#visual-style-reuse-before-you-invent).

**When a demo or animation is done, update the records** (scene README, `CONTENTS.md`, this file, `TODO.md`, idea-note status, `catalog/`, rights register): the checklist is in the [root README](../README.md#after-you-make-a-demo-or-animation-update-the-records).

Palettes: `nightlab`, `chalkboard`, `paper`, `slide`, and `bench` (white background, red rays, light-blue lenses with darker edges; use `--palette bench --style plain`).

Fonts and style files come from [`../kit/`](../kit/) and are never copied into scenes. Rendered video is never committed; see [`../PUBLISHING-RULES.md`](../PUBLISHING-RULES.md).

What to do next, and the demo round that comes first: [`TODO.md`](TODO.md).

Open design questions and the options considered: [`DECISIONS.md`](DECISIONS.md).

## Click-through slides

Every clip in all 49 scenes supports English and Finnish slides. The 161
decks contain 658 moments in each language. See each scene README for
the timeline. Modular clips use model seconds from release. Older scenes
use preset seconds and `withSteps` in `engine/core.mjs`, which keeps their
video rendering intact and reserves a caption row on slides.
From the repository root, use a fresh directory per scene and language.

```sh
scene=ramp
lang=fi
out=/tmp/lecture/$scene/$lang
src=animations/scenes/$scene/$scene.mjs
if [ "$scene" = string-modes ]; then src=animations/scenes/string-modes/src/string-modes.mjs; fi
node animations/engine/export-frames.mjs "$src" --steps --lang "$lang" --palette bench --style plain --out "$out"
for dir in "$out"/*-steps-plain-bench; do
  animations/engine/render.sh "$dir" png deck
done
```

Each PDF sits beside its frame directory. For the Beamer overlays run
`render.sh "$dir" pdf` as well. See [the layout audit](AUDIT.md).

For slower video exports add `--speed 0.5` to double the duration at the
same frame rate. Values above zero through 1 are supported. The default
keeps the original timing and the 650 px/s guideline. This applies to
the entire video timeline, including holds and fades. Steps ignore it.
Use a fresh output directory for each speed. The existing scene parameter
`--set speed=...` still controls the light front in optical scenes.
