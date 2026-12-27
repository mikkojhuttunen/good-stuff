# Drawing tools: rules, status and what to build next

Tools come before scenes: a scene should only choose what to show. Each tool here draws one family of things for physics and mathematics and has a demo in this folder. Demos are for checking a tool; they are not published scenes.

## Rules for every drawing tool

They follow the way of working in the private `graphics-styles` repository (its developer guide), written here in our own words.

1. **Describe once.** The same description gives the picture and the physics. Numbers in a picture are calculated, never typed in.
2. **Materials and roles, not colours.** A part asks for `metal` or `glass`. The palette and the look decide the colour (`o.materials` replaces any of them).
3. **More than one look.** A schematic look for older pupils and a picture look for younger ones, from the same description.
4. **Line weights stay fixed.** Enlarging a part does not thicken its lines.
5. **Pure functions.** Same input, same SVG. Randomness only from a seed.
6. **Counts.** The tool tells what it drew, so a task can ask about the picture.
7. **Small parts that combine.** A new part is one entry in a table. No dependencies.
8. **Honest physics.** The physics module has its own tests against known results, and the simplifications are written down.
9. **No difference by colour alone.** Use a sign, a shape or a line style as well.
10. **Words** in Finnish and English, in the kit font, and removable.

## Tools

| # | Tool | Draws | Needed for | Status |
|---|---|---|---|---|
| 1 | `circuit.mjs` + `physics/circuits.mjs` | 14 circuit parts as symbols, 9 of them also as pictures; whole circuits with moving marks, lamp brightness, meters, voltage colours | FY6, grades 7 to 9 | **done** |
| 1b | batteries | how a battery looks and how it works: outside view, cut-open cell, ions and electrons moving in discharge and charge, charge level, cells in series and parallel, from cell to pack, charging curve | FY6 | built: `cells.mjs`, `physics/battery.mjs`, scene `battery` |
| 2 | charges and electric fields | point charges, field lines, force arrows, charged plates, equipotentials, potential as height | FY6 | built: `charges.mjs`, `physics/electrostatics.mjs`, scene `electric-field`; field lines in `magnets.mjs`, surface and equipotential lines (`contour`) in `board.mjs` |
| 3 | `magnets.mjs` + `physics/magnetics.mjs` | bar magnet, pole shoe, compass, field lines, field into and out of the page, current in a wire | FY7 | **done** |
| 4 | `magnets.mjs` (same module) | coil drawn in depth with a magnet inside, meter, turning loop with slip rings, transformer, eddy currents; flux, voltage and current calculated | FY7, MAA6 | **done** |
| 5 | circular and oscillating motion | orbit, string and ball, spring and weight, pendulum, unit circle that draws a sine curve | FY5, MAA5 | **done**: `orbits.mjs` (scene `orbits`), `oscillators.mjs` (hanging weight, cart, pendulum; scene `spring-energy`), unit circle in `board.mjs` (scene `calculus`) |
| 6 | levels, photons and spectra | energy levels with jumps, photons, line spectrum, black-body curve, vibrating molecule | FY7, FY8 | levels, photons and line spectra built: `levels.mjs`, scene `hydrogen`; metal plate, energy step and vacuum tube: `photocell.mjs`, scene `photoelectric`; black-body curves, lamp and thermal camera built: `radiator.mjs`, scene `hot-light`; vibrating molecule to do |
| 7 | nuclei and particles | nucleus, decays, absorbers, quarks, expanding space | FY8 | nucleus, free neutrons and reactor built: `nuclei.mjs`, scene `nuclear-plant`; absorbers, a hand and lungs built: `shields.mjs`, scene `alpha-beta-gamma`; expanding space built: `cosmos.mjs`, scene `expanding-space`; quarks built: `quarks.mjs`, scene `quarks` |
| 8 | `board.mjs` + `physics/calculus.mjs` | secant to tangent, rectangles under a curve, area, unit circle, surface of two variables with cuts (scene `calculus`) | MAA5 to MAA7, MAA10 | **done** |
| 8b | mathematics board, part 2 | vectors in the plane, dot and cross product, ball board, exponential and logarithm | MAA4, MAA5, MAA8, MAA10 | cross product built: `space.mjs` (arrows, faces and boxes in space), scenes `cross-product` and `exponential`; logarithm built: `logscale.mjs`, scenes `logarithm` and `decibels`; dot product built: `plane.mjs`, scenes `dot-product` and `work-and-flux`; ball board built: `ballboard.mjs`, scenes `ball-board` and `decay-chance` |
| 9 | power plants, grid and kitchen | turbine, dam, rotor, boiler, reactor; phasors, RLC circuit, generator tied to a grid, frequency; pot, hob, heat flow | FY6, FY7, FY8 | hydro plant and air flow built: `plants.mjs`, scene `water-wind`; grid built: `grid.mjs` (turbine, nuclear unit, pylon, rotating mass, phasor), scene `power-grid`; kitchen built: `kitchen.mjs` (pot, hobs, flat coil), scene `two-hobs`; reactor and steam loop built: `nuclei.mjs`; transformers and power lines built: `network.mjs`, scene `transformer`; boiler, heat engine and rock store built: `boiler.mjs`, scene `heat-plant`; solar cell, panel and inverter built: `panel.mjs`, scene `solar-cell` |
| 10 | car | simplified car from a few parts (body, windows, wheels): small, medium and large; side view and cut-away with battery, motor and charging port; turning wheels, charging cable, charge level; no real makes | FY6, mechanics (FY4), grades 7 to 9 | built: `car.mjs` (three sizes, cut-away, charging post, cable, hob plate), `physics/driving.mjs`, scene `electric-car` |
| 11 | heat and atmosphere | conduction, convection and radiation arrows, energy balance, layers of air | FY2, FY3 | radiation, ground, air layer and small molecules built: `atmosphere.mjs`, scene `greenhouse`; valleys with a ball and feedback rings: `landscape.mjs`, scene `tipping`; conduction and convection arrows to do |
| 12 | looks | materials from `kit/` styles (AAAS Teen, nursery); hand-drawn lines through `line-styles.mjs` | all | to do |
| 13 | `galaxies.mjs` | galaxy of stars and gas from above or tilted, dark halo, small galaxies, lensed arcs (scene `dark-matter`) | FY5, FY8 | **done** |
| 14 | `refraction.mjs` | light rays, glass block and half disc, wave crests at a border, optical fibre (scene `fibre-optics`) | FY7 | **done** |

