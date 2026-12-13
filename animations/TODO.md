# Animation to-do

Focus areas, in this order of attention: **optics, laser physics, solid-state physics, statistical physics, nuclear physics, music.**
Everything else (celestial motion, general mechanics, rigid bodies) waits until a talk needs it.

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
| Optics | `lens-focusing` (focus, aberration, HG modes, beamsplitter), `interference` (Michelson, fringes) | built, needs the checks above |
| Laser physics | `gaussian-beam` (propagation, focus, cavity), `laser-threshold`, `laser-modes` | built, needs the checks above |
| Music | `string-modes` (harmonics) | built, needs the checks above |
| Solid state | `phonon-chain`: a chain of masses and springs, normal modes and the dispersion curve (uses `ode.chain`) | built (clips mode, sequence, pluck, halfopen, travelling; N = 15). Also built: `phonon-polarisations` (transverse and longitudinal) and `phonon-diatomic` (acoustic and optical branches) |. Next: one animation with transverse and longitudinal +k waves together (rows as in `phonon-polarisations`, built from the two `travelling` clips of `phonon-chain`). Also built: `phonon-2d` (2D square lattice, horizontal, vertical and oblique propagation)
| Solid state (mechanical) | `dislocation-glide`: yield of a perfect crystal, edge dislocation glide, vacancy and impurity options, load and release, point defects, comparisons (uses `physics/md2d.mjs`) | built (8 clips). Not yet: Frenkel pair, work hardening, grain boundaries |
| Statistical physics | `random-walk`: diffusion of many seeded walkers, width grows as sqrt(t) | built (clips diffusion, histogram) |
| Nuclear physics | `decay`: many nuclei decaying at random with the exponential curve and the half-life | built (clips decay, chain) |

Exit criteria for the gate: the owner has seen each demo rendered, has used at least one in a real talk or test deck, and has said in one sentence what to change in the look. Changes to the engine, the palettes or the layout go in first (`DECISIONS.md`), then scale up. Record the decision in `DECISIONS.md` under "Fixed".

## After the gate: topics by area

Each item is a scene (clips + tests + README) and, where needed, a physics module in `engine/physics/` with an analytic test. Ordered roughly by cost and by how often a course needs it.

### Optics (FYS-240)
- Done: ray tracing 1D/2D/3D, lenses, mirrors, beamsplitters, prisms, Gaussian beams, phase and interference, HG/LG rays.
- Next: diffraction (single and double slit, grating, angular spectrum propagation), thin films and etalons, polarisation with Jones matrices (waveplates, polarisers), imaging with two lenses (4f, microscope), fibre modes and total internal reflection, dispersion and chromatic aberration scenes.
- Modules: `diffraction.mjs`, `jones.mjs`, aspheric and GRIN surfaces for the tracer.

### Laser physics (FYS-501)
- Done: cavity stability and mode, threshold and modes scenes.
- Next: rate equations (three- and four-level, gain saturation, relaxation oscillations), Q-switching, mode locking (Fourier synthesis of a pulse train), spatial hole burning and gain competition, longitudinal and transverse modes of a cavity (HG/LG patterns), Fabry-Perot and linewidth.
- Modules: `decay.mjs` (rate equations), uses `fourier.mjs` and `gaussian.mjs`.

### Solid-state physics (FYS-310)
- Next: crystal lattices and unit cells, reciprocal lattice and Brillouin zone, X-ray diffraction (Bragg, Laue), phonons (1D chain dispersion, acoustic and optical branches, normal modes), electrons in a periodic potential (Kronig-Penney, tight binding, band gaps), Fermi-Dirac occupation and density of states, Bloch waves.
- Modules: `lattice.mjs` (exists: chain and diatomic phonons), `bands.mjs`; `ode.chain` also gives phonon modes.

### Statistical physics
- Next: random walk and diffusion, Maxwell-Boltzmann gas in a box (collisions from `mechanics.collide1d`), Boltzmann distribution, entropy and the approach to equilibrium, Ising model (Metropolis, seeded), central limit theorem, two-level systems and heat capacity.
- Modules: `stochastic.mjs` (seeded sampling, `rng` from `core.mjs`), `ising.mjs`, `gas.mjs`. Every stochastic scene is seeded so renders repeat.

