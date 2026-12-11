# physics

Small pure modules that scenes call for the physics, so a scene only draws. Dependency-free Node, MIT, no clock and no randomness inside (pass them in). Each module has tests against a known analytic result; a new module needs the same.

| Module | Contents |
|---|---|
| `waves.mjs` | Standing modes, plucked-string mode amplitudes, travelling waves, dispersion relations, group and phase velocity, Gaussian wave packets, beats, sampling |
| `ode.mjs` | RK4 and velocity-Verlet steps, `integrate` + `at` (precompute once, read any `t`), damped and driven oscillator with closed forms, pendulum, chain of coupled masses with normal modes |

## Use in a scene

Precompute with `integrate(...)` outside `frame(t)`, then read the state with `at(sol, t)`; or call a closed form directly. Convert to pixels only in the scene. Keep motion under the speed rule in `../../DECISIONS.md`.

```js
import { oscillator, integrate, at } from '../../engine/physics/ode.mjs';
const sol = integrate(oscillator({ w0: 6, gamma: 0.4 }), [1, 0], { tEnd: 12, dt: 0.001 });
const x = at(sol, t)[0];
```

## To develop

Planned in this order. Same rules: pure, seeded where random, tested against analytic results.

1. `mechanics.mjs`: Newtonian mechanics (forces, particles, collisions, friction, constraints, rotation), equations of motion by `ode.mjs`.
2. `kinematics.mjs`: accelerating motion (constant and varying acceleration, projectiles, drag), motion graphs x(t), v(t), a(t).
3. `celestial.mjs`: orbits (Kepler, N-body with Verlet), conserved energy and angular momentum, orbital elements.
4. `rays.mjs`: 2D ray optics (reflection, Snell, lenses, mirrors, ABCD matrices).
5. `raytrace3d.mjs`: 3D ray tracing of simple shapes (spheres, planes, lenses), reproducible, drawn as SVG lines or small images.
6. `decay.mjs`: exponential decay and rate equations.
7. `field.mjs`: Poisson and Laplace equations by relaxation, Fourier-series solutions.
8. `curves.mjs`: easing and smoothing that respects the speed rule.
