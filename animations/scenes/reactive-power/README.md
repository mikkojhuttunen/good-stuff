# reactive-power

A slide deck of its own on reactive power, phase shift and the 50 hertz of the grid. English and Finnish, click-through slides included. Continues [`power-grid`](../power-grid/), [`generator`](../generator/) and [`capacitor`](../capacitor/). Idea note: [`loisteho-ja-taajuus.md`](../../../themes/curriculum-fi/ideas/loisteho-ja-taajuus.md).

| Clip | Shows |
|---|---|
| `elements` | current in step (resistor), a quarter turn late (coil), a quarter turn early (capacitor) |
| `swing` | power from moment to moment: active power goes one way, reactive power swings |
| `triangle` | P, Q and S; coils and capacitors cancel each other; cos φ |
| `voltage` | coils lower the voltage at the end of a line, capacitors and cables raise it; the current and the heat of the line |
| `phases` | three phases: with equal loads voltages and currents add up to zero and the power is level |
| `balance` | production against consumption: the frequency tells the difference |
| `limits` | what happens at 49.9, 49.5, 49.0 and 48.8 Hz |

All of it goes beyond the core of the Finnish course FY7. For two lessons, stop after `voltage`: the first four clips are about reactive power, the last three about phases and frequency.

```bash
node animations/engine/export-frames.mjs animations/scenes/reactive-power/reactive-power.mjs --clips voltage --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Words

Reactive power (Finnish: loisteho) is one thing with two directions: inductive, taken by coils, and capacitive, given by capacitors. "Apparent power" is what the wires have to carry. The unit of reactive power is var, of apparent power VA. Both are volts times amperes; the names only keep them apart from watts.

## Figures and sources

| Figure | Source |
|---|---|
| Normal range 49.9 to 50.1 Hz, 600 MW of reserve for it in the Nordic grid | Fingrid, Power system reserves; Reserves |
| Disturbance reserves start below 49.9 Hz and aim to keep the frequency at 49.5 Hz or above | Fingrid, Frequency containment reserves |
| Lowest 49.0 Hz after a fault; consumers are cut off from 48.8 Hz | Nordic TSOs, Requirements for minimum inertia in the Nordic power system, 2025 |

## Physics

`engine/physics/acpower.mjs`.

- `voltage`: the exact voltage at the end of a line with R = 4 Ω and X = 20 Ω fed from 115 kV. The line, the town and the numbers are invented. The same 100 MW costs 3.3 MW of heat in the line without reactive power and 5.8 MW with 60 Mvar (`lineLoss`). That P moves the frequency and Q the voltage is a good rule for high-voltage lines, where X is much larger than R. It is not an exact law.
- `balance`: 200 GWs of rotating energy, a reserve of 600 MW for 0.1 Hz and a slower one that takes over. Real reserves answer more slowly and with less regular curves; the shape is an example. The depth of the dip depends on the delay of the reserve: 49.94 Hz with the 1.5 s used here, about 49.90 Hz with 5 s and 49.80 Hz with 30 s. The time runs slowly right after each change.
- `phases`: equal loads on all phases. No return wire is needed because the currents, not only the voltages, add up to zero. With unequal loads the sum is not zero, and low-voltage networks have a fourth wire for that.

Simplified: pure sines, ideal coils and capacitors. The arrows turn far more slowly than 50 times a second. A real motor takes both active and reactive power. The disturbance reserve is not "all or nothing": it grows as the frequency falls.

## Look

Phasors and pylons from `engine/grid.mjs`, circuit symbols from `engine/circuit.mjs`.
