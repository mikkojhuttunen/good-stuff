# generator

A loop turning in a magnetic field: the physics half of the circle-and-sine video ([`calculus`](../calculus/), clip `circle`). The flux is a cosine, so the voltage is a sine. English and Finnish, click-through slides included. Idea note: [`pyoriva-silmukka.md`](../../../themes/curriculum-fi/ideas/pyoriva-silmukka.md).

| Clip | Shows |
|---|---|
| `flux` | the loop seen along its axis: the height of its end draws the cosine, Phi = BA cos(alpha) |
| `loop` | flux and voltage one above the other: the voltage is largest (0.79 V) when the flux is zero |
| `speed` | twice the speed: the same flux, twice the voltage and twice the frequency |
| `rms` | from the slow loop to mains (200 times faster: 157 V), peak 325 V, effective value 230 V, mean power 1000 W |
| `coast` | the drive stops: voltage and frequency fall together; u = NBAw(t) sin(alpha(t)) holds, the plain sine does not |
| `poles` | curved poles and an iron core: a radial field gives a flat-topped voltage |

```bash
node animations/engine/export-frames.mjs animations/scenes/generator/generator.mjs --clips loop --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`loopState` with `uniformPoles` or `curvedPoles` in `engine/physics/magnetics.mjs`; `rms` in `engine/physics/calculus.mjs`. 100 turns of 0.02 m^2 in 0.25 T: NBA = 0.5 Wb. The tests check that the voltage is minus the slope of the flux in every case.

Simplified: the circuit does not act back on the loop (no braking torque, no self-induction); the coasting speed falls exponentially; the radial field is even under pole shoes that cover 120 degrees and falls to zero between them; the lamps and the heater are constant resistances and the lamp follows the power at once (a real filament hardly flickers). `rms` is slowed down 200 times.

## Look

Machine, slip rings and wires from `engine/magnets.mjs`; the graph pair is that of `induction`, the end view with its dotted link that of `calculus` / `circle`.
