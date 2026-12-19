# crepuscular-rays

Sunbeams through gaps in clouds: why they fan out from the Sun, meet again at the antisolar point, and why they show only in haze. `bench` look with Kolumbus titles. Physics in `engine/physics/optics/crepuscular.mjs`:
- the beams are really parallel; a beam through a cloud gap is a plane through the observer and the Sun, so on the sky it is a great circle through the Sun and the antisolar point (at elevation minus the Sun's, below the horizon). `beamDir(phi, psi, es)` gives the direction at angle psi from the Sun along the beam at angle phi around the Sun axis;
- perspective: two parallel lines a distance w apart seen from the observer at distance d along them subtend 2 atan(w / 2d), which goes to zero at the vanishing point (the Sun, and the antisolar point behind the observer);
- visibility: the beam shines by scattering in haze. The phase function is a Henyey-Greenstein forward lobe (g = 0.75) and a weak back lobe (g = −0.25) plus Rayleigh: strong forward (crepuscular rays), minimum near 100° from the Sun, weaker rise towards the antisolar point (anticrepuscular rays, about 40 times fainter than near the Sun). The haze column along the line of sight grows as 1/sin(el), so low beams are brighter.

Clips:
- `sky` (18 s): the whole sky, azimuth from the Sun and elevation, with nine beams (seeded gaps) drawn as strips, brightness from the phase function and the haze column; the Sun sinks from 21° to 5° and back.
- `parallel` (16 s): plan view of five parallel beams, sightlines from the observer to a point moving out along them, and the angle between neighbouring beams against distance.
- `phase` (16 s): the phase function against the angle from the Sun, and the brightness along a beam for the Sun at 30° and 6°.

Options: `es` (fixed Sun elevation, `sky`), `w` (beam spacing in km, `parallel`), `lang`, `text`, `titleFont`.

Tested (`crepuscular-rays.test.mjs`): determinism, loop seam, en/fi; every beam goes from the Sun to the antisolar point, at the right angle from the Sun; the separation law; the normalisation of the phase function, forward lobe and minimum near 100°; the seeded gaps and the loop of the Sun elevation.

Left out and approximate: no cloud drawn (only the beams), no shadows on the ground, a uniform haze with a simple 1/sin(el) column (no layering, no extinction of the beam itself), a flat-Earth view in `parallel`, a drawn-on gradient sky, brightness shown compressed (power 0.4) so that the faint beams stay visible; the anticrepuscular rays near the horizon are exaggerated by the column. No dependence on wavelength (real beams are reddish at low Sun).

Look: `bench` palette, a blue sky gradient for the sky map, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/crepuscular-rays/crepuscular-rays.mjs --clips sky --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/sky-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `sky` at 0.0, 2.0, 4.0, 8.0 s. How does perspective affect the apparent spacing?
* `parallel` at 0.0, 2.0, 4.0, 8.0 s. How does perspective affect the apparent spacing?
* `phase` at 0.0, 2.0, 4.0, 8.0 s. Why are some beams easier to see?
