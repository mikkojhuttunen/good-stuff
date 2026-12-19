# radon-chain

The Rn-222 decay chain with its real half-lives. Clips: `equilibrium` (12 s), `lifelines` (14 s). Both loop: the last 0.8 s cross-fade to the first frame.

Chain drawn: Rn-222 (3.82 d, alpha) → Po-218 (3.1 min, alpha) → Pb-214 (26.8 min, beta) → Bi-214 (19.9 min, beta) → Pb-210 (22.2 y). Po-214 (164 µs, alpha) follows Bi-214 so fast that it is folded into that step; Pb-210 is treated as the end because 22 years is far beyond the time axes.

| Clip | What it shows |
|---|---|
| `equilibrium` | Activities λN of the four decaying members, relative to the starting radon activity, on a logarithmic time axis (1 s to 46 days). Each daughter rises until its curve lies on the radon curve: secular equilibrium, "all four equal". After about a day all four fall together with the 3.8 day half-life. Curves are drawn thick to thin so that overlapping lines stay visible. |
| `lifelines` | Twelve single atoms (seeded), time zero at the alpha decay of each radon atom. Coloured bars show how long each atom stays as Po-218, Pb-214 and Bi-214 before it reaches Pb-210. Same chain, random waiting times. |

Render: `node animations/engine/export-frames.mjs animations/scenes/radon-chain/radon-chain.mjs --clips <clip> --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/<clip>-plain-bench png mp4`.

Options: `lang` en or fi, `text`, `palette`, `style`, `font`, `seed` (which twelve atoms, lifelines). Deterministic: same options give the same frames.

Physics (all in `engine/physics/decay.mjs`, tested in `decay-chain.test.mjs`): Bateman solution for the chain, checked against Runge-Kutta integration of the rate equations; activities; secular equilibrium (daughter and radon activities agree within 1.5 % after 1.5 days); single-atom jump times, whose stage populations match Bateman and whose mean total time is the sum of the mean lifetimes.

Left out or exaggerated: nothing exaggerated. Half-lives are rounded to the digits shown on screen; the time axis of `equilibrium` is logarithmic (the sealed sample starts at 1 s). Branching (for example the rare alpha branch of Bi-214 and the beta branch of Po-218) is ignored. In `lifelines` the radon decay times themselves are not shown; each row starts there.

Course style followed: the shaded balls of the FYS-310 atom look via `engine/atoms.mjs` (as in the phonon scenes), graph axes from `engine/plot.mjs`, bench palette; the colours come from the palette roles (red, orange, navy, grey, ink), not from the fixed course atom colours, because the chain has five members.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `equilibrium` at 0.5, 3.0, 6.0, 10.0 s. Can equal activities mean different atom counts?
* `lifelines` at 0.5, 2.0, 5.0, 10.0 s. Does a half-life predict one exact decay time?
