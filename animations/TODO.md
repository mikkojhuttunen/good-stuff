# Animation to-do

Focus areas, in this order of attention: **optics, laser physics, solid-state physics, statistical physics, nuclear physics, music.**
The [high-school series](../themes/high-school-physics/ideas/) runs alongside these topics. Throws (videos 2 to 4) and the ramp (video 6 and the rolling can with a liquid) are built; all 96 scenes have click-through slides in English and Finnish. Forces and motion (video 5) is built, with a Finnish Beamer deck.

## Gate: test the framework with a few demos first

Why: the engine, the physics modules and the scenes were written quickly and tested with unit tests, but a lecturer has not yet used them. If the framework turns out to work and the animations look like the course figures, adding the next hundred clips is routine. If it does not, every added clip repeats the same flaw. So the next step is a small, deliberate demo round, then a decision, and only then scaling up.

What a demo round has to show:

1. **Pipeline end to end.** Frames to PDF, PNG, WebM (alpha) and MP4 with `render.sh`, on a clean machine. Status: `lens-focusing` focus clip rendered to a 1920 x 1080 H.264 file of 84 frames in about 7 s (2026-12-12). The `hg-compare` clip (white `bench` palette, 25 fps, 8 s) rendered to MP4 in about 19 s, 160 kB, Kolumbus text intact (2026-12-12). The rest of the clips, WebM with alpha and the PDF frames are not yet tried.
2. **Look.** Do the clips look like the courses' figures (Kolumbus text, line weights, colours, AAAS Teen palette, the `bench` white style)? The owner judges this by viewing real renders, not frames in a test.
3. **Use in a talk.** One clip in a beamer deck with `animate`, one as an OBS overlay with transparent background, one MP4 in pdfpc. Does text stay legible at projector size; is the speed rule (about 650 px/s) comfortable?
4. **Consistency.** Same title position, same label size, same palette roles, same pace across scenes from different areas. A viewer should see one family.
5. **Cost.** Time to write a scene (hours), time to render, size of the output, reproducibility (catalog record rebuilds the same file).
6. **Generality.** The same engine must carry non-optics topics (statistical, nuclear, solid state) without special cases. That is why the demo round includes three small scenes from areas that have none yet.

Demo set (about nine clips, a day or two of work):

| Area | Demo | Status |
|---|---|---|
| Optics | `lens-focusing` (focus, aberration, HG modes, beamsplitter), `interference` (Michelson, fringes), `diffraction` (single and double slit, Fraunhofer), `grating` (N slits, envelope × interference), `rect-aperture` (2D rectangular opening), `airy` (circular aperture, Rayleigh limit) | built, needs the checks above · EN/FI slides |
| Laser physics | `gaussian-beam` (propagation, focus, cavity), `laser-threshold`, `laser-modes` | built, needs the checks above · EN/FI slides |
| Music | `string-modes` (harmonics) | built, needs the checks above · EN/FI slides |
| Music | `timbre` (harmonics one by one; sawtooth, square, triangle) | built, clips `build`, `shapes` in English and Finnish · EN/FI slides (timbre) |
| Music | `beats` (two close tones; just against equal temperament) | built, clips `beat`, `intervals` in English and Finnish · EN/FI slides (beats) |
| Music | `pipes` (open pipe 1, 2, 3 × f1; closed pipe 1, 3, 5 × f1) | built, clips `open`, `closed`, `pressure` in English and Finnish · EN/FI slides (pipes) |
| High-school physics | `collisions` (elastic and perfectly inelastic, both mass orders) | built, clips `compare`, `mass2`, `mass10`, `mass100` in English and Finnish · EN/FI slides |
| High-school physics | `throws` (straight up, dropped against sideways, 30° and 60° launches, 45° farthest) | built, clips `up`, `sideways`, `angle`, `maxrange` in English and Finnish · EN/FI slides |
| High-school physics | `forces-and-motion` (push, forces, mass, friction, action and reaction, stopping distance, air drag) | built, seven clips in English and Finnish, character placeholders, Beamer deck · EN/FI slides |
| High-school physics | `ramp` (blocks sliding down three paths with energy bars; cans with a thin and a thick liquid rolling down a slope) | built, clips `blocks`, `liquid` in English and Finnish · EN/FI slides (ramp) |
| High-school physics | `water-waves` (gravity waves, long-wave limit and tsunami) | built, clips `speed`, `limit`, `tsunami`, `volume`, `runup`, `orbits`, `ellipses`, `drift` in English and Finnish. · EN/FI slides |
| Solid state | `phonon-chain` (chain of N = 15 masses: modes, sequence, pluck, half-open, travelling transverse and longitudinal), `phonon-polarisations` (transverse and longitudinal modes, and both travelling in +k together), `phonon-diatomic` (acoustic and optical branches), `xray-diffraction` (Bragg, basis, structure factor), `ewald` (Ewald construction, powder patterns), `diamond` (diamond and zinc blende: the basis removes the 200 line), `laue` (Laue method and Laue pattern), `sparkle` (powder grains and snow glitter), `ice-halos` (halos and sundogs), `rainbow` (primary and secondary bow, Alexander's dark band, Airy supernumerary bows), `fogbow` (Mie scattering: rainbow to fogbow), `bow-polarisation` (Brewster angle and the polarised bow), `sky-polarisation` (polarised skylight), `multiple-scattering` (neutral points), `sky-colour` (blue sky, red sunset, blue hour), `earth-shadow` (Earth's shadow, Belt of Venus), `green-flash` (refraction, green flash), `phonon-2d` (2D square lattice: horizontal, vertical, oblique) | built, needs the checks above · EN/FI slides |
| Statistical physics | `random-walk`: diffusion of many seeded walkers, width grows as sqrt(t) | built (clips diffusion, histogram) · EN/FI slides |
| Nuclear physics | `decay`: many nuclei decaying at random with the exponential curve and the half-life; `radon-chain`: the Rn-222 chain with real half-lives (secular equilibrium, single-atom lifelines) | built (clips decay, chain; equilibrium, lifelines) · EN/FI slides |

