# physics

Small pure modules that scenes call for the physics, so a scene only draws. Dependency-free Node, MIT, no clock and no randomness inside (pass them in). Each module has tests against a known analytic result; a new module needs the same.

| Module | Contents |
|---|---|
| `waves.mjs` | Standing modes, plucked-string mode amplitudes, travelling waves, dispersion relations, group and phase velocity, Gaussian wave packets, beats, sampling |
| `kinematics.mjs` | Constant and varying acceleration, free fall with drag and terminal velocity, projectiles (with and without drag), circular motion, motion-graph sampling |
| `mechanics.mjs` | Vector helpers, force-field particle simulation, 1D collisions with restitution, incline with friction, Atwood machine, moments of inertia, rolling, energies |
| `fourier.mjs` | Real Fourier series (numeric and closed-form square, triangle, sawtooth), partial sums and single terms, DFT and FFT, windows, amplitude spectrum, epicycles for closed curves |
| `optics/` | See below |
| `ode.mjs` | RK4 and velocity-Verlet steps, `integrate` + `at` (precompute once, read any `t`), damped and driven oscillator with closed forms, pendulum, chain of coupled masses with normal modes |

## Use in a scene

Precompute with `integrate(...)` outside `frame(t)`, then read the state with `at(sol, t)`; or call a closed form directly. Convert to pixels only in the scene. Keep motion under the speed rule in `../../DECISIONS.md`.

```js
import { oscillator, integrate, at } from '../../engine/physics/ode.mjs';
const sol = integrate(oscillator({ w0: 6, gamma: 0.4 }), [1, 0], { tEnd: 12, dt: 0.001 });
const x = at(sol, t)[0];
```

## Optics (`optics/`)

One tracer, three levels, plus parts and Gaussian beams. Everything is pure and tested against analytic results (lensmaker, Snell, minimum prism deviation, Self's formulas, resonator modes).

| File | What it does |
|---|---|
| `raytrace.mjs` | Geometric tracer for any dimension: surfaces `segment`, `plane`, `sphereCap` (arc in 2D, lens cap in 3D), `tube`; interactions refract (Snell with total internal reflection, optional Fresnel reflection), mirror, split (beamsplitter) and absorb; wavelength-dependent index (dispersion); returns plain paths with intensity |
| `rays1d.mjs` | Paraxial ray transfer matrices: free space, thin and thick lenses, interfaces, mirrors, cardinal distances, imaging, lensmaker |
| `rays2d.mjs` | 2D bundles (parallel, fan), SVG paths of traced rays with intensity as opacity |
| `rays3d.mjs` | 3D hexapolar bundles, spherical lenses with absorbing rim, screens, spot diagrams, orthographic projection to 2D |
| `parts.mjs` | Ready parts for diagrams: spherical lens (real arcs, so aberration shows), flat and spherical mirrors, plate and cube beamsplitters, prism, screen. Each gives `surfaces` for the tracer and `draw(tf, style)` as SVG from the same geometry |
| `beams.mjs` | Ray bundles from a transverse field through its angular spectrum: ask for HG_mn, LG_pl or any complex field u(y, z) and get 2D or 3D rays whose positions follow \|u\|² and whose directions follow the Fourier transform of u (deterministic Halton sampling, equal weights, optional wavefront curvature). Reproduces size, divergence, M² and propagation; not phase or interference fringes |
| `coherence.mjs` | Coherent fields from traced rays (the tracer now accumulates optical path length, medium index, intensity and discrete phase shifts per segment): field and intensity at points, lines and maps, optical path to a plane or a point, wavefront error in waves, fringe spacing. Rays are summed as narrow Gaussian beamlets; arms that overlap interfere |
| `gaussian.mjs` | Gaussian beams: waist, Rayleigh range, w(z), R(z), Gouy phase, M2, q parameter through ABCD matrices, focusing with a lens, resonator eigenmodes and stability |

```js
// Rays of an HG21 beam (3D), then through any lens built from the parts
import { fieldRays3d, hg } from './optics/beams.mjs';
const rays = fieldRays3d(hg(2, 1, 0.3), { wl: 0.03, nRays: 500, half: 3, x0: -4 });
```

```js
import { trace } from './optics/raytrace.mjs';
import { sphericalLens, drawAll, surfacesOf } from './optics/parts.mjs';
import { parallel, pathsSvg } from './optics/rays2d.mjs';
const lens = sphericalLens({ R1: 4, R2: -4, d: 0.2, ap: 0.6 });
const paths = trace(parallel(9, { x0: -3, y0: -0.5, y1: 0.5 }), surfacesOf([lens]), { extent: 8 });
const svg = drawAll([lens], tf, { stroke }) + pathsSvg(paths, tf, { stroke });   // tf maps optical [x, y] to pixels
```

Phase and interference: `trace` returns for each path `opl`, `ns`, `Is` and `phis` aligned with the points; the wave phase at distance u along segment i is `k (opl[i] + ns[i] u) + phis[i]`. Discrete shifts: mirror π, beamsplitter `phiR` / `phiT` (default 0), Fresnel reflection π off a denser medium. Start a plane wave with `opl0 = d · o`. Tested with a Michelson interferometer (cos² response), crossing plane waves (fringe spacing λ / (2 sin α)) and Fermat's principle through a lens.

Notes: Gaussian ABCD propagation assumes the same index at the start and end. Rays are geometric (no diffraction, no polarisation); a Fresnel reflection is the unpolarised average.

## To develop

Planned in this order. Same rules: pure, seeded where random, tested against analytic results.

1. `celestial.mjs`: orbits (Kepler, N-body with Verlet), conserved energy and angular momentum, orbital elements.
2. `decay.mjs`: exponential decay and rate equations.
3. `field.mjs`: Poisson and Laplace equations by relaxation, Fourier-series solutions.
4. `curves.mjs`: easing and smoothing that respects the speed rule.
5. Optics: aspheric and GRIN surfaces, diffraction gratings, thin-film interference, polarisation (Jones matrices), image rendering of 3D traces, Gaussian beams through real lens surfaces.
6. `mechanics.mjs`: constraints and rigid-body rotation beyond a fixed axis.
