# laser-threshold: how lasing starts

Six independent clips (glowing-wire kit, `../../engine/core.mjs`): a pumped cavity below, at and above
threshold, the output-vs-pump curve, and a summary. Same options as the other topics
(`style`, `palette`, `text`, `lang` en/fi, `labels`, `transparent`).

| Clip | Length | Idea |
|---|---|---|
| `cavity` | 4 s, loops | steady lasing: the packet squeezes in the medium (n = 1.6); a copy leaves only when it hits the output mirror |
| `below-threshold` | 4 s, loops | photon mode: spontaneous photons, a few bounce, each reflected or transmitted at the mirror, they die out |
| `at-threshold` | 8 s, holds | pump rises until gain = loss, the packet stops shrinking from one round trip to the next |
| `above-threshold` | 12 s, holds | pulse mode: gain charged, the packet grows, gain sags to the loss (relaxation oscillation), output pulses grow |
| `above-threshold-photons` | 13 s, holds | the same as photons: stimulated emission clones photons, each photon is reflected (R) or transmitted (1 − R) |
| `curve` | 4.5 s, holds | pump ramp: output power (flat, kink, linear) and gain (rises, then stays at the loss) |
| `summary` | 4 s, loops | below / at / above side by side, strobe snapshots |

All seven back to back: `./make-film.sh [style] [palette] [text] [lang]` (about 50 s MP4).

## Model (full version in the file header)

Light followed along its path (travel time): speed c in air, c/n in the medium; intensity grows
as e^g per round trip in the medium; at a mirror it splits into R (reflected) and 1 − R
(transmitted), so energy is conserved and nothing leaves between mirror hits. Loss
κ = −ln(R_out R_back); threshold g = κ. Gain reservoir: dg/dt = [(g0 − g) − g I]/τ_g.
Photon mode is a stochastic version: per-photon reflect/transmit at the mirrors, cloning in the
medium (stimulated emission) that uses up gain, spontaneous photons in random directions.

Exaggerated or left out: one round trip = 4 s (~10⁹× slower; light moves at most ~660 px/s on a 1920 px frame, ~410 px/s in the medium, so the eye can follow it); leaky output mirror (R = 40 %)
and large gain so build-up takes a few round trips (real: hundreds); spontaneous emission hugely
exaggerated; fast gain recovery (τ_g = 0.5 round trips); one packet / a few hundred photons
instead of a standing wave; one mode.

Knobs: `Rout`, `Rback`, `n`, `g0Below`, `g0Above`, `pumpMax`, `beta`, `tauG`, `eps`, `spont`,
`axialFrac`, `Trt`, `seed`, `mode` (`pulse` or `photons`).

## Live applet and slides

`node build-applet.mjs` makes `laser-threshold-applet.html`: pump and output-mirror sliders,
pulse/photon mode, gain vs loss bars, output-vs-pump plot with a live dot. URL options:
`?mode=photons&pump=0.6&R=0.4&palette=slide&ui=0&text=0&plot=0&lang=fi`. Keys: ←/→ pump,
↑/↓ R, M mode, Space pause, 0 reset.

A PDF cannot run HTML: on a slide, link to the applet page (it opens in a browser or an OBS Browser Source); the still image shows in the PDF. A single-file presenter that runs applets inside the PDF is not part of this repository (`../../DECISIONS.md`).

```latex
\href{laser-threshold-applet.html?mode=pulse&pump=0.6&palette=slide}{\includegraphics[width=.9\linewidth]{still.pdf}}
```

## Use

```bash
node ../../engine/build-player.mjs laser-threshold.mjs        # laser-threshold-player.html
#  ?seq=below-threshold,at-threshold,above-threshold&style=chalk&palette=slide&text=0
node ../../engine/export-frames.mjs laser-threshold.mjs --style chalk --palette slide --text 0 --fps 20
for d in frames/*-chalk-slide-notext; do ../../engine/render.sh "$d" pdf; done   # beamer/laser-threshold-demo.tex
node ../../engine/export-frames.mjs laser-threshold.mjs --clips above-threshold --transparent 1 --text 0
../../engine/render.sh frames/above-threshold-glow-nightlab-notext-alpha webm    # OBS overlay
```
Player keys: Space, →/PgDn, ←/PgUp, R, T (text), B (background), S (style), C (colours), H.

Rights: original code and drawings written for the project owner; MIT for code, CC BY 4.0 for the rest (see `rights/REGISTER.json`). Words use a kit font (`font` option, default Openhand); the PDF, PNG, WebM and MP4 renders take it from `kit/fonts`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `cavity` at 0.2, 1.8, 2.3, 3.8 s. What is one round trip?
* `below-threshold` at 0.15, 1.0, 2.0, 3.6 s. Why does light fail to build up?
* `at-threshold` at 0.25, 2.5, 4.8, 7.5 s. What happens over a round trip?
* `above-threshold` at 0.3, 3.0, 6.0, 11.5 s. What limits the output power?
* `above-threshold-photons` at 0.3, 3.0, 6.0, 11.5 s. What limits the output power?
* `curve` at 0.3, 1.5, 2.4, 3.4 s. How does extra pump power affect the output?
* `summary` at 0.3, 1.5, 2.4, 3.4 s. How does extra pump power affect the output?
