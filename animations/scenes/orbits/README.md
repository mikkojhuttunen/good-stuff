# orbits

From a ball on a string to satellites, Kepler's laws and three bodies. English and Finnish, click-through slides included. Idea note: [`ympyraliike-ja-radat.md`](../../../themes/curriculum-fi/ideas/ympyraliike-ja-radat.md).

| Clip | Shows |
|---|---|
| `string` | velocity along the circle, acceleration to the centre, a = v²/r; the string breaks |
| `mountain` | Newton's mountain: 5, 7, 7.7 and 8.5 km/s |
| `heights` | space station, navigation satellite and geostationary orbit to scale |
| `areas` | a comet on an ellipse sweeps equal areas in equal times |
| `planets` | T² = a³ on a logarithmic graph |
| `steps` | the equation of motion solved step by step with steps of a month, a week and a day |
| `three` | Jupiter changes the orbit of an asteroid; 0.1 % more speed at the start leads elsewhere |

The last four go beyond the Finnish course FY5.

```bash
node animations/engine/export-frames.mjs animations/scenes/orbits/orbits.mjs --clips mountain --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/orbits.mjs`. Every path that moves is solved with the step shown on the slide: a = −GM r/r³, then v ← v + a Δt, then r ← r + v Δt with the new v (semi-implicit Euler). The tests compare the result with the exact ellipse (Kepler's equation) and check the energy. Real work uses better steps of the same idea: with the velocity taken half a step apart (leapfrog) the misses of `steps` would be 53, 3 and 0.06 % instead of 116, 7 and 0.1 %. In `steps` "misses by" is the distance from the starting point after one year, as a share of the radius of the orbit.

Two bodies have an exact solution, so the computer is not needed for them. For three bodies there is no general formula; special cases do exist.

Simplified: no air, a round Earth, orbits in one plane. The mountain of 400 km is Newton's thought experiment. The colours and spots of the Earth are not a map. Jupiter moves on a circle and does not feel the asteroid. The asteroid is invented: a = 3.6 AU, nearest point 2 AU, and a meeting with Jupiter at 0.17 AU after 9.5 years. The Sun and the planets are not drawn to scale with the orbits.

## Look

Earth, paths, sectors and formulas from `engine/orbits.mjs`.
