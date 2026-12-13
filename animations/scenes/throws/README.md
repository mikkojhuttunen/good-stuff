# Throws

Four clips for high-school physics (videos 2 to 4), English and Finnish. Frame exporter: `--clips up,sideways,angle,maxrange --palette bench --style plain --fps 25`, `--lang fi` for Finnish, `--text 0` for no words, `--transparent 1` for overlays. Standard size and kit font options apply.

All motion is free flight in vacuum with g = 9.81 m/s². The clips run in slow motion (the factor is printed at the bottom left): 0.5 for `up`, 0.4 for `sideways`, 0.7 for the angle clips. The slow-down keeps every speed under the 650 px/s rule. Clock and speed readouts give physical seconds, not video seconds. Each clip fades out and in at the loop point, so it repeats without a seam.

* **up** (8 s). A 14 m/s throw, apex 10.0 m after 1.43 s. The velocity arrow (accent colour) shrinks to nothing at the top while the gravity arrow (orange) stays the same. Faded balls mark positions every 0.25 s. The v(t) graph is a straight line; the orange dot follows the ball. Pause at 3.4 s: what is the acceleration at the top?
* **sideways** (7 s). Blue is dropped, red thrown sideways at 10 m/s, both from 5 m. Faded balls and dotted lines show equal heights at equal times (every 0.2 s). Arrows show the downward speeds, which are always equal, and the constant sideways speed. Both land after 1.01 s. Pause at 0.6 s: which lands first?
* **angle** (10 s). 20 m/s at 30° (red) and 60° (blue). Both land at 35.3 m. The flat throw takes 2.04 s, the steep one 3.53 s. Results appear after each landing so a pause before it keeps the prediction open.
* **maxrange** (10 s). Adds 45° (orange). Range 40.8 m is the maximum at this speed.

Physics: `engine/physics/kinematics.mjs` (`constantAccel`, `projectile`), tested in `mechanics.test.mjs` and in `throws.test.mjs` (apex, symmetry, equal height and landing time, v² sin 2θ / g, complementary angles). Nothing drawn comes from outside those functions.

Course style followed: the FYS-310 ball (`engine/atoms.mjs`, red and blue, faded copies as rest positions with dotted guide lines) and the bench layout of `collisions`: title and subtitle top left, one idea per picture. The graph in `up` is `engine/plot.mjs`. Velocity arrows use the accent colour and gravity the orange `extra`. The 45° ball is orange because the courses fix only red and blue; it is the same hue as the gravity arrow in `up`, which does not appear in the angle clips. Left out or changed: air resistance; the balls in `angle` differ slightly in radius (steepest largest) only so that the two balls sharing the landing point both stay visible; the arrow helper is local to the scene, as in `ewald`.
