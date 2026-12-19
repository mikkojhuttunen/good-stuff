# grating

How the far-field pattern of N equal slits is built from two factors, in the `bench` look. Three graphs share the axis sin θ: the envelope (one slit, blue), the interference of N point sources (orange), and their product, the observed pattern (red, envelope dashed behind it). Dotted verticals mark the principal maxima sin θ = m λ / d; a hollow dot on the observed graph is an order the envelope has removed.

Clips (options `N`, `a`, `d` fix the values):
- `slits` (16 s): N = 1 to 8, two seconds each, with a 0.7 s smooth change between counts; a = 1.2 λ, d = 6 λ. The peaks stay where they are and get sharper; N − 2 weak maxima sit between neighbouring peaks. The slits are drawn to scale on the left (16 px per wavelength) and appear one by one.
- `envelope` (15 s): N = 4, d = 6 λ, the slit width a holds at 1.2, 1.5, 2, 3, 4, 5 λ and glides between. When d / a is a whole number (a = 1.5, 2 and 3 give 4, 3 and 2) the orders at multiples of that number are missing.

Physics: `engine/physics/diffraction.mjs` (`singleSlit`, `grating`); tests check the formula against a numerical Fraunhofer integral. The interference factor is `grating` with a vanishing slit width, so it is exactly [sin Nδ / (N sin δ)]².

Look: `bench` palette, accent blue for the single-slit factor, orange for the N-source factor, red for the observed pattern; graphs from `engine/plot.mjs`. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/grating/grating.mjs --clips slits --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/slits-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `slits` at 1.0, 3.0, 7.0, 15.0 s. Eight slits sharpen the peaks.
* `envelope` at 1.0, 6.0, 8.5, 13.5 s. Can the slit width erase a grating maximum?
