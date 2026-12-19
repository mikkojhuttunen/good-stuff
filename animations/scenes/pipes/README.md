# pipes

Physics of music. Standing waves of air in a pipe: the open pipe and the pipe closed at one end.

| Clip | What it shows |
|---|---|
| `open` | Open at both ends: resonances 1, 2, 3 × the lowest (343, 686, 1029 Hz for L = 0.5 m, c = 343 m/s). |
| `closed` | Closed at one end (hatched): resonances 1, 3, 5 × the lowest (172, 515, 858 Hz), an octave below the open pipe of the same length. |

| `pressure` | The lowest resonance of an open and a closed pipe with the pressure: the tube is tinted red where the air is compressed and navy where it is thinned out, and two curves show the largest displacement (dashed) and the largest pressure change (solid). Pressure is a quarter period out of phase with the motion, and its nodes and antinodes are swapped: an open end is a pressure node, the closed end a pressure antinode. |

Air is drawn as three rows of dots that slosh along the pipe by the standing displacement `A · shape(x) · cos(w t)`; the dashed curve above each pipe is the largest displacement (nodes where it touches the pipe).

Run: `node animations/engine/export-frames.mjs animations/scenes/pipes/pipes.mjs --palette bench --style plain`.

## Structure

`pipes.mjs`, `text.mjs`, `clips/open.mjs`, `clips/closed.mjs` (both use `clips/tubes.mjs`), `clips/pressure.mjs`, `pipes.test.mjs`. Physics: `engine/physics/music.mjs` (`pipeFrequency`, `pipeShape`, `pipePressureShape`, `pipeHarmonic`; end correction available as `radius`). Drawing: `surfaces.mjs` (hatched closed end, TikZ `interface` look).

## Course style

Reference: course hatched surface for the wall; atoms-style navy dots; Kolumbus text; `bench` palette.

## Notes

- `open` and `closed` show displacement (antinode at an open end, node at the closed end); `pressure` shows the pressure view of the same modes.
- Idea note: `themes/physics-of-music/ideas/resonance-in-pipes.md`.

## Lecture steps

Use `--steps --palette bench --style plain --lang fi` or `--lang en`. The FYS-310 course diagram conventions in STYLE-GUIDE.md and the throws layout keep Kolumbus captions below the drawing. Times are model seconds from release, using the displayed phase for music.

* `open` at 0.0, 0.417, 0.83333, 1.667 s. Laske kunkin putken puolikkaat aallonpituudet.
* `closed` at 0.0, 0.417, 0.83333, 1.667 s. Miksi toinen harmoninen osaääni puuttuu?
* `pressure` at 0.0, 0.59524, 1.19048, 1.78571 s. Tihentymä vaihtui harventumaksi. Mikä pysyi paikallaan?
