# magnetism

Where magnetism comes from: magnets, wires, coils, iron and a motor. English and Finnish, click-through slides included. Related scenes: [`charged-particle`](../charged-particle/), [`induction`](../induction/), [`generator`](../generator/). Idea note: [`mista-magnetismi-tulee.md`](../../../themes/curriculum-fi/ideas/mista-magnetismi-tulee.md).

| Clip | Level | Shows |
|---|---|---|
| `compass` | FY7 | compasses round a bar magnet, field lines, a magnet cut in two |
| `wire` | FY7 | compasses round a straight wire with 20 A: 200, 100 and 50 µT at 2, 4 and 8 cm |
| `coil` | FY7 | one, three and eleven loops, the coil as a magnet, an iron core |
| `domains` | FY7 | domains turn into the field; steel remembers, soft iron forgets, heat mixes |
| `wires` | FY7 | two wires pull or push; an ordinary cord and a short circuit |
| `motor` | FY7 | forces on a loop, torque against angle, commutator, three loops |
| `atoms` | beyond the core course | atoms as small loops: a surface current of 1750 A for each millimetre and 2.2 T |

```bash
node animations/engine/export-frames.mjs animations/scenes/magnetism/magnetism.mjs --clips wire --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Models `engine/physics/magnetism.mjs` and `engine/physics/magnetics.mjs`. The captions are tested against them.

- `compass`: fields of evenly magnetised cylinders. The field of the Earth is left out near the magnet. The Earth in the last picture is a sketch: its field comes from currents in the liquid iron of the outer core, not from a bar magnet, and the needle shows the direction along the ground.
- `wire`: each needle follows the sum of the field of the wire and the Earth's horizontal field, 15 µT with north up.
- `coil`: field lines are computed from the loops in the picture. The numbers are for 400 turns on 20 cm. The gain of 50 is for a rod ten times as long as it is thick; a closed iron ring would gain far more. The picture is thicker than that.
- `domains`: 40 domains with invented thresholds. In real iron domains also grow at the cost of their neighbours, and they are far smaller and not square. The curve of soft iron is a sketch.
- `wires`: long thin wires. The field lines are curves of constant flux.
- `motor`: 100 turns, 5 cm × 5 cm, 0.1 T, 2 A, flat poles: 1 N on each side, 50 mNm. The voltage that a turning motor makes itself is left out. The curve for three loops is scaled to the same largest value.
- `atoms`: the loops are a way to add up; the moment comes mostly from the spin of electrons. In a real magnet it is not a current that a meter could measure.

## Figures and sources

| Figure | Source |
|---|---|
| horizontal field 14.9 µT, total 52.8 µT at Nurmijärvi, February 2025 | Finnish Meteorological Institute, monthly averages |
| 2.22 Bohr magnetons for each iron atom, Curie temperature 770 °C | standard tables |

## Look

Drawing tool `engine/magnets.mjs`; helpers of the scene in `draw.mjs`.
