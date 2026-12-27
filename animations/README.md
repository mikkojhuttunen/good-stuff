# Animations

General area for animations that are not tied to one course, and for the shared machinery that all course animations will use.

| Folder | What goes here |
|---|---|
| `scenes/` | One folder per scene. Scenes: `quarks` (what matter is made of, beta decay, the standard model, FY8), `quantum-dot` (why a small dot glows blue, orbitals from single finds, FY8), `fusion` (why the Sun shines, FY8), `forces-and-motion` (what happens when the push ends: Newton's laws, friction, stopping distance, air drag; with a character column and a Beamer deck), `home-circuits` (fuse, electrical safety, LED and charger), `superposition` (waves that meet: pulses, reflection, two sources, noise cancelling, a coated lens), `levers` (moment and balance, tipping, the forearm, a pile of books), `copper-pipe` (a magnet falling in a copper pipe, eddy brakes), `magnetism` (compasses, wires, coils, iron, electric motor), `expanding-space` (stretching light, age of the universe, background radiation), `solar-cell` (electricity from light, inverter, a roof in Helsinki), `heat-plant` (why heat does not turn whole into electricity, district heat, heat pumps and stores), `alpha-beta-gamma` (what stops radiation, smoke detector, X-rays and radon), `ball-board` (the binomial distribution from falling balls), `decay-chance` (chance in decay and in counting), `hot-light` (radiation of hot bodies, from iron to stars), `fibre-optics` (refraction, total reflection and the optical fibre), `transformer` (how it works and why electricity is sent at high voltage), `dot-product` (length times shadow), `work-and-flux` (work of a slanted force, flux through a loop), `logarithm` (equal factors as equal steps), `decibels` (why sound is measured on a logarithmic scale), `spring-energy` (a weight on a spring: graph, force, energy and period), `lamp-circuits` (lamps in series and in parallel, for two levels), `capacitor-energy` (the energy of a capacitor as an area), `photoelectric` (which light frees electrons from a metal), `nuclear-plant` (fission, chain reaction and a nuclear power plant), `reactive-power` (reactive power, three phases and the balance at 50 Hz), `water-wind` (falling water and moving air as power plants), `power-grid` (a plant on the grid: phase, frequency and Finnish figures), `dark-matter` (speeds in a galaxy and the mass they need), `orbits` (circular motion, satellites and Kepler), `tipping` (Venus, feedback and tipping points), `greenhouse` (why the Earth is not a ball of ice), `hydrogen` (photons, levels and line spectra), `two-hobs` (hot plate against induction), `cross-product` (area, direction, volume), `charged-particle` (circle, velocity selector, spiral, cyclotron), `electric-car` (range, winter, charging times, speed), `battery` (lithium-ion cell, inner resistance, charging, packs), `electric-field` (charges, field lines, plates, potential as height), `string-modes` (vibrating string), `laser-threshold` (how lasing starts, with a live applet), `laser-modes` (standing vs travelling waves, hole burning, mode locking), `lens-focusing` (traced rays: focus, aberration, Hermite-Gaussian modes through a lens, beamsplitter), `gaussian-beam` (propagation, focusing, cavity stability), `exponential` (equal factors, the number e, approach to a limit), `capacitor` (charging and discharging through a resistor, time constant, leak, switched source), `generator` (a turning loop: flux as a cosine, alternating voltage, speed, effective value, coasting, curved poles), `induction` (a magnet and a coil: the voltage is the slope of the flux, one turn and 300 turns, two speeds, Lenz's law, long coils where the simple formula fails), `calculus` (derivative, integral, partial derivative and sine: the mathematics halves of paired videos), `optical-table` (a Michelson interferometer and a tilting mirror on a semi-3D optical table), `interference` (Michelson, fringes from the ray tracer's phase), `phonon-chain` (N = 15 mass chain: fixed, half-open and travelling modes, dispersion), `phonon-polarisations` (transverse and longitudinal modes, standing and travelling in +k, together), `phonon-diatomic` (acoustic and optical branches, travelling +k waves), `phonon-2d` (plane phonons in a 2D square lattice: along x, along y, oblique), `diffraction` (single and double slit, Fraunhofer), `grating` (N slits, envelope × interference), `rect-aperture` (2D rectangular opening), `airy` (circular aperture, Rayleigh limit), `xray-diffraction` (Bragg planes, basis and structure factor), `ewald` (Ewald construction, rotating crystal, cubic powder patterns), `diamond` (fcc with a two-atom basis: diamond and zinc blende, the missing 200 line), `laue` (Laue method: white beam, one Ewald circle per wavelength, transmission Laue pattern), `sparkle` (why a powder or snow field glitters: only grains at the right orientation reflect), `ice-halos` (22° halo, 46° halo and sundogs from hexagonal ice crystals), `rainbow` (primary and secondary rainbow from a water drop: Descartes' minimum deviation, the sky seen from the ground, the bow sinking as the sun climbs, Airy theory with supernumerary bows, bow colours against drop size), `fogbow` (exact Lorenz-Mie scattering by water drops: Mie against Airy, from rainbow to fogbow, the whole scattering pattern with the glory), `bow-polarisation` (why the rainbow is polarised: Brewster angle in the back reflection, exact degree of polarisation, a rotating polarising filter), `sky-polarisation` (Rayleigh scattering: the polarisation pattern of the blue sky, the 90° band over the zenith, a rotating filter on the sky), `multiple-scattering` (a polarised Monte Carlo of the sky: the orders of scattering, the weaker polarisation and the neutral points of Arago, Babinet and Brewster), `sky-colour` (why the sky is blue and the sunset red: λ⁻⁴ scattering, a spherical atmosphere with haze and ozone, the blue hour), `green-flash` (atmospheric refraction, the flattened setting sun, dispersion and the green flash), `aurora-particles` (solar wind, the magnetosphere, particles guided to the poles, the auroral oval), `aurora-atoms` (level diagrams of O and N₂, the colour layers by height, quenching), `lunar-eclipse` (umbra and penumbra, the bent and reddened light of the red Moon), `solar-eclipse` (the Moon's shadow, Baily's beads, the diamond ring, the corona, the path of totality), `crepuscular-rays` (sunbeams in perspective, the antisolar point, forward scattering in haze), `mirage` (ray-traced road mirage, ducting in an inversion, the Novaya Zemlya Sun), `aurora-border` (the pink lower border: N₂ first positive bands, quenching), `airglow` (the emission layers, the Van Rhijn effect, what the eye and a camera see), `mirage-flash` (the green flash with a temperature inversion: per-wavelength ray maps, rim height and duration), `twilight-sky` (the whole sky in twilight, how fast it darkens, white nights by latitude), `noctilucent` (ice clouds at 83 km: geometry, colour, season), `earth-shadow` (the Earth's shadow and the Belt of Venus in the twilight sky: 3D single scattering, the shadow height, the rising edge), `random-walk` (diffusion, Gaussian spreading), `decay` (random nuclei, exponential law, Bateman chain), `radon-chain` (Rn-222 chain with real half-lives: secular equilibrium on a log time axis, twelve single-atom lifelines), [`collisions`](scenes/collisions/) (elastic and perfectly inelastic collisions with mass ratios 1, 2, 10 and 100, first in the [high-school series](../themes/high-school-physics/ideas/)), [`water-waves`](scenes/water-waves/) (phase speed, long-wave approximation, tsunami generation, shoaling, excess volume, beach flooding, particle orbits and Stokes drift), [`throws`](scenes/throws/) (throw straight up, dropped against thrown sideways, launch angles 30° and 60° with the same range, the 45° farthest throw; high-school series), [`ramp`](scenes/ramp/) (energy on a ramp: blocks on three paths; rolling cans with a thin and a thick liquid, with a lump-in-a-drum model in `engine/physics/rolling.mjs`), [`timbre`](scenes/timbre/) (a note built one harmonic at a time; sawtooth, square, triangle at one pitch), [`beats`](scenes/beats/) (two close tones; the piano scale against pure ratios in cents), [`pipes`](scenes/pipes/) (standing air waves in an open pipe and a pipe closed at one end, with a pressure clip; physics of music, `engine/physics/music.mjs`). |
| `engine/` | Shared code: `core.mjs` (palettes, glowing-wire drawing, kit-font text), `export-frames.mjs`, `build-player.mjs`, `line-styles.mjs` (hand-drawn line styles), `crystal.mjs` (cubic-cell drawing: projection, edges, atoms, bonds) and `physics/` (pure wave and ODE modules, planned list in its README) and `render.sh` (frames to PDF, PNG, WebM, MP4, with kit fonts only), `contact-sheet.sh` (frames to one picture for checking), `circuit.mjs` (electric circuits as symbols or pictures, solved from the same description), `pair.mjs` (two graphs with one time axis, labels with raised parts), `board.mjs` (mathematics: tangents, rectangles, areas, unit circle, surfaces with cuts), `magnets.mjs` (magnets, compasses, field lines, coils in depth, turning loop, transformer, eddy currents), `demos/` (rules and to-do list for the drawing tools, with a demo of each), `table3d.mjs` (semi-3D optical table: camera, posts, laser, mirror, beamsplitter, screen, detector, traced beams), `atoms.mjs` (course atoms and springs), `plot.mjs` (graphs; axes and ticks go through the line style `axisStyle`, default `plain`), `png.mjs` (tiny PNG encoder for computed images embedded in a scene). Mechanics drawing modules (course look): `vectors.mjs` (TikZ `vector` stealth arrows, dotted guides), `arrows.mjs` (arrows with a pluggable tip, bent shafts, both ends; hand-drawn tips come from a look module via `--set arrowTip=...`), `surfaces.mjs` (hatched ground and slopes, the TikZ `interface` style), `bodies.mjs` (shaded blocks, cans with a pool), `bars.mjs` (stacked energy bars), `trace.mjs` (any curve in the kit's hand-drawn line styles, option `line`). One look switch for polishing: `export-frames.mjs --look <module.mjs> --set axisStyle=marker,line=pencil` loads a look module that registers extra line styles (the private `graphics-styles/animation-look/marker-axes.mjs` registers `marker`, the hand-drawn axis of the hsqrt look). Key-frame slides: a scene exporting `keyCount` (clips with `keys`, see `scenes/throws/`) runs `export-frames.mjs --steps`, and `render.sh <dir> deck` joins the frames into one multi-page PDF for click-through teaching. `scene-kit.mjs` builds a scene from clip modules (`makeScene`): see `scenes/_template-modular/`. Provisional, see `DECISIONS.md`. |
| `instructables/` | Short how-to guides: making, rendering and publishing an animation; [adding Stickman and Miniman](instructables/stickman-characters.md). |
| `placeholders/` | Frozen stick-figure stand-ins for slides and videos, replaced by real animations in a private build. |
| `catalog/` | One JSON record per published render: id, spec hash, kit and engine versions, render command, release URL, sha256. |

**Visual style guide:** [`STYLE-GUIDE.md`](STYLE-GUIDE.md) (the approved look, in numbers). New scene: copy `scenes/_template-modular/` (a scene made of clip modules, words and the shared drawing modules; `throws` and `ramp` are built this way) or the older single-file `scenes/_template/`. Check a render with `engine/contact-sheet.sh`.

**Visual style rule:** strongly favour the drawing styles of the courses and of the scenes already built; reuse an engine helper (`atoms.mjs`, `plot.mjs`, `optics/`, `core.mjs`) before writing any new drawing code. The full rule and order of preference are in the [root README](../README.md#visual-style-reuse-before-you-invent).

**When a demo or animation is done, update the records** (scene README, `CONTENTS.md`, this file, `TODO.md`, idea-note status, `catalog/`, rights register): the checklist is in the [root README](../README.md#after-you-make-a-demo-or-animation-update-the-records).

Palettes: `nightlab`, `chalkboard`, `paper`, `slide`, and `bench` (white background, red rays, light-blue lenses with darker edges; use `--palette bench --style plain`).

Fonts and style files come from [`../kit/`](../kit/) and are never copied into scenes. Rendered video is never committed; see [`../PUBLISHING-RULES.md`](../PUBLISHING-RULES.md).

What to do next, and the demo round that comes first: [`TODO.md`](TODO.md).

Open design questions and the options considered: [`DECISIONS.md`](DECISIONS.md).

## Click-through slides

Every clip in all 96 scenes supports English and Finnish slides. The 454
decks contain 2124 moments in each language. See each scene README for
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


### Deck index

Use the identifier in the first column as `scene` in the command above.
To select one deck, add `--clips` followed by its clip name. Page counts
are per language. The linked scene notes give the key times.

| Scene | Clips and pages |
|---|---|
| [airglow](scenes/airglow/README.md) | `layers` (4), `spectrum` (4), `vanrhijn` (4) |
| [airy](scenes/airy/README.md) | `aperture` (4), `resolution` (4) |
| [aurora-atoms](scenes/aurora-atoms/README.md) | `altitude` (4), `levels` (4), `quenching` (4) |
| [aurora-border](scenes/aurora-border/README.md) | `bands` (4), `border` (4), `survival` (4) |
| [aurora-particles](scenes/aurora-particles/README.md) | `oval` (4), `solar-wind` (4), `spiral` (4) |
| [beats](scenes/beats/README.md) | `beat` (4), `intervals` (4) |
| [bow-polarisation](scenes/bow-polarisation/README.md) | `degree` (4), `fresnel` (4), `polariser` (4) |
| [collisions](scenes/collisions/README.md) | `compare` (4), `mass10` (6), `mass100` (6), `mass2` (6) |
| [crepuscular-rays](scenes/crepuscular-rays/README.md) | `parallel` (4), `phase` (4), `sky` (4) |
| [decay](scenes/decay/README.md) | `chain` (4), `decay` (5) |
| [diamond](scenes/diamond/README.md) | `basis` (4), `compare` (4) |
| [diffraction](scenes/diffraction/README.md) | `double` (4), `single` (4) |
| [earth-shadow](scenes/earth-shadow/README.md) | `height` (4), `panorama` (4), `profile` (4) |
| [ewald](scenes/ewald/README.md) | `powder` (4), `rotation-centred` (4), `rotation` (4) |
| [fogbow](scenes/fogbow/README.md) | `colors` (4), `compare` (4), `phase` (4) |
| [gaussian-beam](scenes/gaussian-beam/README.md) | `cavity` (4), `focus` (4), `propagation` (4) |
| [grating](scenes/grating/README.md) | `envelope` (4), `slits` (4) |
| [green-flash](scenes/green-flash/README.md) | `dispersion` (4), `refraction` (4), `timeline` (4) |
| [ice-halos](scenes/ice-halos/README.md) | `halo` (4), `prism` (4), `sundogs` (4) |
| [interference](scenes/interference/README.md) | `fringes` (4), `michelson` (5) |
| [laser-modes](scenes/laser-modes/README.md) | `hole-burning` (4), `mode-locked` (4), `ring-no-holes` (4), `several-modes` (4), `standing-vs-travelling` (4) |
| [laser-threshold](scenes/laser-threshold/README.md) | `above-threshold-photons` (4), `above-threshold` (4), `at-threshold` (4), `below-threshold` (4), `cavity` (4), `curve` (4), `summary` (4) |
| [laue](scenes/laue/README.md) | `construction` (4), `film` (4) |
| [lens-focusing](scenes/lens-focusing/README.md) | `aberration` (4), `focus` (4), `hg-compare` (4), `hg0` (4), `hg1` (4), `hg2` (4), `splitter` (4) |
| [lunar-eclipse](scenes/lunar-eclipse/README.md) | `geometry` (4), `limb` (4), `moon` (4) |
| [mirage](scenes/mirage/README.md) | `duct` (4), `road` (4), `sunl` (4) |
| [mirage-flash](scenes/mirage-flash/README.md) | `map` (4), `setting` (4), `size` (4) |
| [multiple-scattering](scenes/multiple-scattering/README.md) | `orders` (4), `plane` (4), `sky` (4) |
| [noctilucent](scenes/noctilucent/README.md) | `geometry` (4), `season` (4), `sky` (4) |
| [phonon-2d](scenes/phonon-2d/README.md) | `horizontal` (4), `oblique` (4), `vertical` (4) |
| [phonon-chain](scenes/phonon-chain/README.md) | `halfopen` (4), `mode` (4), `pluck` (4), `sequence` (4), `travelling` (4), `travellingL` (4) |
| [phonon-diatomic](scenes/phonon-diatomic/README.md) | `branches` (4), `wave` (4) |
| [phonon-polarisations](scenes/phonon-polarisations/README.md) | `both` (4), `sequence` (4), `travelling` (4) |
| [pipes](scenes/pipes/README.md) | `closed` (4), `open` (4), `pressure` (4) |
| [radon-chain](scenes/radon-chain/README.md) | `equilibrium` (4), `lifelines` (4) |
| [rainbow](scenes/rainbow/README.md) | `airy` (4), `bow` (4), `colors` (4), `drop` (4), `drop2` (4), `sun` (4) |
| [ramp](scenes/ramp/README.md) | `blocks` (5), `liquid` (4) |
| [random-walk](scenes/random-walk/README.md) | `diffusion` (4), `histogram` (4) |
| [rect-aperture](scenes/rect-aperture/README.md) | `both` (4), `square` (4), `width` (4) |
| [sky-colour](scenes/sky-colour/README.md) | `lambda` (4), `sunset` (4), `twilight` (4) |
| [sky-polarisation](scenes/sky-polarisation/README.md) | `filter` (4), `rayleigh` (4), `sky` (4) |
| [solar-eclipse](scenes/solar-eclipse/README.md) | `contacts` (5), `geometry` (4), `path` (4) |
| [sparkle](scenes/sparkle/README.md) | `powder` (4), `snow` (4) |
| [string-modes](scenes/string-modes/README.md) | `fundamental` (4), `half-length` (4), `half-mode` (4), `harmonic2` (4), `harmonic3` (4), `harmonic4` (4), `harmonics` (4), `summary` (4) |
| [throws](scenes/throws/README.md) | `angle` (5), `maxrange` (5), `sideways` (5), `up` (5) |
| [timbre](scenes/timbre/README.md) | `build` (4), `shapes` (4) |
| [twilight-sky](scenes/twilight-sky/README.md) | `dome` (4), `fall` (4), `latitude` (4) |
| [water-waves](scenes/water-waves/README.md) | `drift` (4), `ellipses` (4), `limit` (4), `orbits` (4), `runup` (4), `speed` (4), `tsunami` (4), `volume` (4) |
| [xray-diffraction](scenes/xray-diffraction/README.md) | `bragg` (4), `move` (4), `weight` (4) |
