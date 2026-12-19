# interference

Clips that use the phase accumulation of the ray tracer (`optics/raytrace.mjs` carries optical path length and phase shifts; `optics/coherence.mjs` sums beamlets coherently).

| Clip | Shows |
|---|---|
| `michelson` | One mirror of a Michelson interferometer moves one wavelength; the output goes bright, dark, bright, dark, bright. The curve is computed by tracing the interferometer at 81 mirror positions, not from a formula |
| `fringes` | Two plane waves cross at ±α; the screen shows fringes of spacing λ / (2 sin α) while α changes |

Exported helpers for your own scenes and tests: `michelsonIntensity(d, wl)`, `crossingBeams(alpha)`, `fringeLine(...)`, `fringeSpacing(...)`.
Options as in the other scenes; `wl` and `alpha` can be set. Idealised beamsplitter (no extra phase between its two sides; use `phiR` in `parts.mjs` for a real plate).
Try `--palette bench --style plain` for the white optics look.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `michelson` at 2.0, 4.445, 5.25, 6.055, 8.0 s. How many intensity cycles did one wavelength produce?
* `fringes` at 1.5, 3.2, 4.5, 6.6 s. A larger crossing angle gives closer fringes.
