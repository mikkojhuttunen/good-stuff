# Longitudinal and transverse phonons

Three looping clips for FYS-310. **compare** puts the two polarizations side by side in vertically stacked rows. **longitudinal** and **transverse** isolate them. The wavevector **k** points right in both rows. Faint circles mark equilibrium sites, and the shorter arrows point from equilibrium toward the instantaneous displacement.

Ask students to follow one atom. Which way does it oscillate in each row? Watch for compression and dilation in the longitudinal row. In the transverse row the equilibrium sites keep their horizontal spacing.

## Model

The scene shows ten sites sampled from an extended monatomic lattice, with 7–12 selectable. Both rows use the nearest-neighbor solution uⱼ(t) = A cos(kja − ωt), with ω = 2√(K/M)|sin(ka/2)|. The same phase and normalized frequency in both rows make the displacement direction easy to compare. The longitudinal row applies uⱼ along **k**. The transverse row applies uⱼ perpendicular to **k**, using an effective shear restoring force provided by the surrounding solid. The springs in that row symbolize coupling. Actual longitudinal and transverse branches can have different frequencies at the same **k**. Displacements are exaggerated, and time is scaled for display.

The SVG uses original artwork informed by the SSP booklet's shaded atom, spring, equilibrium-site, and displacement-arrow conventions. Visual references in `Course-materials`, FYS-310 SSP booklet, `Figures/Thermal`: `Thermal_phonon_spring_coupling.tikz`, `Thermal_phonon_schematic.tikz`, and `Thermal_transverse_phonon.tikz`.

## Play or export

From the repository root:

```bash
node animations/engine/build-player.mjs animations/scenes/phonon-chain/phonon-chain.mjs /tmp/phonon-chain.html
node animations/engine/export-frames.mjs animations/scenes/phonon-chain/phonon-chain.mjs --clips compare --palette slide --style plain --out /tmp/phonon-frames
```

Open the HTML in a browser. Space pauses, Right and Left change clips, and R restarts. Add `?clip=compare&atoms=12&ka=1.57&lang=fi` to choose a clip, atom count, phase advance per site, and caption language. Use `text=0&transparent=1` for overlays.

For the next scene, show multiple rows of a 2D lattice and rotate **k** relative to the original chain direction. Compare polarization parallel and perpendicular to the rotated **k**, using the phase **k** · **r** − ωt across the whole lattice.
