# airy

Far-field diffraction by a circular aperture (the Airy pattern) and the Rayleigh resolution limit, in the `bench` look. I(s) / I(0) = [2 J1(v) / v]², v = π D s / λ, s = sin θ. The first dark ring is at sin θ = 1.22 λ / D (1.2197, from the first zero of J1).

Clips (options `D`, `sep` fix the values):
- `aperture` (12 s): D swings between 2 and 10 wavelengths. The aperture is drawn to scale on the left (20 px per wavelength), the pattern in the middle as an image with the dark rings as dotted circles, and a cut through the centre below. A wider opening gives a smaller bright disc.
- `resolution` (12 s): D = 6 λ. Two equally bright, mutually incoherent point sources (blue and orange); the separation goes from 2.0 down to 0.5 times 1.22 λ / D and back, lingering at 1.0. The picture shows the sum of the two Airy patterns, the dip between the peaks (26 % at the Rayleigh separation, tested), and a label: resolved, at the Rayleigh limit, inside the Rayleigh limit, merged (no dip left, below about 0.78).

Physics: `engine/physics/diffraction.mjs` (`besselJ1`, `airy`, `airyDark`, `RAYLEIGH`); tests check J1 values and zeros, and the pattern against a numerical sum over the disc. Image: `engine/png.mjs`, brightness I^0.4 so the weak rings (1.75 % for the first) are visible; a label says so. The cut is linear.

Left out: far field only, incoherent sources only, no obstruction (telescope with a central mirror), no wavelength dependence.

Look: `bench` palette, blue for the first source and the aperture, orange for the second, red for intensity; graphs from `engine/plot.mjs`. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/airy/airy.mjs --clips resolution --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/resolution-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `aperture` at 0.0, 2.0, 3.0, 6.0 s. Why does a larger aperture resolve finer detail?
* `resolution` at 0.0, 2.0, 3.0, 6.0 s. Can you still distinguish two sources?
