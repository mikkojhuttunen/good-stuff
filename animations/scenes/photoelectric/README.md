# photoelectric

Does the brightness or the colour of light free electrons from a metal? English and Finnish, click-through slides included. Follows [`hydrogen`](../hydrogen/). Idea note: [`valosahkoinen-ilmio.md`](../../../themes/curriculum-fi/ideas/valosahkoinen-ilmio.md).

| Clip | Shows |
|---|---|
| `test` | dim and bright red, dim and bright blue: which of them frees electrons? |
| `photon` | one photon, one electron: Eₖ = hf − W |
| `line` | largest kinetic energy against frequency for potassium and zinc: the same slope |
| `stopping` | a voltage stops the electrons; brighter light does not change the stopping voltage |
| `planck` | the constant of Planck from five measurements with a least-squares line |
| `twophoton` | in strong laser light two photons can act together; twice the light, four times the electrons |

`test` to `stopping` belong to the Finnish course FY8. `planck` and `twophoton` go beyond it.

```bash
node animations/engine/export-frames.mjs animations/scenes/photoelectric/photoelectric.mjs --clips test --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`.

## Figures and sources

| Figure | Value | Source |
|---|---|---|
| Work functions | cesium 2.1 eV, potassium 2.29 eV, sodium 2.36 eV, zinc 4.3 eV | HyperPhysics, Work Functions for Photoelectric Effect (partly from the Handbook of Chemistry and Physics) |
| Mercury lines | 365, 405, 436, 546 and 577 nm | standard values |

Tables differ by some tenths of an eV, because the work function belongs to the surface, not only to the element.

## Physics

`engine/physics/photoelectric.mjs`.

- In the picture every second blue photon frees an electron. In reality it is a small share of them, often one in thousands or fewer.
- Most freed electrons are slower than the largest energy, because they lose some on the way out or start deeper. That is why the current falls little by little when the voltage is turned round. The shape of the curve between zero and full current is an example; only its end at −U₀ is calculated.
- `stopping` and `planck`: in a real tube the measured voltage also contains the contact voltage between the two metals. So the height of the line gives the work function of the collecting plate rather than that of the lit one. The slope is not affected.
- `planck`: the measurements are invented with a random error of 0.035 V and are the same each time. The slope comes out as (6.9 ± 0.2) × 10⁻³⁴ Js, a little more than one error above the known value.
- `twophoton`: two photons at once need very strong light, in practice short laser pulses. The curves show only the powers 1 and 2; their heights cannot be compared. The electron does not rest halfway: there is no level for it there.

A wave of steady light would shake the electrons harder the brighter it is, so bright red light should work in the end. It does not. That is the point of `test`.

## Look

Metal, energy step, photon stream and tube from `engine/photocell.mjs`; photons and electrons from `engine/levels.mjs`. Ultraviolet is drawn in ink.
