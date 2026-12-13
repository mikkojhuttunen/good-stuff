# phonon-chain

A chain of N = 15 masses and springs, sideways displacement, in the SSP course atom and spring style (`engine/atoms.mjs`). Clips: `mode` (one normal mode, both ends fixed, `n`), `sequence` (n = 1, 2, 4, 15), `pluck` (one mass displaced, all modes at once), `halfopen` (fixed left end, free right end; the free end is an antinode), `travelling` (a transverse wave moving in +k, wave numbers 0.2, 0.5, 0.9 pi/a; `dir: -1` for -k, with the full-zone dispersion curve), `travellingL` (the same for a longitudinal wave: the atoms move along the chain, with a displacement profile below it; the longitudinal springs are twice as stiff as the transverse ones, as in `phonon-polarisations`). Both travelling clips share one time scale, so they can later be joined in one picture.

Physics: `engine/physics/ode.mjs` (fixed ends), `engine/physics/lattice.mjs` (fixed-free chain, dispersion). `N` is an option; the spacing shrinks to fit.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-chain/phonon-chain.mjs --clips halfopen --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.
