# earth-shadow

The Earth's shadow and the Belt of Venus in the twilight sky opposite the sun, in the `bench` look, with Kolumbus titles. It continues `sky-colour`. Physics in `engine/physics/optics/skycolour.mjs`, now in three dimensions: `skySpectrum3(e, phi, h)` is the single-scattering radiance of the sky in the direction with elevation e and azimuth φ from the sun's azimuth (the old `skySpectrum(e, side, h)` is its φ = 0 or 180 case), and `shadowHeight(e, phi, h)` is the altitude at which a line of sight leaves the Earth's shadow (a point is in shadow when the ray from it to the sun hits the ground).

Clips (14 s each; the sun elevation goes −2.5° + 4.5° cos(2π t / 14 s): +2° → −7° → +2°, option `h` fixes it):
- `panorama`: the half sky opposite the sun (azimuth 90° to 270° from the sun, elevation 0° to 45°). The shadow is a dark dome rising from the horizon, its edge a circle around the antisolar point; just above it the light is warm and reddish (the Belt of Venus), shading to blue-grey higher up. The dashed lines and labels follow the edge (the elevation where the single-scattered brightness first exceeds 5 % of its maximum) and the belt (the elevation of the maximum of brightness × redness³ within 10° of the edge). The edge is at 2.5°, 5.5°, 9° and 21° for sun elevations −1°, −2.5°, −4° and −7°.
- `profile`: the vertical line opposite the sun: the colour strip, the brightness on a log scale (it rises by about three orders of magnitude across the edge) and the red-to-blue ratio against elevation, with the edge and belt marked.
- `height`: why the edge rises: the altitude at which a line of sight leaves the shadow against elevation, for the sun at −1°, −3°, −5° and −7° (faint) and the current elevation (bold). Straight up the altitude is R(1/cos h − 1): 8.7 km at −3°, 48 km at −7°. Below, the sky colour on the same elevation axis, with the edge marked.

Options: `h`, `aerosol` (550 nm optical depth, default 0.05), `lang`, `text`, `titleFont`.

Tested (`earth-shadow.test.mjs`): determinism, no bad numbers, en/fi, the loop seam; no shadow for a sun above the horizon; the straight-up shadow height against the tangent-ray formula for −3°, −5° and −7°; the edge rising as the sun sinks; the 3D sky equal to the old vertical-plane sky and mirror symmetric in azimuth; the belt above the edge and redder than the sky higher up; a dark but not black shadow; the panorama labels.

Left out: refraction (it lifts the sun's rays by about half a degree and shifts the edge slightly), multiple scattering (the shadow is lit by a floor of 5 % of the zenith light, a fixed fraction, not a calculation; in the real sky the shadow is blue-grey and the belt contrast is softer), clouds, mountains and the horizon's haze, the Moon, and the oblique azimuth of the sun-side sky (not shown). The pink of the belt is modest here: single scattering with 0.05 haze gives a warm orange-pink band, the strong magenta of photographs needs the multiply scattered light and the ozone of a clean sky.

Look: `bench` palette, computed colours, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/earth-shadow/earth-shadow.mjs --clips panorama --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/panorama-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `panorama` at 0.0, 2.0, 4.0, 7.0 s. Why does the shadow rise as the Sun sets?
* `profile` at 0.0, 2.0, 4.0, 7.0 s. Why does the shadow rise as the Sun sets?
* `height` at 0.0, 2.0, 4.0, 7.0 s. Why does the shadow rise as the Sun sets?
