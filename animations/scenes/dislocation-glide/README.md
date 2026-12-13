# dislocation-glide

How a crystal starts to deform plastically, and why defects make it easier. A real molecular-dynamics run (Lennard-Jones atoms on a close-packed 2D lattice, `engine/physics/md2d.mjs`) is sheared by pushing the top layers sideways; the picture shows the atoms, the slip plane, the dislocation core and the shear stress against the slip imposed.

Course: FYS-310 Solid-state physics, booklet chapter III *Mechanical properties*: "Estimate of the Yield Stress", "Point Defects and Dislocations", "The Role of Defects in Plastic Deformation" (figures `Mechanical_yield_stress`, `Mechanical_defects`, `Mechanical_edge_dislocation`, `Mechanical_dislocation_movement`, `Mechanical_work_hardening_curve`, referred to by name only, nothing copied).

## Clips

| Clip | Course scenario | What happens |
|---|---|---|
| `yield` | Yield stress of a perfect crystal (Fig. a to d) | Small shear is elastic and returns to the start; then the shear is raised until the whole slip plane slips by one Burgers vector b at once. Peak about 0.13 G. |
| `glide` | Edge dislocation moving one column at a time (Fig. a to c) | The dislocation (symbol in orange, core atoms ringed) glides across the cell; stress stays near 0.005 G. The perfect crystal under the same shear is the dashed curve. |
| `glide-vacancy` | Point defect in the path | A vacancy (faded atom) on the slip plane: the core squeezes past it and the stress is about 2 to 3 times higher. |
| `glide-impurity` | Impurity atom pins the dislocation (Fig. d) | A large blue atom (size 1.3, like the course's big blue atom) on the slip plane: the dislocation stops and the stress rises before it breaks free. |
| `release` | Elastic and plastic strain (work-hardening figure) | Load, then release: the perfect crystal (dashed) springs back to zero slip, the crystal with a dislocation keeps its slip (plastic strain), the marker line stays kinked. The new, higher yield stress after hardening is not modelled. |
| `points` | Point defects (Fig. `Mechanical_defects`) | Vacancy, interstitial atom (small, blue) and substitutional atom (large, blue), with heat motion; 5 s each. |
| `compare-softening` | Why real crystals yield below the ideal strength | Four crystals under the same shear: perfect, perfect + vacancy, perfect + impurity, dislocation. Peaks about 0.13, 0.10, 0.09 and 0.005 G. |
| `compare-pinning` | Hindering dislocations hardens (Fig. d) | Dislocation alone, + vacancy, + impurity, + both. Peaks about 0.005, 0.013, 0.013 and 0.04 G. |

Options (`--set key=value,...`): `kind=perfect|dislocation`, `vacancy=0|1`, `impurity=0|1`, `cols`, `rows`, `seed`, `plan` (`yield`, `glide`, `release`, `compare`), `panels` (comma list from `perfect`, `perfect-vacancy`, `perfect-impurity`, `dislocation`, `dislocation-vacancy`, `dislocation-impurity`, `dislocation-both`). Example, a vacancy in a perfect crystal: `--clips glide --set kind=perfect,vacancy=1`. English and Finnish (`--lang fi`).

```bash
node animations/engine/export-frames.mjs animations/scenes/dislocation-glide/dislocation-glide.mjs --clips compare-softening --fps 25 --palette bench --style plain --out DIR
animations/engine/render.sh DIR/compare-softening-plain-bench png mp4
```

## Physics (`engine/physics/md2d.mjs`)

Lennard-Jones pair force, force-shifted at 2.5 sigma, lattice constant a = 1, epsilon = 1, mass 1, periodic in x, Langevin damping 0.3 and temperature 0.004. Bottom two rows held, top two rows pushed at 0.04 a per time unit; the force on them is the stress tau (units epsilon / a^2). G of the model crystal is about 41 to 45 (`G_MODEL = 40` is used for the axis). The dislocation is made with one extra half row in the upper half and relaxed. Vacancy and impurity are put on the slip plane a quarter of the cell ahead of the core. MD runs once per option set (seeded, cached); `frame(t)` reads the stored frame, so frames are repeatable.

## What is exaggerated or left out

- 2D close-packed model, one slip plane, one periodic cell: the dislocation passes the same defect again after one cell. The numbers (0.13 G, 0.005 G) belong to this model, not to a real metal; stress also depends a little on the shear rate (viscous drag) and temperature.
- The shear is applied far faster than in a lab test, and the slip speed is slowed for viewing; the speed rule in the style guide holds.
- The Frenkel pair of the course figure is not shown: a self-interstitial in this 2D model recombines with the vacancy at once. Work hardening (new higher yield stress after plastic strain), grain boundaries and temperature dependence are not modelled.
- Point defects in a perfect crystal lower the stress at which slip starts (stress concentration); in front of a dislocation they raise it. Both are in the compare clips so the two roles are not mixed up.

## Look (which course style was followed)

Atoms: course ball atoms, red, impurity blue and 1.3 times larger (`engine/atoms.mjs`; FYS-310 `atom`, `atom*`). Vacancy: the faded rest-position atom (`ghost`). Slip plane: dotted line in the accent colour, as the dotted blue line of the course figure. Held and pushed layers: ink bars and a shear arrow. Graph: `engine/plot.mjs`, L-shaped axis, orange marker, same layout as `random-walk` (picture left, graph right). New in this scene, added because the courses have no 2D close-packed ball lattice animation: the orange dislocation symbol and rings round irregular atoms, a vertical marker line of atoms that kinks where slip happened. Springs are not drawn between the atoms (hundreds of coils would hide the lattice); the compare clips put four small crystals beside one graph, so they use a 2 by 2 block and the graph at the right.
