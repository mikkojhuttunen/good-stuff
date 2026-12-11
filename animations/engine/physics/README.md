# physics

Small pure modules that scenes call for the physics, so a scene only draws. Dependency-free Node, MIT, no clock and no randomness inside (pass them in). Each module has tests against a known analytic result; a new module needs the same.

| Module | Contents |
|---|---|
| `waves.mjs` | Standing modes, plucked-string mode amplitudes, travelling waves, dispersion relations, group and phase velocity, Gaussian wave packets, beats, sampling |
| `kinematics.mjs` | Constant and varying acceleration, free fall with drag and terminal velocity, projectiles (with and without drag), circular motion, motion-graph sampling |
| `mechanics.mjs` | Vector helpers, force-field particle simulation, 1D collisions with restitution, incline with friction, Atwood machine, moments of inertia, rolling, energies |
| `ode.mjs` | RK4 and velocity-Verlet steps, `integrate` + `at` (precompute once, read any `t`), damped and driven oscillator with closed forms, pendulum, chain of coupled masses with normal modes |

## Use in a scene

Precompute with `integrate(...)` outside `frame(t)`, then read the state with `at(sol, t)`; or call a closed form directly. Convert to pixels only in the scene. Keep motion under the speed rule in `../../DECISIONS.md`.

```js
import { oscillator, integrate, at } from '../../engine/physics/ode.mjs';
const sol = integrate(oscillator({ w0: 6, gamma: 0.4 }), [1, 0], { tEnd: 12, dt: 0.001 });
const x = at(sol, t)[0];
```

## To develop

Planned in this order (`kinematics` and `mechanics` are done, constraints and rigid-body rotation beyond a fixed axis still to add to `mechanics`). Same rules: pure, seeded where random, tested against analytic results.

1. `fourier.mjs`: Fourier analysis and synthesis (series coefficients of a sampled function, partial sums, square, triangle and sawtooth series, DFT/FFT of samples, spectrum, windowing, Gibbs effect, reconstruction from a few terms).
2. `celestial.mjs`: orbits (Kepler, N-body with Verlet), conserved energy and angular momentum, orbital elements.
3. `rays.mjs`: 2D ray optics (reflection, Snell, lenses, mirrors, ABCD matrices).
4. `raytrace3d.mjs`: 3D ray tracing of simple shapes (spheres, planes, lenses), reproducible, drawn as SVG lines or small images.
5. `decay.mjs`: exponential decay and rate equations.
6. `field.mjs`: Poisson and Laplace equations by relaxation, Fourier-series solutions.
7. `curves.mjs`: easing and smoothing that respects the speed rule.
