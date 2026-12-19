# laser-modes: standing vs travelling waves, spatial hole burning, several modes

Five independent clips (glowing-wire kit, `core.mjs`; same options as other topics: `style`,
`palette`, `text`, `lang` en/fi, `labels`, `transparent`).

| Clip | Length | Idea |
|---|---|---|
| `standing-vs-travelling` | 4 s, loops | → and ← waves add to a standing wave with fixed nodes; a ring with an optical diode carries one travelling wave with even intensity |
| `hole-burning` | 14 s, holds | pump ramps up; mode q lases and burns holes in the gain at its antinodes; q ± 1 lase in the gain left at its nodes |
| `ring-no-holes` | 14 s, holds | same pump ramp in a ring: gain saturates evenly, side modes die out, one mode lases |
| `several-modes` | 10 s, loops | three modes with random phases: total field and the beating output power (period = round trip) |
| `mode-locked` | 10 s, loops | seven modes with equal phases: the sum is one pulse bouncing in the cavity, one output pulse per round trip |

All five back to back: `./make-film.sh [style] [palette] [text] [lang]` (about 52 s MP4).

## Model (full version in the file header)

Linear cavity mode q: E = A sin(k_q z) cos(ω_q t), k_q = qπ/L, ω_q = 2π q c/2L. Ring: E = A sin(2πq(s − vt)/P).
Hole burning: local gain dg/dt = r_g[(g0 − g) − g Σ I_q S_q(z)] with S_q = 2 sin²(k_q z) (linear) or 1
(ring); modal gain G_q = L_q⟨g S_q⟩ (Lorentzian line L_q); dI_q/dt = r_I[(G_q − κ)I_q + β L_q].

Display choices: waves move at 240 px/s (speed rule; round trip 10 s); gain build-up runs on a much
faster clock than the wave (said on screen); q = 15 half-wavelengths (real ~10⁶); modes drawn in
separate rows for clarity; no gain diffusion, no inhomogeneous broadening; cross-mode interference
in the gain averaged out.

Knobs: `v`, `q0`, `gainW`, `g0From`, `g0To`, `rI`, `rG`, `beta`, `nModes`, `locked`, `seed`.

## Use

```bash
node ../../engine/build-player.mjs laser-modes.mjs      # laser-modes-player.html?seq=hole-burning,ring-no-holes&palette=slide
node ../../engine/export-frames.mjs laser-modes.mjs --style chalk --palette slide --text 0 --fps 20
for d in frames/*-chalk-slide-notext; do ../../engine/render.sh "$d" pdf; done      # beamer/laser-modes-demo.tex
node ../../engine/export-frames.mjs laser-modes.mjs --clips mode-locked --transparent 1 --text 0
../../engine/render.sh frames/mode-locked-glow-nightlab-notext-alpha webm          # OBS overlay
```
Player URL options pass to the clips: `?clip=several-modes&nModes=5&seed=3`, `?clip=mode-locked&nModes=11`.

Rights: original code and drawings written for the project owner; MIT for code, CC BY 4.0 for the rest (see `rights/REGISTER.json`). Words use a kit font (`font` option, default Openhand); the PDF, PNG, WebM and MP4 renders take it from `kit/fonts`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `standing-vs-travelling` at 0.0, 0.167, 0.333, 0.5 s. Compare the intensity patterns.
* `hole-burning` at 0.3, 3.0, 7.0, 12.0 s. Does the field leave unused gain?
* `ring-no-holes` at 0.3, 3.0, 7.0, 12.0 s. Does the field leave unused gain?
* `several-modes` at 0.0, 2.5, 5.0, 7.5 s. How does phase locking affect pulse width?
* `mode-locked` at 0.0, 2.5, 5.0, 7.5 s. How does phase locking affect pulse width?
