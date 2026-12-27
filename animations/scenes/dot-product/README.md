# dot-product

The dot product as a length times a shadow: the mathematics half of [`work-and-flux`](../work-and-flux/). English and Finnish, click-through slides included. Idea note: [`pistetulo-tyo-ja-vuo.md`](../../../themes/curriculum-fi/ideas/pistetulo-tyo-ja-vuo.md).

| Clip | Shows | Continues in physics |
|---|---|---|
| `shadow` | b turns, its shadow on a grows, vanishes and turns negative: 5 × 4 × cos θ | work, magnetic flux |
| `components` | (4, 1) and (2, 3): 8 + 3 = 11, and from that the angle of 42°; (4, 1) and (−1, 4) are at right angles | |
| `many` (the same mathematics elsewhere) | a survey: four people rate five kinds of film, and of the six pairs one has an angle of 36°, the others 85° or more | |

```bash
node animations/engine/export-frames.mjs animations/scenes/dot-product/dot-product.mjs --clips shadow --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. The people and ratings in `many` are invented. A small angle means that the ratings go the same way, not that they are equally strong: a list and its double have the angle 0°. With real surveys the mean of each person is often subtracted first. Drawing tool: `engine/plane.mjs`.
