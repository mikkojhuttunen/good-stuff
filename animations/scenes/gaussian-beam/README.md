# gaussian-beam

A Gaussian beam as a teaching figure, built on `engine/physics/optics/gaussian.mjs` (formulas tested against the closed forms, Self's lens formulas and the symmetric-resonator mode).

| Clip | Shows |
|---|---|
| `propagation` | Envelope w(z), asymptotes with the divergence θ, the Rayleigh range zR (where w = √2 w0), intensity profiles, and wavefronts that move and bend, flat at the waist, with the Gouy phase making them spread out there. Loops without a seam |
| `focus` | A lens does not put the waist at f: the input waist slides toward the lens and the new waist moves with it (q parameter through the lens matrix) |
| `cavity` | A two-mirror cavity stretched from short to past L = 2R: the eigenmode swells at the mirrors, turns red when it would be clipped, and a traced ray shows the same stability limit in geometric optics; g1 g2 is printed |

Options: `style`, `palette`, `text`, `lang` en/fi, `labels`, `transparent`, `font`; `w0`, `wl` (exaggerated wavelength), `c` (wavefront speed), `R` (cavity mirror radius).
Try the white optics look: `--palette bench --style plain`.

Simplifications to mention: the wavelength is exaggerated (0.4 units) so wavefronts are visible; `focus` uses the thin-lens matrix; the cavity ray is drawn for the first eight hits.
