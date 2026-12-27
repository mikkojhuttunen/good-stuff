# transformer

How a transformer works and why electricity is sent at high voltage. English and Finnish, click-through slides included. Continues [`induction`](../induction/) and [`generator`](../generator/), and leads to [`power-grid`](../power-grid/). Idea note: [`muuntaja-ja-sahkonsiirto.md`](../../../themes/curriculum-fi/ideas/muuntaja-ja-sahkonsiirto.md).

| Clip | Level | Shows |
|---|---|---|
| `how` | FY7 | alternating voltage and a battery on the same core: only a changing flux gives a voltage |
| `turns` | FY7 | 600 turns and 6 V against 300, 600 and 1200 turns: 3, 6 and 12 V |
| `power` | FY7 | 6 V × 2 A = 12 V × 1 A = 3 V × 4 A as rectangles of equal area |
| `loss` | FY7 | 10 kW through a line of 1 Ω at 230, 2300 and 23 000 V: 1890, 19 and 0.19 W of heat |
| `chain` | FY7 | the voltages of the Finnish grid: 400, 110 and 20 kV and 230 V at home |
| `sheets` | beyond the core course | eddy currents in a core of 1, 2, 4 and 8 sheets |
| `optimum` | beyond the core course | falling losses and rising costs: the best voltage |

```bash
node animations/engine/export-frames.mjs animations/scenes/transformer/transformer.mjs --clips turns --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/transmission.mjs`; the captions are tested against it.

- School coils of 300, 600 and 1200 turns. One drawn turn stands for a hundred. 6 V is the effective value, so the curve in `how` reaches 8.5 V.
- `how`: without a load. With the battery the flux grows with a time constant of 4 ms, chosen for the picture; in a real school transformer it is often longer. The sign of the second voltage depends on the direction of the winding.
- `power`: an ideal transformer; the lamp always takes 12 W, so it is a different lamp at 12 V and at 3 V.
- `loss`: one phase, 10 kW sent into a line of 1 Ω in all.
- `chain`: three phases, 100 MW, 2 Ω for each conductor over 100 km at every voltage, so that only the voltage changes. Real lines of 20 kV are thinner, shorter and carry far less.
- `sheets`: the classical eddy-current loss, proportional to the square of the thickness. Real iron also has a hysteresis loss that slicing does not remove.
- `optimum`: a model with losses a/U² and building costs bU, scaled so that 100 MW is cheapest at 110 kV. For 800 MW the lowest point is at 440 kV, but the bottom is flat: from 400 to 480 kV the cost is within one per cent. The bar on the axis shows this range. It is no real calculation of costs.

## Figures and sources

| Figure | Source |
|---|---|
| 400, 220 and 110 kV in the main grid; distribution networks from 0.4 to 110 kV | Fingrid, Electricity system of Finland |
| generators at 6 to 20 kV, distribution at 20 kV and 0.4 kV | Aalto University, course material on power systems |
| losses about 4 % of 85 TWh in 2025 | Finnish Energy, Sähkövuosi 2025 (preliminary) |

## Look

Drawing tool `engine/network.mjs`: source, meter, lamp, battery, power station, flux in the core, symbol of a transformer, power line, sliced core. The core with its coils is `transformer` in `engine/magnets.mjs`.
