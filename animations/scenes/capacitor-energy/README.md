# capacitor-energy

The energy of a capacitor is the area under a line: the physics half of the clip `integral` of [`calculus`](../calculus/). English and Finnish, click-through slides included. Follows [`capacitor`](../capacitor/). Idea note: [`matematiikka-fysiikka-parit.md`](../../../themes/curriculum-fi/ideas/matematiikka-fysiikka-parit.md).

| Clip | Shows |
|---|---|
| `carry` | charge is carried across in six portions; each costs voltage × charge |
| `area` | 6, 12, 24 and 48 portions, then the triangle: E = ½QU = ½CU² |
| `double` | twice the voltage, four times the energy; twice the capacitance, twice the energy |
| `half` | the battery gives QU; half of it becomes heat, whatever the resistance |
| `flash` | the same energy goes in with 1 W and comes out with 5 kW |
| `general` | the same triangle for a spring and for motion; a capacitor whose line bends |
| `field` | plates pulled apart: the energy is in the field |

`carry` to `flash` belong to the Finnish courses FY6 and MAA7. `general` and `field` go beyond them.

```bash
node animations/engine/export-frames.mjs animations/scenes/capacitor-energy/capacitor-energy.mjs --clips area --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/capenergy.mjs`. The capacitor is that of the scene `capacitor`: 9 V, 1500 µF, 1 kΩ.

- `carry`: the voltage of a portion is the one before it arrives, so the sum is too small by one part in n. The charge goes round through the wire, never across the gap. In a metal the moving charges are electrons, which go the other way.
- `half`: exact for a battery of constant voltage and any resistance. If the resistance is almost zero, the current rings and part of the energy leaves as radio waves, but the capacitor still ends with half.
- `flash`: 330 V, 100 µF, 5 s and 1 ms are typical sizes chosen by us, not those of one camera. The charge is drawn as growing steadily in energy. The capacitor of a flash stays charged after the camera is switched off: do not open one.
- `general`: the bent line is an invented example, u = q/C + bq³. Capacitance that falls as the voltage grows is known from many ceramic capacitors.
- `field`: two plates of 0.02 m² at 1 mm with 100 V. The bulge of the field at the edges is left out.

## Look

Strips, triangle and curves from `engine/board.mjs` and `engine/plot.mjs`, as in `calculus`.
