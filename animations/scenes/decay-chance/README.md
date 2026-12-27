# decay-chance

Chance in radioactive decay and in measuring it. English and Finnish, click-through slides included. The mathematics is in [`ball-board`](../ball-board/); the exponential law itself is in [`decay`](../decay/) and [`exponential`](../exponential/). Idea note: [`sattuma-ja-hajoaminen.md`](../../../themes/curriculum-fi/ideas/sattuma-ja-hajoaminen.md).

| Clip | Level | Shows |
|---|---|---|
| `coins` | FY8 | a hundred nuclei: an even chance in each half-life, no ageing |
| `pulses` | FY8 | the same sample measured again and again: 25 ± 5 pulses |
| `longer` | FY8 | 25, 100 and 10 000 pulses: 20, 10 and 1 per cent |
| `bone` | beyond the core course | dating with carbon-14: chance averages out, dirt does not |

```bash
node animations/engine/export-frames.mjs animations/scenes/decay-chance/decay-chance.mjs --clips pulses --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

- Model `engine/physics/chance.mjs` and `decay.mjs`, seeded. The captions are tested against it.
- `pulses`: the sample decays so slowly that its activity stays the same. Counts follow the Poisson distribution; its spread is the square root of the mean.
- `longer`: 2.5 pulses a second. The error is one standard deviation. The background and the dead time of the counter are left out.
- `bone`: half-life 5730 years. The last picture is an enlarged part of the curve. The share left is compared with a living organism. Real dating also corrects for changes of carbon-14 in the air, which can shift the result by hundreds of years or more. Today the atoms are usually counted directly. 1 % of modern carbon makes the bone look 240 years too young.

Drawing tool: `engine/ballboard.mjs`.
