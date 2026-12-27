# decibels

Why sound is measured in decibels. The mathematics comes first in [`logarithm`](../logarithm/). English and Finnish, click-through slides included. Idea note: [`logaritmi-ja-desibelit.md`](../../../themes/curriculum-fi/ideas/logaritmi-ja-desibelit.md).

| Clip | Level | Shows |
|---|---|---|
| `ladder` | FY5 | whisper, speech, vacuum cleaner and concert on a line of intensity and on a line of decibels |
| `sources` | FY5 | one, two, four and ten vacuum cleaners: 70, 73, 76 and 80 dB |
| `distance` | FY5 | twice the distance: a quarter of the intensity, 6 dB less |
| `listening` | everyday life | safe listening time: half of it for every 3 dB |
| `phase` | beyond the core | two equal tones: from +6 dB to silence, and why noise gives +3 dB |

```bash
node animations/engine/export-frames.mjs animations/scenes/decibels/decibels.mjs --clips sources --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/sound.mjs`; the captions are tested against it.

- The sound levels are typical round values: whisper 30 dB, speech 60 dB, vacuum cleaner 70 dB, concert 100 dB. Real ones vary by ten decibels or more (NIDCD, Noisy Planet).
- `distance`: a small source in the open. Indoors, and close to a large loudspeaker, the level falls less.
- `listening`: 80 dB for 40 hours a week for adults and half the time for every 3 dB, as in the WHO-ITU standard for safe listening devices. For children the limit is 75 dB, and the slide says so. The rule gives 24 minutes at 100 dB; the slide says about 20, as WHO rounds it. The levels there are A-weighted averages. This is teaching material, not health advice.
- `ladder`: "twice as loud" for 10 dB is a rule of thumb for tones in the middle range; people differ.
- `phase`: two loudspeakers side by side, equal amplitudes, one point in space. Real headphones cancel only part of the noise.

## Look

Drawing tools `engine/logscale.mjs` (number line, linear to logarithmic) and `engine/sounds.mjs` (loudspeaker, vacuum cleaner, head). No real products.
