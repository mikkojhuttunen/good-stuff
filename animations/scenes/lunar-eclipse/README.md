# lunar-eclipse

The Earth's shadow on the Moon and why the eclipsed Moon is red, in the `bench` look with Kolumbus titles. It continues `earth-shadow` (shadow geometry) and `green-flash` (refraction). Physics in `engine/physics/optics/eclipse.mjs`:
- the geometry: the umbra and penumbra cones of the Earth at the Moon's distance (angular radii 41.1′ and 73.1′, against the Moon's 15.5′; the umbra enlarged by 2 % for the air, the traditional Danjon rule, in the umbral magnitude);
- the red light: sunlight that grazes the Earth's atmosphere at tangent height h is bent towards the shadow axis by δ(h) = (n − 1) e^(−h/H) √(2π (R + h)/H), 1.1° at the ground, and reaches the plane of the Moon at distance y = R + h + d (α − δ) from the axis, α being the angle of the ray against the axis across the Sun's disc. Flux conservation (a ring of heights dh maps to a ring dy, dy/dh = 1 + d δ/H) gives the irradiance there in units of full sunlight, with the transmission along the limb path (Rayleigh, aerosol, a smooth Gaussian ozone layer from `skycolour.mjs`). The atmosphere spreads the light out thinly: 10⁻⁶ to 10⁻³ of full sunlight in the umbra, red because the blue is scattered away along the long path.

Clips:
- `geometry` (16 s): plan view along the Sun-Earth-Moon line (true scale along the axis, the sideways scale stretched 6.4 times): penumbra and umbra, and the Moon on a central pass, in the colour computed for its position; the phase (penumbral, partial, total) and the umbral magnitude.
- `limb` (16 s): zoom on the Earth's edge with rays grazing the air at heights from 0 to 55 km, coloured by what survives; one ray sweeps from 1 to 41 km, with its bend (drawn 8 times larger) and where it lands in the shadow. Right: the bend against height, and the transmission at 650, 550 and 450 nm. The light for the centre of the umbra grazes the air at about 1.2 km (the bend must equal the Earth's angular radius seen from the Moon, 0.95°).
- `moon` (18 s): the shadow plane at the Moon's distance: the Moon (with a few maria) moves along a track (option `gamma`, the distance of closest approach to the axis, default 1000 km), each point in the colour of the light that reaches it. Right: the colour of the light against distance from the axis and its brightness on a log scale.

Options: `gamma`, `aerosol` (stratospheric haze, optical depth at 550 nm, default 0.03; a volcanic eruption makes the umbra much darker), `lang`, `text`, `titleFont`.

Tested (`lunar-eclipse.test.mjs`): determinism, loop seam, en/fi; the angular radii of umbra and penumbra; the bend at the limb and its fall with height, blue bent more than red; the height that lights the centre of the umbra; the transmission (red passes, blue is lost) and the smooth ozone slant column; the brightness (1 outside the penumbra, falling smoothly, 10⁻⁶ to 10⁻³ in the umbra, red); the phases.

Left out and approximate: one atmosphere for the whole limb ring (no clouds, no local weather, no dependence on where on Earth the limb is: the real umbra shows the sunrises and sunsets all round the world at once); the model is 1D in the plane through the axis (with a smoothing at the axis for the finite Sun); a standard exponential atmosphere with the Gaussian ozone layer; no limb darkening of the Sun; the Moon's brightness is shown on a compressed log scale so that the umbra stays visible (full sunlight is not 10⁵ times brighter on the screen); the turquoise fringe at the umbra's edge seen in photographs is faint in this model.

Look: `bench` palette, computed colours, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/lunar-eclipse/lunar-eclipse.mjs --clips moon --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/moon-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `geometry` at 0.0, 2.5, 4.0, 6.0 s. Which edge leaves the shadow first?
* `moon` at 0.0, 2.5, 4.0, 6.0 s. Which edge leaves the shadow first?
* `limb` at 0.0, 2.0, 4.0, 8.0 s. How can light reach the umbra?
