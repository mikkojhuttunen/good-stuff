# induction

A bar magnet and a coil: the physics half of the derivative video ([`calculus`](../calculus/), clips `derivative` and `slope`). The voltage is the slope of the flux with the opposite sign. English and Finnish, click-through slides included. Idea note: [`induktio-vuon-derivaatta.md`](../../../themes/curriculum-fi/ideas/induktio-vuon-derivaatta.md).

| Clip | Shows |
|---|---|
| `inout` | push the magnet in, wait, pull it out: a magnet at rest gives no voltage |
| `through` | steady speed through the coil: the tangent of the flux curve and the voltage below it (66 mWb/s and -66 mV at the steepest point); u = -N dPhi/dt |
| `turns` | one turn and 300 turns in one place: the same curve, 0.35 mV and 105 mV; the long coil of the other clips gives 66 mV, because its turns peak at different times |
| `speed` | 5 and 10 cm/s: twice the voltage in half the time, equal areas (99 mV s) |
| `lenz` | Lenz's law: the poles of the coil and the force on the magnet |
| `long` | why the 7 cm coil gives 66 mV and not 105 mV: its turns peak at different times; u = -sum dPhi_i/dt always holds, u = -N dPhi/dt only for equal flux |
| `length` | a 20 cm coil: the magnet moves in the middle and the voltage is zero; u = -(N/l) v (Phi_first - Phi_last); the largest voltage against the length of the coil |

```bash
node animations/engine/export-frames.mjs animations/scenes/induction/induction.mjs --clips through --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

`engine/physics/magnetics.mjs`: a magnetised cylinder (Br = 1.2 T, 8.9 cm long, 2.2 cm thick) and a coaxial coil of 300 turns (radius 3.3 cm, length 7.2 cm, circuit resistance 100 ohm). In `turns` the coil has no length, so the factor is exactly N. The flux is exact for this model, the voltage is its numerical derivative, and the force comes from the energy balance F v = u^2 / R. The flux is the flux linkage, the sum over all turns, so its slope in mWb/s is the voltage in mV.

Simplified: self-induction is left out, the picture shows 8 of the 300 turns, and the marks in the wire show direction and size of the current, not the speed of electrons. Arrowheads on the near side show the direction in still pictures. The magnet starts and stops softly in 0.5 s. A positive current runs round the coil by the right-hand rule with the thumb to the right.

`long` and `length` go beyond the upper secondary core (sum over the turns, integral). For an evenly wound coil the sum becomes an integral whose slope needs only the flux through the two ends (`evenCoilVoltage`, tested against the full sum). The number of turns stays 300 when the length changes.

## Look

The upper and lower graph, their colours and the dotted link are those of `calculus` / `slope`; magnet, coil and meter come from `engine/magnets.mjs`.
