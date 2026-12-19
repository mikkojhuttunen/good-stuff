# sparkle

Why a powder, or a snow field in direct sunlight, glitters: only grains with the right orientation reflect into the observer's eye. Bench look. Physics in `engine/physics/xray.mjs` (`specular`, `glancing`, `braggWeight`, `angleBetween`).

Both clips use the same 960 tumbling (powder) or jittering (snow) grains, a fixed beam, and one detector (the eye); a grain sparkles when its specular reflection of the beam goes into the detector.

Clips:
- `powder` (18 s): a powder of tiny crystals in a monochromatic X-ray beam. Each grain reflects specularly off its lattice planes, but only constructively when the glancing angle equals a Bragg angle (two plane sets, 2θ = 40° and 68°). The detector rests at 2θ = 40°, where a few grains sparkle (red, with a ray to the detector), then sweeps from 15° to 105° and back: nothing sparkles between or beyond the powder lines. Right: the average number of sparkling grains against 2θ, computed by the same simulation (24 time samples): this is the powder pattern, with line widths from the angular tolerances.
- `snow` (16 s): flat snow crystals, sun at 45° elevation, the eye sweeping 13° to 77° and back. A flat face is a mirror: every glancing angle reflects, so a few dozen flakes sparkle at every eye angle, most around the mirror direction (the glare); the curve is one broad hump, no lines.

Teaching point: both are specular reflection from a face; the only difference is that lattice planes need λ = 2 d sin θ as well.

Options: `det` (degrees: 2θ for powder, eye elevation for snow), `seed`, `lang`, `text`.

Tested: determinism and looping, that every sparkling grain reflects at the Bragg scattering angle, no sparkle between the lines and beyond, snow sparkles at every angle with a maximum near the mirror direction, and the physics helpers (specular reflection turns the beam by twice the glancing angle).

Left out: sparkle brightness, real mosaic and crystallite-size broadening, polarisation, flake shapes (hexagonal plates with the six side faces). Edge-on flakes (glancing angle < 10°) are dropped: that is just the beam going on. The out-of-plane tilt of the flakes is small (8°) so the glare stays near the mirror direction.

Look: `bench` palette, orange for the sun and the angle, red for sparkles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/sparkle/sparkle.mjs --clips powder --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/powder-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `powder` at 0.0, 2.0, 4.0, 8.0 s. How does viewing angle affect brightness?
* `snow` at 0.0, 2.0, 4.0, 8.0 s. Why is the glare broad compared with a powder line?
