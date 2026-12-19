# ice-halos

Halos and sundogs from hexagonal ice crystals, in the `bench` look. Physics in `engine/physics/optics/halo.mjs` (ice index, vector refraction, 3D passage through two crystal faces, orientations, sundog offset). It is a self-contained geometric-optics model; it does not use the ray-tracer parts.

Clips (16 s each):
- `prism`: one hexagonal crystal seen along its c-axis, turning, in a parallel beam. Seven rays go through their own two faces: rays through two faces two steps apart see a 60° prism and leave deviated (coloured, red and blue, dispersion exaggerated ×10); rays through opposite faces go straight on; rays through adjacent faces (120° apart) mostly reflect totally. Right: the deviation D against the incidence angle (true indices), minimum 21.9°; the marker follows the turning crystal.
- `halo`: sun straight ahead and a cloud of randomly oriented crystals (30000 orientations, both the 60° side-face pair and the 90° side-end pair). The dots are where the observer sees the light, red and blue samples; nothing arrives inside 22° and the rays pile up at the minimum deviation. The fainter 46° ring comes from the 90° prism. Right: surface brightness (counts ÷ sin θ) against the angle from the sun, red edge inside, blue outside.
- `sundogs`: plates falling flat (c-axis vertical, 1.5° wobble), random roll only. Sky window azimuth ±40°, elevation −5° to 45°; the sun climbs from 3° to 30° and back. The light piles up left and right of the sun at 22° for a low sun and farther out for a high one. Right: the sundog's azimuth distance against the sun elevation, from the same 3D tracing (the minimum azimuth the turning plates send light to).

Report: `node animations/scenes/ice-halos/report.mjs` writes the Finnish technical report `courses/FYS-240-Optics/reports/ice-halos-fi.html` (two schematic figures, numbers computed from `halo.mjs`; print to A4 PDF from Chromium, the PDF is not committed). It explains that halos come from small solid hexagonal crystals in cirrus clouds, not from falling dendritic snowflakes, and lists the limits of the model.

Options: `psi` (degrees, prism), `h` (sun elevation, sundogs), `seed`, `lang`, `text`.

Tested (halo.test.mjs and the scene test): index of ice, 22° and 46° minimum deviations, the 2D formula against the 3D passage, Snell's law and total reflection, a random-orientation cloud has nothing inside 22° and a pile-up at 22° with a 46° bump, sundog offset 21.9° at the horizon and growing with elevation, and the scene counts.

Left out: crystal sizes and diffraction (real halos are blurred and sundogs coloured by it), the other halos (circumscribed, parry arcs, tangent arcs), multiple internal reflections, brightness of the true spectrum. Rays are not weighted by exit-face area. Red and blue stand for the ends of the visible spectrum (palette colours, no rainbow).

Look: `bench` palette (orange sun and sunlight, navy crystal, red and navy for the spectrum ends). No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/ice-halos/ice-halos.mjs --clips sundogs --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/sundogs-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `prism` at 0.0, 2.0, 4.0, 6.0 s. Which colour bends least?
* `halo` at 0.5, 3.0, 7.0, 12.0 s. Relate the bright ring to the deviation curve.
* `sundogs` at 0.0, 2.0, 4.0, 8.0 s. Why do plate orientations matter?
