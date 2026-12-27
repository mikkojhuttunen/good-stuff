# forces-and-motion

What happens when the push ends? Newton's laws, friction, stopping distance and falling through air. High school (FY4), English and Finnish. Idea note: [`forces-and-motion.md`](../../../themes/high-school-physics/ideas/forces-and-motion.md). Course style followed: arrows, hatched surfaces and shaded blocks of the mechanics scenes (`throws`, `ramp`).

| Clip | Shows |
|---|---|
| `push` | smooth and rough track, both 3 m/s when the push ends; v(t) |
| `forces` | weight, support and friction after the push; no force forwards |
| `mass` | 6 N for 1 s on 1, 2 and 4 kg: a = F / m |
| `friction` | friction against the pull: up to 5.9 N at rest, 3.9 N when sliding |
| `pair` | 60 kg and 30 kg push each other with 60 N |
| `brake` | 14 m from 50 km/h, 56 m from 100 km/h, 98 m on ice |
| `fall` | going further: air drag balances the weight at 56 m/s |

Each clip lasts 24 s and has five key moments; the first asks for a prediction. In the video the caption of the present step is shown.

## Character

The right quarter of the page belongs to Miniman, drawn with the frozen placeholder. Cue list: `characters.mjs`, at most two gestures in a clip. `character=none` leaves the figure out for the private composition step. `bare=1` leaves out title and caption for slides that write their own.

```bash
node animations/engine/export-frames.mjs animations/scenes/forces-and-motion/forces-and-motion.mjs --lang fi --palette bench --style plain --fps 25 --out DIR
```

The Finnish Beamer deck is in [`beamer/`](beamer/).

## Physics

Model `engine/physics/forces.mjs`, g = 9.81 m/s²; its tests repeat the motions step by step from the forces. All masses, forces and friction coefficients are examples.

- `push`: both blocks speed up evenly for 1 s, so the rough one gets a harder push. Friction 0.2 afterwards.
- `friction`: 0.3 at rest, 0.2 sliding; the graph shows the simple textbook model of dry friction.
- `brake`: friction 0.7 on a dry road and 0.1 on ice, wheels sliding, no reaction time. The cars are drawn larger than the scale of the road.
- `fall`: 80 kg, drag 0.25 v² (SI), constant air density, no parachute.
