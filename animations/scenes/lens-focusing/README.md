# lens-focusing

Ray-optics clips built on `animations/engine/physics/optics`: the pictures are traced by the same code that the tests check against the lensmaker equation, Snell's law and Gaussian-beam theory, so what you see is what the optics does.

| Clip | Shows |
|---|---|
| `focus` | Parallel rays through a biconvex lens meet at the focal point; the distance f is marked |
| `aberration` | The beam widens and the outer rays cross the axis before the paraxial focus (spherical aberration) |
| `hg0`, `hg1`, `hg2` | A Hermite-Gaussian beam HG_m through the lens. Rays come from the angular spectrum of the field (`optics/beams.mjs`); the dashed envelope is 2 sigma; the focused spot grows with the mode order (M² = 2m + 1) |
| `hg-compare` | The three modes stacked, same lens |
| `splitter` | A cube beamsplitter sends half of a beam straight on and half up; the reflected beam is drawn in the second colour |

Options as in the other scenes (`style`, `palette`, `text`, `lang` en/fi, `labels`, `transparent`, `font`), plus `m` (HG order), `w0`, `wl` (exaggerated wavelength) and `speed` (light front speed in optical units per second).

```bash
node ../../engine/export-frames.mjs lens-focusing.mjs --clips hg-compare --out frames
../../engine/render.sh frames/hg-compare-glow-nightlab pdf png webm mp4
```

Simplifications to mention on slides: the wavelength of the HG beams is exaggerated so the focus is visible; the rays reproduce intensity, divergence and M² but not interference fringes; the envelope uses the thin-lens approximation.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `focus` at 1.0, 2.3, 3.1, 4.5 s. Measure the focal length from the lens.
* `aberration` at 1.0, 2.6, 3.6, 5.3 s. Which rays focus closest to the lens?
* `hg0` at 1.5, 2.4, 3.3, 4.7 s. How does mode order affect the spread?
* `hg1` at 1.5, 2.4, 3.3, 4.7 s. How does mode order affect the spread?
* `hg2` at 1.5, 2.4, 3.3, 4.7 s. How does mode order affect the spread?
* `hg-compare` at 1.8, 2.8, 3.8, 5.4 s. Which mode diverges fastest?
* `splitter` at 1.0, 1.9, 2.6, 4.0 s. How is power shared by the screens?
