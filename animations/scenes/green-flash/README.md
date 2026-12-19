# green-flash

Atmospheric refraction at the horizon and the green flash, in the `bench` look, with Kolumbus titles. It follows `earth-shadow`, which left refraction out. Physics in `engine/physics/optics/refraction.mjs`: Edlén refractivity (2.78e-4 at 550 nm) falling as exp(−z/8.4 km) in a spherical atmosphere, the ray integrated with the Bouguer invariant n r sin ψ = k (midpoint rule, substitution r = R0 + u²). Refraction at 550 nm: 36.3′ at the horizon, 24.7′ at 1°, 9.7′ at 5°, 0.95′ at 45°. Blue is lifted more than red: 36.5″ between 450 and 650 nm at the horizon.

Clips:
- `refraction` (14 s): the sun sinks to the horizon. The dashed circle is where the sun really is, the coloured disc where it appears; it is lifted by about its own diameter and flattened (apparent height 27.9′ at 0.5° and 25.9′ at −0.4°, against 32′). The curve shows refraction against apparent altitude.
- `dispersion` (14 s): the sun's limb at the horizon drawn for several wavelengths, the offsets exaggerated ×15 (option `E`) so they can be seen; the real offset between 450 and 650 nm is about 0.6′.
- `timeline` (20 s, ping-pong): the last seconds of sunset. The rim of the sun is coloured by the set of wavelength-discs still covering each strip; the curves show the visible fraction of the disc for 640, 540 and 460 nm against time, the colour bar the colour of the light that is left. Red ends at −1.3 s, green at 0, blue after +1 s: the flash lasts about 1.3 s at 45° latitude (the sun's vertical rate is 15 cos(lat) arcmin/min).

Options: `h`, `ac` (apparent centre, arcmin), `tt` (timeline seconds), `E` (dispersion exaggeration, default 15), `aerosol` (default 0.03), `lat` (default 45), `lang`, `text`, `titleFont`.

Tested (`green-flash.test.mjs`): determinism and no bad numbers, the refractivity and the refraction table against standard values, blue refracted more than red, the true and apparent altitude inverting each other with the sun flattened, the last light being blue-green, the loop seam.

Left out: mirages and temperature inversions (real flashes are usually mirage-enhanced and last longer), the sun's colour at the horizon beyond the shown extinction (ozone and haze as in `sky-colour`), turbulence, the Moon and planets. The rim brightness is boosted for visibility; the rim is blue-green, not pure green, because the blue light is mostly scattered away.

Look: `bench` palette, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/green-flash/green-flash.mjs --clips timeline --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/timeline-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `refraction` at 0.0, 2.5, 3.8, 5.0 s. How does the air distort the disc?
* `dispersion` at 0.0, 2.5, 3.8, 5.0 s. How does the air distort the disc?
* `timeline` at 0.0, 6.0, 7.5, 8.5 s. Why is the flash so brief?
