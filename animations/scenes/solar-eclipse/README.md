# solar-eclipse

The Moon's shadow on the Earth, Baily's beads, the diamond ring and the corona, in the `bench` look with Kolumbus titles. It reuses the Moon and Sun geometry of `lunar-eclipse`. Physics in `engine/physics/optics/solar-eclipse.mjs`:
- the cones: the umbra radius at distance x behind the Moon is R_moon − x (R_sun − R_moon)/D, negative beyond the tip (the antumbra, an annular eclipse); the penumbra radius is R_moon + x (R_sun + R_moon)/D. The umbra is about 374 000 km long, so the Earth at 357 000 to 406 000 km from the Moon is just inside or outside it: the Moon's angular size is 1.065 of the Sun's at perigee and 0.935 at apogee;
- the path: width 2 |r_umbra at the Earth| (about 214 km at perigee), the shadow runs over the ground at about 1.022 − 0.465 cos φ km/s (the Moon's orbital speed minus the Earth's rotation: 0.56 km/s at the equator), so totality lasts at most about 6.4 minutes;
- the light: the visible fraction of the Sun's disc, a ring integral with limb darkening I(μ) = 1 − 0.6 (1 − μ) and the arc covered by the Moon, from 1 down to 0 in totality;
- the Moon's edge: a deterministic irregular limb profile (harmonics k = 3..240, about 0.0035 solar radii rms, i.e. mountains and valleys of a few arcseconds) is what breaks the last sunlight into Baily's beads.

Clips:
- `geometry` (16 s): plan view along the Sun-Moon-Earth line (true scale along the axis, the sideways scale stretched 8 times): penumbra, umbra and antumbra while the Moon's distance swings from perigee to apogee and back: total, then annular. Readouts: distance, size ratio, path width, longest duration.
- `contacts` (20 s): the Sun and the Moon from the ground (drawn as through a filter; the pink chromosphere, prominences and the corona are displayed in totality only), the time stretched near totality. Right: a 40× magnified view of the contact edge with the beads, and the light level on a log scale against real time (it falls to about 10⁻⁶ of full sunlight, a floor taken for the corona and the sky). Options `ratio` (below 1 gives an annular eclipse) and `b` (miss distance, solar radii).
- `path` (16 s): the Earth seen from the Sun; the penumbra (partial eclipse) and the dark path of totality sweeping at 20°N; speed, path width and longest duration.

Options: `ratio`, `b`, `dist` (Moon distance in km for `geometry` and `path`), `lang`, `text`, `titleFont`.

Tested (`solar-eclipse.test.mjs`): determinism, loop seam, en/fi; the umbra length, the size ratios, total or annular; path width and duration; the flux fraction (zero in totality, monotonic, the annular floor); the limb profile; the phases in the timeline; the annular option; the path width in the clip.

Left out and approximate: the shadow bands (not modelled); the corona is seeded streamers, not data, and its brightness is a boosted display; the flat Sun disc with a simple limb darkening law; the swath in `path` is the perpendicular width seen from the Sun (wider on the ground near the limb); the path is a straight line at fixed latitude (a real one curves); no curvature of the Earth's shadow cone at the surface, no eclipse magnitude map; times are real minutes only in the light curve.

Look: `bench` palette, a dark sky panel `#0B1530`, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/solar-eclipse/solar-eclipse.mjs --clips contacts --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/contacts-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `geometry` at 0.0, 2.0, 4.0, 8.0 s. When is the eclipse annular?
* `contacts` at 0.0, 2.0, 5.0, 8.0, 10.0 s. Identify the last contact.
* `path` at 0.0, 2.0, 4.0, 8.0 s. Why is the path of totality so narrow?