Exit criteria for the gate: the owner has seen each demo rendered, has used at least one in a real talk or test deck, and has said in one sentence what to change in the look. Changes to the engine, the palettes or the layout go in first (`DECISIONS.md`), then scale up. Record the decision in `DECISIONS.md` under "Fixed".

## Finnish school curriculum

The map of topics and gaps is in [`../themes/curriculum-fi/`](../themes/curriculum-fi/). Biggest gaps: electricity (FY6; so far `capacitor`), magnetism (FY7; induction is drafted in `induction`, alternating voltage in `generator`), photons and spectra (FY8), and all of mathematics.

The drawing tools come first; their rules, status and order are in [`engine/demos/README.md`](engine/demos/README.md). Circuits, magnets, coils and the first mathematics pictures (`calculus`) are done.

## After the gate: topics by area

Each item is a scene (clips + tests + README) and, where needed, a physics module in `engine/physics/` with an analytic test. Ordered roughly by cost and by how often a course needs it.

### Optics (FYS-240)
- Done: ray tracing 1D/2D/3D, lenses, mirrors, beamsplitters, prisms, Gaussian beams, phase and interference, HG/LG rays.
- Done: diffraction by single and double slits (`diffraction` scene, `diffraction.mjs`).
- Done: N-slit grating with envelope × interference (`grating`), rectangular aperture in 2D (`rect-aperture`, image through `engine/png.mjs`).
- Done: semi-3D optical table with a Michelson interferometer and a tilting mirror (`optical-table`, `engine/table3d.mjs`). Next on the table: lens telescope, grating spectrometer, prism.
- Done: circular aperture, Airy pattern and the Rayleigh limit (`airy`, `besselJ1` in `diffraction.mjs`).
- Next: 2D arrays of apertures, grating resolving power and blaze, angular spectrum propagation, Fresnel diffraction, thin films and etalons, polarisation with Jones matrices (waveplates, polarisers), imaging with two lenses (4f, microscope), fibre modes and total internal reflection, dispersion and chromatic aberration scenes.
- Modules: `diffraction.mjs` (exists), `jones.mjs`, aspheric and GRIN surfaces for the tracer.

### Laser physics (FYS-501)
- Done: cavity stability and mode, threshold and modes scenes.
- Next: rate equations (three- and four-level, gain saturation, relaxation oscillations), Q-switching, mode locking (Fourier synthesis of a pulse train), spatial hole burning and gain competition, longitudinal and transverse modes of a cavity (HG/LG patterns), Fabry-Perot and linewidth.
- Modules: `decay.mjs` (rate equations), uses `fourier.mjs` and `gaussian.mjs`.

