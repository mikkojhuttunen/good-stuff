# home-circuits

Electricity at home: when does a fuse cut, whom does it protect, and why does a LED need a resistor? English and Finnish, click-through slides included. Related scenes: [`lamp-circuits`](../lamp-circuits/), [`transformer`](../transformer/), [`capacitor`](../capacitor/). Idea note: [`sulake-ja-diodi.md`](../../../themes/curriculum-fi/ideas/sulake-ja-diodi.md).

| Clip | Level | Shows |
|---|---|---|
| `overload` | FY6 | 8.7 A, 13 A and 19.6 A on one extension cord with a 16 A fuse |
| `heat` | FY6 | twice the current, four times the heat in a 25 m cord |
| `short` | FY6 | 460 A; the copper reaches 160 °C in 0.23 s, with a fuse it hardly warms |
| `body` | FY6 | 115 to 230 mA through a person against a 16 A fuse |
| `rcd` | FY6 | a residual-current device compares 8.70 A out with 8.67 A back |
| `led` | FY6 | 350 Ω for a red LED on 9 V; turned round no current |
| `charger` | beyond the core course | one diode, four diodes, a capacitor |

Each clip lasts 22 s, asks for a prediction and shows its captions in the video as well.

```bash
node animations/engine/export-frames.mjs animations/scenes/home-circuits/home-circuits.mjs --clips overload --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Character

The right quarter of the page belongs to Miniman. The figure is the frozen placeholder of `animations/placeholders/`; if that folder is missing the column stays empty. `--set character=none` leaves the figure out. Cue list: `characters.mjs`, at most two gestures in a clip.

## Physics

Model `engine/physics/safety.mjs`. The captions are tested against it; the LED circuit is solved by `engine/circuit.mjs`.

- Mains 230 V, all devices as plain resistors, currents as effective values.
- `overload`: 19.6 A is 1.2 times 16 A. A household breaker must hold 1.13 times its rated current for more than an hour and must cut only at 1.45 times within the hour, so a small overload can go on for a long time while the cord warms.
- `heat`: copper 1.5 mm², 25 m there and 25 m back, 0.58 Ω. People give off roughly 100 W each at rest.
- `short`: 0.5 Ω for the whole loop, copper 1.5 mm², no heat gets out, the resistivity grows by 0.39 % for each degree. 160 °C is the usual short-circuit limit of PVC insulation.
- `body`: 2000 Ω and 1000 Ω are round values for a person at 230 V. At this voltage the skin breaks down, so dry skin is **no** protection. Limits of about 10 mA (the hand cannot let go) and 30 mA (danger to life) are common in safety guides; they depend on the path and the time.
- `rcd`: 30 mA and 0.03 s are the usual ratings of devices for sockets. The device makes a shock short; it does not prevent it. A protective earth would carry most of the leak.
- `led`: 2 V and 20 mA for a red LED; the nearest resistors on sale are 330 and 390 Ω.
- `charger`: 10 V peak after a transformer, 0.7 V for each diode, 0.5 A, 2200 µF. Real phone chargers switch at a high frequency, but the diodes and the capacitor have the same task.

**Safety:** all experiments with batteries only. Mains voltage is for electricians.
