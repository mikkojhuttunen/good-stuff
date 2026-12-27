# hydrogen

Photons, energy levels and line spectra. English and Finnish, click-through slides included. Idea note: [`vedyn-tasot-ja-spektri.md`](../../../themes/curriculum-fi/ideas/vedyn-tasot-ja-spektri.md).

| Clip | Shows |
|---|---|
| `photon` | the electron falls from level 3 to 2: 1.89 eV, 656 nm, red |
| `lines` | four jumps to level 2 build the visible spectrum: 656, 486, 434 and 410 nm |
| `take` | ultraviolet photons of 10.2, 11.0, 12.1 and 15.0 eV meet an atom in its lowest state |
| `star` | the bright lines of a lamp and the dark lines of a star at the same wavelengths |
| `series` | the first four jumps to levels 1, 2 and 3: ultraviolet, visible, infrared |
| `helium` | ionised helium obeys the same formula with Z² = 4, neutral helium does not |

```bash
node animations/engine/export-frames.mjs animations/scenes/hydrogen/hydrogen.mjs --clips photon --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/photons.mjs`: E = −13.6 eV · Z² / n² with the mass of the nucleus included, E = hc/λ in vacuum. In air the visible lines are about 0.2 nm shorter. The helium lines are measured values (NIST, *Handbook of Basic Atomic Spectroscopic Data*).

Simplified: fine structure is left out, and all lines are drawn equally strong. The strips run from 400 to 700 nm; the rest of the series to level 2 (397 nm, 389 nm and so on, down to 365 nm) lies outside. The visible absorption lines of a star start from level 2, so the gas must be hot enough to have atoms there. The photon taken by the gas is soon sent out again, but in any direction, which leaves the line dark. The levels are energies: the picture does not show where the electron is, and a jump has no in-between. The atoms in `helium` are symbols.

Ultraviolet is drawn in blue. The drawn wavelength of a photon follows its real wavelength, but not to scale. Screens cannot show pure spectral colours.

## Look

Levels, photons and spectrum strips from `engine/levels.mjs`.
