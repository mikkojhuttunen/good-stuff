# laue

The Laue method: a white X-ray beam on a fixed crystal, in the `bench` look. Physics in `engine/physics/xray.mjs` (`laueK`, `laueSpots`, `rotate3`, `structureFactor3`); atoms in the FYS-310 style from `engine/atoms.mjs`, the cell from `engine/crystal.mjs` (`cellSites`).

Clips:
- `construction` (14 s): in a plane. The beam holds wave numbers from kmin to kmax; the two limiting Ewald circles (navy for long wavelength, red for short) bound a shaded lune. A reciprocal lattice point inside the lune lies on the Ewald circle of its own wavelength k = -|G|² / (2 G·beam) and lights up, coloured by that wavelength. Left, the crystal with the coloured white beam and the scattered rays. The bandwidth breathes: a wider band lights more points. The crystal is tilted 6° so no row sits on the beam axis.
- `film` (16 s): a cubic crystal (fcc by default) in a beam along [001], and the transmission pattern on a film behind it. The band is k = 3 to 9 in units of 2π / a (λ = 0.11 a to 0.33 a). Spot position is x = D g_x / k'_z, with k' = G + k ẑ; size follows the structure factor, colour the wavelength. Aligned, the pattern has 4-fold symmetry; the crystal then tilts 9° / 5° and the symmetry is lost, and back.

Options: `alpha` (construction, degrees), `tilt` (film, degrees), `type` (`sc`, `bcc`, `fcc`, `zb`), `lang`, `text`.

Tested: the reflected wave lies on its own Ewald sphere (|G + k b| = k), reflections need G·beam < 0, elastic scattering |k'| = k for every spot, the fcc rule, the 4-fold symmetry of the aligned pattern and its loss on tilting, and that a wider band lights more points.

Left out: real atomic form factors, the spectrum shape of the source, back reflection, spot widths, absorption.

Look: `bench` palette, navy to red as the wavelength colour scale. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/laue/laue.mjs --clips film --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/film-plain-bench png mp4`.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `construction` at 0.0, 2.0, 4.0, 7.0 s. Why does a broader spectrum give more spots?
* `film` at 1.0, 4.0, 5.0, 7.0 s. What does the pattern reveal about orientation?
