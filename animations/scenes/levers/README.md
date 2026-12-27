# levers

Moment and balance: from a seesaw to a pile of books. English and Finnish, click-through slides included. Related scenes: [`work-and-flux`](../work-and-flux/), [`cross-product`](../cross-product/), [`logarithm`](../logarithm/). Idea note: [`momentti-ja-vipu.md`](../../../themes/curriculum-fi/ideas/momentti-ja-vipu.md).

| Clip | Level | Shows |
|---|---|---|
| `seesaw` | FY5 | 75 kg at 0.8 m balances 30 kg at 2 m, at 0.7 m the child lifts the adult; moments add up |
| `car` | FY5 | 350 N lifts a wheel that carries 3500 N; the work is the same |
| `wrench` | FY5 | distance and angle of the force, M = F r sin α |
| `plank` | FY5 | two support forces while a person walks; the plank tips at 4.4 m |
| `tip` | FY5 | a high load tips at 24°, a low one at 45° |
| `arm` | beyond the core course | the biceps pulls with 484 N to hold 5 kg |
| `books` | beyond the core course | four books reach over the edge by more than a length; 31 by two lengths |

```bash
node animations/engine/export-frames.mjs animations/scenes/levers/levers.mjs --clips seesaw --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/statics.mjs`, g = 9.81 m/s². The captions are tested against it. All masses and lengths are examples.

- `seesaw`: the plank is even and turns about its middle, so its own weight has no moment. The bars are rounded to 10 Nm.
- `car`: only one wheel is lifted, the lever is light and its angle small. The lever, 50 cm and 5 cm are drawn to one scale; the person and the car are drawn smaller. The support carries both forces, 3850 N.
- `wrench`: the nut comes loose at 110 Nm and has an ordinary thread, so it opens counterclockwise.
- `plank`: a plank of 5 m and 20 kg on supports at 0 and 4 m, a person of 70 kg. Arrows below 150 N are drawn a little too long, so that they can be seen.
- `tip`: track 2 m, centres of mass at 1 m and 2.2 m. The truck is stiff; springs, wind and curves make real trucks tip earlier.
- `arm`: one muscle, forearm level and upper arm upright, tendon 4 cm from the elbow. In the arm several muscles share the work.
- `books`: equal books without glue, one on each level. Other ways of stacking reach farther with the same number.

**Safety:** `car` is a calculation. Never go under a car that is held up by a lever or a jack alone.

## Look

People, plank, pivots and the mark of the centre of mass in `draw.mjs`; car from `engine/car.mjs`.
