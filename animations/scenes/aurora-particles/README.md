# aurora-particles

How the northern lights start: charged particles from the sun, the Earth's magnetic field, the poles. `bench` look, Kolumbus titles. Physics in `engine/physics/magnetosphere.mjs`: the dipole field (field lines r = L cos²λ, B along a line = sqrt(1 + 3 sin²λ) / cos⁶λ times the equatorial value), the mirror latitude from the first adiabatic invariant, the loss cone, the guiding-centre bounce path with its gyrophase, a full Boris pusher (used in the tests to check the guiding-centre theory), the gyroradius of an electron or proton of given energy, and the magnetopause stand-off distance from pressure balance (10.2 Earth radii for 5 cm⁻³ and 400 km/s).

Clips:
- `solar-wind` (16 s): protons (red) and electrons (blue) stream from the Sun (the 150 million km are a broken axis; 4.3 days at 400 km/s), slow down at the bow shock and flow round the magnetopause. The wind gusts between 400 and 800 km/s and the magnetopause breathes between 8 and 10 Earth radii (option `v` fixes the speed, `n` the density). The day-side field lines are compressed, the night-side ones stretched into the tail. A few particles follow the open field lines (dashed) from the tail and the cusps to the poles. Schematic, not to scale.
- `spiral` (16 s): the field lines of shell L = 4 in 3D (the camera sways). A proton with 30° pitch angle gyrates and bounces between its mirror points (33° latitude); an electron with 3.5° pitch angle is inside the loss cone (5.3°) and spirals down to the foot of the line at 60° latitude, where it hits the atmosphere (a green flash). The real gyroradius of a 10 keV particle at the equator of L = 4 (30 km for a proton, 0.7 km for an electron) is far too small to draw; the picture exaggerates it.
- `oval` (14 s): looking down on the north pole (noon at the top). The auroral oval is a ring about 67° from the magnetic pole, poleward at noon and equatorward at midnight, moving equatorward and widening with the activity (option `kp`, default a swing between 1 and 6). The table maps latitudes to the field-line shell L = 1/cos²Λ: 65° is L = 5.6, 70° is L = 8.5. The sparks are particles arriving, mostly on the night side.

Options: `kp`, `v`, `n`, `lang`, `text`, `titleFont`.

Tested (`aurora-particles.test.mjs`): determinism, loop seam, en/fi; the dipole geometry (foot of the line, loss cone 5.3° at L = 4, mirror condition); the gyroradii; the bounce path (periodic, mirror points, whole turns of gyration); the Boris motion mirrors where the theory says and keeps its speed; the stand-off distance; the oval moving equatorward with the activity.

Left out: the real structure of the magnetosphere (reconnection, the ring current, substorms: the energy that makes the aurora is stored in the tail and released there, which the first clip only hints at), the drift of the particles round the Earth, a tilted dipole (the oval is centred on the magnetic pole, not the geographic one), pitch-angle scattering, the real shape of the oval (it is drawn as a smooth ring).

Look: `bench` palette, a dark disc for the sky as in `earth-shadow`. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/aurora-particles/aurora-particles.mjs --clips spiral --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/spiral-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `solar-wind` at 0.0, 2.0, 5.0, 9.0 s. Why is the magnetic tail elongated?
* `spiral` at 0.0, 2.0, 4.0, 8.0 s. Where can the particle turn back?
* `oval` at 0.0, 2.0, 4.0, 7.0 s. Where could an observer see auroras?
