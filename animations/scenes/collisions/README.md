# Collisions

The high-school series starts with `compare` (9 s). Two 1 kg balls move on a line without external forces, spin or friction. Red starts at 2 m/s, blue at rest. The two rows differ only in restitution. Contact is instantaneous.

`mechanics.collisionState` uses `collide1d`. Total momentum is the sum of mv, kinetic energy the sum of mv²/2. Elastic contact exchanges velocities. Perfectly inelastic contact gives both balls 1 m/s. Momentum stays at 2 kg m/s in both rows. In the lower row 1 J goes into other forms such as deformation and heat. Partial rebound is possible in other inelastic collisions.

The animation holds the initial and final states and fades through the reset. During motion the scale is 140 pixels per metre at full HD. Speed labels follow each ball. The two rows follow `phonon-polarisations` and use the FYS-310 TikZ ball style via `engine/atoms.mjs`.

Use `--clips compare --style plain --palette bench --fps 25` with the frame exporter. Choose `--lang en` or `--lang fi`, `--text 0` for no words, or `--transparent 1` for overlays. Standard size and kit font options apply.

## Unequal masses

Use `--clips mass2,mass10,mass100` for 1 kg paired with 2, 10 or 100 kg. Each 18 s clip shows two nine-second trials. Red always starts at +2 m/s, blue at rest. The lighter ball moves first in the first trial and the heavier one in the second. The subtitle identifies the masses by colour. The radii stay equal so that only mass changes between trials. Positive velocity points right. The display rounds to two decimal places, while motion uses the full velocities at 90 pixels per metre.

Pause at 3.6 s and 12.6 s. Which way does red go after elastic contact? For masses a (red) and b (blue) in kg, the common sticking speed is V = 2a/(a+b) in m/s. Elastic velocities are 2V − 2 and 2V. The energy converted to internal energy in the sticking trial is 2ab/(a+b) joules. Swapping the masses changes the initial energy but leaves this loss unchanged.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `compare` at 1.6, 3.6, 4.2, 5.6 s. Compare momentum and kinetic energy.
* `mass2` at 1.6, 3.6, 5.6, 10.6, 12.6, 14.6 s. Which quantities survived both impacts?
* `mass10` at 1.6, 3.6, 5.6, 10.6, 12.6, 14.6 s. Which quantities survived both impacts?
* `mass100` at 1.6, 3.6, 5.6, 10.6, 12.6, 14.6 s. Which quantities survived both impacts?
