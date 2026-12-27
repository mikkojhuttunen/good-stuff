# fibre-optics

Why light bends, when it cannot get out of glass, and how a fibre carries messages under the sea. English and Finnish, click-through slides included. Related scenes: [`lens-focusing`](../lens-focusing/), [`rainbow`](../rainbow/), [`decibels`](../decibels/). Idea note: [`taittuminen-ja-valokuitu.md`](../../../themes/curriculum-fi/ideas/taittuminen-ja-valokuitu.md).

| Clip | Level | Shows |
|---|---|---|
| `bend` | FY7 | wave crests slow down in glass one edge first, and the beam turns: 45° → 28° |
| `law` | FY7 | 20, 40, 60 and 80° in air: the angles are not in proportion, their sines are |
| `critical` | FY7 | from glass to air: 20° → 31°, 35° → 59°, 41.8° → 90°, then total reflection |
| `fibre` | FY7 | core 1.48, cladding 1.46: 20° leaks, 10° stays, the cone of 14° |
| `cable` | FY7, FY5 | Helsinki to Rostock in 5.7 ms, 0.2 dB/km, amplifiers |
| `thin` | beyond the core course | flashes spread in a thick core; in a thin core light is a wave |
| `fastest` | beyond the core course, MAA6 | an orienteer on a field and a marsh finds the law of refraction |

```bash
node animations/engine/export-frames.mjs animations/scenes/fibre-optics/fibre-optics.mjs --clips critical --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/optics/snell.mjs`, checked against the ray tracer `raytrace.mjs`; the captions are tested against it.

- Glass 1.50, air 1.00. The speeds are rounded to 300 000 and 200 000 km/s. The crests in `bend` are drawn far apart; the beam is far wider than a real wavelength.
- `law`, `critical`: the half disc lets rays through its centre cross the round side straight. The reflected share is the Fresnel value for unpolarised light. The weak reflection in `law` is drawn stronger than it is.
- `fibre`: step-index fibre, core 50 µm, rays in the plane of the axis. The picture is not to scale. A ray that leaves the core meets the outer side of the cladding at 80.5°, far above the critical angle there (43.2°), so it would not get out into air; the plastic coating absorbs it. 2.4 million reflections in a kilometre is a count for the ray at 10°. A total reflection loses nothing; the glass itself absorbs and scatters (0.2 dB/km in `cable`).
- `cable`: 1173 km, group index 1.468, 0.2 dB/km. Real losses are often a little smaller. The spacing of 100 km between amplifiers is an example, not that of the real cable. Delays of the equipment are left out.
- `thin`: difference in arrival between the straight ray and the steepest guided ray, 68 ns in a kilometre. All rays are taken as equally strong, so a flash becomes a box of the same area; the vertical scale is enlarged 4 times at 1 km and 6 times at 3 km. Graded-index fibres reduce the spread a great deal. The thin core has only one mode at 1550 nm; its shape is drawn as a Gaussian curve. With a core of 8.2 µm and a numerical aperture of 0.14, about 80 % of the light is in the core (Gaussian estimate).
- `fastest`: field 3.0 m/s, marsh 1.2 m/s, 100 m of field, 200 m of marsh, 300 m sideways. Light takes a path whose time is stationary, usually the shortest.

## Figures and sources

| Figure | Source |
|---|---|
| cable of 1173 km, eight fibre pairs | Cinia, C-Lion1 |
| 0.18 to 0.20 dB/km at 1550 nm, core 8.2 µm | data sheets of standard single-mode fibre (ITU-T G.652) |

## Look

Drawing tool `engine/refraction.mjs`: ray, glass block, half disc, wave crests, fibre, zigzag.
