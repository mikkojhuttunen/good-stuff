# battery

How a lithium-ion cell works, why its voltage drops under load, how it is charged and how cells make a pack. English and Finnish, click-through slides included. Idea note: [`akut-ja-sahkoautot.md`](../../../themes/curriculum-fi/ideas/akut-ja-sahkoautot.md) (video A).

| Clip | Shows |
|---|---|
| `discharge` | ions go through the cell, their electrons go around through the lamp; no particle is used up, only energy |
| `voltage` | a charger needs a higher voltage than the cell: I = (U − E)/r |
| `load` | one to three lamps: U = E − rI, and the inner resistance as the slope of the line |
| `charging` | constant current to 80 % in 48 min, then constant voltage for 36 min: the emf E keeps rising, the gap U − E shrinks and the current with it |
| `pack` | four cells in series, in parallel and both; 3500 cells for a car |
| `old` | the inner resistance is three times as large, as in an old or cold cell: charging slows down earlier |

```bash
node animations/engine/export-frames.mjs animations/scenes/battery/battery.mjs --clips discharge --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/battery.mjs`: an invented round cell of 5 Ah with E from 3.0 V (empty) to 4.2 V (full) and an inner resistance of 0.04 Ω. The emf curve is made of rounded values typical of a graphite and nickel-rich oxide cell, not measured data. Size and capacity are close to common cells of 21 mm × 70 mm. The lamp circuit is drawn and solved from one description.

Simplified: twelve ions stand for all of them, and the lithium that stays in the electrodes is not mentioned. The inner resistance is one constant number in all clips but `old`; a real cell also has a slow part that depends on time. In `voltage` the emf stays at 3.7 V although four of the twelve ions move; in a real cell it rises a little. In `old` the capacity stays the same, while in a real old cell it shrinks too.

## Look

Cells from `engine/cells.mjs`: ions are red with a + sign, electrons small and blue with a − sign. Circuit from `engine/circuit.mjs`, graph pair from `engine/pair.mjs`.
