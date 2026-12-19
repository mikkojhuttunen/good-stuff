# aurora-border

The pink lower border of the aurora: the N₂ first positive bands. `bench` look, Kolumbus titles. It continues `aurora-atoms` (which listed this as left out). Physics in `engine/physics/n2bands.mjs`, built on `aurora.mjs`:
- band positions from the vibrational constants of the B ³Π_g and A ³Σ_u⁺ states, G(v) = ωₑ(v + ½) − ωₑxₑ(v + ½)²: band origin = Tₑ(B) − Tₑ(A) + G′(v′) − G″(v″), wavelength in air. The result matches the known system: (0,0) at 1046.6 nm, (2,0) at 773 nm, (3,0) at 686.5 nm; the visible sequences Δv = 3 (about 650 to 690 nm) and Δv = 4 (about 600 nm);
- band strengths: Franck-Condon factors between displaced harmonic oscillators (Huang-Rhys factor 0.91 from the bond-length change 0.074 Å, equal frequencies; normalised), the vibrational population of B after electron impact on N₂ X(v = 0) (Poisson, S = 3.25), and photon rate ∝ ν³ q;
- survival against collisions: the B state has a radiative lifetime of about 8 µs, so quenching by N₂ (effective coefficient 10⁻¹⁷ m³ s⁻¹) matters only below about 40 km: at auroral heights all of it radiates. O(¹S) (0.7 s) is quenched below about 100 km and O(¹D) (110 s) below about 250 km (effective coefficients of `aurora.mjs`);
- emission rates: the four lines of `aurora.mjs` plus the first positive system (yield 4·10⁻⁴ photons per eV, calibrated so that the green line dominates the arc and the pink shows on the lower fringe, not a measured yield).

Clips:
- `bands` (18 s): the vibrational ladders of A and B, with the bands lighting up one by one on the spectrum (540 to 900 nm, with the O lines 557.7 and 630.0 nm for comparison), and the colours of the first positive bands (red-orange), the N₂⁺ blue-violet and their mix (pink-magenta).
- `border` (16 s): the arc from the side, the electron energy sweeping 3 → 12 → 3 keV (option `E` fixes it). Left the colour of the column, in the middle the profiles of the green line, the pink bands and the blue N₂⁺ line. Green is cut off lower down by quenching and by the end of the electrons' range, while the nitrogen bands go on: the first positive peaks 1 to 3 km below the green and its share grows downwards (the dashed line is where the pink bands become as bright as the green).
- `survival` (14 s): the share of the excited states that radiate against height, for O(¹S), O(¹D) and N₂ B; a marker sweeps from 60 to 300 km.

Options: `E`, `lang`, `text`, `titleFont`.

Tested (`aurora-border.test.mjs`): determinism, loop seam, en/fi; the band positions against the known bands; Franck-Condon and population normalisation, the red colour of the bands and the mix; the survival heights; the pink peak below the green, the crossover and the growth of the pink share downwards; the energy sweep.

Left out and approximate: monoenergetic electrons going straight down; the Franck-Condon model is the simplest (equal frequencies, harmonic) so the band strengths are only indicative and cascades into B from other states (C, W, B′) are not included; the first positive vibrational population in the real aurora is redistributed by collisions; the lower-border thickness here (a few kilometres) is set by the deposition shape; the colours in the side view are a display (the blue lines are weighted 0.5 and the pink bands 5 times so the fringe shows), not a photometric colour calculation; no N₂ second positive, Vegard-Kaplan or Meinel bands, no auroral rays, no atmosphere along the line of sight.

Look: `bench` palette, a dark sky panel; line colours fixed per emission (green, red, pink, blue). No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/aurora-border/aurora-border.mjs --clips border --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/border-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `bands` at 0.0, 4.0, 9.0, 14.0 s. Why is there a band system instead of one line?
* `border` at 0.0, 2.0, 4.0, 7.0 s. What gives the lower edge its colour?
* `survival` at 0.0, 2.0, 4.0, 7.0 s. What gives the lower edge its colour?
