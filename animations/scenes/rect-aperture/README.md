# rect-aperture

Far-field (Fraunhofer) diffraction by a rectangular aperture a × b, in the `bench` look. The two directions separate: I = sinc²(π a sx / λ) × sinc²(π b sy / λ), with sx and sy the sines of the angles. The aperture is drawn to scale on the left (20 px per wavelength), the pattern in the middle as an image, and the two factors as cuts through the centre (blue along sx, orange along sy). Dotted lines show where each factor is zero, so the dark grid of the pattern can be read off the opening: wide in the aperture, narrow in the pattern.

Clips (options `a`, `b` fix the values):
- `width` (12 s): b = 4 λ, a swings between 2 and 8 λ.
- `both` (12 s): a and b swing independently (b twice as fast).
- `square` (12 s): a = b, both swing together; the cross of the pattern shrinks evenly.

Image: the pattern is a 224 × 224 PNG made in `engine/png.mjs` (a small deterministic encoder using `node:zlib`) and embedded as a data URI. Brightness is I^0.45, so the weak side lobes are visible; the label on the picture says so. Cuts are linear.

Left out: no obliquity factor, no circular apertures (the Airy pattern would be the next step), far field only.

Look: `bench` palette, blue for the a direction, orange for the b direction, red for intensity. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/rect-aperture/rect-aperture.mjs --clips both --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/both-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `width` at 0.0, 1.5, 3.0, 6.0 s. A wider aperture narrows the horizontal pattern.
* `both` at 0.0, 1.5, 3.0, 6.0 s. Which aperture dimension sets each spacing?
* `square` at 0.0, 1.5, 3.0, 6.0 s. Why does the pattern keep its symmetry?
