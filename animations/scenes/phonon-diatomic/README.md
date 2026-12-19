# phonon-diatomic

Acoustic and optical phonons on a diatomic chain (light and heavy atoms, same springs), shown as waves travelling in the +k direction, with the dispersion curve over the full zone and the band gap. Clips: `wave` (one branch at one wave number: `branch`, `kfrac` in units of pi/a), `branches` (acoustic small k, acoustic zone edge, optical zone edge, optical small k; 5 s each). Option `pol` is `T` (sideways, default) or `L` (along the chain); `dir: -1` gives -k.

Physics: `engine/physics/lattice.mjs` (`diatomicOmega`, `diatomicAmplitudes`, checked against the equations of motion in `lattice.test.mjs`). Acoustic: neighbours in phase; optical: the two species in antiphase.

Course style followed: the FYS-310 atoms and springs (`atom`, `atom*`, `spring` in `KOF_tikz_styles.tex` and `Custom_tikz_style2.tex`), through `engine/atoms.mjs`. Light atom red, heavy atom blue and larger, as in the course diatomic figure.

Render: `node animations/engine/export-frames.mjs animations/scenes/phonon-diatomic/phonon-diatomic.mjs --clips branches --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `wave` at 0.0, 0.4, 0.8, 1.2 s. Which branch describes this motion?
* `branches` at 0.0, 5.0, 10.0, 15.0 s. The two species now move in opposite directions.
