# Ramp

Two clips for the high-school series, English and Finnish. Frame exporter: `--clips blocks,liquid --palette bench --style plain --fps 25`, `--lang fi` for Finnish, `--text 0` for no words, `--transparent 1` for overlays. Both run in slow motion (factor printed at the bottom left: 0.30 for `blocks`, 0.25 for `liquid`), so the clock and the speeds are physical seconds and m/s, not video seconds. Each clip fades at the loop point.

## blocks (12 s): same drop, three paths

Three identical 1 kg blocks start together at the top of a 0.8 m drop and slide without friction along a straight path, a path that is steep first and flat at the bottom, and a path that is gentle first and steep at the bottom. All three paths end at the same point. Pause at 0.8 s and ask which block is fastest at the bottom.

* Speed depends only on the drop: v = sqrt(2 g h) at every height, so all three reach 3.96 m/s.
* Time depends on the path: steep first 0.80 s, straight 0.95 s, gentle first 1.47 s. After the finish line (dotted) the blocks keep their speed on the floor, so the gaps between them are the time differences times 3.96 m/s.
* The bars show energy: potential on top, kinetic below. The total (7.8 J) never changes and is the same for all three.

The gentle-first path is not exactly flat at the top (initial slope 0.2 of the mean slope): a block at rest on a perfectly flat top never leaves it. `engine/physics/mechanics.mjs`, `slideAlong`: exact times on straight pieces from the mean speed.

## liquid (10 s): a can with a liquid inside rolls down a slope

Two identical cans (radius 12 cm, wall 0.5 kg, liquid 1.5 kg, half full) roll without slipping down a 20° slope for 1.6 m and stop at the post. In the top lane the liquid is thin, in the bottom lane thick. Pause at 1.0 s and ask whether the liquid matters.

* **Thin liquid.** It slides on the wall and stays near the bottom of the can. The can speeds up in a fairly smooth way (with a small wobble as the pool swings) and arrives first, after 1.10 s. A little energy is lost as heat (about 0.4 J of 10.7 J). Speed at the post: 2.8 m/s.
* **Thick liquid.** It is dragged round with the wall, so the weight sits off-centre. The can rocks, nearly stalls, then surges: its speed goes up and down (watch the orange curve) and it arrives later, after 1.32 s. Its speed at the post, 3.6 m/s, is higher than the thin can's only because the clip stops it at a surge peak: its speed was lower for most of the run (compare the curves, not the end points). Very little heat (0.1 J), because liquid and wall hardly slip against each other. The pool is carried up the side of the can.
* Both cans give up the same amount of gravitational energy per metre of slope. The bars show where it has gone: the moving can wall, the moving liquid and heat. Kinetic energy plus heat equals the energy given up, at every instant (checked in the tests to 0.03 %).
* An in-between liquid (c = 0.05 in the model) loses far more heat than either (6.6 J of 10.6 J) and is the slowest of all (1.39 s): it slips against the wall and is dragged along at the same time. It is not shown in the clips; it is a possible follow-up clip.

### The model, and what it leaves out

`engine/physics/rolling.mjs`, `rollingCan`. The liquid is one lump of mass m at 0.42 R from the axis, which is where the centre of mass of a half-full can sits (4 R / (3 pi)). The lump swings round the axis and drags on the wall with torque c (angular speed of lump minus angular speed of wall). The wall is a thin ring that rolls without slipping. The Lagrange equations are integrated with RK4 (a smaller step is chosen automatically for a thick liquid). c = 0.002 N m s is the thin case and c = 3 N m s the thick one; these are drag strengths of the model, not viscosities in Pa s.

Left out: the free surface (the pool is always drawn as a half disc whose edge passes through the axis, turned to the lump's direction), waves and splashing, the thin film of liquid that a real thick liquid leaves on the wall, spreading with the speed, and rolling resistance. A frozen can (c very large) is a rigid body with an off-centre weight and the model gives it correctly; the thick liquid here is close to that for the first second. The drawing of the pool follows the model, not a fluid calculation.

## Structure

Built from clip modules with `engine/scene-kit.mjs`: `ramp.mjs` (the scene), `text.mjs` (English and Finnish), `clips/blocks.mjs`, `clips/liquid.mjs`. Each clip has `spec` and `draw(e)` and only draws; the drawing comes from `engine/bodies.mjs`, `surfaces.mjs`, `bars.mjs`, `plot.mjs` and `trace.mjs`. Option `line` (`--set line=pencil`, `nib`, `beads`, `grain`) restyles the paths and speed curves with the kit's hand-drawn line styles.

## Course style followed

* Blocks: shaded like the FYS-310 `atom` ball (body colour at 60 % over white, darkened rim, highlight up left), `engine/bodies.mjs`. Colours from the palette roles.
* Floor, slopes: the TikZ `interface` style, a line with slanted ticks on the solid side, `engine/surfaces.mjs`. Paths of the blocks are plain curves.
* Can: a ring with a half-full pool; thin liquid in the optics figures' lens colours (light blue fill, darker edge), thick liquid in the palette's orange. Tick marks on the wall show the turning.
* Graph and axes: `engine/plot.mjs`; bars: `engine/bars.mjs` on the same grey axis look. Text: Kolumbus; a PDF frame checked with `pdffonts` lists only Kolumbus.
* Sources: Course-materials `FYS-310_SSP_booklet/Tikz_preamble/KOF_tikz_styles.tex` and `Custom_tikz_style2.tex`; FYS-240 optics figure colours.

## Lecture steps

Use `--steps --palette bench --style plain --lang fi` or `--lang en`. The FYS-310 course diagram conventions in STYLE-GUIDE.md and the throws layout keep Kolumbus captions below the drawing. Times are model seconds from release, using the displayed phase for music.

* `blocks` at 0.0, 0.45, 0.81, 0.95, 1.47 s. Loppunopeus on sama, matka-ajat eri suuria.
* `liquid` at 0.0, 0.6, 1.1, 1.33 s. Mihin vapautunut potentiaalienergia siirtyi?
