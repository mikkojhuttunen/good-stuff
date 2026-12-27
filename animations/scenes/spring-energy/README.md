# spring-energy

A weight on a spring: its graph, the force, the energy, what the period depends on, drag, and why so many things swing alike. English and Finnish, click-through slides included. Idea note: [`varahtely-ja-energia.md`](../../../themes/curriculum-fi/ideas/varahtely-ja-energia.md).

| Clip | Level | Shows |
|---|---|---|
| `graph` | FY5 | a hanging weight draws a cosine; the dot is always at the height of the weight; period 0.99 s |
| `force` | FY5 | force and velocity arrows, force against position: F = −kx |
| `energy` | FY5 | energy in the spring and in the motion as bars, with the energy curve under the cart |
| `amplitude` | FY5 | 5 cm and 10 cm: the same period, twice the speed, four times the energy |
| `mass` | FY5 | four times the mass: twice the period; four times the stiffness: half of it |
| `damped` | FY5, beyond the core | drag solved in small steps; the energy becomes heat |
| `general` | beyond the core | a pendulum at 10° and 90°: where the parabola, and the constant period, stop |

```bash
node animations/engine/export-frames.mjs animations/scenes/spring-energy/spring-energy.mjs --clips energy --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

0.5 kg, 20 N/m, 10 cm (`engine/physics/oscillation.mjs`). The formulas are tested against the equation of motion solved step by step (`ode.mjs`), and the captions against the model.

- Most clips are slowed down; the video says how much. The numbers on the axes are real seconds.
- `graph`: the hanging spring is stretched by 25 cm at rest, and the picture is drawn to that scale. The height is measured from the rest position, so gravity does not appear in the formula.
- `force` to `damped`: a cart on a level track, so that only the spring stores energy. The spring has no mass, and it can be pushed as well as pulled.
- `damped`: drag −bv with b = 0.2 kg/s. Rolling friction follows another law, and then the swing shrinks along straight lines.
- `general`: at 90° the period is 18 % longer than for small swings. "Almost every valley" leaves out those that are flatter than a parabola at the bottom.

## Look

Drawing tool `engine/oscillators.mjs`: hanging weight, cart on a track, pendulum. The spring itself is in `grid.mjs`.
