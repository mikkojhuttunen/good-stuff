# random-walk

Many seeded walkers: diffusion in 2D and the Gaussian histogram in 1D. Clips: diffusion, histogram. Physics: engine/physics/stochastic.mjs.

Render: `node animations/engine/export-frames.mjs animations/scenes/random-walk/random-walk.mjs --clips <clip> --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

Options: `lang` en or fi, `text`, `palette`, `style`, `seed` where used. Deterministic: same options give the same frames.
