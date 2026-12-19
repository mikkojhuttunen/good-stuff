# twilight-sky

The colours of the whole sky in twilight, in the `bench` look with Kolumbus titles. It extends `sky-colour` (one vertical plane, the blue hour at the zenith) and `earth-shadow` (the half sky opposite the sun) to the full dome. Physics in `engine/physics/optics/twilight.mjs`, on `skycolour.mjs` (single scattering in a spherical atmosphere: air, a little haze, an ozone layer):
- a table of the sky's linear RGB radiance on a grid of azimuth from the sun (0 to 180° in 5° steps, mirrored) and 20 elevations from 0 to 90°, for sun elevations +6° to −9° in 1° steps; haze optical depth 0.04 at 550 nm; plus a faint floor of multiply scattered light (5 % of the zenith light, as in `earth-shadow`) so the shadow is not pure black. Between sun elevations the radiance is interpolated in its logarithm, between angles bilinearly;
- twilight geometry: the phases (civil to −6°, nautical to −12°, astronomical to −18°), the sun's lowest elevation at midnight, `lat + dec − 90`, the hour angle of a given elevation and the time the sun takes to sink between two elevations. Sunset is taken at −0.833° (semidiameter plus refraction).

Clips:
- `dome` (18 s): the sky as a panorama (azimuth from the sun across, elevation up) while the sun sinks from +6° to −9° and back. The orange horizon glow under the sun, a pale blue band above it, a violet-blue zenith and the dark opposite horizon (the Earth's shadow, with the pink band above it) appear in turn. The picture is partly adapted to the brightness of the sky (exposure `60 (0.013/Y)^0.8` on the dome's geometric-mean luminance), so the readout gives the real fall: the zenith is about 40 times darker at −4° and about 3·10⁴ times at −9° than at +6°.
- `fall` (16 s): the brightness (log scale) of the zenith and of the sky 10° up towards and opposite the sun against the sun's elevation, with the civil and nautical ranges; three colour swatches for the current elevation. The sun side stays brightest; the opposite sky drops fastest once the Earth's shadow reaches it.
- `latitude` (16 s): the sun's lowest elevation at midnight at midsummer against latitude (52° to 70°), the twilight ranges, Berlin, Helsinki, Oulu and Rovaniemi, and the sky at that elevation (dark below −9°, where the model stops). Helsinki's midnight sun is −6.4°: nautical twilight is just not reached; Oulu −1.6°. Also the length of civil twilight at the equinox (about 34 min at 52°, 43 min at 61°, 61 min at 70°).

Options: `h` (dome, fall: fixed sun elevation), `lat` (latitude: fixed), `aerosol` (default 0.04), `lang`, `text`, `titleFont`.

Tested (`twilight-sky.test.mjs`): determinism, loop seam, en and fi; phases and twilight geometry (Helsinki −6.39°, 30 min of civil twilight at 45°, midnight sun above 66.56°); the table (the zenith falls by hundreds, the sun side is brightest, the log interpolation, the horizon glow orange and the zenith blue, the glow concentrating on the horizon); the display exposure; clip readings.

Left out and approximate: single scattering only (multiple scattering lifts the deep twilight and softens colours; the model is trusted to about −9°, and the clips stop there), one fixed haze, no clouds, no refraction, no ground or sea reflection, no airglow, starlight or city light, no Moon; the table is coarse (5° in azimuth and 1° in sun elevation), so the dome is smooth but not sharp; the brightness adaptation of the dome is a display choice; the colours are computed but drawn with a compressed luminance (hue kept). The Earth's shadow edge is blurred by the 5 % floor and the grid.

Look: the sky as a full panorama on the `bench` palette, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/twilight-sky/twilight-sky.mjs --clips dome --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/dome-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `dome` at 0.0, 3.0, 5.0, 8.0 s. Where does daylight linger longest?
* `fall` at 0.0, 3.0, 5.0, 8.0 s. Where does daylight linger longest?
* `latitude` at 0.0, 2.0, 4.0, 8.0 s. Why are summer nights light in Finland?
