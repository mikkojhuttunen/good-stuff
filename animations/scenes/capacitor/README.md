# capacitor

Charging and discharging a capacitor through a resistor: the physics half of [`exponential`](../exponential/). English and Finnish, click-through slides included. Idea note: [`kondensaattorin-lataus.md`](../../../themes/curriculum-fi/ideas/kondensaattorin-lataus.md).

| Clip | Shows |
|---|---|
| `charge` | the circuit with moving charge, the voltage and the current: 5.7 V after 1.5 s |
| `why` | the battery's 9 V are shared between resistor and capacitor; the current follows the resistor's share |
| `tau` | the time constant RC as the place where the first tangent meets 9 V; twice the resistance, twice the time |
| `discharge` | the voltage halves every 1.04 s |
| `leak` | a leaking capacitor: the end voltage is 6 V and the time constant 1.0 s |
| `switching` | a changeover switch between the battery and a plain wire, every 3 s and every 0.3 s; the law of the slope holds, the formula for a steady source does not |

```bash
node animations/engine/export-frames.mjs animations/scenes/capacitor/capacitor.mjs --clips charge --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

9 V, 1 kΩ, 1500 µF. The circuits are drawn and solved from one description (`engine/circuit.mjs`, `engine/physics/circuits.mjs`); the tests compare them with the closed formulas. The switched source is exact between the switchings.

Simplified: the battery has no internal resistance, the wires have none, the leak is a constant resistance and much larger than in a good capacitor. The moving marks show the direction and size of the current, not the speed of electrons.

## Look

Current arrows from `draw.mjs`: their length follows the current. Circuit tool, energy-bar look of `ramp` for the shares, graph pair from `engine/pair.mjs`.
