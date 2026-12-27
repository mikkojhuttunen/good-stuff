# work-and-flux

What the dot product is used for in physics. The mathematics comes first in [`dot-product`](../dot-product/). English and Finnish, click-through slides included. Idea note: [`pistetulo-tyo-ja-vuo.md`](../../../themes/curriculum-fi/ideas/pistetulo-tyo-ja-vuo.md).

| Clip | Level | Shows |
|---|---|---|
| `sled` | FY4 | 50 N at 30° over 10 m: 433 J; the same rope at 0° and 60° |
| `signs` | FY4 | rope +433 J, weight and support 0 J, friction −350 J: 83 J of kinetic energy |
| `flux` | FY7 | ten field lines and a loop that turns: 10, 5, 0 and −20 mWb |
| `path` | beyond the core | work of gravity on a straight and on a winding way up, step by step; friction depends on the way |

```bash
node animations/engine/export-frames.mjs animations/scenes/work-and-flux/work-and-flux.mjs --clips sled --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/work.mjs`; the captions are tested against it.

- Sled 40 kg, rope 50 N, friction 35 N (a coefficient of about 0.1), 10 m, from rest.
- `sled`: a steeper rope does less work, but it also lifts the sled a little, so the friction is smaller. The best angle for a given pull is about 6° when the coefficient is 0.1.
- Arrows in `signs` are not to one scale: weight and support would be eight times as long as the rope.
- `flux`: uniform field 0.5 T, flat loop 0.04 m². The number of lines is a picture of the flux, not a quantity.
- `path`: height 5 m. The sum is made of 300 steps, of which every 25th is drawn as an arrow. The friction is taken as 35 N all the way, which a real hill would not give exactly.

## Look

Drawing tool `engine/plane.mjs`: arrows, arcs of angles, the cosine graph with visited points, and the sled.