### Nuclear physics
- Next: radioactive decay (random and exponential, decay chains with Bateman equations), binding energy per nucleon (semi-empirical mass formula, no data tables to avoid licence questions), alpha decay as tunnelling, Rutherford scattering (uses `mechanics.simulate`), nuclear shell model levels, fission and chain reaction (branching process), detector counting statistics (Poisson).
- Modules: `decay.mjs` (shared with lasers), `scattering.mjs`, `nuclear.mjs` (formulas only).

### Music
- Done: string modes.
- Next: harmonic series and timbre (Fourier synthesis of a note from its harmonics, `fourier.mjs`), beats and interference of two tones, tuning systems (just intonation against equal temperament, ratios and cents), resonance in tubes and strings (open and closed pipes), the guitar and the violin string (plucked and bowed, `pluckedModes`), spectrum of a note (`spectrum`), room acoustics as rays (reuses the ray tracer), Chladni patterns.
- Modules: `tuning.mjs`, `tubes.mjs`. Optional audio: a WAV written from the same additive synthesis so the sound matches the picture (audio files follow the same release-not-repo rule as video).

### Mechanics (queued ideas; the focus-area rule above still applies, so these wait until a talk needs them)
- **Elastic vs. inelastic collision (kimmoisa vs. kimmoton törmäys).** Two carts or balls on a line, same masses and speeds, restitution e = 1 against e = 0 (and a value in between). Show velocities before and after, the centre-of-mass frame, momentum bar (conserved in both) and kinetic-energy bar (conserved only when elastic; the missing part becomes heat or deformation). Module exists: `mechanics.collide1d(m1, v1, m2, v2, e)`; add a 2D version for glancing collisions. A slider or clip pair for e. Link to the atoms in `dislocation-glide`: bonds that break and heat up are inelastic.
- **Moment of inertia of a rotating body (pyörivän kappaleen hitausmomentti).** The same torque on a ring, disc and rod, and the same mass with the mass far from or near the axis (figure skater pulling in the arms, angular momentum kept). Show angular acceleration, rolling down an incline (race of a ring, disc and sphere; `mechanics.rollingAcceleration`, `inertia`) and the parallel-axis shift. Needs a rigid-body clip helper in the course look (ball atoms are not needed; simple shapes in the `bench` palette).
- **Radiation pressure and uneven solar heating of a satellite.** Light carries momentum: a mirror feels twice the pressure of an absorber (p = I/c, 2I/c). A satellite or asteroid heated on the sunlit side radiates more heat from that side, so thermal re-emission gives a small recoil force; an asymmetric shape gives a torque and slowly spins it up or down (the YORP and Yarkovsky idea). Clips: (1) mirror vs. absorber sail with the photon momentum drawn as arrows, (2) a spinning body with one dark and one bright face, the torque and the spin rate against time, (3) a hot sunlit side and cool shadow side with the temperature colour. Physics modules to add: `radiation.mjs` (pressure, Stefan-Boltzmann re-emission, torque from a face-wise model), reusing `mechanics.simulate`. State what is exaggerated: the real torques are tiny and the time scale is sped up enormously.

## Cross-cutting

- Subscript digits for the kit fonts (labels such as w0 are written plain today); the superscript tool can be extended the same way.
- A shared title and caption layout helper so all scenes line up (part of the gate's consistency check).
- Catalog records for the first published renders (`catalog/`), with the spec hash and the render command.
- Course folders for statistical physics, nuclear physics and music under `courses/` when the first idea notes exist (not created yet; ask first).
- Instructable: how to write a new scene from a physics module in an afternoon, once the gate is passed.
- Physics module backlog that is not tied to a focus area: `celestial.mjs`, `field.mjs` (Poisson), `curves.mjs` (easing), mechanics constraints. Take them when a scene needs them.
