# charged-particle

A proton in a magnetic field: the physics half of [`cross-product`](../cross-product/). English and Finnish, click-through slides included. Idea note: [`ristitulo-ja-varattu-hiukkanen.md`](../../../themes/curriculum-fi/ideas/ristitulo-ja-varattu-hiukkanen.md).

| Clip | Shows |
|---|---|
| `force` | the parallelogram of v and B, and the force q v × B; an electron is pushed the other way |
| `circle` | two protons, one twice as fast: they return at the same time |
| `selector` | electric against magnetic force; only v = E/B goes straight |
| `helix` | three directions of the same speed: circle and two spirals, as in the aurora |
| `cyclotron` | eight pushes of 125 keV in step give 1 MeV |
| `late` | near light speed a turn takes longer; with pushes of 125 kV the step is lost after 91 pushes, at about 9 MeV |

```bash
node animations/engine/export-frames.mjs animations/scenes/charged-particle/charged-particle.mjs --clips circle --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/lorentz.mjs`: proton at 1000 km/s in 0.1 T (16 fN, 10.4 cm, 0.656 µs). The paths in `selector` and the spiral in `helix` are computed step by step and tested against the formulas.

Simplified: even fields with sharp edges, no fringe field, no radiation, gravity left out (about 10¹² times smaller than the magnetic force). In `cyclotron` the crossing of the gap takes no time. `late` compares ten turns at a fixed energy with a voltage of constant frequency; its last picture follows a run where the energy grows on the way and the push shrinks as the proton falls behind. The motion is slowed down several million times.

See also [`aurora-particles`](../aurora-particles/) for particles in the Earth's field.
