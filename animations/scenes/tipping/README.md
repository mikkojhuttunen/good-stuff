# tipping

Venus and the runaway greenhouse, feedback, tipping points, hysteresis and the overturning of the Atlantic. A sequel to [`greenhouse`](../greenhouse/). English and Finnish, click-through slides included. Idea note: [`venus-ja-keikahduspisteet.md`](../../../themes/curriculum-fi/ideas/venus-ja-keikahduspisteet.md).

| Clip | Shows |
|---|---|
| `twins` | Venus takes in less sunlight than the Earth (150 and 238 W/m²), yet its ground is at 464 °C |
| `feedback` | each round adds a share f of the last: 0.6 stops at 2.5, 1.1 never stops |
| `limit` | moist air lets out at most about 282 W/m²; a planet that takes in more finds no balance |
| `push` | ice reflects light, so the same Sun allows two climates with a hill between them |
| `loop` | the Sun dims and recovers, the Earth stays frozen: 89 % on the way down, 120 % on the way back |
| `ocean` | the overturning of the Atlantic brings the salt that keeps it going; meltwater can stop it, and it does not come back by itself |
| `three` | strengthening, tipping and running away are three different things |

```bash
node animations/engine/export-frames.mjs animations/scenes/tipping/tipping.mjs --clips push --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/tipping.mjs`. Venus: sunlight 2601 W/m², reflection 0.77, ground 737 K (NASA Venus Fact Sheet). Radiation limit 282 W/m²: Goldblatt et al. 2013, *Nature Geoscience*; other models give 280 to 310. Two climates from the reflection of ice: the zero-dimensional model of Budyko and Sellers (1969).

Simplified: one temperature for a whole planet. Reflection is 0.60 below −11 °C and 0.30 above +7 °C with a straight line between, so the tipping points at 89 % and 120 % belong to this model, not to the real Earth. The frozen Earth keeps today's greenhouse effect. The curve of `limit` is a smooth line drawn through today's balance and the limit; at very high temperatures a real planet begins to send out more again. The 320 W/m² of young Venus assumes a Sun 30 % fainter than now and the reflection of the present Earth; with a reflection over 38 % it would have stayed under the limit. `ocean` is the two-box model of Stommel (1961) in scaled units: heat drives, fresh water in the north brakes, the current tips when the fresh water reaches 1.7 times the starting value. The stopped state of the model is a weak flow the other way, shown as 0 %. The Gulf Stream is only the surface part of this circulation and is partly driven by wind, so it would not vanish. If the overturning stopped, the North Atlantic region would cool. IPCC AR6: a weakening this century is very likely, a collapse before 2100 is not expected (medium confidence); some later studies see a larger risk. The hills in `three` are drawings, not calculations.

Open questions, kept open in the captions: whether Venus ever had oceans (Turbet et al. 2021 say no, Way and Del Genio 2020 say perhaps). Human emissions are probably not enough to start a runaway on the Earth (Goldblatt et al. 2013). Tipping points in the sense of the IPCC concern parts of the Earth system, such as ice sheets and ocean currents.

## Look

Valleys, ball and feedback ring from `engine/landscape.mjs`, ground and radiation arrows from `engine/atmosphere.mjs`.
