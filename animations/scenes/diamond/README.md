# diamond

X-ray diffraction of diamond (C, Si, Ge) and zinc blende (GaAs, ZnS): an fcc lattice with a two-atom basis at (0,0,0) and (¼,¼,¼), in the `bench` look. Physics in `engine/physics/xray.mjs` (`CUBIC.zincblende`, `structureFactor3`, `powderShells`); the cell is drawn with `engine/crystal.mjs`, atoms in the FYS-310 style of `engine/atoms.mjs`.

Clips:
- `basis` (14 s): the second atom type B grows from fB = 0 (fcc) to fB = 1 (diamond) and back. Cell with the B atoms and their tetrahedral bonds, a stick plot of the powder lines in which (200) and (222) fade and vanish, and phasor panels for (111) (they add at 90°) and (200) (they cancel at fB = 1).
- `compare` (15 s): fcc, zinc blende (fB = 0.6) and diamond, 5 s each. Cell, Debye-Scherrer rings and intensity against 2θ, with the rule text. λ/a = 0.45, shells N ≤ 15.

Options: `fB`, `type` (`fcc`, `zb`, `dia`; compare), `lang`, `text`.

Tested: the structure factor against the analytic form, the zero lines of diamond, the powder sequences (fcc 3 4 8 11 12, diamond 3 8 11), and that every frame is finite.

Left out: real atomic form factors, thermal motion, line widths. Look: `bench` palette, no new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/diamond/diamond.mjs --clips compare --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/compare-plain-bench png mp4`.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `basis` at 0.0, 2.0, 4.0, 7.0 s. Why does the 200 line vanish?
* `compare` at 1.0, 5.35, 6.0, 11.0 s. Which reflections distinguish diamond from zinc blende?
