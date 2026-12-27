# physics

Small pure modules that scenes call for the physics, so a scene only draws. Dependency-free Node, MIT, no clock and no randomness inside (pass them in). Each module has tests against a known analytic result; a new module needs the same.

| Module | Contents |
|---|---|
| `waves.mjs` | Standing modes, plucked-string mode amplitudes, travelling waves, dispersion relations, group and phase velocity, Gaussian wave packets, beats, sampling |
| `water.mjs` | Surface gravity wave speed, finite-depth particle orbits, Stokes drift, long-wave limit, staggered linear shallow-water solver with moving bed and an offshore tsunami example, raised cosine volume integral, nonlinear wetting and drying on a plane beach |
| `kinematics.mjs` | Constant and varying acceleration, free fall with drag and terminal velocity, projectiles (with and without drag), circular motion, motion-graph sampling |
| `mechanics.mjs` | Vector helpers, force-field particle simulation, 1D collisions with restitution and impact-relative states (`collisionState`), incline with friction, Atwood machine, moments of inertia, rolling, energies, `slideAlong` (frictionless slide along any path: exact times, speed from the drop only) |
| `forces.mjs` | Newton's laws with simple numbers: push and coast, friction at rest and sliding, stopping distance, fall through air (scene `forces-and-motion`) |
| `rolling.mjs` | `rollingCan`: a can rolling down an incline with a liquid inside, as a reduced model (the liquid is one lump with a drag torque on the wall; thin = free, thick = dragged round). Energy bookkeeping: drop = kinetic of wall and liquid + heat. No free surface. |
| `fourier.mjs` | Real Fourier series (numeric and closed-form square, triangle, sawtooth), partial sums and single terms, DFT and FFT, windows, amplitude spectrum, epicycles for closed curves |
| `music.mjs` | Physics of music: harmonic amplitudes of tone colours (sawtooth, square, triangle, flute, pluck) and a tone from them, cents, just intonation against equal temperament and the beat rate of the difference, beats of two tones, resonances, displacement and pressure shapes of open and closed pipes (with end correction) |
| `optics/` | See below |
| `circuits.mjs` | Direct-current circuits: node voltages, currents and powers (batteries with internal resistance, resistors, lamps, switches, fuses, meters, diodes, LEDs), capacitors charging in time, currents in the wires, resistor colour code |
| `electrostatics.mjs` | Point charges: Coulomb force, field, potential, traced field lines, the place where the field vanishes; two evenly charged strips (closed formula) |
| `lorentz.mjs` | Vector products in space; a charged particle in electric and magnetic fields: circle, spiral, step-by-step flight, velocity selector, cyclotron, relativistic factor |
| `battery.mjs` | Lithium-ion cell: emf against charge level, inner resistance, charging with constant current and then constant voltage, packs in series and parallel |
| `driving.mjs` | Electric car: range, charging time, kilometres per hour of charging, rolling resistance, air drag and consumption at a steady speed |
| `heat.mjs` | Heat capacities joined by conductances, with losses; a pot of water on a hot plate or an induction hob; skin depth and surface resistance |
| `photons.mjs` | Photon energy and wavelength; levels and jumps of hydrogen and ionised helium; which photons an atom takes; measured helium lines |
| `climate.mjs` | Energy balance of a planet, one layer of air, black-body spectra and their overlap, forcing of carbon dioxide and the warming that follows |
| `tipping.mjs` | Feedback sums, two climates from the reflection of ice, tipping points and hysteresis, the radiation limit of moist air, Venus |
| `orbits.mjs` | Gravity from any number of bodies solved step by step, exact ellipse and Kepler's laws to check it, satellites, planets |
| `galaxies.mjs` | Mass inside an orbit from the speed, uniform ball, thin disc, dark halo with a core, measured speeds and model of NGC 3198 |
| `grid.mjs` | Swing equation of a generator on a strong grid, frequency after a loss of power, power with a phase shift, public figures of the Finnish system |
| `turbines.mjs` | Power of falling water and of the wind, power curve of a wind turbine, Betz limit, heat in a sand store, figures of Imatra, Tainionkoski, Piiparinmäki and Pornainen |
| `acpower.mjs` | Phase shift and power of resistor, coil and capacitor, power triangle, voltage at the end of a line, three phases, balance of production and consumption |
| `nuclear.mjs` | Masses and binding energies, energy of fission, chain reaction, slowing down of neutrons, heat after shutdown, delayed neutrons |
| `photoelectric.mjs` | Photoelectric effect: work functions, largest kinetic energy, stopping voltage, least-squares line for the constant of Planck |
| `capenergy.mjs` | Energy of a capacitor: portions of charge, heat in the resistor, bent charge-voltage curve, plates pulled apart |
| `oscillation.mjs` | mass on a spring: period, state, energies; drag solved in small steps with the heat; exact period of a pendulum with a large swing | scene `spring-energy` |
| `sound.mjs` | sound level and intensity, several sources, distance, two tones with a phase difference, safe listening time | scene `decibels` |
| `work.mjs` | dot product, angle between lists, work along a line and along a path, flux through a flat loop | scenes `dot-product`, `work-and-flux` |
| `transmission.mjs` | transformer core with alternating voltage and with a battery, losses of a line (one and three phases), sliced core, best voltage | scene `transformer` |
| `optics/snell.mjs` | refraction, critical angle, reflected share, fibre as rays (cone, bounces, spread), loss in dB/km, fastest path | scene `fibre-optics` |
| `thermal.mjs` | spectrum of a black body, total power, visible share, colour, exchange with the surroundings, reading of a thermal camera | scene `hot-light` |
| `chance.mjs` | ball board, binomial and Poisson distributions, polls, pulse counts, carbon-14 dating with its errors | scenes `ball-board`, `decay-chance` |
| `shields.mjs` | range of alpha and beta particles, attenuation of photons in lead, aluminium, bone and tissue, yearly dose | scene `alpha-beta-gamma` |
| `engines.mjs` | Carnot limit, most power of an engine, heat pumps, plants with district heat, heat stores, discs that lose their common motion | scene `heat-plant` |
| `solar.mjs` | sunlight on a solar cell, limit of one and two layers, current and voltage, pulses of an inverter, months in Helsinki | scene `solar-cell` |
| `cosmos.mjs` | size and age of the universe, distances, the way of light, background radiation | scene `expanding-space` |
| `elsewhere.mjs` | everyday examples of the mathematics scenes: halving, guessing, ticket price, rain, length of the day, area of a field | clips in `exponential`, `logarithm`, `calculus`, `cross-product` |
| `magnetism.mjs` | fields of straight wires and coils with the field of the Earth, domains, a motor with a commutator, saturation of iron | scene `magnetism` |
| `eddy.mjs` | a magnet falling in a metal pipe: currents, braking force, final speed, heat; brakes at high speed | scene `copper-pipe` |
| `statics.mjs` | moments, support forces, tipping angle, the forearm as a lever, overhang of a pile | scene `levers` |
| `superposition.mjs` | pulses that meet, reflection at an end, two sources, late opposite sound, quarter-wave coating | scene `superposition` |
| `safety.mjs` | electricity at home: overload, cord heat, short circuit, current through a person, LED resistor, rectifier | scene `home-circuits` |
| `fusion.mjs` | mass and energy of light nuclei, the Sun, the electric hill between protons, tunnelling | scene `fusion` |
| `quantum.mjs` | electron in a box, colour of quantum dots, finds of the electron in hydrogen orbitals | scene `quantum-dot` |
| `particles.mjs` | quarks: charge and mass, beta decay of a free neutron, string between quarks | scene `quarks` |
| `magnetics.mjs` | Exact field and vector potential of a current loop, bar magnet as a magnetised cylinder with field lines, flux through a coil, voltage and current induced by a moving magnet, braking force on it, evenly wound coils of any length, turning loop at any speed between flat or curved poles, straight wires, ideal transformer |
| `calculus.mjs` | Slopes, secants, Riemann sums with their strips, Simpson integral, partial derivatives, effective value |
| `ode.mjs` | RK4 and velocity-Verlet steps, `integrate` + `at` (precompute once, read any `t`), damped and driven oscillator with closed forms, pendulum, chain of coupled masses with normal modes |
| `stochastic.mjs` | seeded rng (mulberry32), normal, exponential and Poisson samples, 1D and 2D random walkers, histogram, Gaussian pdf |
| `decay.mjs` | decay law, half-life, seeded decay times, Bateman chains and rate equations for `ode.integrate`; the Rn-222 chain (`RADON_CHAIN`, `radonLambdas`), activities and single-atom jump times (`jumpTimes`, `stageAt`), tested against Runge-Kutta in `decay-chain.test.mjs` |
| `lattice.mjs` | fixed-free chain modes, monatomic and diatomic dispersion with acoustic and optical branches and their amplitudes, 2D square lattice (dynamical matrix, longitudinal and transverse branches) |
| `xray.mjs` | Kinematic X-ray diffraction: Bragg planes, plane spacing, structure factor of a basis (2D and cubic 3D), phasors, powder shells (incl. diamond and zinc blende), Ewald circle helpers, Laue method (`laueK`, `laueSpots`), glints (`specular`, `glancing`, `braggWeight`) |
| `diffraction.mjs` | Fraunhofer diffraction: sinc, single slit, double slit, grating, minima, fringe spacing, circular aperture (Bessel J1, Airy pattern, Rayleigh), and numeric far-field integrals for testing |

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
| `rayleigh.mjs` | Polarisation of skylight in the single-scattering Rayleigh model: s and p components, degree of polarisation, sky geometry, azimuthal-equidistant sky image and the field direction in it, filtered brightness |
| `multiscatter.mjs` | Polarised Monte Carlo of sunlight in a plane-parallel Rayleigh layer over a Lambertian ground: field-covariance tensor, local estimation of the sky radiance by order of scattering, photon paths for drawing |
| `skycolour.mjs` | Colour of the clear sky and the sun (3D: `skySpectrum3`, and `shadowHeight` for the Earth's shadow): Rayleigh, haze and ozone optical depths, single scattering in a spherical atmosphere in the sun's vertical plane, blackbody sun, CIE 1931 to sRGB |
| `refraction.mjs` | Atmospheric refraction for any wavelength: Edlén refractivity, ray integration in a spherical exponential atmosphere (`refractionDeg`, `refraction`, `trueAlt`, `apparentAlt`), the sun's flattened limb (`limb`) and its visible area above a line (`areaAbove`), used by `green-flash`. |
| `eclipse.mjs` | The Earth's shadow on the Moon: umbra and penumbra radii, the bend and transmission of sunlight grazing the atmosphere (with `refraction.mjs` and `skycolour.mjs`), the irradiance and colour of the light in the shadow, the umbral magnitude; used by `lunar-eclipse`. |
| `solar-eclipse.mjs` | The Moon's shadow on the Earth: umbra, penumbra and antumbra radii, size ratio, path width, ground speed and longest duration, the visible fraction of the limb-darkened Sun (ring integral), the Moon's irregular limb (Baily's beads), seeded corona streamers, an orthographic globe helper. Uses `eclipse.mjs`. |
| `crepuscular.mjs` | Crepuscular and anticrepuscular rays: beam directions as great circles through the Sun and the antisolar point, Henyey-Greenstein forward and back lobes with Rayleigh, the haze column, the apparent separation of parallel beams. |
| `mirage.mjs` | Ray tracing in a spherical atmosphere with a temperature profile (Bouguer invariant, RK4): refractivity with a road hot layer or an inversion, `ray`, the true against apparent altitude map and its inverse. |
| `magnetosphere.mjs` | Charged particles in the dipole field: field lines, mirror latitude and loss cone, the guiding-centre bounce path with its gyrophase, a Boris pusher, gyroradii, the magnetopause stand-off distance and the streamlines round it; used by `aurora-particles`. |
| `aurora.mjs` | The upper atmosphere under auroral electrons: density and composition profile, Grün range, energy deposition, O (¹D, ¹S) and N₂⁺ emission with quenching, level energies and the lines they give; used by `aurora-atoms`. |
| `n2bands.mjs` | The N₂ first positive system (B → A): band positions from the vibrational constants, Franck-Condon factors of displaced harmonic oscillators, the vibrational population of B, colour of a set of lines, the survival of the B state against collisions, emission rates and the pink fringe (crossover) below the green. Uses `aurora.mjs`. |
| `airglow.mjs` | Airglow: Gaussian emission layers (OH, Na, O₂ 762, O 557.7, O 630.0), the Van Rhijn factor and air mass, the elevation of maximum brightness, OH Meinel band positions from the vibrational constants, typical zenith intensities and the scotopic eye curve. |
| `flash.mjs` | The green flash through a temperature inversion: one ray map per wavelength from `mirage.mjs` (refractivity factor from the Edlén dispersion), the Sun's disc as lit rows of apparent altitude, the flash height and duration. |
| `twilight.mjs` | The whole twilight sky: a table of sky radiance (azimuth, elevation, sun elevation +6 to -9 degrees) from `skycolour.mjs` plus a multiple-scattering floor, log interpolation, twilight phases, the sun's midnight elevation by latitude, hour angle and sinking time. |
| `nlc.mjs` | Noctilucent clouds: when the layer at 83 km is lit and visible (critical depression 9.2 degrees), its elevation, the light colour on the cloud via `skycolour.mjs` columns, the water-ice frost point (Murphy and Koop), a mesopause temperature profile and the season. |
| `mie.mjs` | Lorenz-Mie scattering by a non-absorbing sphere (Bohren-Huffman): coefficients, efficiencies, amplitude functions S1 and S2, unpolarised intensity and the two polarisations (`polarised`); the exact solution behind the rainbow and the fogbow |
| `raindrop.mjs` | Light through a spherical water drop: water index, deviation after k internal reflections, Descartes' minimum (bow angles 42° and 51°), Fresnel weights, a 2D ray trace; reuses `refract` from `halo.mjs`; Airy function and Airy theory of the bow (`airyAi`, `bowEdge`, `airyIntensity`); Fresnel s and p, Brewster angle and the polarisation of the bow (`fresnelSP`, `polarisedWeight`, `brewster`) |
| `halo.mjs` | Light through hexagonal ice crystals: ice index, vector refraction, 3D passage through two faces (60° and 90° prisms), crystal orientations, sundog offset; self-contained, not using the tracer |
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

The plan, the demo gate and the order of topics are in [`../../TODO.md`](../../TODO.md). Focus: optics, laser physics, solid-state physics, statistical physics, nuclear physics and music. Modules named there: `jones`, `decay`, `lattice`, `bands`, `stochastic`, `ising`, `gas`, `scattering`, `nuclear`, `tuning`, `tubes`. Parked until a scene needs them: `celestial`, `field`, `curves`, mechanics constraints.
