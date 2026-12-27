# expanding-space

Space grows, and light stretches with it: from spectral lines to the age of the universe and its oldest light. English and Finnish, click-through slides included. Related scenes: [`hydrogen`](../hydrogen/), [`hot-light`](../hot-light/), [`dark-matter`](../dark-matter/), [`orbits`](../orbits/). Idea note: [`laajeneva-avaruus.md`](../../../themes/curriculum-fi/ideas/laajeneva-avaruus.md).

| Clip | Level | Shows |
|---|---|---|
| `stretch` | FY8 | a wave on its way through growing space |
| `lines` | FY8 | lines of hydrogen shifted by the same factor |
| `hubble` | FY8 | speed in proportion to distance, seen from every galaxy |
| `age` | FY8 | backwards to the beginning: 14.5 billion years at an even pace, 13.8 as measured |
| `glow` | FY8, FY7 | the background radiation: 2970 K then, 2.7 K now |
| `far` | beyond the core course | the way of the light from MoM-z14 |
| `bound` | beyond the core course | what does not grow, and the two values of H |

```bash
node animations/engine/export-frames.mjs animations/scenes/expanding-space/expanding-space.mjs --clips stretch --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/cosmos.mjs`: a flat universe with matter, radiation and a cosmological constant. The captions are tested against it.

- `stretch`: the wavelength grows as the size of space. The doubling and the wavelengths are examples (z = 1).
- `lines`: v = cz and v = Hd hold for small shifts. At z = 0.06 the exact distance today is about 1 % smaller.
- `hubble`: twelve measured supernovae of type Ia, the first ones of the published table that fit the axes. The line is fitted to them through zero: 22 km/s for each million light years, or 73 km/s for each megaparsec. `lines` uses the Planck value 20.7 (67.4). Why the two differ is the open question of `bound`.
- `age`: galaxies fill the box at every moment: space was dense everywhere, there was no middle and no empty space around. The glow stands for a time before galaxies. The model does not say what happened at the very first moment.
- `glow`: atoms formed during tens of thousands of years, not in a moment. The curve shows wavelength times spectral power, scaled to one, so that stretching is a shift on the logarithmic axis.
- `far`: distances are those that a tape measure would give at that moment. The light first moves away because space between us and it grows faster than light travels.
- `bound`: the 110 km/s of Andromeda is towards the Milky Way, without the motion of the Sun around it.

## Figures and sources

| Figure | Source |
|---|---|
| H = 67.4 ± 0.5, matter 0.315, age 13.8 billion years | Planck 2018 results VI |
| H = 73.0 ± 1.0 from near stars and supernovae | SH0ES, Riess and others 2022 |
| MoM-z14, z = 14.44, 280 million years after the beginning | Naidu and others 2026; the record stood in October 2026 |
| speeds and distances of twelve supernovae | Freedman and others 2001, table 6 (HST Key Project) |
| 2.7255 K | Fixsen 2009 |

## Look

Drawing tool `engine/cosmos.mjs`: stretching grid, packets of light, galaxies. Spectra from `engine/levels.mjs`.
