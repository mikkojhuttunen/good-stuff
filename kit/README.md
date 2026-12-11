# kit/ — vendored style kit (read-only)

Fonts, tokens and palettes copied from the private `graphics-styles` repository. **Do not edit or add files here by hand.** `kit/` is written only by:

```bash
node tools/sync-kit.mjs --source ../graphics-styles
```

The tool runs graphics-styles' own `rights/reuse-gate.mjs`. A source is copied only if its rights record is cleared and was reviewed at the exact current revision of its files. Anything else is reported `BLOCKED` and removed from `kit/`. The result is recorded in `MANIFEST.json` (source revision, sha256 and licence per file); `tools/check-public.mjs` fails if a file differs from it.

`sync-map.json` lists what is wanted. To add a source: first get it cleared in graphics-styles, then add an entry to the map.

Current state: see `MANIFEST.json`. `fonts/kolumbus/` holds the Kolumbus fonts (the main font, CC BY 4.0): `Kolumbus_variable` for text, `Kolumbus_bold_variable` for bold (a separate family), `Kolumbus_bold_vec` for bold math vectors, `Kolumbus_variable_4p5` for big delimiters, `Kolumbus_variable_bold10pt` for 10 pt bold. `fonts/doodle/` holds the hand-drawn Openhand and Doodle Hand fonts under the SIL OFL 1.1; keep the `OFL-*.txt` files next to them. The AAAS Teen tokens are in `tokens/` (CC BY 4.0): `aaas-teen.style.json` holds all values, `aaas-teen.css` the figure variables (`--at-*`), `aaas-teen-ui.css` the light and dark chrome. `aaas-teen/aaas-teen.js` draws figures in that style (`AAASTeen.ray / edge / label / dot / angle / svg`). `primitives/shapes.mjs` returns SVG path data for style-free shapes (pill, capsule, lens, ring sector, Gaussian envelope, block arrows, waves); a style paints them. `styles/nursery.style.json` is a generic picture-book style for ages 3–7 (thick wobbly outlines, soft backdrop, fat pink ray, almost no labels), tokens only. Load the fonts from here with `@font-face` (or `fontspec` in XeLaTeX/LuaLaTeX); never rely on system-installed copies.
