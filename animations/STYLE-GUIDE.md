# The animation look: how to make follow-up videos that match

This is the reference for the look of the phonon, random-walk, decay and optics animations (the look that was approved on 2026-12-13). A new scene that follows this page, starts from [`scenes/_template/`](scenes/_template/) and is checked against a rendered frame of an existing scene will look like the rest. Read [`../CLAUDE.md`](../CLAUDE.md) first for the rule "reuse before you invent".

Status: the look is approved by the owner; the engine around it is still provisional ([`DECISIONS.md`](DECISIONS.md)).

## 1. What the look is, in one paragraph

A white page (`bench` palette), the course handwriting font (Kolumbus) for every word, a short title and one-line subtitle at top left, and one idea in the picture. Atoms are shaded balls (red, second species blue), joined by thin coiled springs, with the rest positions left behind as faded copies on dotted lines. Graphs use one L-shaped grey axis pair, thin curves in two or three colours, and an orange marker that shows where the animation is on the graph. Nothing else is decorated: no gradients on the page, no shadows, no boxes around things.

## 2. Page, palette and fonts

| Thing | Rule |
|---|---|
| Frame | 1920 x 1080, 25 fps. Every number in a scene is multiplied by `k = width / 1920`, so other sizes work. |
| Palette for course-like videos | `bench`: white ground `#FFFFFF`, ink `#1F2933`, main (red) `#D62F2F`, accent (navy) `#1F5F99`, extra (orange) `#E58A00`, lens `#BFE1F6` with edge `#2B6CA3`. Render with `--palette bench --style plain`. |
| Dark variants | `nightlab` (dark ground, glow style `--style glow`) for screen demos; `slide` for beamer slides. Same drawing code, only the palette changes. |
| Atom colours | Fixed, not from the palette: red `#FF0000` shown as red!60 (60 % colour, 40 % white), blue `#0000FF` likewise. Light atom red, heavy atom blue and 1.3 times larger. Label and curve colours for the two species are the atom colours darkened to 25 % (`mix(colour, '#000000', 0.75)`). |
| Font | Kolumbus (kit font, `Kolumbus_variable`), set by `fontFamily(o)` inside `words()`, `label()` and `plot()`. Never write `font-family` by hand and never use a system font. Greek letters, square root and approximately-equal exist in the font. There are **no subscript digits** and no middle dot: write `w0`, not a subscript. Superscript digits and signs exist. |
| Decimal separator | English `0.25`, Finnish `0,25`. Both languages are produced by the `lang` option; every scene has `en` and `fi` text. |

## 3. Layout grid (1920 x 1080)

- Title: `words()` puts it at x = 120, baseline 130, size 62, bold, in Kolumbus on bench. Other palettes retain Openhand Deco by default. Set `titleFont` to choose explicitly. The subtitle sits at baseline 190, size 36, 78 % opacity. Keep both under about 55 characters so they do not run off the page (a long Finnish title once did).
- Picture area: y from about 230 to 1000. Chains and the main drawing sit in the upper half (row centre y = 320 to 400, more rows 230 px apart). A graph sits below at x = 640, y = 640 to 920 (width 640, height 280) with its axis labels beneath it.
- Status label (current mode, k value, branch name): x = 1360, y = 770 to 850, size 44 to 52, in the orange or a branch colour.
- Chain width: 1100 px (1500 px for travelling-wave clips), left start x = 410 (190 for the wide chain). Row labels ("transverse", "longitudinal") at x = 60, size 40, in the species colour.
- One idea per picture; if a second idea is needed, make a second row of the same kind, not a second style.

## 4. Atoms and springs (`engine/atoms.mjs`)

This reproduces the FYS-310 TikZ figures (`atom`, `atom*`, `spring` in `FYS-310_SSP_booklet/Tikz_preamble/KOF_tikz_styles.tex` and `Custom_tikz_style2.tex`) directly in SVG.

- `ballDefs([colours])` once per picture (gradient definitions), then `ball(x, y, r, colour)`: a sphere with a highlight up and left (body = colour!60, rim darkened to 55 % black). `ghost(...)` is the same ball at 28 % opacity.
- `coil(x1, y1, x2, y2, {loops, amp, pre, post, width, color})`: a looped helix (x = s - 1.15 sin(phi) shape) with straight ends. Line width 1.8 px, ink colour at 80 % opacity, amplitude about 8 px for a 70 px gap.
- `chainRow(P, {pts, rest, bases, radii, left, right, guides, k, loops, amp})` draws a whole row: faded rest positions, dotted guide lines for sideways motion (`guides: 'vertical'`), springs, then atoms on top. Ends: `wall` (fixed wall and spring), `free` (no spring), `open` (spring running out to a faint stub, for an unbounded chain). The loop count follows the spring length, so stretched springs get more turns, as with the TikZ coil.
- Atom radius: `min(18 * k, spacing * 0.24)`; with N = 15 the spacing is 1100 / 16 = 69 px and the radius 16.5 px. N = 15 is the default for chains: fewer atoms make the high modes look too discrete.
- Longitudinal motion: amplitude must keep neighbours from touching: `amp <= 0.45 * (spacing - 2 r) / (2 sin(k/2))`, and at most 40 px.
- Sideways motion: amplitude 120 px for standing modes, 55 to 70 px for waves and for two-row pictures.

