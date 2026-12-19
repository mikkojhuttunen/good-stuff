# rainbow

The rainbow from sunlight in spherical water drops, in the `bench` look. Physics in `engine/physics/optics/raindrop.mjs` (water index, deviation after k internal reflections, Descartes' minimum, Fresnel weights, a 2D ray trace that reuses `refract` from `halo.mjs`). Geometric optics for `drop`, `drop2`, `bow` and `sun`; Airy wave theory for `airy` and `colors`.

Clips (16 s each):
- `drop`: one raindrop in a parallel beam from the left. Nineteen faint rays show how the rays fan out; the minimum-deviation ray is drawn stronger. One ray (impact parameter b sweeping 0.04 to 0.98 and back) is followed in red and blue light (dispersion exaggerated ×5 in the drawing). Right: the deviation D against b with true indices: the minimum is 138.1° for green light, so the bow is at 180° − D = 41.9°; the marker follows the ray.
- `drop2`: the same with two internal reflections (option `k = 2`): D has its minimum at 231°, the secondary bow at 51°.
- `bow`: the sky seen from the ground with the sun behind the observer; the antisolar point is on the horizon. Dots are random rays (60000 drops, wavelength uniform 0.40 to 0.70 µm, b = √u so each area of the drop gets equal flux) placed at their angle from the antisolar point and a random direction; the spectral rings fade in at the end. Light fills the sky inside the primary bow, nothing arrives between 42.5° and 50.1°, and the secondary bow is fainter (Fresnel weights: roughly a third in this unpolarised model). Right: brightness (counts × weight ÷ sin θ) against the angle for red (> 0.62 µm) and blue (< 0.49 µm) light, smoothed by 0.25° as a stand-in for diffraction; this clip is geometric optics, so there are no supernumerary bows (see `airy`).
- `sun`: the antisolar point sinks below the horizon as the sun climbs from 0° to 52° and back. The top of the primary bow is 42.4° (red edge) minus the sun elevation and is gone for a sun higher than 42°; the secondary bow is gone above 50.4°. Right: top of each bow against the sun elevation.

- `airy`: wave theory of the bow. Near the minimum deviation the ray angle is quadratic in the impact parameter, so the amplitude is an Airy integral: I ∝ Ai(t)², t = −sign(θ″)(θ − θ₀)(ka)^(2/3)(2/|θ″|)^(1/3), k = 2π/λ, a the drop radius, θ₀ and θ″ from `bowEdge` (θ″ is the curvature of the bow angle at the stationary b, −9.7 rad per radius² for the primary bow). Left: Ai²(t), the same for every drop, with its zeros (dark fringes at t = −2.34, −4.09, −5.52, …) and the window the right panel shows. Right: green light (0.55 µm), point sun, near 42° for a drop radius sweeping 1 mm → 0.1 mm → 1 mm, against geometric optics (dashed: ∝ 1/√ distance inside the edge, infinite at the edge, zero outside). The first maximum is 1.019/scale inside the edge (0.20° for 1 mm, 0.9° for 0.1 mm), a little light leaks outside the edge, and dark fringes follow inside: the supernumerary bows. The scale goes as a^(2/3), so the fringes spread as the drops shrink.
- `colors`: the bow in colour for a radius sweeping 1 mm → 0.05 mm. Each of 31 wavelengths has its own Airy pattern for both bows (Fresnel weights, water index per wavelength); the sum is drawn as rings on a dark sky, the sun's disc (0.53°, five-point average, option `disc`) smears the fringes, brightness is scaled to the maximum of the frame. Large drops: pure colours, a pink-green supernumerary arc or two inside the primary bow; smaller drops: wider and paler as the wavelengths' fringes stop lining up. Right: red and blue light, point sun, both bows. Below about 0.03 mm the Airy approximation stops being valid (the fogbow is a Mie-scattering effect, not built here).

Options: `b` (drop clips), `k` (1 or 2), `h` (sun clip, degrees), `a` (drop radius in mm, airy and colors clips), `disc` (sun disc in degrees, colors clip), `seed`, `lang`, `text`.

Tested (`rainbow.test.mjs`): the Airy function against known values (Ai(0), Ai(1), Ai(−1), its zeros, the first maximum at −1.019, continuity at the series switch), the Airy maximum sits at t = −1.019 and light leaks outside the edge, the scale goes as a^(2/3), the large-drop average inside the edge approaches geometric optics; bow angles 42° and 51° with red outside for the primary and inside for the secondary, the analytic impact parameter is the stationary point of the deviation, the geometric trace agrees with the formula, the secondary is fainter, no light in Alexander's band, light inside the primary and outside the secondary, and the scene counts.

Left out: polarisation (the bow is strongly polarised), the exact Mie solution (the Airy theory is accurate for radii above roughly 0.05 mm; the fogbow and the glory need Mie), non-spherical and oscillating drops, drop-size distributions, higher-order bows. The `bow`, `drop` and `sun` clips are geometric optics; `airy` and `colors` add the wave theory.

Look: `bench` palette (orange sun and rays, navy drop, red and navy for the spectrum ends). One new thing: the bow itself is drawn in spectral colours (`spectrumHex(wavelength)`, a piecewise approximation); the colour of a rainbow is its content and no palette stands for it. Reason noted here as the guide asks.

Render: `node animations/engine/export-frames.mjs animations/scenes/rainbow/rainbow.mjs --clips bow --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/bow-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `drop` at 0.0, 4.0, 6.0, 8.0 s. Why do rays collect near the turning angle?
* `drop2` at 0.0, 4.0, 6.0, 8.0 s. Why do rays collect near the turning angle?
* `bow` at 0.3, 2.0, 5.0, 11.0 s. Why is the region between the bows dark?
* `sun` at 0.0, 3.0, 5.0, 8.0 s. When is the whole bow below the horizon?
* `airy` at 0.0, 2.0, 4.0, 8.0 s. What makes the bow broader?
* `colors` at 0.0, 2.0, 4.0, 8.0 s. What makes the bow broader?
