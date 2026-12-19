# sky-polarisation

The polarisation of blue skylight in the Rayleigh single-scattering model, in the `bench` look. Physics in `engine/physics/optics/rayleigh.mjs` (scattering components, degree of polarisation, sky geometry, the azimuthal-equidistant sky image and the electric-field direction in it). It continues `bow-polarisation`: the sky is the background the rainbow is seen against.

Clips (16 s each):
- `rayleigh`: unpolarised sunlight from the left scattered by a small particle (a dipole). Polar diagram against the scattering angle γ: the component perpendicular to the scattering plane (s) is the same in every direction (circle), the one in the plane (p) goes as cos² γ (two lobes); dashed: the total (1 + cos² γ)/2. A marker sweeps γ from 0° to 180° and back. Right: p (dashed) and the degree of polarisation sin² γ / (1 + cos² γ): 0 forward and backward, 100 % at 90°.
- `sky`: the whole sky from the ground (azimuthal equidistant, zenith in the centre, horizon at the rim, the sun's azimuth at the top). The bars show the direction (perpendicular to the scattering plane) and the degree (length and opacity) of the polarisation; they form rings around the sun and are strongest on the dashed great circle γ = 90°. The sun's elevation sweeps between 0° and 60° (option `h` fixes it); at sunrise or sunset the 100 % band passes over the zenith, with the field horizontal and across the sun's direction (the polarisation compass). Right: the degree at the zenith, cos² h / (1 + sin² h), against the sun elevation. The three neutral points of the real sky (Arago above the antisolar point, Babinet above the sun, Brewster below it, each about 20° away; the angles vary with haze and ground) are marked as dashed circles at their observed positions. The single-scattering model does not produce them (they need multiple scattering and ground reflection), and the label says so.
- `filter`: the sky through a rotating polarising filter (α from 0° to 180°; sun elevation 30°, option `h`). Each sky tile is blue with brightness `I_s cos² δ + I_p sin² δ` (δ the angle between the filter and the field direction in the image), so the band 90° from the sun goes dark when the filter is crossed with it and the sky near the sun hardly changes. Right: the transmitted brightness at a sky point 90° from the sun (full modulation) and one 20° from the sun (about 12 % modulation).

Options: `gamma` (degrees, rayleigh), `h` (sun elevation in degrees, sky and filter), `alpha` (filter angle in degrees, filter), `lang`, `text`.

Tested (`sky-polarisation.test.mjs`): the degree of polarisation (0 at 0° and 180°, 1 at 90°, symmetric, p = cos²), the electric vector perpendicular to the view direction and to the sun, zenith polarisation 100 % for the sun on the horizon and 0 for the sun overhead with the field horizontal in the first case, the bars and their maximum degree, and the crossed filter extinguishing the 90° sky while the sky near the sun hardly changes.

Left out: multiple scattering, which lowers the maximum polarisation from 100 % to about 70–80 % in a clear sky and makes the neutral points; the ground and aerosols; the sky's colour and brightness gradient (the tiles are one blue); the horizon brightening; the sun's disc; circular polarisation. The `filter` clip uses the single-scattering brightness `1 + cos² γ` only up to a common factor.

Look: `bench` palette (navy sky tiles, red bars, orange sun). No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/sky-polarisation/sky-polarisation.mjs --clips sky --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/sky-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `rayleigh` at 4, 6, 8, 12 s. Compare forward and backward scattering.
* `sky` at 0, 2, 4, 12 s. Find the polarised band at sunset.
* `filter` at 0.0, 2.0, 4.0, 6.0 s. How could a filter reveal this pattern?
