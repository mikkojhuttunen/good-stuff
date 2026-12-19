# aurora-atoms

What happens in the upper atmosphere when the electrons arrive. `bench` look, Kolumbus titles. It continues `aurora-particles`. Physics in `engine/physics/aurora.mjs`: the level energies of O (³P, ¹D, ¹S, from the spectroscopic wave numbers) and of N₂ and N₂⁺, the wavelengths in air computed from them (557.7 nm and 630.0 nm), an approximate density and composition profile of the atmosphere, the Grün electron range, a Rees-type energy-deposition shape 12 s (1 − s)², radiative lifetimes and collisional quenching.

Clips:
- `levels` (20 s): energy-level diagrams of atomic oxygen and of the nitrogen molecule. A fast electron hits an O atom and lifts it to ¹S (4.19 eV); it drops to ¹D and emits the green photon 557.7 nm, then to ³P with the red photon 630.0 nm. A second electron ionises N₂ to N₂⁺ in the B state (18.75 eV above the neutral ground state), which emits violet 391.4 nm and blue 427.8 nm. The waiting times (real: 0.7 s, 110 s, 60 ns) are not to scale.
- `altitude` (14 s): the aurora seen from the side against height for a primary electron energy sweeping from 10 keV down to 0.16 keV and back (option `E` fixes it). Left: the colour of the column. Middle: the emission profiles of the four lines and the energy deposition (dashed), and the heights of their peaks. Right: the integrated lines. Hard electrons stop at about 107 km and light the nitrogen blue-violet; at a few keV the green line dominates, peaking near 130 km; soft electrons stop above 250 km and the red line is all that is left.
- `quenching` (12 s): why the colours sit where they do. The collision rate (log scale) against height compared with the decay rates 1/110 s of O(¹D) and 1/0.7 s of O(¹S): below about 103 km the ¹S atoms are quenched before they can shine (no green), below about 254 km the ¹D atoms are (no red). The marker sweeps in height and shows the share of atoms that do radiate.

Options: `E`, `lang`, `text`, `titleFont`.

Tested (`aurora-atoms.test.mjs`): determinism, loop seam, en/fi; the oxygen lines from the level energies (557.7 and 630.0 nm); density falling with height and the column mass against the pressure at 100 km; the electron range and deposition (harder electrons deeper, the deposited fractions sum to one, 10 keV peaking near 107 km); the colour layers (blue lowest, green above it, red highest; soft electrons red, medium energy green, hard blue-violet); the quenching heights; the energy sweep.

Left out and approximate: the atmosphere is a smooth table, not a model for a given day or solar activity; the quenching coefficients are effective values chosen so the layers appear at the typical heights (about 100 km for the green, 250 km for the red), not fitted laboratory rates; the yields (photons per eV deposited) are calibrated to typical intensity ratios; the electron beam is monoenergetic and travels straight down (no pitch-angle scattering, no secondary electrons or protons); other lines (N₂ first positive, the red-pink lower border, N₂⁺ Meinel, the hydrogen lines of proton aurora) and the ionospheric chemistry that also produces O(¹D) and O(¹S) (dissociative recombination of O₂⁺) are not shown.

Look: `bench` palette, dark sky panel; line colours are fixed per emission (green, red, blue, violet). No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/aurora-atoms/aurora-atoms.mjs --clips levels --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/levels-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `levels` at 1.0, 6.0, 11.0, 16.0 s. How does the transition determine colour?
* `altitude` at 0.0, 2.0, 4.0, 6.0 s. Which colour dominates high in the atmosphere?
* `quenching` at 0.0, 2.0, 4.0, 6.0 s. Why is long-lived emission rare low down?
