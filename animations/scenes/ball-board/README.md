# ball-board

The mathematics half of [`decay-chance`](../decay-chance/): a ball that goes left or right at each peg. English and Finnish, click-through slides included. Idea note: [`sattuma-ja-hajoaminen.md`](../../../themes/curriculum-fi/ideas/sattuma-ja-hajoaminen.md).

| Clip | Level | Shows |
|---|---|---|
| `paths` | MAA8 | four rows: 1, 4, 6, 4, 1 ways, chances in sixteenths |
| `many` | MAA8 | 1, 100, 1000 and 10 000 balls on ten rows against the calculated distribution |
| `spread` | MAA8, MAA12 | 4, 16 and 64 rows: spread 1, 2 and 4, one bell curve in units of the spread |
| `poll` | the same mathematics elsewhere | polls of 100, 1000 and 10 000 people: ± 10, 3 and 1 points |

```bash
node animations/engine/export-frames.mjs animations/scenes/ball-board/ball-board.mjs --clips many --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Notes

- Model `engine/physics/chance.mjs` with seeded random numbers: every render shows the same balls. The captions are tested against it.
- `many`: the falling balls are an illustration; the bars come from 10 000 simulated balls. The bar of a single ball is cut, for it is 100 %.
- `spread`: the spread is one standard deviation, √n / 2. The mean distance is a little smaller (0.75 steps for four rows). The view zooms out twice, so that the boards can be compared.
- `poll`: the question and the share of 55 % are invented. The line under each group is two standard deviations; about 95 of 100 polls fall inside. The rule ± 1/√n holds only when people are chosen by chance. A badly chosen group does not get better by growing.

Drawing tool: `engine/ballboard.mjs`.
