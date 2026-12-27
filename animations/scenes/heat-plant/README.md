# heat-plant

From fire to electricity: why a part of the heat has to go to the sea, how that heat can warm homes, and how heat is made from electricity and stored. English and Finnish, click-through slides included. Related scenes: [`nuclear-plant`](../nuclear-plant/), [`water-wind`](../water-wind/), [`power-grid`](../power-grid/), [`ball-board`](../ball-board/), [`two-hobs`](../two-hobs/). Idea note: [`lampovoimala-ja-kaukolampo.md`](../../../themes/curriculum-fi/ideas/lampovoimala-ja-kaukolampo.md).

| Clip | Level | Shows |
|---|---|---|
| `plant` | FY2 | boiler, turbine, generator, condenser; 41 of 100 units become electricity |
| `disorder` | beyond the core course | common motion breaks up in collisions and does not come back |
| `carnot` | beyond the core course | the limit 1 − T(cold) / T(hot) |
| `district` | FY2 | the same fuel gives electricity and district heat: 90 of 100 in use |
| `pump` | beyond the core course | an electric boiler and a heat pump |
| `store` | FY3 | a store of hot water in rock, and why it has to be big |
| `hurry` | beyond the core course | most power at 1 − √(T(cold) / T(hot)); a maximum found with the derivative (MAA6) |

```bash
node animations/engine/export-frames.mjs animations/scenes/heat-plant/heat-plant.mjs --clips district --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

The curriculum of FY3 leaves out cyclic processes and all laws of thermodynamics but the first; efficiency belongs to FY2. For the core course `plant`, `district` and `store` make a deck of their own.

## Physics

Model `engine/physics/engines.mjs`; the captions are tested against it.

- `plant`, `district`: steam of 540 °C, cooled at 30 °C or 90 °C. The boiler passes on 90 % and the rest reaches 72 % of the Carnot limit. These shares are typical round values, not those of a certain plant. The best plants reach about 47 % with steam of 600 °C. Small plants that make district heat often get less than 36 units of electricity and more heat.
- `plant`: without a condenser the steam can leave into the air, as in a steam engine; then it stops at 100 °C and one atmosphere, gives less work, and the clean water is lost. How much less is not calculated.
- `disorder`: 36 discs, elastic collisions, energy kept exactly. When the group hits the wall, a part of the common motion returns once. With real numbers of molecules it would be lost for good.
- `carnot`: the limit is for an engine that takes all its heat at one temperature. Steam takes a part of it at lower temperatures, which is one reason why real plants stay below. The 45 % of the real plant is of the heat that the steam takes, to compare like with like; of the fuel it is 41 %.
- `pump`: 60 % of the ideal, a round value, with a difference of 5 °C in both heat exchangers. The result for 80 °C is 2.7, rounded to 3 in the picture.
- `store`: ΔT from E = c m ΔT with the density of water at about 105 °C. The cubes lose heat through 0.4 W/(m² K) on all sides. A store in rock has no insulation: it warms the rock around it, and the same law of size holds roughly.
- `hurry`: the engine itself is ideal, and heat flows into and out of it in proportion to the difference of temperature, equally well on both sides (Novikov; Curzon and Ahlborn). That the result is near real plants is partly luck, because the losses of real plants are of other kinds too.

## Figures and sources

| Figure | Source |
|---|---|
| store in Vantaa: 1.1 million m³, 140 °C, 90 GWh, planned for 2028, two electric boilers of 60 MW | Vantaan Energia |
| electric boilers 2.58 TWh of 34.5 TWh of district heat, Finland 2025 | Energiateollisuus, advance figures of 21 January 2026 |
| best coal plant 47.5 % | GE, Karlsruhe 2016 |

## Look

Drawing tool `engine/boiler.mjs`: boiler, broad arrows, heat engine, a plant from far away, a store in rock. Pipes from `engine/nuclei.mjs`, houses from `engine/plants.mjs`, bars from `engine/bars.mjs`.
