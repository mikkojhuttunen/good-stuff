# quantum-dot

Why does a small dot glow blue, and where is the electron of an atom? English and Finnish, click-through slides included. Related scenes: [`hydrogen`](../hydrogen/) (levels and photons), [`string-modes`](../string-modes/) (the same waves on a string), [`solar-cell`](../solar-cell/). Idea note: [`kvanttipiste-ja-orbitaali.md`](../../../themes/curriculum-fi/ideas/kvanttipiste-ja-orbitaali.md).

| Clip | Level | Shows |
|---|---|---|
| `dots` | FY8 | five bottles of one substance, dots of 2 to 6 nm |
| `box` | FY8 | whole half waves between two walls; 0.4, 1.5 and 3.4 eV in 1 nm |
| `squeeze` | FY8 | half the width, four times the energy |
| `colour` | FY8 | 1.9 eV and 641 nm from a large dot, 2.6 eV and 472 nm from a small one |
| `screen` | FY8, application | blue light turned into green and red |
| `microscope` | FY8, application | three sizes of dots mark three parts of a cell; one light, a filter |
| `orbital` | FY8 | 10, 200 and 2000 finds of the electron of hydrogen |
| `shapes` | beyond the core course | 1s, 2s and 2p with their empty places |

Each clip lasts 22 s, asks for a prediction and shows its captions in the video as well.

```bash
node animations/engine/export-frames.mjs animations/scenes/quantum-dot/quantum-dot.mjs --clips dots --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. The right quarter of the page belongs to Miniman; see `engine/story.mjs`. `--set character=none` leaves the figure out.

## Physics

Model `engine/physics/quantum.mjs`; the captions are tested against it.

- `box`, `squeeze`: one free electron, one dimension, walls that nothing passes: E = n² h² / (8 m L²). The waves are standing waves; the energy does not depend on how fast the picture swings.
- `dots`, `colour`: sizes and wavelengths of cadmium selenide come from a measured sizing curve (Yu and others, 2003) for the first absorption peak, and the glow is taken 15 nm redder. The plain box is **not** used for these numbers: a spherical box with walls that nothing passes gives far too much energy for the smallest dots. It explains the direction, not the value: one free electron in a line of 2 nm has 0.09 eV, but the light of a 2 nm dot has 0.9 eV more than that of a large piece. In the crystal the electron acts as if it had 0.13 of its mass, it is squeezed from all sides, and so is the hole it leaves. Compared with measured glow (arXiv 2209.03729: 2.48, 2.21 and 2.08 eV for 2.2, 3 and 4 nm) the curve is within a few nanometres.
- `orbital`: the ground state of hydrogen. Distances are drawn from the exact distribution; the cloud is the view from the side, and the histogram uses the true distance in space. Every find is a new atom, because a find disturbs the electron.
- `screen`: a blue lamp of 450 nm, dots of 2.5 and 5.5 nm. Many screens use dots without cadmium, with other sizes for the same colours. The widths of the peaks are drawn, not measured. One red photon cannot make blue light; two at the same moment can (nonlinear optics), which is left out here.
- `microscope`: dots of 2.5, 4 and 6 nm, a filter that stops light below 490 nm. The cell is a sketch and the dots are far too large in it: a cell is thousands of times wider than a dot. Dots absorb all light bluer than their own, so one lamp is enough; dyes fade sooner (reviews PMC3733675, PMC3215221).
- `shapes`: finds in a thin cut through the nucleus. In 2s the empty place is a sphere of 106 pm, in 2p a plane.
