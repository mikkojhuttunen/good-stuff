# fusion

Why does the Sun shine, why is it so slow, and why is there no fusion power plant yet? English and Finnish, click-through slides included. Related scenes: [`nuclear-plant`](../nuclear-plant/) (fission and the whole binding energy curve), [`hydrogen`](../hydrogen/). Idea note: [`miksi-aurinko-paistaa.md`](../../../themes/curriculum-fi/ideas/miksi-aurinko-paistaa.md).

| Clip | Level | Shows |
|---|---|---|
| `sun` | FY8 | coal a few thousand years, shrinking 30 million, fusion 10 billion |
| `helium` | FY8 | four hydrogen against one helium: 0.7 % of the mass is missing, 26.7 MeV |
| `curve` | FY8 | binding energy from the light end: 3.5 MeV for a nucleon against 0.9 MeV in fission |
| `barrier` | FY8 | an electric hill of 720 keV against 2 keV of heat |
| `power` | FY8 | 276 W in a cubic metre of the Sun's centre |
| `plant` | FY8 | deuterium and tritium, magnets around a ring of plasma, the goal of ITER |
| `tunnel` | beyond the core course | few fast pairs times a small chance to tunnel: a window at 6 keV |

Each clip lasts 22 s, asks for a prediction and shows its captions in the video as well.

```bash
node animations/engine/export-frames.mjs animations/scenes/fusion/fusion.mjs --clips helium --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. The right quarter of the page belongs to Miniman; see `engine/story.mjs`. `--set character=none` leaves the figure out.

## Physics

Model `engine/physics/fusion.mjs`; the captions are tested against it.

- `sun`: luminosity 3.828e26 W and mass 1.9885e30 kg stay constant. Coal: the whole mass at 30 MJ/kg gives 4900 years if the oxygen comes from outside, 1300 years if the Sun has to hold it as well. Shrinking: G M²/R divided by the luminosity (Kelvin and Helmholtz). Fusion: 0.7 % of one tenth of the mass, the part that is hot enough.
- `helium`: masses of atoms, so the electrons are counted on both sides. In the Sun the change happens in several steps, and neutrinos carry about 2 % of the energy away.
- `curve`: fusion is D + T, 17.6 MeV for five nucleons; fission is 200 MeV for 235 nucleons. Only a few nuclei are drawn, so the curve is smoother than the real one.
- `barrier`: energy of two protons as points, 1.44 MeV fm / r, nuclear force from 2 fm on. The well is a sketch, and two protons do not stay together: one of them turns into a neutron. The heat line is drawn at three times its height, or it would vanish into the axis.
- `power`: 276.5 W/m³ from a model of the Sun. People: 100 W and 70 kg each, density of water. Reactor: 500 MW in the 840 m³ of plasma planned for ITER.
- `plant`: 500 MW is power of fusion, not electricity, and 50 MW is the heating of the plasma only; the whole plant takes more. One gram of fuel holds 340 GJ, coal 29 MJ/kg.
- `tunnel`: Boltzmann factor times Gamow factor for two protons (Gamow energy 493 keV) at 15.7 million K. Each curve has its own scale. The long wait comes from the weak force as well, because a proton must turn into a neutron.
