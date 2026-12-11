# line-styles: pluggable line styles for the animations

One module, `line-styles.mjs`, draws a line from its points in a chosen style. The scenes
(for example `../scenes/string-modes`) use it; any topic can.

```js
import { drawLine, registerLineStyle } from './line-styles.mjs';
drawLine('nib', { pts, color: '#12355B', ink: '#333', width: 4, t, seed: 'string-1', uid: 'a', opts: { angle: 40 } });
```

`ctx`: `pts` [[x, y], ...] centre line · `color` · `ink` (edges) · `width` nominal width ·
`t` seconds (for boil) · `seed` stable per line · `uid` id prefix (filters) · `opts` style options.
Deterministic: the same `ctx` gives the same SVG.

## Built-in styles

| Style | Look | Options (`opts`, or `line.<name>=` in a player URL) |
|---|---|---|
| `plain` | one even line | – |
| `pencil` | 3 thin overlapping graphite passes, smooth hand wobble, redrawn 8 times a second (3 variants) like hand animation | `passes` 3, `wobble` 2.2, `boil` 8 (0 = still) |
| `nib` | broad calligraphic pen: width ∝ \|sin(line angle − pen angle)\|, at least 0.34, ends taper to half (the project's calligraphic rules) | `angle` 40 (degrees, rising right), `wobble` 0.8, `edge` false |
| `beads` | flat pen dabs 1.5 : 1, 65 % size (the project's dab-0 dots), spaced by arc length | `spacing` 2.1 (× width), `size` 0.65, `angle` 0, `jitter` 0.15 |
| `grain` | chalk grain through an SVG filter (`feTurbulence` displaces and breaks the line) | `rough` 2.2, `broken` 0.55, `boil` 6 |

Filters (`grain`) cost render time: fine for a few lines (tested: four boxes at about 58 fps in
Chromium), avoid them on dozens. The others are plain vector paths.

## Using them

- String engine: `style=pencil`, `style=nib`, `style=beads`, `style=grain` (each with node dots; pencil
  and grain also draw the dashed envelope). Any style can take another main line: `style=chalk&line=nib`.
- Options on the command line or in a player URL: `style=nib&line.angle=60`.
- Player: `S` cycles through all styles.

## Making your own style

A style is a function `ctx -> SVG string`. Keep it pure (use `rng(seed)`, never `Math.random`), use
`ctx.color` and `ctx.ink` (no fixed colours), scale sizes with `ctx.width`, and prefix ids with `ctx.uid`.

```js
// my-styles.mjs
import { registerLineStyle, dOf, rng } from './line-styles.mjs';
registerLineStyle('neon', (ctx) => {
  const d = dOf(ctx.pts), w = ctx.width;
  return '<path d="' + d + '" fill="none" stroke="' + ctx.color + '" stroke-opacity=".15" stroke-width="' + 6 * w + '" stroke-linecap="round"/>' +
         '<path d="' + d + '" fill="none" stroke="' + ctx.ink + '" stroke-width="' + w * 0.6 + '" stroke-linecap="round"/>';
});
```

Check it: `node preview-line-styles.mjs preview.svg my-styles.mjs` (all styles × test curves × dark and white grounds; convert with `rsvg-convert -w 1600 preview.svg -o preview.png`). In Node (frame export) just import `my-styles.mjs` first.

Tools for richer styles: the point helpers `resample` (equal spacing, for dabs and dashes) and the smooth noise inside `pencil`/`nib` (bends rather than jitters); per-frame seeds (`boil`) make a line "live" at a few frames a second; SVG filters (`feTurbulence`, `feDisplacementMap`) give texture.
