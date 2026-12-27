# water-wind

What turns the generator? Falling water and moving air, with Imatra and Piiparinmäki as examples. English and Finnish, click-through slides included. Follows [`generator`](../generator/) and [`power-grid`](../power-grid/). Idea note: [`sahkontuotanto-sarja.md`](../../../themes/curriculum-fi/ideas/sahkontuotanto-sarja.md).

| Clip | Shows |
|---|---|
| `fall` | one cubic metre falls 24 m; 900 of them in a second give 192 MW: P = ηρgQh |
| `river` | power against flow; Imatra and Tainionkoski use the same water one after the other |
| `air` | twice the wind, eight times the power: P = ½ρAv³ |
| `curve` | power of one turbine from 0 to 27 m/s |
| `betz` | why a turbine takes at most 59 % of the wind |
| `together` | a week: water fills the gaps of the wind |
| `heat` | extra electricity kept as heat: a sand battery and electric boilers for district heating |

`fall`, `river` and `air` suit grades 7 to 9 without the formulas. `betz` goes beyond the upper secondary course.

```bash
node animations/engine/export-frames.mjs animations/scenes/water-wind/water-wind.mjs --clips fall --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Figures and sources

| Figure | Value | Source |
|---|---|---|
| Imatra | 192 MW, head 24 m, the largest hydro plant in Finland | Fortum, Imatra hydropower plant |
| Tainionkoski | 62 MW, head 7.8 m | Fortum, Tainionkoski hydropower plant |
| Mean flow of the Vuoksi | about 600 m³/s; lowered to 300 m³/s in May 2026 | release of the regional authority, 29 April 2026 (sttinfo.fi) |
| Turbine V150, 5.6 MW | rotor 150 m, 17 671 m²; starts at 3 m/s, full power at 11 m/s, stops at 25 m/s | data sheet of the maker; full-power wind from wind-turbine-models.com |
| Piiparinmäki | 211 MW, about 700 GWh in a year | release of the opening; OX2 |
| Sand battery of Pornainen (built by Polar Night Energy) | 1 MW, 100 MWh, about 2000 tonnes of crushed soapstone; heat for the town for almost a week in winter | pv magazine, 11 June and 28 August 2025 |
| Electric boilers in Finland | about 3000 MW in the winter 2026–2027 | Finnish Energy, release of 18 November 2026 (sttinfo.fi/tiedote/72512794) |

## Physics

`engine/physics/turbines.mjs`.

- The flow at full power is not from a source. It follows from the power, the head and an efficiency of 90.6 %, which gives 900 m³/s at Imatra and 894 m³/s at Tainionkoski. That the two agree is a good sign: it is the same river.
- The turbine takes 42 % of the wind until its rating. The number was chosen so that full power comes at 10.7 m/s, close to the 11 m/s of the data. Real curves bend smoothly into the rating.
- `betz`: the speed at the rotor is the mean of the speeds before and behind. The picture of the air tube follows from the same flow everywhere, but the tube is cut off when it grows very wide.
- `together`: the wind of the week is invented. Its load factor, 43 %, is a little above that of the real farm, 38 %. The lake gets a steady flow of 600 m³/s and may give any flow up to 900 m³/s. The real Vuoksi is regulated by an agreed rule that follows the level of Lake Saimaa, so the plants cannot save water as freely as here. The level in the picture is much exaggerated.

- `heat`: 100 MWh in 2000 tonnes is 50 kWh in a tonne. With 0.98 kJ/(kg °C) for soapstone the stone warms by about 180 degrees on average. That number is ours: the hottest parts of a real store are much hotter, and not all of its heat can be taken out. The surplus of 530 MWh is that of the invented week. The boiler has no store of its own in the picture; real ones often stand beside a hot water tank.

Simplified: air density 1.225 kg/m³ (air at −20 °C is about 14 % denser and gives more), one wind speed over the whole rotor, no wakes. The dam is a drawing, not the plant of Imatra: that has one Kaplan and six Francis turbines.

## Look

Dam, air tube, moving dots, heat store and houses from `engine/plants.mjs`; wind turbine from `engine/grid.mjs`.
