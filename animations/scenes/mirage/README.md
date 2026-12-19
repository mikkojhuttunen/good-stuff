# mirage

Mirages by ray tracing, in the `bench` look with Kolumbus titles. It builds on `green-flash` (refraction) and uses a ray tracer in `engine/physics/optics/mirage.mjs`:
- rays are followed in a spherical atmosphere with the Bouguer invariant n r cos β = const; state (r, φ, β) with dr/ds = sin β, dφ/ds = cos β / r, dβ/ds = cos β (n′/n + 1/r), RK4 steps;
- refractivity n − 1 = 77.6·10⁻⁶ P/T (2.73·10⁻⁴ at 288 K), the density falling with a scale height of 8.4 km, temperature falling 6.5 K/km, plus a profile on top: a hot layer on the road (`road`: dT·exp(−h/0.4 m)) or a temperature inversion (`inversion`: a rise of dT through a layer 15 m thick, 60 m up);
- the true altitude of a source at infinity from the direction of the escaping ray against the observer's horizontal, β − φ (`altitudeMap`: true against apparent altitude); the standard atmosphere gives 0.52° at the horizon (with the dip of 0.1° from a height of 10 m).

Clips:
- `road` (16 s): inferior mirage. Rays from an eye at 1.7 m down at 0.08° to 0.6°: rays shallower than the critical angle (cos α = n(0)/n(1.7 m), 0.46° at 40 K) turn before they touch the road, and the eye sees the sky on the road; steeper rays hit it. The height scale is stretched about 60 times.
- `duct` (18 s): a superior mirage and ducting. With a strong inversion (dT swinging to 24 K) rays from 10 m are trapped in the layer and follow the Earth's curve for hundreds of kilometres (the temperature gradient must make the rays curve more than the Earth falls away: about 0.17 K/m); the height is stretched about 400 times.
- `sunl` (16 s): the Novaya Zemlya effect. The Sun sinks from +0.6° to −1.6° (true altitude of the centre) and is drawn in 60 strips through the ray map: with a 16 K inversion it stays above the horizon until its true altitude is below −1°, squeezed flat, and it vanishes where no ray arrives. Right: the map (true against apparent altitude).

Options: `dT` (inversion strength in K for `sunl`, default 16), `dTmax` (peak of the swings in `road` and `duct`), `lang`, `text`, `titleFont`.

Tested (`mirage.test.mjs`): determinism, loop seam, en/fi; refractivity and its gradient; standard refraction at the horizon; the critical angle and turning rays; ducting in a strong inversion and not without; the Novaya Zemlya effect (the Sun visible below the horizon, flattened, gone below about −1.6°).

Left out and approximate: a horizontally uniform profile (no waves in the duct, no turbulence, no variation along the path); a single idealised inversion shape; no wavelength dependence (real mirages show colour fringes and green rims); no atmospheric extinction (the sun disc is not reddened or dimmed in `sunl`); no multiple (stacked) images, though the map allows them (`apparentFor` returns all crossings); the Fata Morgana is not drawn; the strip drawing of the Sun uses the main image only; the inferior mirage image of the Sun, `sunl`'s ground and the sky are drawn colours.

Look: `bench` palette, a sky gradient and dark ground for the Sun panel, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/mirage/mirage.mjs --clips road --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/road-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `road` at 0.0, 2.0, 4.0, 8.0 s. Where would a straight ray appear to originate?
* `duct` at 0.0, 2.0, 4.0, 8.0 s. Where would a straight ray appear to originate?
* `sunl` at 0.0, 2.0, 4.0, 8.0 s. Where would a straight ray appear to originate?
