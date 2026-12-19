# diffraction

Far-field (Fraunhofer) diffraction of a plane wave by slits, in the `bench` look. Clips: `single` (slit width a swings between 3 and 10 wavelengths over 12 s: a narrower slit gives a wider pattern) and `double` (slit width 2.5 wavelengths, separation d swings between 6 and 12 wavelengths: fringes of spacing lambda/d under the single-slit envelope, shown dashed). Both loop. Options `a` and `d` fix the values instead of animating them.

What is drawn: plane wave fronts arriving from the left, the barrier with the slit(s), circular wavelets leaving each slit, dotted lines to the minima of the single-slit envelope, and a screen with the intensity as a bright strip and as a curve. One wavelength is 20 px on the picture, so a slit of 5 wavelengths really is 100 px wide. The screen position is y = L tan(theta) with L = 680 px.

Physics: `engine/physics/diffraction.mjs` (`singleSlit`, `doubleSlit`, `grating`, `slitMinima`); the tests compare the formulas with a direct numerical Fraunhofer integral over the apertures, so the picture follows the integral.

Exaggerated or left out: the wavefronts drawn after the slits are circular wavelets (Huygens) for orientation, not a solution of the near field; the screen is in the far field by assumption (a real screen at 680 px with slits 100 px wide would be in the Fresnel regime), so the intensity is the Fraunhofer pattern; no obliquity factor. Intensity is normalised to its central maximum.

Look: `bench` palette, accent blue for the waves, red for intensity, ink for the barrier; layout as in the other scenes (title top left, status labels bottom right). No new drawing style was needed.

Render: `node animations/engine/export-frames.mjs animations/scenes/diffraction/diffraction.mjs --clips single --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/single-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `single` at 0.0, 2.0, 3.0, 6.0 s. Why does a wider slit give a narrower maximum?
* `double` at 0.0, 2.0, 3.0, 6.0 s. Why does the envelope stay fixed?
