# decay

Random nuclei, the exponential law and a Bateman decay chain. Clips: decay, chain. Physics: engine/physics/decay.mjs.

Render: `node animations/engine/export-frames.mjs animations/scenes/decay/decay.mjs --clips <clip> --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR png mp4`.

Options: `lang` en or fi, `text`, `palette`, `style`, `seed` where used. Deterministic: same options give the same frames.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `decay` at 0.8, 2.8, 4.8, 6.8, 10.8 s. Why does the sample depart from the curve?
* `chain` at 0.8, 2.5, 5.0, 11.0 s. What is conserved along the chain?
