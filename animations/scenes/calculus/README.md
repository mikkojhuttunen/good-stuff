# calculus

The mathematics halves of the paired videos: one idea and one basic example each, without physics words. The physics video that follows starts from the same picture. Plan: [`themes/curriculum-fi/ideas/matematiikka-fysiikka-parit.md`](../../../themes/curriculum-fi/ideas/matematiikka-fysiikka-parit.md). English and Finnish, click-through slides included.

| Clip | Shows | Continues in physics |
|---|---|---|
| `derivative` | slope of x² at 1: the secant becomes the tangent, 2 | magnet through a coil ([`induction`](../induction/), `through`) |
| `slope` | the slope of x³/3 − x collected into a new function | the same |
| `integral` | area under x² from 0 to 2 with 4 to 64 rectangles, limit 8/3 | energy of a capacitor ([`capacitor-energy`](../capacitor-energy/), `area`) |
| `accumulate` | the area under 2x grows as x², whose slope is 2x | charge as the area under the current |
| `partial` | 4 − x² − y²/2 cut in the x and y directions at (1, 1): slopes −2 and −1 (beyond the upper secondary core) | potential and electric field |
| `circle` | the height of a point on the unit circle draws the sine | turning loop ([`generator`](../generator/)) |
| `price` (the same mathematics elsewhere) | income of a school play against the ticket price: slope zero at 7.50 € | |
| `rain` (the same mathematics elsewhere) | the area under the intensity of rain fills a gauge: 18.5 mm | |
| `daylight` (the same mathematics elsewhere) | length of the day in Helsinki, almost a sine, steepest in March; in Utsjoki the curve is cut | |

```bash
node animations/engine/export-frames.mjs animations/scenes/calculus/calculus.mjs --clips derivative,integral --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. Drawing: `engine/board.mjs` on `engine/plot.mjs`; numbers: `engine/physics/calculus.mjs`. The look follows the graphs of the other scenes. The tests check that the values named in the captions are the values in the picture.

`price` and `rain` use invented data. `daylight` is computed from the height of the Sun for the year 2027, from sunrise to sunset with refraction: 60.17° N and 69.9° N. The dotted sine has the same highest and lowest value; it differs from the real curve by up to 40 minutes. Numbers: `engine/physics/elsewhere.mjs`. How to add such a clip: [`sama-matematiikka-muualla.md`](../../../themes/curriculum-fi/ideas/sama-matematiikka-muualla.md) (in Finnish).
