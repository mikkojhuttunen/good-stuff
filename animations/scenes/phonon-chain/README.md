# phonon-chain

Normal modes of a chain of masses with the dispersion curve. Clips: mode, sequence, pluck. Physics: ode.chain, chainModeShape, chainModeOmega.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-chain/phonon-chain.mjs --clips <clip> --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

Options: `lang` en or fi, `text`, `palette`, `style`, `seed` where used. Deterministic: same options give the same frames.
