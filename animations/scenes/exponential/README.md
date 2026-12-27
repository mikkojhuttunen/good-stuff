# exponential

The mathematics half of the capacitor video ([`capacitor`](../capacitor/)) and of the decay scenes: one idea and one basic example in each clip, without physics words. English and Finnish, click-through slides included.

| Clip | Shows | Continues in physics |
|---|---|---|
| `factor` | equal steps, equal factor: 8, 4, 2, 1, ½, ¼ | discharging, radioactive decay |
| `approach` | 1 − e^−x: 63, 86, 95 % after 1, 2, 3 steps; the first tangent reaches the limit at 1 | charging, the time constant |
| `natural` (going further, needs the slope of a tangent) | slope and height of a^x: the ratio is 0.69 for 2, 1.10 for 3 and exactly 1 for e | why the current follows the missing voltage |
| `caffeine` (the same mathematics elsewhere) | two cups of coffee at 16: 180 mg, halved every four hours, 54 mg left at 23 | |

```bash
node animations/engine/export-frames.mjs animations/scenes/exponential/exponential.mjs --clips factor --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. Look and layout as in [`calculus`](../calculus/).

`caffeine`: 90 mg in a cup of filter coffee, a half-life of about four hours and its range from two to eight hours are from the European Food Safety Authority (2015). The coffee is taken up at once, which in reality takes under an hour. It is a calculation, not advice about sleep or health. Numbers: `engine/physics/elsewhere.mjs`. How to add such a clip: [`sama-matematiikka-muualla.md`](../../../themes/curriculum-fi/ideas/sama-matematiikka-muualla.md) (in Finnish).
