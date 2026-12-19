# sky-colour

Why the sky is blue and the sunset red, in the `bench` look. Physics in `engine/physics/optics/skycolour.mjs`: single scattering in a spherical atmosphere, in the vertical plane through the sun. Air (Rayleigh, scale height 8 km, vertical optical depth 0.0086 λ⁻⁴(1 + 0.0113 λ⁻² + 0.00013 λ⁻⁴), λ in µm, 0.097 at 550 nm), a little haze (aerosol, Ångström exponent 1.3, scale height 1.5 km, Henyey–Greenstein g = 0.7, optical depth 0.08 at 550 nm), and an ozone layer (a thin shell at 22 km, 0.3 cm-atm, the Chappuis band from an approximate table). Sunlight is a 5778 K blackbody; colours go through the CIE 1931 observer (the Wyman–Sloan–Shirley fit) to sRGB, white balanced so the sun above the atmosphere is white. It continues `sky-polarisation` and `multiple-scattering`.

Bench uses Kolumbus throughout. Set `titleFont` to `Openhand Deco` to reproduce the earlier heading.

Clips (16 s each):
- `lambda`: scattering by small particles goes as λ⁻ᵖ; the exponent p sweeps 0 → 4 → 0. The scattered spectrum is filled with the colour of each wavelength; next to it the colour of sunlight and of the scattered light (white at p = 0, large drops and ice; pale blue-white at p ≈ 1.3, haze; blue at p = 4, air molecules).
- `sunset`: the sky from the horizon to the zenith, towards the sun and away from it, while the sun goes 25° → −8° → 25°. The sun disc is drawn at its elevation in its own colour. Right: the fraction of the sun's light that gets through the air at 440, 540 and 640 nm against the sun's elevation (blue goes first), and the colour of the sun itself from white through yellow and orange to red; the text names the phase (day, red sun, civil and nautical twilight). Brightness is partly adapted (exposure falls with the 0.7 power of the luminance), so twilight is darker but not black.
- `twilight`: the colour of the zenith for sun elevations 10° to −9°, with the ozone layer and without it, at constant brightness so the hue shows (clean air, haze 0.02). Without ozone the zenith turns grey-yellow; with it, the Chappuis band absorbs yellow to red along the 6 to 40 times longer path through the layer and the zenith stays blue. Below: the transmission of the ozone layer at the current path and the (log) zenith brightness.

Options: `p` (lambda), `h` (sunset, twilight), `aerosol` (550 nm optical depth), `lang`, `text`, `titleFont`.

Tested (`sky-colour.test.mjs`): the Rayleigh optical depth, the white balance of the sun, air mass 1 / 2 / 35 at 90° / 30° / 0°, the sun's blue-to-red ratio falling monotonically and its colour at 1° elevation, the daytime zenith being blue, the sky near the sun being brighter, the orange horizon at sunset, the zenith brightness falling by more than 100 times between 10° and −9°, ozone keeping the twilight zenith blue at −2°, −5° and −8°, and the clip counts.

Left out: multiple scattering (it lifts the zenith brightness in deep twilight by a large factor and softens the colours; the model is only trustworthy to about −9°), clouds, the Earth's shadow and the Belt of Venus (the single-scattering strips show the glow but not the shadow edge in azimuth, since they are one vertical plane), refraction of the sun near the horizon (about 0.5°, not applied), the ground colour, the sun's disc size and limb darkening, a real solar spectrum with Fraunhofer lines, the density profile of ozone (a thin shell), light pollution. The ozone cross-sections are an approximate table, not a measured data set.

Look: `bench` palette; wavelength and sky colours are computed. Titles in Kolumbus.

Render: `node animations/engine/export-frames.mjs animations/scenes/sky-colour/sky-colour.mjs --clips sunset --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/sunset-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `lambda` at 0.0, 2.0, 4.0, 8.0 s. With Rayleigh scattering, doubling the wavelength cuts scattering to 1 in 16.
* `sunset` at 0.0, 2.0, 4.0, 8.0 s. Why does the sky change colour after sunset?
* `twilight` at 0.0, 2.0, 4.0, 8.0 s. How does ozone affect the blue of twilight?