### Solid-state physics (FYS-310)
- Done: X-ray diffraction in 2D: Bragg planes, the basis and the structure factor (`xray-diffraction`, `xray.mjs`).
- Done: ice halos and sundogs (`ice-halos`, `engine/physics/optics/halo.mjs`).
- Done: the rainbow, one drop, the sky and the sun elevation, Airy supernumerary bows and colours against drop size (`rainbow`, `engine/physics/optics/raindrop.mjs`).
- Done: exact Mie scattering by water drops, the fogbow and the glory (`fogbow`, `engine/physics/optics/mie.mjs`).
- Done: the polarisation of the rainbow, Fresnel s and p, Brewster angle, a rotating filter (`bow-polarisation`, `polarisedWeight` in `raindrop.mjs`, `polarised` in `mie.mjs`).
- Done: the polarisation of the blue sky, Rayleigh dipole scattering, the sky pattern and a rotating filter (`sky-polarisation`, `engine/physics/optics/rayleigh.mjs`).
- Done: multiple scattering in the sky, the polarised Monte Carlo and the neutral points (`multiple-scattering`, `engine/physics/optics/multiscatter.mjs`).
- Done: the colour of the sky and the sunset, single scattering in a spherical atmosphere with haze and ozone, CIE colour (`sky-colour`, `engine/physics/optics/skycolour.mjs`).
- Done: the lunar eclipse and the red Moon (`lunar-eclipse`, `eclipse.mjs`).
- Done: the solar eclipse: shadow geometry, Baily's beads, the diamond ring, the corona, the path of totality (`solar-eclipse`, `solar-eclipse.mjs`). Shadow bands not modelled.
- Done: crepuscular and anticrepuscular rays (`crepuscular-rays`, `crepuscular.mjs`).
- Done: mirages: the road mirage, ducting and the Novaya Zemlya effect (`mirage`, `mirage.mjs`).
- Done: the pink lower border of the aurora, N₂ first positive (`aurora-border`, `n2bands.mjs`).
- Done: airglow and the night sky (`airglow`, `airglow.mjs`).
- Done: the green flash with a mirage (`mirage-flash`, `flash.mjs`).
- Done: the twilight sky and white nights (`twilight-sky`, `twilight.mjs`).
- Done: noctilucent clouds (`noctilucent`, `nlc.mjs`).
- Done: the northern lights, from the sun to the atoms (`aurora-particles`, `aurora-atoms`, `magnetosphere.mjs`, `aurora.mjs`).
- Done: refraction at the horizon and the green flash (`green-flash`, `refraction.mjs`).
- Done: the Earth's shadow and the Belt of Venus, 3D single scattering and the shadow height (`earth-shadow`, `skySpectrum3` and `shadowHeight` in `skycolour.mjs`).
- Done: why powders and snow fields sparkle (`sparkle`, `specular` and `braggWeight` in `xray.mjs`).
- Done: Laue method, construction with a white beam and the transmission pattern (`laue`, `laueK` and `laueSpots` in `xray.mjs`).
- Done: diamond and zinc-blende X-ray diffraction (`diamond`, shared cell drawing in `engine/crystal.mjs`).
- Done: Ewald construction with a rotating crystal and cubic powder patterns (`ewald`, 3D structure factors in `xray.mjs`).
- Next: crystal lattices and unit cells, reciprocal lattice and Brillouin zone, Laue method, diamond and zinc-blende, phonons (1D chain dispersion, acoustic and optical branches, normal modes), electrons in a periodic potential (Kronig-Penney, tight binding, band gaps), Fermi-Dirac occupation and density of states, Bloch waves.
- Modules: `lattice.mjs` (exists: chain and diatomic phonons), `bands.mjs`; `ode.chain` also gives phonon modes.

### Statistical physics
- Next: random walk and diffusion, Maxwell-Boltzmann gas in a box (collisions from `mechanics.collide1d`), Boltzmann distribution, entropy and the approach to equilibrium, Ising model (Metropolis, seeded), central limit theorem, two-level systems and heat capacity.
- Modules: `stochastic.mjs` (seeded sampling, `rng` from `core.mjs`), `ising.mjs`, `gas.mjs`. Every stochastic scene is seeded so renders repeat.

### Nuclear physics
- Done: radioactive decay (`decay`) and the radon chain with secular equilibrium (`radon-chain`).
- Next: binding energy per nucleon (semi-empirical mass formula, no data tables to avoid licence questions), alpha decay as tunnelling, Rutherford scattering (uses `mechanics.simulate`), nuclear shell model levels, fission and chain reaction (branching process), detector counting statistics (Poisson).
- Modules: `decay.mjs` (shared with lasers), `scattering.mjs`, `nuclear.mjs` (formulas only).

### Music
- Done: string modes.
- Done: harmonics and timbre (`timbre`), beats and just against equal temperament (`beats`), open and closed pipes (`pipes`); physics in `music.mjs`.
- Next: harmonic series and timbre (Fourier synthesis of a note from its harmonics, `fourier.mjs`), beats and interference of two tones, tuning systems (just intonation against equal temperament, ratios and cents), resonance in tubes and strings (open and closed pipes), the guitar and the violin string (plucked and bowed, `pluckedModes`), spectrum of a note (`spectrum`), room acoustics as rays (reuses the ray tracer), Chladni patterns.
- Modules: `tuning.mjs`, `tubes.mjs`. Optional audio: a WAV written from the same additive synthesis so the sound matches the picture (audio files follow the same release-not-repo rule as video).

## Cross-cutting

- Done: subscript digits, signs and letters in the Kolumbus fonts (`mkSubscripts.py`, kit updated); the `beats` words use them. Other scenes can write `f₁`, `H₂O` the same way.
- A shared title and caption layout helper so all scenes line up (part of the gate's consistency check).
- Catalog records for the first published renders (`catalog/`), with the spec hash and the render command.
- Course folders for statistical physics, nuclear physics and music under `courses/` when the first idea notes exist (not created yet; ask first).
- Instructable: how to write a new scene from a physics module in an afternoon, once the gate is passed.
- Physics module backlog that is not tied to a focus area: `celestial.mjs`, `field.mjs` (Poisson), `curves.mjs` (easing), mechanics constraints. Take them when a scene needs them.
