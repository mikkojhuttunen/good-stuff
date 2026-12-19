# fogbow

The exact (Lorenz-Mie) scattering of sunlight by water drops and what it does to the rainbow, in the `bench` look. Physics in `engine/physics/optics/mie.mjs` (the Bohren-Huffman algorithm for a non-absorbing sphere: coefficients, efficiencies, amplitude functions, unpolarised intensity) with `raindrop.mjs` for the Airy comparison and the water index. It continues the `rainbow` scene, whose `airy` and `colors` clips use the Airy approximation.

Clips (16 s each):
- `compare`: green light (0.55 µm), drop radius sweeping 100 µm → 5 µm → 100 µm (log). The exact intensity near the primary bow (solid) against the Airy shape (dashed), each normalised to its own maximum, against the angle from the antisolar point (= 180° − scattering angle). For 100 µm (x = 1142) the two agree on the position (41.05° against 41.0°) and the fringes; the Airy theory is the rainbow. Below about 20 µm the exact bow moves inward (39° at 22 µm, 36° at 5 µm), broadens, and the Airy shape fails; the real structure is the Mie ripple.
- `colors`: the bow in colour, the sun's disc (0.53°) smeared, the same radius sweep. 24 wavelengths each with its own exact pattern, summed to colour, drawn as rings on a dark sky (the same method as the `rainbow` `colors` clip). Large drops: pure colours; medium drops: pale; below about 10 µm: the fogbow, nearly white, broad, with only a faint red rim, because the colour fringes of the different wavelengths overlap. Right: red and blue light, exact.
- `phase`: the whole scattering pattern of one drop, green light, log scale against the scattering angle, radius sweeping 50 µm → 5 µm. The forward diffraction peak (the maximum), the primary and secondary bows (138° and 129° scattering angle) as small bumps on a steep background, the enhanced backscatter at 180° (the glory), and the fine ripple structure of the exact solution.

Options: `a` (drop radius in micrometres, all clips), `disc` (sun disc width in degrees, colors clip), `lang`, `text`.

Tested (`fogbow.test.mjs`): the Rayleigh limit (Qsca and the 90° to forward intensity ratio 1/2), Qext of an m = 1.5, x = 1 sphere (0.2151), Qsca = Qext for a non-absorbing sphere at four sizes, the forward intensity against (x² Qext / 4)², Mie and Airy agreeing on the bow position for 100 µm and not for 5 µm, the bow moving inward with smaller drops, a whiter bow for small drops, the forward peak as the maximum and the backscatter enhancement.

Left out: polarisation (the bows are strongly polarised; the intensity is unpolarised), absorption, a drop-size distribution (a real fogbow is an average over sizes, which would also wash out the ripple), the sun's spectrum and the eye's colour response (colours are a simple spectrum approximation), the angular size of the sun is a flat top-hat, higher-order bows. The coefficients use upward recurrence for the Riccati-Bessel functions, which is fine for the sizes shown (x up to about 1200); larger drops are the `rainbow` Airy clips' domain.

Look: `bench` palette; the bow colours reuse `spectrumHex` from the `rainbow` scene (spectral colours are the content; reason in the `rainbow` README). The dark sky panel is the same as in `rainbow`. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/fogbow/fogbow.mjs --clips colors --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/colors-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `compare` at 0.0, 2.0, 4.0, 8.0 s. How well does the approximation work for tiny drops?
* `colors` at 0.0, 2.0, 4.0, 8.0 s. Why can colours overlap in fog?
* `phase` at 0.0, 2.0, 4.0, 8.0 s. How does drop size affect the angular structure?
