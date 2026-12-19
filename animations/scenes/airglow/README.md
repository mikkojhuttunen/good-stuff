# airglow

The faint light of the night sky, in the `bench` look with Kolumbus titles. It continues `aurora-atoms` and `aurora-border` (the same oxygen lines, now without particle precipitation). Physics in `engine/physics/airglow.mjs`:
- five emission layers, Gaussian in height with typical centres and widths: OH Meinel bands (H + O₃ → OH* + O₂, 87 km, 8 km wide), sodium D 589 nm (Na + O₃ → NaO + O, NaO + O → Na* + O₂, 90 km), the O₂ atmospheric band 762 nm (94 km), the green oxygen line 557.7 nm (O + O + O → O₂*, O₂* + O → O(¹S) + O₂, 97 km) and the red oxygen line 630.0 nm (O₂⁺ + e⁻ → O(¹D) + O, 250 km, 70 km wide);
- the sky seen from the ground: the Van Rhijn factor of a thin shell, 1/√(1 − (R cos e/(R + h))²), against the extinction of the lower air (Kasten-Young air mass, Rayleigh and aerosol optical depth). The glow is brightest at 10 to 15° above the horizon (5 times the zenith for the Van Rhijn factor alone at 5°, about twice for the product);
- OH Meinel band positions from the vibrational constants of the OH ground state (ωₑ = 3737.76, ωₑxₑ = 84.881 cm⁻¹): (6,2) at 840 nm, (8,3) at 735 nm, (9,4) at 784 nm;
- typical zenith intensities (Rayleigh, order of magnitude): O 557.7 about 250 R, Na D 30 R, O 630.0 about 100 R, O₂ 762 about 6 kR, the strongest OH bands 10 to 30 kR; and the CIE scotopic efficiency V′(λ) of the dark-adapted eye.

Clips:
- `layers` (16 s): the five height profiles; a marker sweeps in height and the dominant layer is highlighted with its chemistry.
- `vanrhijn` (16 s): the Earth and a 90 km shell at true scale (8 km thick), a line of sight sweeping from 6° to the zenith and back, and the path through the shell; right the Van Rhijn factor, the transmission and their product against elevation (557.7 nm).
- `spectrum` (14 s): the zenith intensities on a log scale, flat as a camera sees them, then weighted by the dark-adapted eye: the OH and O₂ bands in the red and infrared dominate the camera, the green line is what the eye sees.

Options: `nm` (wavelength for the extinction), `h` (shell height in km), `lang`, `text`, `titleFont`.

Tested (`airglow.test.mjs`): determinism, loop seam, en/fi; layer heights and widths; the Van Rhijn factor and the air mass; the brightness peak at 5 to 20° for three wavelengths; OH band positions, the scotopic curve and what the eye and a camera see; the sweeps and the switch in `spectrum`.

Left out and approximate: layer shapes are Gaussian (real ones vary night to night with tides, gravity waves and the season); the intensities are typical orders of magnitude, not a model (the OH and Na values vary by a factor of several; the red line depends on solar activity and the time of night); only a few lines and bands are shown (no continuum from the ground, zodiacal light, starlight or the Herzberg bands); a flat shell for extinction at 557.7 nm with no ozone or clouds; the OH band strengths are indicative (no vibrational cascade); the dark-adapted eye weighting is a tabulated curve and ignores colour perception at low light.

Look: `bench` palette, line colours fixed per layer, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/airglow/airglow.mjs --clips vanrhijn --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/vanrhijn-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `layers` at 0.0, 2.0, 4.0, 7.0 s. What makes the dark sky glow?
* `spectrum` at 0, 5.6, 7, 10 s. Why does the green line stand out at night?
* `vanrhijn` at 0, 1.5, 4, 8 s. Why is the path shortest at the zenith?
