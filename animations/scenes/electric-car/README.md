# electric-car

How far a battery takes a car, how long charging takes, and why speed matters. English and Finnish, click-through slides included. Continues [`battery`](../battery/). Idea note: [`akut-ja-sahkoautot.md`](../../../themes/curriculum-fi/ideas/akut-ja-sahkoautot.md) (video B).

| Clip | Shows |
|---|---|
| `range` | three cars with full batteries: 267, 361 and 429 km; range = energy / consumption |
| `winter` | a ski holiday in Lapland: 20 % more consumption, and nobody gets halfway on the first battery |
| `charge` | the same 45.5 kWh with 2.3, 11, 50 and 100 kW: 20 h to 27 min |
| `power` | 100 kW as fifty hob plates, and as kilometres gained in an hour |
| `trip` | 800 km with 50 kW: 4, 3 or 2 stops, but over two hours of charging for every car |
| `speed` | consumption is not one number: air drag grows with the square of the speed |

```bash
node animations/engine/export-frames.mjs animations/scenes/electric-car/electric-car.mjs --clips range --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/driving.mjs`. The cars are invented size classes, not models. `speed` uses 1900 kg, a rolling coefficient of 0.010, a drag area of 0.65 m², 85 % from battery to wheel and 0.5 kW for other needs. With these the medium car uses 18 kWh/100 km at 108 km/h.

The trip to Lapland is 800 km, a rounded distance from the south coast of Finland, at 80 km/h on average. Every car charges from 10 to 80 % and arrives with 10 %.

Simplified: charging power is a mean value and losses in charging are left out; near a full battery the power falls (see `charging` in [`battery`](../battery/)). `speed` is a level road in calm summer weather at a steady speed, without stops and hills, so the low speeds look better than city driving does.

## Look

Cars, charging post, cable and hob plates from `engine/car.mjs`.
