# electric-field

Charges, field lines, the even field between plates and potential as height. English and Finnish, click-through slides included. Idea note: [`varaukset-ja-sahkokentta.md`](../../../themes/curriculum-fi/ideas/varaukset-ja-sahkokentta.md).

| Clip | Shows |
|---|---|
| `coulomb` | the force between two charges: a quarter at twice the distance, a ninth at three times; opposite signs pull |
| `lines` | field lines of two charges while the second one changes; a small test charge finds the spot without a force, which moves towards the smaller charge |
| `plates` | the force on a small charge is the same everywhere between two plates; E = U/d |
| `height` | the same charge as a ball on a slope: potential energy turns into kinetic energy |
| `landscape` | the potential of a charge pair as a surface; the field is its slope, one direction at a time; at the end the field runs straight across the lines of equal height |
| `edge` | the plates are pulled apart: U/d stays the average of the field, but at 10 cm the field is 17 % stronger at a plate and 9 % weaker in the middle |

```bash
node animations/engine/export-frames.mjs animations/scenes/electric-field/electric-field.mjs --clips lines --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/electrostatics.mjs`: Coulomb's law, field and potential of point charges, traced field lines, and the closed formula for two evenly charged strips. The tests compare the field with the slope of the potential, and the numbers in the captions with the numbers in the picture.

Simplified: the balls are treated as point charges and do not disturb each other's charge. The small charge between the plates does not change the field, and it slides without friction on a level table: the plates are seen from above, because 0.1 g weighs about 25 times the electric force. In `plates` and `height` the plates go on far beyond the picture. In `edge` the charge is spread evenly over the plates and the plates are very long in depth; on real metal plates charge gathers at the edges. The number of field lines is a choice (8 for 50 nC); lines that start outside the picture are drawn only for a negative charge.

## Look

Charges and plates from `engine/charges.mjs`: plus is red with a + sign, minus is blue with a − sign. Field lines from `engine/magnets.mjs`, the surface and its level curves from `engine/board.mjs`.
