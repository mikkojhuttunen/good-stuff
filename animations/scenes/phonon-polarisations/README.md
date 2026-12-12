# phonon-polarisations

Transverse and longitudinal normal modes (N = 15 atoms, course-style atoms and springs) of the same mass chain in one picture, with both dispersion curves. Clips: both (mode n), sequence (n = 1, 2, 4, 8). The longitudinal springs are twice as stiff as the transverse ones, so the longitudinal branch lies higher. Physics: ode.chainModeShape and chainModeOmega.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-polarisations/phonon-polarisations.mjs --clips sequence --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

The atoms and springs follow the FYS-310 course look (`engine/atoms.mjs`: shaded ball atoms, red and blue species, coil springs, faded rest positions with dotted lines), taken from `KOF_tikz_styles.tex` (`atom`, `atom*`) and `Custom_tikz_style2.tex` (`spring`) in Course-materials. Drawn directly in SVG, not through TikZ.

Options: `lang` en or fi, `n`, `N`, `text`, `palette`, `style`. Deterministic.
