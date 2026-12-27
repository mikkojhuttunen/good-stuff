# solar-cell

Electricity without anything turning: from one photon to a roof in Helsinki. English and Finnish, click-through slides included. Related scenes: [`photoelectric`](../photoelectric/), [`hot-light`](../hot-light/), [`power-grid`](../power-grid/), [`water-wind`](../water-wind/), [`electric-car`](../electric-car/). Idea note: [`aurinkokenno.md`](../../../themes/curriculum-fi/ideas/aurinkokenno.md).

| Clip | Level | Shows |
|---|---|---|
| `photon` | FY8 | a photon frees at most one electron in silicon; what is too much turns into heat |
| `junction` | FY8, FY6 | the field between two layers sorts the charges, and a current runs through a lamp |
| `spectrum` | FY8, FY7 | what is lost of sunlight: 23 units pass, 33 turn into heat; the limit is about 30 |
| `power` | FY6 | power as the area of a rectangle, largest at 0.63 V |
| `inverter` | FY7 | four switches and pulses make alternating current |
| `roof` | FY2 | 6 kW on a roof in Helsinki, month by month |
| `tandem` | beyond the core course | the best energy gap, and two layers |

```bash
node animations/engine/export-frames.mjs animations/scenes/solar-cell/solar-cell.mjs --clips photon --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/solar.mjs`; the captions are tested against it.

- The curriculum of FY6 leaves out the properties of semiconductors. FY8 names the solar cell as an example of a quantum structure. The clips use only a gap, electrons and holes.
- `photon`: energy gap of silicon 1.12 eV. That silicon takes up light near the gap only weakly, because the electron also needs a push from the lattice, is left out.
- `junction`: not to scale. The upper layer is less than a micrometre thick, the lower one about 150. Most electrons drift about before they come to the field by chance. The field exists before the light comes: near the boundary electrons of the upper layer have filled holes of the lower one, which leaves fixed charges on both sides.
- `spectrum`, `tandem`: sunlight as a black body of 5778 K scaled to 1000 W/m². The limit is the detailed balance of Shockley and Queisser with radiation from one side of the cell at 300 K. With the measured spectrum on the ground the numbers are a little higher: about 33 % for silicon and 33.7 % for the best single gap.
- `power`: a cell of 18 cm by 18 cm, 40 mA/cm² and 0.72 V, one diode, no resistance: 24 %. In a panel some is lost between the cells and in the glass, so the roof uses about 22 %.
- `inverter`: 20 pulses in a period, real ones have hundreds. A real inverter often raises the voltage first.
- `roof`: height of the Sun at noon in the middle of each month at the latitude of 60.2°.

## Figures and sources

| Figure | Source |
|---|---|
| energy of each month for 1 kW, south, 44 degrees, 974 kWh a year | PVGIS of the European Commission, mean of 2005 to 2023, read from a page that quotes it |
| silicon record 28.1 % | Solar cell efficiency tables, version 68, 2026 (AMOLF charts) |
| two layers 35.5 % | certified by the European Solar Test Installation, July 2026 (news) |
| electric car 18 kWh for 100 km | scene `electric-car` |

## Look

Drawing tool `engine/panel.mjs`: panels, the Sun, bands, holes, layers and a bridge of four switches. Photons and electrons are from `engine/levels.mjs`.
