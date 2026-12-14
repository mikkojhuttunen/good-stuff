# pipes

Physics of music. Standing waves of air in a pipe: the open pipe and the pipe closed at one end.

| Clip | What it shows |
|---|---|
| `open` | Open at both ends: resonances 1, 2, 3 × the lowest (343, 686, 1029 Hz for L = 0.5 m, c = 343 m/s). |
| `closed` | Closed at one end (hatched): resonances 1, 3, 5 × the lowest (172, 515, 858 Hz), an octave below the open pipe of the same length. |

Air is drawn as three rows of dots that slosh along the pipe by the standing displacement `A · shape(x) · cos(w t)`; the dashed curve above each pipe is the largest displacement (nodes where it touches the pipe).

Run: `node animations/engine/export-frames.mjs animations/scenes/pipes/pipes.mjs --palette bench --style plain`.

## Structure

`pipes.mjs`, `text.mjs`, `clips/open.mjs`, `clips/closed.mjs` (both use `clips/tubes.mjs`), `pipes.test.mjs`. Physics: `engine/physics/music.mjs` (`pipeFrequency`, `pipeShape`, `pipeHarmonic`; end correction available as `radius`). Drawing: `surfaces.mjs` (hatched closed end, TikZ `interface` look).

## Course style

Reference: course hatched surface for the wall; atoms-style navy dots; Kolumbus text; `bench` palette.

## Notes

- Displacement picture (not pressure): the displacement antinode is at an open end, the node at the closed end. A pressure view is the natural follow-up clip.
- Idea note: `themes/physics-of-music/ideas/resonance-in-pipes.md`.
