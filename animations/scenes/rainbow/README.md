# rainbow

The rainbow from sunlight in spherical water drops, in the `bench` look. Physics in `engine/physics/optics/raindrop.mjs` (water index, deviation after k internal reflections, Descartes' minimum, Fresnel weights, a 2D ray trace that reuses `refract` from `halo.mjs`). Geometric optics only.

Clips (16 s each):
- `drop`: one raindrop in a parallel beam from the left. Nineteen faint rays show how the rays fan out; the minimum-deviation ray is drawn stronger. One ray (impact parameter b sweeping 0.04 to 0.98 and back) is followed in red and blue light (dispersion exaggerated ×5 in the drawing). Right: the deviation D against b with true indices: the minimum is 138.1° for green light, so the bow is at 180° − D = 41.9°; the marker follows the ray.
- `drop2`: the same with two internal reflections (option `k = 2`): D has its minimum at 231°, the secondary bow at 51°.
- `bow`: the sky seen from the ground with the sun behind the observer; the antisolar point is on the horizon. Dots are random rays (60000 drops, wavelength uniform 0.40 to 0.70 µm, b = √u so each area of the drop gets equal flux) placed at their angle from the antisolar point and a random direction; the spectral rings fade in at the end. Light fills the sky inside the primary bow, nothing arrives between 42.5° and 50.1°, and the secondary bow is fainter (Fresnel weights: roughly a third in this unpolarised model). Right: brightness (counts × weight ÷ sin θ) against the angle for red (> 0.62 µm) and blue (< 0.49 µm) light, smoothed by 0.25° as a stand-in for diffraction; it is not an Airy calculation, so there are no supernumerary bows.
- `sun`: the antisolar point sinks below the horizon as the sun climbs from 0° to 52° and back. The top of the primary bow is 42.4° (red edge) minus the sun elevation and is gone for a sun higher than 42°; the secondary bow is gone above 50.4°. Right: top of each bow against the sun elevation.

Options: `b` (drop clips), `k` (1 or 2), `h` (sun clip, degrees), `seed`, `lang`, `text`.

Tested (`rainbow.test.mjs`): bow angles 42° and 51° with red outside for the primary and inside for the secondary, the analytic impact parameter is the stationary point of the deviation, the geometric trace agrees with the formula, the secondary is fainter, no light in Alexander's band, light inside the primary and outside the secondary, and the scene counts.

Left out: polarisation (the bow is strongly polarised), drop size and supernumerary bows, non-spherical drops, the sun's angular size (0.5°, smears the bow), higher-order bows, the glory.

Look: `bench` palette (orange sun and rays, navy drop, red and navy for the spectrum ends). One new thing: the bow itself is drawn in spectral colours (`spectrumHex(wavelength)`, a piecewise approximation); the colour of a rainbow is its content and no palette stands for it. Reason noted here as the guide asks.

Render: `node animations/engine/export-frames.mjs animations/scenes/rainbow/rainbow.mjs --clips bow --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/bow-plain-bench png mp4`.
