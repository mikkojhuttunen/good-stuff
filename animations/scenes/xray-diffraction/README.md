# xray-diffraction

X-ray diffraction from a crystal, in three clips, `bench` look. Kinematic theory only (one scattering event per photon). Physics in `engine/physics/xray.mjs`: `braggPlanes`, `braggAngle`, `dSpacing`, `structureFactor`, `spotIntensity`, `phasors`, `twoAtomBasis`.

Clips (12 s each, loop):
- `bragg`: real space. Planes of atoms, d = 2 λ. Two rays reflect from neighbouring planes; the extra path F-B-G (orange) is 2 d sin θ. The glancing angle sweeps 5° to 60° and back. The graph shows the intensity from N = 8 planes, [sin(Nφ/2) / (N sin(φ/2))]² with φ = 4π d sin θ / λ: sharp peaks at the Bragg angles n = 1, 2, 3 (14.5°, 30°, 48.6°). This is the grating formula again, with period 2 d.
- `weight`: the basis. A 2D square lattice; atom A (red) at the corner, atom B (blue) at the centre of the cell, with scattering strength fB going from 0 to 1 and back (B drawn larger for larger fB). Middle: the diffraction pattern, spot area ∝ |S|² (hollow dots: exactly zero). Right: phasor diagrams for reflections (1 0) and (1 1): S = fA + fB e^{iφ}, φ = 2π(h u + k v), the vector sum of the atoms' contributions. fB = 0: simple square lattice, every spot. fB = fA: the cell is a smaller square lattice at 45°, spots with h + k odd are gone (the systematic absence of a centred lattice). In between (CsCl-like) the odd spots are weak, |fA − fB|².
- `move`: same layout, fB = fA = 1, B walks along the cell diagonal from (0, 0) to (1, 1). The intensities follow the phase: at (¼, ¼) the (1 0) phasors are at 90°, at (½, ½) they cancel.

Look: course atoms from `engine/atoms.mjs` (red and blue shaded balls, the FYS-310 `atom` and `atom*` styles); `bench` palette; red for intensity, orange for the resultant phasor. Spot brightness model: |S|² times a gentle form factor exp(−(h² + k²)/16) so higher orders are a little weaker.

Left out: 3D crystals, thermal motion (Debye-Waller), real atomic form factors, absorption, multiple scattering. The pattern is the reciprocal lattice weighted by |S|², not a calculation of an N × N crystal (the test does check the brute-force sum for a small crystal).

Render: `node animations/engine/export-frames.mjs animations/scenes/xray-diffraction/xray-diffraction.mjs --clips weight --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/weight-plain-bench png mp4`.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `bragg` at 0.0, 1.63, 2.826, 4.13 s. Can a fourth order occur below a right angle?
* `weight` at 0.0, 2.0, 3.0, 6.0 s. What makes a spot disappear?
* `move` at 0.0, 2.0, 3.0, 6.0 s. What makes a spot disappear?
