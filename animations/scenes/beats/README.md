# beats

Physics of music. Two close tones beat; the piano scale is slightly off the pure ratios.

| Clip | What it shows |
|---|---|
| `beat` | Two tones of 10 and 11 Hz, drawn slowed down (real tones are about 400 Hz), and their sum with its envelope: one beat per second, `|f₂ - f₁|`. The sum is drawn as time runs. |
| `intervals` | The twelve intervals above the tonic: equal-tempered minus pure (just) interval in cents, one bar per interval, with the beat rate at 220 Hz (for example the major third, +13.7 cents, 2.2 beats per second). |

Run: `node animations/engine/export-frames.mjs animations/scenes/beats/beats.mjs --palette bench --style plain`.

## Structure

`beats.mjs`, `text.mjs`, `clips/beat.mjs`, `clips/intervals.mjs`, `beats.test.mjs`. Physics: `engine/physics/music.mjs` (`twoTones`, `beatFrequency`, `JUST`, `centsError`, `tuningBeat`; closed-form tests). Drawing: `plot.mjs`, `trace.mjs`.

## Course style

Reference: the graph style of the existing scenes (grey L-axes, Kolumbus text, `bench` palette). The kit fonts have superscript digits only, so labels use the real subscripts `f₁`, `f₂` of the Kolumbus fonts.

## Notes

- Idea note: `themes/physics-of-music/ideas/tuning-and-beats.md`.
- Pure ratios are five-limit just intonation; the choice of one tuning is written into `JUST` in `music.mjs`.

## Lecture steps

Use `--steps --palette bench --style plain --lang fi` or `--lang en`. The FYS-310 course diagram conventions in STYLE-GUIDE.md and the throws layout keep Kolumbus captions below the drawing. Times are model seconds from release, using the displayed phase for music.

* `beat` at 0.1, 0.5, 1.0, 4.0 s. Kuinka monta huojuntajaksoa mahtuu neljään sekuntiin?
* `intervals` at 0.2, 3.2, 6.2, 11.2 s. Oktaavi kaksinkertaistaa taajuuden kummassakin virityksessä.
