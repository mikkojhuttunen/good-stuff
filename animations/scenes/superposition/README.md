# superposition

What happens when waves meet: heights add, and the waves go on. English and Finnish, click-through slides included. Related scenes: [`string-modes`](../string-modes/), [`decibels`](../decibels/), [`interference`](../interference/). Idea note: [`kun-aallot-kohtaavat.md`](../../../themes/curriculum-fi/ideas/kun-aallot-kohtaavat.md).

| Clip | Level | Shows |
|---|---|---|
| `cross` | FY5 | two pulses go through each other; equal ones double, opposite ones cancel; a dot on the rope only goes up and down |
| `end` | FY5 | a fixed end turns the pulse upside down, a free end does not |
| `water` | FY5 | two sources from above, lines of calm, difference of one and of half a wavelength |
| `walk` | FY5 | a listener walks past two loudspeakers: loud, quiet, loud |
| `headphones` | FY5 | the opposite sound cancels noise; 0.1 ms late leaves 13 % at 200 Hz, 62 % at 1000 Hz |
| `energy` | beyond the core course | bright places get what dark places lose; two lamps make no stripes |
| `coating` | beyond the core course | a quarter-wave layer lowers reflection from 4.3 % to 1.3 % |

```bash
node animations/engine/export-frames.mjs animations/scenes/superposition/superposition.mjs --clips cross --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/superposition.mjs`. The captions are tested against it.

- `cross`, `end`: ideal rope, small slopes, no losses, so pulses keep their shape. The heights are drawn large.
- `water`: one wavelength, sources 3 wavelengths apart. The rings get weaker with distance in the picture; the graph uses two equal waves.
- `walk`: small sources in the open, speed of sound 340 m/s, amplitude falls as 1/r. That is why the quiet places are not completely silent.
- `headphones`: a pure delay of 0.1 ms, an example and not a measured product. Percentages are amplitudes.
- `energy`: brightness against path difference, equal sources, weakening with distance left out. The phase jumps of lamps are drawn very much slower than they are: an ordinary white lamp keeps its phase for some femtoseconds, a narrow spectral line for longer.
- `coating`: magnesium fluoride (1.38) on glass (1.52), light falling straight in, index the same for all colours. The two main reflections are 2.5 % and 0.2 % of the light; the picture shows their heights 1 : 0.30 and leaves out weaker ones. The rays are drawn slanted so that they can be told apart.
