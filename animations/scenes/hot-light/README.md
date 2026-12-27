# hot-light

The light of hot bodies, from an iron bar and a filament lamp to people and stars. English and Finnish, click-through slides included. Related scenes: [`greenhouse`](../greenhouse/), [`photoelectric`](../photoelectric/), [`hydrogen`](../hydrogen/). Idea note: [`kuuman-kappaleen-vari.md`](../../../themes/curriculum-fi/ideas/kuuman-kappaleen-vari.md).

| Clip | Level | Shows |
|---|---|---|
| `bar` | FY7 | an iron bar at 20, 500, 800 and 1200 °C: it always radiates, and at last it glows |
| `peak` | FY7 | 3000 to 5772 K: the peak moves to shorter waves, temperature times wavelength stays 2.9 mm K |
| `power` | FY7 | 300, 600 and 1200 K: 1, 16 and 256 squares, the fourth power |
| `lamp` | FY7 | a filament of 2700 K: 5 % visible; why it cannot be as hot as the Sun; an LED |
| `camera` | FY7 | a person radiates about 850 W and gets 710 W back; a shiny mug deceives the camera |
| `stars` | FY7, FY8 | Betelgeuse, the Sun and Rigel: colour and temperature, and why no star is green |
| `quanta` | beyond the core course, FY8 | the old theory against the measured curve; packets of light |

```bash
node animations/engine/export-frames.mjs animations/scenes/hot-light/hot-light.mjs --clips bar --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/thermal.mjs` (spectrum, total power, colour, exchange with the walls, what a thermal camera shows); the captions are tested against it.

- Every body is taken as black, except the shiny mug. Real iron, tungsten and skin radiate a little less than a black body.
- Visible light: 0.4 to 0.7 µm. The colours are calculated from the spectrum with the light of the Sun as white. Eyes adapt, so a star or a lamp can look whiter than the disc here.
- `bar`: both axes are logarithmic. In a dark room a faint red can be seen from about 500 °C; the brightness of the drawing is not to scale.
- `lamp`: 60 W and 8 W are typical lamps of about 800 lumens.
- `camera`: skin 33 °C without clothes, room 20 °C, area 1.7 m². With clothes the surface is cooler, about 27 °C, and the loss is about 70 W. Air carries heat away as well. Emissivity 0.95 and 0.05 for the mugs.
- `stars`: Betelgeuse is called a red star. The calculated colour of 3500 K is orange. The size of the discs says nothing about the size of the stars.
- `quanta`: the old theory is that of Rayleigh and Jeans at 5772 K. At 3 µm it gives 1.6 times too much, at 10 µm 1.1 times. The energy kT is compared with that of one photon.

## Figures and sources

| Figure | Source |
|---|---|
| Sun 5772 K | IAU nominal value |
| Betelgeuse about 3500 K, Rigel about 12 100 K | tables of star temperatures; values vary by a few hundred kelvins |
| filament about 2700 K, 5 to 7 % visible | HyperPhysics; calculated here |
| cosmic background 2.725 K | COBE and later satellites |

## Look

Drawing tool `engine/radiator.mjs`: glowing bar, star, filament lamp, LED, person and mug in a thermal camera, visible band in a graph.
