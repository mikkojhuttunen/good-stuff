# multiple-scattering

Why the real sky is less polarised than single scattering says, and where the neutral points come from, in the `bench` look. It continues `sky-polarisation`. Physics in `engine/physics/optics/multiscatter.mjs`: a Monte Carlo of unpolarised sunlight in a plane-parallel layer of Rayleigh air (optical depth τ) over a Lambertian ground (albedo 0.2). The polarisation of each photon is a 3 × 3 field-covariance tensor; a scattering into direction d′ maps C to P C P (P = 1 − d′d′ᵀ) with probability density (3/8π)(1 − d′ᵀCd′). Every scattering event adds its contribution to the sky radiance in a set of view directions (local estimation), sorted into one, two, three or more scatterings in the air, and light that has been reflected by the ground.

The tables are in `multiple-scattering.data.json`, made by `node animations/scenes/multiple-scattering/gen-data.mjs` (about 90 s, seeded, 150 000 photons per run): a sun-elevation sweep (5° to 60°, τ = 0.3, principal plane) and a τ sweep (0.02 to 1.2, sun at 15°, principal plane and half the sky). The drawn photon paths in the `orders` clip are computed on the spot (`tracePath`).

Clips (16 s each):
- `orders`: twelve photon paths through the layer (orange sunlight, blue after the first scattering, red after the second, dark after the third; squares: the ground), with τ growing and shrinking between 0.02 and 1.2. Right: the share of the zenith light that has scattered once, twice, three or more times, or via the ground, against τ. About 85 % of the zenith light is singly scattered at τ = 0.02, 26 % at τ = 1.2.
- `plane`: the signed polarisation along the plane through the sun and the zenith (positive = field across the plane, as in single scattering), for sun elevations 5° to 60°. Dashed: the Rayleigh formula; solid: the Monte Carlo. The full curve peaks at 60–78 % and dips below zero near the sun and the antisolar point (filled); the three zero crossings are the neutral points: Arago above the antisolar point, Babinet above the sun and Brewster below it, each about 20–25° away, with Arago visible only for low sun.
- `sky`: the whole sky at sun elevation 15° as bars (direction and degree) while τ grows from 0.02 to 1.2. The maximum polarisation falls from about 86 % to 45 %. Bars where the polarisation has the sign opposite to single scattering (reversed) are translucent discs in the accent colour (blue); circles mark the neutral points. The map is the half sky mirrored about the sun's vertical plane, on a 10° × 20° grid.

Options: `tau` (orders, sky), `h` (plane), `lang`, `text`.

Tested (`multiple-scattering.test.mjs`): the single-scattering class of the Monte Carlo equals the Rayleigh degree exactly, determinism and seeding, no ground class without albedo, multiple scattering growing with τ and lowering the polarisation, maximum polarisation 55–85 %, neutral points 20° above and 22° below the sun and Arago on the antisolar side, no reversal at τ = 0.02 and some at τ = 1.2, `tracePath` bounds.

Left out: aerosols, haze and clouds (they add depolarising scattering and move the neutral points), molecular depolarisation (the King factor of about 1.05, which lowers the peak slightly), ozone absorption, wavelength dependence (τ stands in for it: red light has a small τ, violet a large one), a curved atmosphere and the density profile of the air (the layer is uniform), circular polarisation. The bars use the 15° sun only; the Monte Carlo noise is a few tenths of a percent in the degree.

Look: `bench` palette (navy air and single-scattering paths, red for the second scattering, orange sunlight). No new style.

Render: `node animations/engine/export-frames.mjs animations/scenes/multiple-scattering/multiple-scattering.mjs --clips sky --fps 25 --palette bench --style plain --out DIR`, then `animations/engine/render.sh DIR/sky-plain-bench png mp4`.

## Lecture steps

The FYS-240 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `orders` at 0.0, 2.0, 4.0, 8.0 s. How does optical depth affect repeated scattering?
* `plane` at 0.0, 2.0, 4.0, 8.0 s. What can reverse the polarisation direction?
* `sky` at 0.0, 2.0, 4.0, 8.0 s. What can reverse the polarisation direction?
