# Throws

Four clips for high-school physics (videos 2 to 4), English and Finnish. Frame exporter: `--clips up,sideways,angle,maxrange --palette bench --style plain --fps 25`, `--lang fi` for Finnish, `--text 0` for no words, `--transparent 1` for overlays. Standard size and kit font options apply.

All motion is free flight in vacuum with g = 9.81 m/s². The clips run in slow motion (the factor is printed at the bottom left): 0.5 for `up`, 0.4 for `sideways`, 0.7 for the angle clips. The slow-down keeps every speed under the 650 px/s rule. Clock and speed readouts give physical seconds, not video seconds. Each clip fades out and in at the loop point, so it repeats without a seam.

* **up** (8 s). A 14 m/s throw, apex 10.0 m after 1.43 s. The velocity arrow (accent colour) shrinks to nothing at the top while the gravity arrow (orange) stays the same. Faded balls mark positions every 0.25 s. The v(t) graph is a straight line; the orange dot follows the ball. Pause at 3.4 s: what is the acceleration at the top?
* **sideways** (7 s). Blue is dropped, red thrown sideways at 10 m/s, both from 5 m. Faded balls and dotted lines show equal heights at equal times (every 0.2 s). Arrows show the downward speeds, which are always equal, and the constant sideways speed. Both land after 1.01 s. Pause at 0.6 s: which lands first?
* **angle** (10 s). 20 m/s at 30° (red) and 60° (blue). Both land at 35.3 m. The flat throw takes 2.04 s, the steep one 3.53 s. Results appear after each landing so a pause before it keeps the prediction open.
* **maxrange** (10 s). Adds 45° (orange). Range 40.8 m is the maximum at this speed.

Physics: `engine/physics/kinematics.mjs` (`constantAccel`, `projectile`), tested in `mechanics.test.mjs` and in `throws.test.mjs` (apex, symmetry, equal height and landing time, v² sin 2θ / g, complementary angles). Nothing drawn comes from outside those functions.

## Key frames for click-through slides

Each clip also has five key moments (`keys` in the clip module, physical seconds; `text.mjs` `keys` holds one caption per moment, English and Finnish). Frame exporter: `export-frames.mjs scenes/throws/throws.mjs --steps --palette bench --style plain --out <dir>` writes `<clip>-steps-plain-bench/f_000i.svg` plus `steps.tex` (beamer `\only<i>` lines). `engine/render.sh <dir>/<clip>-steps-plain-bench png deck` makes the PNGs and one multi-page PDF (one page per key moment) to click through full screen, so the speaker sets the pace. Key frames have no loop fade and no slow-motion note; the caption sits below the ground line.

## Structure

Built from clip modules with `engine/scene-kit.mjs`: `throws.mjs` (the scene), `text.mjs` (English and Finnish), `clips/up.mjs`, `clips/sideways.mjs`, `clips/angles.mjs` (`angle` and `maxrange`). Each clip has `spec` (length, release time, slow-motion factor) and `draw(e)`. Option `line` (`--set line=pencil`, `nib`, `beads`, `grain`) restyles the trails with the kit's hand-drawn line styles.

## Course style followed

* Balls and faded copies: the FYS-310 `atom` shading and rest-position ghosts (`engine/atoms.mjs`). Red and blue are the fixed course colours; the 45° ball is orange (the palette's `extra`) because the courses fix only red and blue.
* Arrows: the TikZ `vector` style (thick line, stealth head), `engine/vectors.mjs`; dotted guides are the `atom connector` style. Velocity in the accent colour, gravity in orange.
* Ground: the TikZ `interface` style (line with slanted ticks on the solid side), `engine/surfaces.mjs`.
* Graph: `engine/plot.mjs`. Text: Kolumbus through `label` and `words`; checked on a PDF frame with `pdffonts` (only Kolumbus in the file).
* Sources: Course-materials `FYS-310_SSP_booklet/Tikz_preamble/KOF_tikz_styles.tex` and `Custom_tikz_style2.tex`.

Left out or changed: air resistance; in `angle` the balls differ slightly in radius (steepest largest) only so that the two balls sharing the landing point both stay visible, which carries no physical meaning.

The sideways readout starts at x = 1180 so the Finnish landing time fits.
The five physical times and the projectile model are unchanged.
