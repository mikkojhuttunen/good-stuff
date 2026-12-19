# random-walk

Many seeded walkers: diffusion in 2D and the Gaussian histogram in 1D. Clips: diffusion, histogram. Physics: engine/physics/stochastic.mjs.

Render: `node animations/engine/export-frames.mjs animations/scenes/random-walk/random-walk.mjs --clips <clip> --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

Options: `lang` en or fi, `text`, `palette`, `style`, `seed` where used. Deterministic: same options give the same frames.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `diffusion` at 0.0, 2.6, 5.2, 10.4 s. Why does the width grow as the square root of time?
* `histogram` at 0.0, 2.6, 5.2, 10.4 s. Why does the width grow as the square root of time?
