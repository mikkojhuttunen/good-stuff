# Collisions

The high-school series starts with `compare` (9 s). Two 1 kg balls move on a line without external forces, spin or friction. Red starts at 2 m/s, blue at rest. The two rows differ only in restitution. Contact is instantaneous.

`mechanics.collisionState` uses `collide1d`. Total momentum is the sum of mv, kinetic energy the sum of mv²/2. Elastic contact exchanges velocities. Perfectly inelastic contact gives both balls 1 m/s. Momentum stays at 2 kg m/s in both rows. In the lower row 1 J goes into other forms such as deformation and heat. Partial rebound is possible in other inelastic collisions.

The animation holds the initial and final states and fades through the reset. During motion the scale is 140 pixels per metre at full HD. Speed labels follow each ball. The two rows follow `phonon-polarisations` and use the FYS-310 TikZ ball style via `engine/atoms.mjs`.

Use `--clips compare --style plain --palette bench --fps 25` with the frame exporter. Choose `--lang en` or `--lang fi`, `--text 0` for no words, or `--transparent 1` for overlays. Standard size and kit font options apply.
