# timbre

Physics of music. A note is a sum of harmonics: the same pitch sounds different when the harmonics have different strengths.

| Clip | What it shows |
|---|---|
| `build` | A sawtooth tone built one harmonic at a time (every 1.5 s): the bars of the harmonics on the left, the sum so far (red), the newest harmonic (orange) and the full sum (grey) on the right. |
| `shapes` | Sawtooth, square and triangle at the same pitch: moving wave and harmonic bars side by side. |

Run: `node animations/engine/export-frames.mjs animations/scenes/timbre/timbre.mjs --palette bench --style plain` then `animations/engine/render.sh <dir> png mp4`.
Options: `lang` (`en`, `fi`), `text`, `palette`, `line` (a kit line style), the usual ones.

## Structure

`timbre.mjs` (scene), `text.mjs` (words), `clips/build.mjs`, `clips/shapes.mjs`, `timbre.test.mjs`. Physics: `engine/physics/music.mjs` (`harmonicAmps`, `toneAt`); the amplitudes agree with the closed-form series in `fourier.mjs` (tested).
Drawing: `plot.mjs` axes (so `--set axisStyle=marker` restyles them), `trace.mjs` curves.

## Course style

Reference: the graph style of the existing scenes (`phonon-diatomic`, `grating`): grey L-axes, Kolumbus text, `bench` palette, red/navy/orange roles. No new look.

## Notes

- The pitch is the first harmonic: the clip says so on the picture.
- The idea note: `themes/physics-of-music/ideas/harmonics-and-timbre.md`. Plucked-string spectra (`pluckedModes`) are not drawn yet.

## Lecture steps

Use `--steps --palette bench --style plain --lang fi` or `--lang en`. The FYS-310 course diagram conventions in STYLE-GUIDE.md and the throws layout keep Kolumbus captions below the drawing. Times are model seconds from release, using the displayed phase for music.

* `build` at 0.7, 2.2, 5.2, 11.2 s. Kahdeksallakin osaäänellä hyppykohdan lähellä näkyy värähtelyä.
* `shapes` at 0.0, 0.714, 1.429, 2.143 s. Aallot siirtyvät. Miksi pylväiden korkeudet eivät muutu?
