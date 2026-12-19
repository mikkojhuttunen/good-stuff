# phonon-polarisations

Clips: both, sequence, travelling (transverse and longitudinal waves of the same k moving in +k together, k = 0.2, 0.5, 0.9 pi/a, dashed lines mark one crest of each, the longitudinal wave is sqrt(2) times faster because its springs are twice as stiff; `dir: -1` for -k).

Transverse and longitudinal normal modes (N = 15 atoms, course-style atoms and springs) of the same mass chain in one picture, with both dispersion curves. Clips: both (mode n), sequence (n = 1, 2, 4, 8). The longitudinal springs are twice as stiff as the transverse ones, so the longitudinal branch lies higher. Physics: ode.chainModeShape and chainModeOmega.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-polarisations/phonon-polarisations.mjs --clips sequence --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

The atoms and springs follow the FYS-310 course look (`engine/atoms.mjs`: shaded ball atoms, red and blue species, coil springs, faded rest positions with dotted lines), taken from `KOF_tikz_styles.tex` (`atom`, `atom*`) and `Custom_tikz_style2.tex` (`spring`) in Course-materials. Drawn directly in SVG, not through TikZ.

Options: `lang` en or fi, `n`, `N`, `text`, `palette`, `style`. Deterministic.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `both` at 0.0, 0.75, 1.5, 2.1 s. Why are the frequencies different?
* `sequence` at 0.0, 0.7, 4.0, 8.0 s. Which branch lies higher?
* `travelling` at 0.0, 0.7, 4.0, 8.0 s. Which branch lies higher?
