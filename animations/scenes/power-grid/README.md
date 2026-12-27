# power-grid

How a power plant works together with the grid, with public figures of the Finnish system. English and Finnish, click-through slides included. Continues [`generator`](../generator/). Idea note: [`sahkoverkko-ja-vaihe.md`](../../../themes/curriculum-fi/ideas/sahkoverkko-ja-vaihe.md).

| Clip | Shows |
|---|---|
| `sizes` | one turbine, the farm of Piiparinmäki, Olkiluoto 3, all wind power and the record of consumption |
| `sync` | the switch may close when the two voltages are in phase |
| `angle` | P = P₀ sin δ: the rotor hangs on the grid as if on a spring |
| `limit` | past 90° the rotor runs away and is cut off |
| `inertia` | Olkiluoto 3 stops: the frequency with much and with little rotating mass |
| `support` | wind power behind power electronics: following or supporting the grid |
| `reactive` | current behind the voltage: cos φ, and a capacitor that cancels the delay |

All but `sizes` go beyond the core of the Finnish course FY7.

```bash
node animations/engine/export-frames.mjs animations/scenes/power-grid/power-grid.mjs --clips inertia --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Figures and sources

| Figure | Value | Source |
|---|---|---|
| Piiparinmäki | 41 turbines: 13 of 4.2 MW and 28 of 5.6 MW, 211 MW; hub 150 m (155 m in another source) | release of the opening, 28 September 2022 (sttinfo.fi) |
| Wind power in Finland, end of 2025 | 2002 turbines, 9433 MW; built in 2025: 158 turbines, 1023 MW, so 6.5 MW each | Renewables Finland, statistics 2025 |
| Wind power made in 2025 | 27.9 % of 79 TWh, 22 TWh, so about 2500 MW on average | Finnish Energy, Sähkövuosi 2025 (preliminary) |
| Record consumption | 15 553 MW, a quarter of an hour on 8 January 2026 | Fingrid, report on the winter 2025–2026 (another Fingrid slide set gives 15 609 MW) |
| Olkiluoto 3 | 1600 MW; when it trips 300 MW of load is cut at once, so 1300 MW are missing | Nordic TSOs, Requirements for minimum inertia, 2025 |
| Rotating energy of the Nordic grid | usually 120 to 280 GWs | Fingrid, Inertia of the Nordic power system |
| Lowest frequency allowed after a fault | 49.0 Hz | Nordic TSOs, as above |
| Fast frequency reserve | at most about 300 MW in the Nordic countries | Fingrid, Reserves |
| Supporting controls asked of new wind and solar plants in areas with much converter power | from October 2026 | Fingrid releases, 25 September and 9 November 2026 |

## Physics

`engine/physics/grid.mjs`.

- `sync`, `angle`, `limit`: the swing equation δ'' = (πf₀/H)(p − p₀ sin δ) − Dδ' with H = 6 s and p₀ = 1.8 times the rating. These are typical values, not those of any plant.
- `inertia`, `support`: 2E/f₀ · f' = −ΔP + reserves + load relief. The reserves (1450 MW, full at 49.5 Hz) follow with a delay of 4 s, which is our choice. The first slope, 0.12 and 0.27 Hz/s, needs only E and ΔP. The depth of the dip depends on the delay, so it is an example and not a forecast: with delays from 2 to 6 s the lowest frequency is 49.40 to 49.01 Hz at 120 GWs and 49.53 to 49.34 Hz at 280 GWs.
- `reactive`: two currents added, u and i as sines; the resistive power stays the same.

Simplified: one phase instead of three, a line without losses, one machine against a strong grid. Protection cuts the plant off at 180° here; real relays act earlier. The later return to 50 Hz by slower reserves is left out. The voltage arrows leave out that a real generator also controls its voltage. A wind turbine does have a heavy rotor, but behind power electronics it does not take part by itself. The maximum power of wind turbines is not their mean power. `support` shows one battery as an example; other devices do the same work.

## Look

Turbine, plant, pylon, wheels and phasors from `engine/grid.mjs`; circuit symbols from `engine/circuit.mjs`.