## Tool 1: circuits

```js
const c = circuit({
  parts: [
    { id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf: 6, label: '6 V', side: -1 },
    { id: 'L', type: 'lamp', from: [4, 0], to: [4, 4], R: 12, full: 3 }],
  wires: [[[0, 0], [4, 0]], [[4, 4], [0, 4]]],
});
const sol = c.solve();                                   // sol.I.L = 0.5 A
const { svg, counts } = drawCircuit(P, o, c, { at: [200, 300], sol, look: 'picture' });
```

Demo clips `parts`, `parallel` and `charging`:

```bash
node animations/engine/export-frames.mjs animations/engine/demos/circuit.mjs --clips parts,parallel,charging --lang fi --palette bench --style plain --out DIR
```

Simplified: a lamp has a constant resistance; diodes switch on at a fixed voltage; motor, generator, coil and variable resistor are symbols only and count as plain conductors in the calculation; wires have no resistance. The marks show the direction and size of the current. Their gap and speed are not those of real electrons. The marks do not keep their spacing across a junction.

## Tools 3 and 4: magnets and coils

`coil(..., { flow })` with flow from -1 to 1 adds arrowheads that show the direction of the current in a still picture; `loop3d(..., { flow })` does the same (used in the scene `generator`). `fieldLines(..., { minLength })` drops short leftovers at the edge of the picture. Both are used in the scene `induction`.

```js
const mag = magnet({ Br: 1.2, a: 0.011, L: 0.089 }), run = induced(mag, { N: 300, r: 0.033, l: 0.072 }, t => -0.16 + 0.05 * t, { tEnd: 6 });
run.at(2).u;                                             // voltage in volts at t = 2 s
const c = coil(P, o, { x: 960, y: 420, moved: 0 });
const svg = c.back + barMagnet(P, o, { x: 800, y: 420 }) + c.front;   // the magnet is inside the coil
```

Demo clips `parts`, `through`, `inout`, `generator` and `wire`:

```bash
node animations/engine/export-frames.mjs animations/engine/demos/magnets.mjs --clips parts,through,inout,generator,wire --lang fi --palette bench --style plain --out DIR
```

Simplified: the magnet is a uniformly magnetised cylinder and the field lines come from its exact field, but only lines that leave the end faces are drawn. The coil counts 300 turns and shows 8. The current's own field and self-induction are left out, so the braking of the magnet is not shown. The generator has a uniform field. The transformer is ideal. Eddy currents are a drawing, not a calculation.
