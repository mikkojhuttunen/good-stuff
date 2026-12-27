# two-hobs

A hot plate against an induction hob. English and Finnish, click-through slides included. Idea note: [`liedet-vastus-ja-induktio.md`](../../../themes/curriculum-fi/ideas/liedet-vastus-ja-induktio.md).

| Clip | Shows |
|---|---|
| `race` | the same 2 kW and 1.5 litres: 5 min 21 s and 5 min 46 s |
| `where` | stacked energy bars up to boiling: 78 % and 73 % into the water |
| `eddy` | the changing field drives currents in the bottom of the pot, largest when the coil current changes fastest |
| `off` | after switching off the hot plate warms the water by 8 °C more |
| `full` | 1.8 kW against 3.5 kW: speed comes from the power, the price of a boil hardly changes |
| `metal` | the current runs in a thin layer; the same current makes 65 times less heat in aluminium than in magnetic steel; a magnet as the test at home |

```bash
node animations/engine/export-frames.mjs animations/scenes/two-hobs/two-hobs.mjs --clips race --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/heat.mjs`: three heat capacities (hob, pot, water) joined by conductances, with losses to the room. The values are rounded choices, not measurements of a product. They give efficiencies of 73 % and 78 %, inside the range of published tests (about 72 to 80 % for electric resistance, 78 to 92 % for induction). In the model the order depends on the contact between plate and pot: with a very good contact the hot plate wins by some seconds, and with 3 litres of water the two are equal to 3 seconds. The tests differ: with a large pot the two can be equal, and with a small one induction gains more. So do not read the 5 percentage points as a law.

Simplified: even temperature in each part, a constant heat flow between them, no boiling at the bottom before the water is at 100 °C. `eddy` shows the current of the bottom exactly a quarter period behind; in thick steel it is less. `metal` uses 6 × 10⁻⁷ Ωm and a relative permeability of 200 for steel; real steels vary a lot. The resistances are for one square of the layer, that is resistivity divided by depth. The electricity price in `full` is an example.

## Look

Pots, hobs and the planar coil from `engine/kitchen.mjs`, eddy currents from `engine/magnets.mjs`, bars from `engine/bars.mjs`.
