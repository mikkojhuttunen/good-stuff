# lamp-circuits

Is current used up in a lamp? Lamps in series and in parallel. English and Finnish, click-through slides included. Idea note: [`lamput-sarjaan-ja-rinnan.md`](../../../themes/curriculum-fi/ideas/lamput-sarjaan-ja-rinnan.md).

| Clip | Level | Shows |
|---|---|---|
| `used` | grades 7 to 9 | two ammeters show the same: 0.50 A before and after the lamp |
| `series` | grades 7 to 9 | two lamps in one loop: 0.25 A, 3 V each, a quarter of the power each |
| `parallel` | grades 7 to 9 | two lamps with paths of their own: both bright, 1.00 A from the battery |
| `remove` | grades 7 to 9 | one lamp is taken out of each circuit |
| `height` | FY6 | voltage as height round a loop: +6 V, −2 V, −4 V |
| `together` | FY6 | 12 Ω and 24 Ω in series (36 Ω) and in parallel (8 Ω) as lines in a graph |
| `real` | FY6, beyond the core | a battery with 1 Ω of its own and one to four lamps |

The two levels differ in look as well: the first four clips show the parts as pictures and have no formulas, the last three use circuit symbols.

```bash
node animations/engine/export-frames.mjs animations/scenes/lamp-circuits/lamp-circuits.mjs --clips used --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. Of the 35 slides, 1 to 20 make a deck for grades 7 to 9 and 21 to 35 one for the upper secondary school.

## Physics

6 V, lamps of 12 Ω (one of 24 Ω). Every circuit is drawn and solved from one description (`engine/circuit.mjs`, `engine/physics/circuits.mjs`), and the tests compare the captions with the solved values.

- The marks show the direction and size of the current, from plus to minus. Electrons go the other way, and far more slowly than the marks. Their number and gap are not those of real charges.
- The lamps have a constant resistance. The filament of a real lamp has a much smaller resistance when it is cold, so two real lamps in series get more than a quarter of the power each: about a third (0.33), if the filament radiates like a black body and its resistance grows in proportion to its absolute temperature. The slide says so. LED lamps behave in another way altogether.
- The brightness in the picture follows the power. The light of a real filament lamp falls faster than its power.
- `parallel`: "empty in half the time" holds for a battery that always gives the same charge.
- `remove`: a lamp taken out is an open circuit. Many old Christmas lights have lamps that bridge themselves when they burn out; then the others go on shining, a little brighter.

## Look

Circuit tool with pictures and symbols. Meters are ideal: they do not change the circuit.
