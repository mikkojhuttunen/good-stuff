# phonon-2d

A plane phonon wave in a two-dimensional square lattice (14 x 8 atoms, in-plane motion), in the SSP course atom and spring style (`engine/atoms.mjs`). Three clips: `horizontal` (k along x), `vertical` (k along y) and `oblique` (k at 30 degrees). Each clip shows a quasi-longitudinal wave for 6 s, then a quasi-transverse one for 6 s (`pol: 'L'`, `'T'` or `'both'`). Options: `kfrac` (|k| in units of pi/a, default 0.35), `angle` (degrees, for any other direction), `cols`, `rows`.

The **compare** clip shows both branches side by side using the same wavevector and clock. Each panel shows the dashed displacement axis, its angle to **k**, and the angular frequency in units of √(K₁/m). The default |**k**| is 0.75 π/a in this clip to make the mixing visible. Start at 0°, then try 30° and 45°. Ask students to predict which directions give exactly 0° and 90°. The branches have different periods, so the 12-second comparison can jump when replayed.

```bash
node animations/engine/build-player.mjs animations/scenes/phonon-2d/phonon-2d.mjs /tmp/phonon-2d.html
```

Open the file with `?clip=compare` for the live direction slider. Space pauses playback, and `R` restarts. Add `&ui=0` for a clean projection or `&angle=90` to set the initial direction.

What is drawn: faded rest positions, red atoms joined by coil springs (nearest neighbours) and faint straight lines (diagonal neighbours), dashed wave fronts moving in +k, and on the right the propagation direction and the wave vector in the first Brillouin zone.

Physics: `engine/physics/lattice.mjs` (`squareModes`): central springs K1 = 1 to the four nearest neighbours and K2 = 0.5 to the four diagonal neighbours (without K2 the lattice has no shear stiffness and no transverse waves). The two branches come from the 2 x 2 dynamical matrix. Along an axis or the diagonal they are exactly longitudinal and transverse; at 30 degrees they are mixed, so the atoms move partly along and partly across k (the polarisation is the eigenvector, not simply parallel or perpendicular to k). The test checks both branches against the force on an explicitly built lattice.

Exaggerated or left out: the wave is a plane wave on a patch of an infinite lattice (no edges); the amplitude is 0.3 a; the time scale is chosen so the fastest mode of the zone would run at 1.7 Hz, the ratio of frequencies is real. Square symmetry means the vertical clip has the same frequencies as the horizontal one.

Course style followed: the FYS-310 atoms and springs (`KOF_tikz_styles.tex`, `Custom_tikz_style2.tex`), through `engine/atoms.mjs`.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-2d/phonon-2d.mjs --clips oblique --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/oblique-plain-bench png mp4`. A clip has 300 frames of about 300 shapes each, so rendering takes a few minutes; use `--fps 10` for a preview.
