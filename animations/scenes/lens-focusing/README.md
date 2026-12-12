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
