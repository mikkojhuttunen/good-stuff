# copper-pipe

Why a magnet falls slowly in a copper pipe. English and Finnish, click-through slides included. Related scenes: [`induction`](../induction/), [`two-hobs`](../two-hobs/), [`magnetism`](../magnetism/), [`exponential`](../exponential/). Idea note: [`magneetti-kupariputkessa.md`](../../../themes/curriculum-fi/ideas/magneetti-kupariputkessa.md).

| Clip | Level | Shows |
|---|---|---|
| `race` | FY7 | a brass plug (0.32 s) and a magnet (6.8 s) in a pipe of 50 cm |
| `rings` | FY7 | currents below and above the magnet, both push it up |
| `balance` | FY7, FY4 | force against speed, 7.4 cm/s where it equals the weight |
| `heat` | FY7, FY3 | 0.1 J into motion or into heat |
| `metals` | FY7 | plastic, brass, aluminium, copper, cold copper and a slit |
| `sky` | beyond the core course | the same equation for a parachute, with braking that grows as v² |
| `brake` | beyond the core course | eddy brakes: the force has a largest value and is zero at rest |

```bash
node animations/engine/export-frames.mjs animations/scenes/copper-pipe/copper-pipe.mjs --clips race --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/eddy.mjs`: a neodymium cylinder of 15 mm × 15 mm (1.3 T, 20 g) in a pipe with an inner diameter of 20 mm and a wall of 1.5 mm. The pipe is a stack of thin rings; each ring has the voltage of its changing flux. The test compares the model with a measured fall (three magnets, pipe of 1.7 m): it agrees within 15 %.

- `race`: the magnet falls in real time in the video. The fall of the plug is drawn slower than it is; its clock shows the true time. The plug weighs as much as the magnet and does not touch the walls. Brass conducts, but without a magnet there is no changing field.
- `rings`: the picture is stretched; the currents are drawn as separate rings, in the pipe they are spread evenly.
- `balance`: the camera follows the magnet; the marks on the pipe move past at the speed shown.
- `balance`, `heat`: air is left out. Kinetic energy of the magnet is less than a thousandth of the total.
- `metals`: conductivities 16, 35 and 58 MS/m at room temperature. Cold copper is taken to conduct eight times better; the real factor depends on the purity. With a slit some current still turns round inside the wall, so the magnet falls slower than in plastic.
- `sky`: a parachute with a final speed of 5 m/s. One unit of time is v/g.
- `brake`: a model for a thin plate: force 2x/(1 + x²) with x = v/v0 and v0 = 2/(µ0 σ w). It gives the order of magnitude, not the values of a real ride. Trains with eddy brakes usually brake against the steel rail, where the iron changes the numbers.

## Source

Y. Levin, F. L. da Silveira and F. B. Rizzato, "Electromagnetic braking: a simple quantitative model", 2006 (arXiv physics/0603270): measured fall in a copper pipe, final speeds 7.4, 6.4 and 7.2 cm/s.

## Look

Pipe, rings and plug in `draw.mjs`; magnets from `engine/magnets.mjs`.
