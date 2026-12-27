# greenhouse

Why the Earth is not a ball of ice, and why more carbon dioxide warms it. English and Finnish, click-through slides included. Idea note: [`kasvihuoneilmio.md`](../../../themes/curriculum-fi/ideas/kasvihuoneilmio.md).

| Clip | Shows |
|---|---|
| `balance` | 238 W/m² in, 238 W/m² out: −19 °C without a greenhouse effect |
| `spectra` | sunlight peaks at 0.5 µm, the light of the Earth at 10 µm; some gases stop only the second |
| `molecule` | carbon dioxide bends and its charges get out of line, nitrogen stays symmetric |
| `layer` | one layer of air that takes 78 % of the infrared: +15 °C |
| `more` | doubled carbon dioxide: radiation leaves from higher and colder air until everything has warmed by 1 °C |
| `doubling` | the logarithm: every doubling adds 3.7 W/m²; with feedbacks 3 °C |

```bash
node animations/engine/export-frames.mjs animations/scenes/greenhouse/greenhouse.mjs --clips balance --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/climate.mjs`: solar constant 1361 W/m², albedo 0.30, Stefan–Boltzmann law, temperature falling 6.5 °C per kilometre, forcing 5.35 W/m² · ln(C/C₀) (Myhre et al. 1998). Carbon dioxide in 2025: 426.8 ppm (WMO). Warming of 3 °C for a doubling, likely range 2.5–4 °C: IPCC AR6.

Simplified: one temperature for the whole Earth, no clouds, winds or seasons. The balance comes to −18.6 °C, often rounded to −18. The reflection is kept at today's 30 % although the picture shows ice; an icy Earth reflecting 60 % would be at −52 °C. Water vapour is the strongest greenhouse gas, but its amount follows the temperature. The air also takes some sunlight, which is left out. The gas bands in `spectra` are drawn as boxes; real absorption is made of thousands of lines. `layer` is a model, not the real air: 78 % is chosen to give +15 °C. In `more` the time scale is that of a layer of water 100 m deep; the deep sea makes the real change slower. The molecule in `molecule` bends far more than a real one. The warming of 1 °C in `more` is for the gas alone, about 1.2 °C in detailed calculations.

The model gives the direction and the size of the effect. It is not a forecast.

## Look

Ground, air layer, radiation arrows and molecules from `engine/atmosphere.mjs`, the photon from `engine/levels.mjs`.
