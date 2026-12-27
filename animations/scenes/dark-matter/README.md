# dark-matter

The speeds of the planets, the speeds in a galaxy, and the mass they need. English and Finnish, click-through slides included. Continues [`orbits`](../orbits/). Idea note: [`galaksit-ja-pimea-aine.md`](../../../themes/curriculum-fi/ideas/galaksit-ja-pimea-aine.md).

| Clip | Shows |
|---|---|
| `solar` | v = √(GM/r): eight planets on one curve |
| `inner` | only the mass inside the orbit counts: M = v²r/G |
| `visible` | the speeds expected from the stars and the gas of NGC 3198 |
| `measured` | how the shift of the hydrogen line gives the speed; 15 measured points |
| `halo` | a round dark halo makes the curve fit; mass needed and mass seen |
| `evidence` | clusters, bent light, colliding clusters, the oldest light, and what is not known |

```bash
node animations/engine/export-frames.mjs animations/scenes/dark-matter/dark-matter.mjs --clips measured --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/galaxies.mjs`. The measured speeds are a selection of the rows of table 1 in Karukes, Salucci and Gentile 2015 ([arXiv:1503.04049](https://arxiv.org/abs/1503.04049)). They are corrected for the tilt of the galaxy. The distance is 13.8 Mpc.

The model has three parts, and the squares of their speeds add up:

- **Stars:** a thin disc of 31 billion Suns, scale length 3.6 kpc. It follows the stellar speeds of the same table within 5 % outside 5 kpc, and within 13 % nearer the centre.
- **Gas:** 14 billion Suns: the measured hydrogen, 10.8 billion (Gentile et al. 2013, [arXiv:1304.4232](https://arxiv.org/abs/1304.4232)), times 1.33 for helium. Its shape, a thin disc with scale length 10 kpc, is our simplification.
- **Dark halo:** round, density ρ/(1 + (r/r₀)²). Its two numbers were fitted to the points, so the agreement in `halo` shows that such a halo can explain the speeds. It does not prove the shape.

Inside 157 000 light years the speed needs 259 billion Suns, and 44 billion are seen: a factor of 5.8. The mass of the stars is the least certain number; with less mass in the stars the need for dark matter grows. Half the mass in stars would give a factor of 9.0, and 30 % more would give 4.8. Counted with the disc formula instead of a round mass, the halo needs 210 billion Suns, 4.7 times what is seen.

Simplified: M = v²r/G is exact for a round mass. For a thin disc it is off by some tens of per cent, so the curves use the disc formula. The galaxy is drawn without spiral arms, because they are a pattern and not a fixed set of stars. The dots are not single stars. The shift of 0.1 mm leaves out the motion of the whole galaxy away from us, and at the tilt of this galaxy (about 70°) the real shift is about 5 % smaller. The pictures in `evidence` are drawings, not calculations.

## Accuracy

- Rotation curves are the easiest evidence to explain, not the only one.
- Rotation curves alone can also be explained by changing the law of gravity (MOND). Clusters and the oldest light are hard to explain that way.
- No particle of dark matter has been found.
- The Milky Way is not used as the example: measurements with the Gaia satellite suggest that its curve falls at the edge, and this is debated.

## Look

Galaxy, halo and small galaxies from `engine/galaxies.mjs`.