## 5. Graphs (`engine/plot.mjs`)

- `plot(P, o, {x, y, w, h, xlim, ylim, xlabel, ylabel, k, ticks})` returns `{tf, axes, box}`. Axes: one L-shaped path, ink at 60 % opacity, 3 px, round ends. Tick labels size 28, axis labels size 32, y-label above the axis top, x-label under the tick labels. Ticks only where they say something (`0`, `pi/a`, a half-life), never a full grid. Axes and ticks use the line style `o.axisStyle` (default `plain`), so polishing only changes an option: `--look ../graphics-styles/animation-look/marker-axes.mjs --set axisStyle=marker`. Never draw a graph axis by hand in a scene; call `plot()`, or `lAxis()` (same file) when the scene has its own graph transform (`interference` does).
- Curves with `curve(points, tf, colour, width = 4)`. The curve that matters is the main colour; a second curve gets its own colour; the inactive one drops to 55 % opacity.
- The marker that follows the animation: `glowDot` in the extra colour (orange), radius 11. Rest-state markers (all allowed modes) are small ink dots at 40 % opacity.
- Dispersion plots: x from 0 to pi/a for standing modes, from -pi/a to pi/a for travelling waves (so +k and -k are visible), a faint grey band for a gap, y without tick labels.

## 5b. Mechanics drawings (`vectors`, `surfaces`, `bodies`, `bars`, `trace`)

For throws, slopes, blocks and cans (the high-school series). Same family as the atoms and graphs; each piece follows a course TikZ style.

