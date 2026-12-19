# phonon-chain

A chain of N = 15 masses and springs, sideways displacement, in the SSP course atom and spring style (`engine/atoms.mjs`). Clips: `mode` (one normal mode, both ends fixed, `n`), `sequence` (n = 1, 2, 4, 15), `pluck` (one mass displaced, all modes at once), `halfopen` (fixed left end, free right end; the free end is an antinode), `travelling` (a transverse wave moving in +k, wave numbers 0.2, 0.5, 0.9 pi/a; `dir: -1` for -k, with the full-zone dispersion curve), `travellingL` (the same for a longitudinal wave: the atoms move along the chain, with a displacement profile below it; the longitudinal springs are twice as stiff as the transverse ones, as in `phonon-polarisations`). Both travelling clips share one time scale, so they can later be joined in one picture.

Physics: `engine/physics/ode.mjs` (fixed ends), `engine/physics/lattice.mjs` (fixed-free chain, dispersion). `N` is an option; the spacing shrinks to fit.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-chain/phonon-chain.mjs --clips halfopen --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `mode` at 0.0, 0.53, 1.06, 2.12 s. How has the displacement changed sign?
* `sequence` at 0.0, 4.0, 8.0, 12.0 s. Compare neighbouring atoms at the highest frequency.
* `halfopen` at 0.0, 4.0, 8.0, 12.0 s. Compare neighbouring atoms at the highest frequency.
* `pluck` at 0.0, 0.8, 2.7, 5.0 s. Why is one normal mode insufficient?
* `travelling` at 0.0, 0.7, 4.0, 8.0 s. What happens near the zone edge?
* `travellingL` at 0.0, 0.7, 4.0, 8.0 s. What happens near the zone edge?
