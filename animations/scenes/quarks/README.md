# quarks

What is matter made of, and what happens in beta decay? English and Finnish, click-through slides included. Related scenes: [`alpha-beta-gamma`](../alpha-beta-gamma/) (what leaves a nucleus), [`fusion`](../fusion/) (mass and energy), [`decay`](../decay/). Idea note: [`kvarkit-ja-beetahajoaminen.md`](../../../themes/curriculum-fi/ideas/kvarkit-ja-beetahajoaminen.md).

| Clip | Level | Shows |
|---|---|---|
| `inside` | FY8 | atom, nucleus, proton, quark, each one a part of the one before |
| `charge` | FY8 | 2/3 + 2/3 − 1/3 = 1 and 2/3 − 1/3 − 1/3 = 0 |
| `beta` | FY8 | one d quark turns into a u quark; electron and antineutrino leave |
| `neutrino` | FY8 | the electron gets a different share of 0.78 MeV each time |
| `pet` | FY8, application | fluorine-18, a positron, two photons of 511 keV, lines that cross in a tumour |
| `mass` | FY8 | the quarks make up one percent of the mass of a proton |
| `model` | FY8 | the standard model as a table |
| `pull` | beyond the core course | a pair of quarks pulled apart becomes two pairs |

Each clip lasts 22 s, asks for a prediction and shows its captions in the video as well.

```bash
node animations/engine/export-frames.mjs animations/scenes/quarks/quarks.mjs --clips beta --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. The right quarter of the page belongs to Miniman; see `engine/story.mjs`. `--set character=none` leaves the figure out.

## Physics

Model `engine/physics/particles.mjs`; the captions are tested against it.

- `inside`: carbon; sizes are diameters, rounded. Quarks and electrons have shown no size in any experiment; the limit drawn is a careful one. The colours of the quarks are only for telling u from d; they have nothing to do with the colour charge.
- `charge`, `mass`: a proton also holds gluons and short-lived pairs of quarks and antiquarks. The three quarks in the picture give its charge and kind. Quark masses 2.16 and 4.70 MeV (Particle Data Group, MS scheme at 2 GeV). The one percent is the sum of these masses; how to share out the rest is a matter of definition.
- `beta`: a W particle carries the change for so short a time that it is never seen directly here. Mean life of a free neutron 878 s; the half-life is 609 s.
- `neutrino`: spectrum of a free neutron from the number of possible states alone; the pull of the proton on the electron would lower the mean energy from 0.303 to 0.301 MeV. The proton gets less than 0.001 MeV. The antineutrino's share is the rest, not a measurement.
- `pet`: half-life of fluorine-18 110 min, energy of each photon from the mass of the electron. The positron travels a short way before it meets an electron, and the photons fly apart at almost exactly 180°; both are left out. The brain, the heart and the bladder collect the tracer as well, and only a physician reads a scan.
- `model`: particles of matter only; the body also needs photons and gluons to hold it together. Antiparticles are left out. The heavy quarks and the muon and tau are short-lived; neutrinos are not, and which of them is the heaviest is not known.
- `pull`: string tension 0.18 GeV², a usual value from the masses of mesons, constant with distance. Lattice calculations put the break at about 1.2 fm (arXiv 2101.03858).