- **Arrows** `vectors.mjs`: `vector(...)` is the course `vector` style (`thick, ->, shorten, >=stealth`): a 4 px line with a stealth head whose back is cut in. Velocity in the accent colour, acceleration and force in the extra (orange) colour, one colour per kind of quantity. A zero vector draws nothing, so an arrow that shrinks to nothing at the top of a throw simply disappears. `guide(...)` is the dotted `atom connector` line for level lines and launch directions.
- **Ground and slopes** `surfaces.mjs`: the TikZ `interface` style, a 4 px ink line at 70 % with short 45 degree ticks on the solid side (pitch 18 px, length 16 px). Use it for every floor, slope and wall. Curves that are paths of a body (not solids) are plain lines through `trace.mjs`.
- **Bodies** `bodies.mjs`: `block(...)` shades a block like the atom ball (body colour at 60 % over white, rim darkened to 55 % black, highlight up and left); `can(...)` is a ring with a half-full pool, light-blue fill with a darker edge (the optics figures' lens colours) for a thin liquid and the palette's orange (50 % over white) with a dark edge for a thick one. Red and ink tick marks on the wall make the turning visible. Call `blockDefs` or `ballDefs` once per picture.
- **Arrows** `arrows.mjs`: `arrow(o, P, x1, y1, x2, y2, {bend, both, tip})`; `vector(..., {o})` uses it when a look option is set. Tip and shaft pen are options (`arrowTip`, `arrowLine`), so hand-drawn arrows come from the private look (`graphics-styles/animation-look/ARROWTIPS.md`), not from the scene. Pass `o` to every `vector`.
- **Energy bars** `bars.mjs`: stacked bars on a grey baseline (the plot axis look), a dotted level for the total that never changes. Colours: potential light blue with a darker edge, kinetic grey, heat dark grey, moving can wall navy, moving liquid red. Bars never use the colour of a body they describe.
- **Curves** `trace.mjs`: every path and trace goes through `trace(o, P, pts, ...)`, so `--set line=pencil` (or `nib`, `beads`, `grain`) restyles a whole scene with the kit's hand-drawn line styles. Graph curves in `plot.mjs` stay plain.
- **Slow motion**: mechanics scenes show their physics slowed so nothing exceeds the speed rule; the factor is printed bottom left (`scene-kit.mjs`), and clocks and speeds are physical seconds and m/s.
- **Scenes are made of clip modules**: see section 8.

## 6. Motion

- **Speed rule.** Things that travel move at most about 650 px/s on a 1920 px frame (400 to 500 is comfortable). Compute the fastest speed before rendering.
- **Visual frequency.** The real ratio of frequencies is kept, the absolute scale is chosen: the fastest oscillation in a clip runs at 1.5 to 1.7 Hz (`FMAX`), so the slowest stays visible. When two kinds of motion appear together (transverse and longitudinal), they share one time scale.
- **Looping.** Clips last a whole number of cycles, so the last frame leads into the first without a seam (`frame(t = duration)` equals `frame(t = 0)`, checked in the template test).
- **Segments.** Sequences of states use 4 to 5 seconds each; the title stays, the status label changes.
- Seeded randomness only (`rng(seed)` in `engine/physics/stochastic.mjs`), never `Math.random`.

## 7. Physics modules the look sits on

`engine/physics/`: `ode.mjs` (RK4, `chain`, `chainModeShape`, `chainModeOmega`), `lattice.mjs` (fixed-free chain, monatomic and diatomic dispersion, acoustic and optical amplitudes), `waves.mjs`, `fourier.mjs`, `mechanics.mjs`, `kinematics.mjs`, `stochastic.mjs`, `decay.mjs`, `optics/` (ray tracer, parts, Gaussian beams, coherence). Every formula has a test; a drawing never contains physics that is not in a module with a test. State in the scene README what is exaggerated (amplitude, slow-down) or left out.

## 8. Recipe for a new scene

1. Read this page and the idea note (`courses/*/ideas/`, `themes/*/ideas/`). Look at a rendered frame of the closest scene and decide which existing scene it should resemble.
2. Copy `scenes/_template-modular/` to `scenes/<name>/` and rename the files: the scene file (`makeScene` from `engine/scene-kit.mjs`), `text.mjs` (English and Finnish) and one module per clip in `clips/` (`spec`, `params`, `draw(e)`). The older single-file `scenes/_template/` still works. Put new physics into `engine/physics/` with a test first.
3. Draw with the helpers above. Add clips to `CLIPS`; give each clip text in `TXT.en` and `TXT.fi`.
4. Test: `node --test "animations/**/*.test.mjs"`.
5. Render and look:

```bash
node animations/engine/export-frames.mjs animations/scenes/<name>/<name>.mjs --clips <clip> --fps 25 --palette bench --style plain --out DIR
```

```bash
animations/engine/render.sh DIR/<clip>-plain-bench png mp4
```

```bash
animations/engine/contact-sheet.sh DIR/<clip>-plain-bench sheet.png 2
```

6. Check the contact sheet against section 3 (nothing overlaps, titles fit, graph under the drawing), try `--lang fi`, `--text 0`, and `--transparent 1` with `render.sh DIR webm` (a transparent WebM looks right on dark backgrounds; the pale subtitle is hard to read on white).
7. Update the records ([`../CLAUDE.md`](../CLAUDE.md) section 2), run `node tools/check-public.mjs`, push, then run `node tools/sync-sister-repos.mjs` so Course-materials `Animations/` and graphics-styles `animation-look/` follow.

## 9. Things that went wrong before (do not repeat)

- Gradient ids made from a global counter made frames non-deterministic; ids now come from the colour (`ball` + hex). Never use counters or clocks in a scene.
- Coil springs with a fixed number of loops turned into huge loops when stretched; the loop count follows the length now.
- Titles longer than about 55 characters were cut off at the right edge.
- A dispersion plot placed right under a tall drawing overlapped it; keep the drawing in y = 230 to 560 and the graph from 640 down.
- Labels at the left of a row collided with the wall; move the chain right (x0 = 410) and the label to x = 60.
- Subscript digits do not exist in the fonts; use plain letters.
- A mode label ("mode n = 2") left on a clip where it means nothing (pluck); hide labels that do not apply.
- `--strict` of `check-public` fails only because of the old pending `FYS_1400_Optics.pdf` (owner decision); everything else must pass.

## 9a. Static TikZ figures and private finishing

For static LaTeX illustrations, follow [the public geometry/private finishing guide](instructables/tikz-figures.md). Original closed paths, stable seeds, semantic fill roles and a plain TikZ fallback belong in the public figure; authorized private slide builds select a polished decoration adapter. Preserve outlines, axes, numbers and physical meaning. Do not copy private packages or texture motifs into public SVG animations; existing JavaScript helpers and plain scientific drawings remain the default.

## 10. Where the look comes from

| Piece | Source |
|---|---|
| Atom and spring look | FYS-310 SSP booklet and slides (Course-materials: `FYS-310_SSP_booklet/Tikz_preamble/`, Chapter IV figures) |
| Fonts, tokens | `kit/` (from graphics-styles) |
| Optics parts (lens light blue with darker edge, red rays) | `engine/optics/parts.mjs`, `bench` palette |
| Arrows, hatched surfaces, shaded bodies | `engine/vectors.mjs` and `surfaces.mjs` follow `vector` and `interface` in Course-materials `FYS-310_SSP_booklet/Tikz_preamble/KOF_tikz_styles.tex` and `Custom_tikz_style2.tex`; `bodies.mjs` carries the `atom` shading to blocks; the can's liquid uses the optics figures' lens colours; scenes `throws`, `ramp` |
| Layout and graph style | scenes `phonon-chain`, `phonon-polarisations`, `phonon-diatomic`, `random-walk`, `decay` |
| A snapshot of this guide and the style modules | graphics-styles `animation-look/`; the whole animation database in Course-materials `Animations/` |
