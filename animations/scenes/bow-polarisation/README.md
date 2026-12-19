# bow-polarisation

Why the rainbow is polarised, and what a polarising filter does to it, in the `bench` look. Physics in `engine/physics/optics/raindrop.mjs` (Fresnel reflectances for s and p, Brewster angle, per-polarisation ray weights, the 2D ray trace) and `engine/physics/optics/mie.mjs` (exact intensities `|S1|²` and `|S2|²`). It continues `rainbow` and `fogbow`.

Clips (16 s each):
- `fresnel`: one drop, one ray (impact parameter b sweeps 0.05 → 0.98 → 0.05). The back reflection happens at about 40° inside the drop, close to the internal Brewster angle (36.9°), so the p component (in the plane of incidence, drawn as a double arrow) is hardly reflected and the s component (perpendicular to the plane, a circle with a dot) is: the state after the drop is drawn with its share of s (96 % at the minimum-deviation ray, 5 % near normal incidence); the brightness is not to scale. Right: Fresnel reflectance of s and p against the angle of incidence on water (Brewster angle 53.1°); the same values hold for the internal reflection at the matching angle (reciprocity).
- `degree`: exact Mie intensities of the two polarisations near the bows for a drop radius sweeping 100 µm → 16 µm → 100 µm, green light, sun disc 0.53° smeared (option `disc`). `S1` (field perpendicular to the scattering plane) is tangential along the arc and dominates at the primary bow; `S2` is radial. Right: the degree of polarisation where the brightness is more than 4 % of the bow peak (otherwise the ratio is noise): about 90 % at the primary peak with the disc smear (95 % for a point sun), and still high for small drops, with large oscillations in the fringe pattern.
- `polariser`: the bow seen through a rotating filter (α from 0° to 180°). The light is polarised along the tangent of the arc, so the top of the bow is bright when the filter is horizontal and dark when it is vertical, and the feet of the bow the opposite way: a dark patch sweeping round the arc. The two bows are drawn with their own polarisation degrees from the ray model (primary 93 %, secondary 81 %); the transmitted fraction is the Malus law for a partly polarised beam, `(1+P)/2·cos²Δ + (1−P)/2·sin²Δ`. Right: transmitted brightness against α at the top and at the left foot of the primary bow.

Options: `b` (fresnel), `a` (drop radius in µm, degree), `alpha` (filter angle in degrees, polariser), `disc` (degree), `lang`, `text`.

Tested (`bow-polarisation.test.mjs`): Fresnel at normal incidence, zero p reflection at the Brewster angle, s above p everywhere, the back reflection angle near the internal Brewster angle, the ray-model polarisation 93 % (primary) and above 75 % (secondary), unpolarised at normal incidence, Mie at the primary peak above 85 % for 100 µm and 30 µm, Malus's law and the antiphase of top and foot of the bow.

Left out: the ray model gives 93 % and the exact solution about 95 % at the primary peak (interference of neighbouring rays changes the s and p amplitudes differently, which the single-ray picture cannot show); the polarisation of the sky (scattered skylight is polarised too and partly hides the effect), circular polarisation, the filter's own extinction ratio. The `polariser` clip uses the ray-model degrees for the two bows and flat arcs of the same width (geometric rings of the spectrum), not Airy fringes. Colours use `spectrumHex` from the `rainbow` scene.

Look: `bench` palette, the dark sky panel as in `rainbow` and `fogbow`; the filter icon is a white circle with a bar. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/bow-polarisation/bow-polarisation.mjs --clips polariser --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/polariser-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `fresnel` at 0.0, 4.0, 6.0, 8.0 s. What does the Brewster angle explain?
* `degree` at 0.0, 2.0, 4.0, 8.0 s. Is the bow completely polarised?
* `polariser` at 0.0, 2.0, 4.0, 6.0 s. What is the local polarisation direction?
