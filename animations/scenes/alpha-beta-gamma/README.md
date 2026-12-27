# alpha-beta-gamma

What leaves a nucleus, what stops it and where it matters: a smoke detector, an X-ray picture and radon indoors. English and Finnish, click-through slides included. Related scenes: [`decay-chance`](../decay-chance/), [`decay`](../decay/), [`radon-chain`](../radon-chain/), [`nuclear-plant`](../nuclear-plant/). Idea note: [`alfa-beeta-ja-gamma.md`](../../../themes/curriculum-fi/ideas/alfa-beeta-ja-gamma.md).

| Clip | Level | Shows |
|---|---|---|
| `kinds` | FY8 | a helium nucleus, an electron or a photon leaves the nucleus; their speeds |
| `shields` | FY8 | paper stops alpha, 5 mm of aluminium beta; lead only weakens gamma |
| `air` | FY8 | an alpha particle goes 4 cm in air and gives most energy at the end; a smoke detector |
| `halving` | FY8 | 5.5 mm of lead halves the gamma rays, again and again |
| `xray` | FY8 | why bones show at 60 keV and fade at 660 keV |
| `inside` | FY8 | radon in the lungs and the yearly dose of a Finn |
| `distance` | beyond the core course | time, distance and shield; the inverse square |

```bash
node animations/engine/export-frames.mjs animations/scenes/alpha-beta-gamma/alpha-beta-gamma.mjs --clips shields --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Physics

Model `engine/physics/shields.mjs`; the captions are tested against it.

- `kinds`: alpha of 5.49 MeV (americium-241), beta of 1 MeV; the speeds are rounded. Beta decay also sends out an antineutrino, which is not drawn. In beta-plus decay a positron leaves. One picture of a heavy nucleus stands for all three.
- `shields`: gamma rays of caesium-137, 0.662 MeV, in a narrow beam. 5 mm of aluminium lets 90 % through; the 26 % and 0.2 % include it. In a wide beam scattered photons add to what gets through. Beta up to about 2.3 MeV stops in 5 mm of aluminium. Beta stopped by a heavy metal makes X-rays, so light materials come first in a real shield.
- `air`: Geiger's rule R = 0.318 E^1.5 cm for the range. The energy given is its slope, smoothed over 2 mm, because the rule itself grows without limit at the end; the height of the top is therefore only of the right size. 34 eV for each pair of charges. The drawing of the chamber is not to scale; many smoke detectors sold today work with light and have no source.
- `xray`: narrow beam, 2 cm of tissue against 1 cm of tissue and 1 cm of bone. A real picture uses a range of energies.
- `inside`: radon itself is mostly breathed out again; most of the dose comes from its solid daughters that stay in the lungs. The dose of a single home can differ a great deal from the mean.
- `distance`: a source that is small against the distance, and no absorption in air.

## Figures and sources

| Figure | Source |
|---|---|
| attenuation of photons in lead, aluminium, bone and tissue | NIST, X-Ray Mass Attenuation Coefficients |
| 5.9 mSv a year, of it 4 radon, 1.1 other natural and 0.76 medical | STUK-A263, year 2018 |
| range of beta particles | formula of Katz and Penfold |

## Look

Drawing tool `engine/shields.mjs`: alpha, beta and gamma, plates, a source, a hand with bones, a body with lungs. The nucleus is from `engine/nuclei.mjs`.
