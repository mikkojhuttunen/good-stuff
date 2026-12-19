# noctilucent

Noctilucent clouds, in the `bench` look with Kolumbus titles. It continues `twilight-sky` (the sky colours) and `earth-shadow`. Physics in `engine/physics/optics/nlc.mjs` (geometry, colour via `skycolour.mjs`, frost point), sky background from `twilight.mjs`:
- the ice layer at 83 km is lit when the sun's ray to it clears the Earth: overhead the layer is lit until the sun is `acos(R/(R+83))` = 9.2° below the horizon; farther towards the sun it stays lit later, up to about 18° (when only a sliver at the horizon is left). Visible elevations come from the layer's geometry, `atan(((R+h) cos θ − R)/((R+h) sin θ))`;
- the colour: the sun's ray reaches the cloud along a long tangent path through the lower atmosphere (air, haze, ozone from `columns` and `tauOf`) and is scattered by ice particles of about 50 nm (intensity ∝ λ⁻³): deep in the lit zone the ozone's Chappuis band takes yellow and red and the cloud is silvery blue; near the edge of the shadow the ray grazes the dense air and the cloud is faint and orange;
- the season: a temperature profile of the middle atmosphere (stratopause 265 K at 50 km, mesopause 130 K at 88 km in summer, 185 K at 100 km in winter), the frost point of water vapour from the Murphy–Koop ice pressure (4 ppmv, pressure 1 Pa at 80 km, scale height 5.8 km: 147 K at 83 km), and a mesopause temperature through the year at 60° N (130 K at day 193, 190 K in winter): ice forms from about 5 June to 18 August.

Clips:
- `geometry` (16 s): a cross-section of the Earth (true horizontal scale, vertical stretched ×2), the sun's rays at depression 0° → 18° → 0°, the Earth's shadow and the lit part of the layer with its elevation range (to 41° at 10°, 6° at 14°, 1° at 18°).
- `sky` (18 s): the view towards the sun's azimuth (±75°, elevation 0–30°) with the depression 3° → 17° → 3°: the twilight sky, and cloud waves (bands of 70 and 35 km, patchy, drifting, supersampled) with the lit zone shrinking towards the horizon; the clouds are shown once the sky is dark enough (depression above about 6°).
- `season` (16 s): the temperature profile at the date of a sweep through the year, the frost point (dashed), where ice forms (blue), and the mesopause temperature through the year with the noctilucent season shaded.

Options: `dmax` (geometry maximum depression), `d` (fixed depression in `geometry` and `sky`), `lang`, `text`, `titleFont`.

Tested (`noctilucent.test.mjs`): determinism, loop seam, en and fi; the critical depression of 9.2°, the visible elevations falling with depression and none beyond 19°; the cloud colour; the frost point, season dates and profiles; clip readings and the pattern.

Left out and approximate: the lit test in `sky` is the flat-sky approximation depression − θ cos(azimuth) (the exact vertical-plane test is used in `geometry`); no refraction and no atmospheric shadow height (the lower air dims the ray before the geometric shadow: real clouds are seen up to about 16°); particle size, number and the cloud brightness are schematic; the wave patterns are made up, not data (real clouds show bands, billows, whirls and veils); the temperature profiles and the pressure are rough models, not CIRA or satellite data; single scattering sky for the background; no gravity-wave physics, no rocket exhaust or meteoric smoke nuclei, no polar mesospheric summer echoes.

Look: sky panels on the `bench` palette; Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/noctilucent/noctilucent.mjs --clips sky --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/sky-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `geometry` at 0.0, 2.0, 4.0, 8.0 s. Why can high clouds shine after sunset?
* `sky` at 0.0, 2.0, 4.0, 8.0 s. Why can high clouds shine after sunset?
* `season` at 0.0, 2.0, 4.0, 8.0 s. Why are these clouds a summer phenomenon?
