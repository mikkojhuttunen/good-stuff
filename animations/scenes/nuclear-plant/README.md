# nuclear-plant

Energy from a splitting nucleus, the chain reaction and how a reactor is held steady, with Olkiluoto 3 as the example. English and Finnish, click-through slides included. Follows [`water-wind`](../water-wind/) and [`decay`](../decay/). Idea note: [`sahkontuotanto-sarja.md`](../../../themes/curriculum-fi/ideas/sahkontuotanto-sarja.md).

| Clip | Shows |
|---|---|
| `fission` | a neutron splits uranium-235; the parts weigh 0.186 u less, which is 173 MeV |
| `binding` | binding energy per nucleon: the same 173 MeV from another side; fusion at the light end |
| `chain` | 1, 2, 4, 8, 16 or 1, 1, 1: the multiplication factor k |
| `moderator` | 18 collisions slow a neutron from 20 000 km/s to 2 km/s; a control rod catches it |
| `plant` | two closed loops and the sea: 4300 MW of heat, 1600 MW of electricity |
| `afterheat` | heat after shutdown |
| `delayed` | why a reactor can be controlled: late neutrons and warming |

`fission` to `plant` belong to the Finnish course FY8. `afterheat` and `delayed` go beyond it.

```bash
node animations/engine/export-frames.mjs animations/scenes/nuclear-plant/nuclear-plant.mjs --clips fission --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Figures and sources

| Figure | Value | Source |
|---|---|---|
| Olkiluoto 3 | 4300 MW of heat, 1600 MW net electricity | World Nuclear Association, reactor database |
| Energy of one fission | about 200 MeV = 3.2 × 10⁻¹¹ J in all | Ydinturvallisuus (textbook on nuclear safety, ch. 2) |
| Atomic masses | in `engine/physics/nuclear.mjs` | standard atomic mass tables; binding energies tested against known values |
| Share of delayed neutrons | 0.65 % for uranium-235, in six groups | standard textbook value |
| Coal | 25 MJ/kg | our round value |

## Physics

`engine/physics/nuclear.mjs`.

- `fission`: one of many possible pairs of products. The number of new neutrons varies; the mean is 2.4. The 173 MeV are set free at once, the rest when the products decay.
- `binding`: the dots are calculated from masses and joined with straight lines. The real curve has more teeth among the light nuclei.
- `moderator`: hydrogen takes on average a factor e of the energy in a collision, so ln(2 MeV / 0.025 eV) = 18 collisions. Real collisions differ a lot from each other. The neutron of the picture moves at nearly the same speed all the time; the number tells the true speed. The control rod catches it when it is already slow, because rods catch slow neutrons best. Many neutrons are lost on the way.
- `plant`: 4.5 kg is the uranium-235 that would split if it gave all the energy. In a real reactor part of the energy comes from plutonium formed on the way. The drawing is a pressurised water reactor in general, not the real plant, and it shows one loop of several.
- `afterheat`: rule of Way and Wigner after one year of running. It is good to some tens of per cent. Used fuel is cooled in water for years before final disposal; waste, accidents and the case for or against nuclear power are left to the teacher. The boiled-off water is a comparison: 20 °C water heated and boiled at normal pressure.
- `delayed`: the six usual groups of late neutrons of uranium-235, neutron life 0.0001 s, k raised from 1 to 1.001 at once. The equation dN/dt = (k − 1)N/ℓ is for neutrons that all come at once; with the late ones the growth is much slower. The strength of the warming is our choice: here the power settles at twice the start.

## Look

Nuclei, neutrons, reactor vessel and pipes from `engine/nuclei.mjs`. A nucleus shows the nucleons one sees from outside; its radius follows the cube root of their number. Protons are red with a plus sign, neutrons pale blue.
