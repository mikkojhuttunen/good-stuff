# ewald

3D X-ray diffraction of cubic crystals, in the `bench` look. Physics in `engine/physics/xray.mjs` (`ewaldDistance`, `rotate`, `structureFactor3`, `CUBIC`, `powderShells`); the atoms use the FYS-310 style from `engine/atoms.mjs`.

Clips:
- `rotation` (18 s, one full turn): the rotating-crystal method with the Ewald construction, in a plane. Left, real space in the lab frame: a square-lattice crystal rotates in a beam from the left, and a scattered ray appears whenever a reflection fires. Right, reciprocal space: the reciprocal lattice rotates, the Ewald circle (radius k, through the origin O, centre C = −k_in) stays put. A reflection happens when a lattice point G lies on the circle; the scattered wave vector is k′ = G + k_in (from C to G) and |G| = 2 k sin θ is Bragg's law. Points light up with a Gaussian of the distance to the circle (a finite crystal), so they blink as they pass.
- `rotation-centred` (18 s): the same with a centred cell (corner + centre atom). Hollow points have h + k odd: S = 0, they never light up even when they cross the circle.
- `powder` (20 s): simple cubic, body-centred, face-centred, then NaCl (fcc with a two-atom basis, fB = 0.6), 5 s each, 0.7 s blends. Cell on the left, Debye-Scherrer rings in the middle (ring radius ∝ 2θ, line weight ∝ √I), intensity against 2θ on the right with the (hkl) labels, the selection rule and the first N = h² + k² + l². λ/a = 0.45, pattern cut at 2θ = 120°. Intensity of a ring = Σ|S|² over all (h k l) of the shell (so it includes the multiplicity) times exp(−N/25).

Tested: the cubic rules (sc all; bcc h+k+l even; fcc all odd or all even; NaCl and CsCl weak lines (fA − fB)²), the shell sequences (sc 1 2 3 4 5 6 8, bcc 2 4 6 8 10 12 14, fcc 3 4 8 11 12 16 19), and that every lit Ewald point obeys |G| = 2 k sin θ.

Left out: the Ewald sphere in 3D (the circle is a plane cut through it; the plane is a lattice plane, so the cut is exact for this case), Lorentz-polarisation factor, thermal motion, real atomic form factors, line widths.

Look: `bench` palette; blue for the beam and the Ewald circle, red for the reflections, orange for G. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/ewald/ewald.mjs --clips powder --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/powder-plain-bench png mp4`.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `rotation` at 0.0, 2.25, 4.5, 6.75 s. When can a reflection appear?
* `rotation-centred` at 0.0, 2.25, 4.5, 6.75 s. When can a reflection appear?
* `powder` at 1.0, 6.0, 11.0, 16.0 s. How do unlike atoms affect the intensities?
