# mirage-flash

The green flash with a temperature inversion (the mock-mirage flash), in the `bench` look with Kolumbus titles. It joins `green-flash` (standard air) and `mirage` (ray tracing with inversions). Physics in `engine/physics/optics/flash.mjs`, on `mirage.mjs` (ray tracing in a spherical atmosphere, now with a refractivity factor `sc` per wavelength) and the Edlén dispersion from `refraction.mjs`:
- an observer 10 m above the sea; a temperature rise dT through a layer 15 m thick at 60 m (the `inversion` profile of `mirage`);
- one ray map per wavelength (440, 500, 540, 580, 620, 680 nm): the true altitude of a source at infinity for each apparent altitude, the refractivity scaled by `refractivity(λ)/refractivity(550)`;
- the picture of the Sun: each row of apparent altitude is lit across the chord of the disc at the true altitude the map gives there, for each wavelength; the colour of a strip is the Sun's reddened light (`sunSpectrum`) of the wavelengths that cover it, as in `green-flash`;
- the flash proper: the time while light at 500 or 540 nm arrives and no light at 580, 620 or 680 nm does, at 15 cos(latitude) arcmin per minute of the Sun's vertical motion; its height is the tallest apparent-altitude extent of the lit rows.

Clips:
- `setting` (18 s): a zoom on the top edge of the setting Sun (40 px per arcmin, a time-lapse of its last minutes: true altitude of the centre −0.83° to −1.33° and back) in standard air and in inversions of 8 K and 12 K. A thin green rim for about a second in standard air (rim 0.2 arcmin); with 12 K the map folds and a green floating lens 3.7 arcmin tall lasts 4 s.
- `map` (16 s): the ray maps for 440, 540 and 680 nm with the Sun's disc as a band at −0.8°; the thick parts are where its light arrives. The inversion swings 0 → 12 K → 0: the curves fold and part, and more of the Sun is seen.
- `size` (16 s): the height of the green rim and the duration of the flash against the inversion strength (table `SIZE_45` in `flash.mjs`, computed by `flashSize`; the test recomputes two of its points).

Options: `dT` (setting: the stronger inversion, default 12), `dTmax` (swing, default 12), `lat` (default 45), `aerosol` (default 0.03), `lang`, `text`, `titleFont`.

Tested (`mirage-flash.test.mjs`): determinism, loop seam, en and fi; blue refracted more than red and the horizon at −0.63°; the fold of the map; the standard flash (0.2 arcmin, about 1 s) against the 12 K flash; the table against the code; the chord of the disc; clip readings.

Left out and approximate: the inversion is a single smooth layer of fixed height (real flashes need a ducting layer that matches the Sun's altitude, and show more varied shapes: inferior-mirage flashes, sub-duct flashes, "green rays"); the Sun is a uniform disc (no limb darkening); six wavelengths only (the rim colour is a mix of 500 and 540 nm, not a continuum); no turbulence, no scattering or ozone beyond the sun spectrum of `skycolour.mjs`; no Moon or planets; the time-lapse runs the last minutes at many times real speed (durations in seconds are real, computed at 15 cos(lat) arcmin per minute); dT is limited to 12 K because stronger inversions duct the rays and need a different treatment. The rim brightness is set for visibility.

Look: dark sky panels (`#0B1530`) as in the aurora and eclipse scenes on the `bench` palette, Kolumbus titles. No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/mirage-flash/mirage-flash.mjs --clips setting --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/setting-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `setting` at 0.0, 2.0, 4.0, 8.0 s. What magnifies the green rim?
* `map` at 0.0, 2.0, 4.0, 8.0 s. What happens where the ray map folds?
* `size` at 0.0, 2.0, 4.0, 8.0 s. Which inversion gives the longest flash?
