// Drawing for superposition: a rope, a computed picture of a water surface or of light, a ring on a rod. Page units.
import { r1 } from '../../engine/core.mjs';
import { pngDataUri, hexRgb } from '../../engine/png.mjs';
import { dot } from '../../engine/board.mjs';
export const path = ({ k, add }, pts, color, w = 5, extra = '') => add('<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * k) + ' ' + r1(p[1] * k)).join('') + '" fill="none" stroke="' + color + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>');
export const LONG = k => 'stroke-dasharray="' + 16 * k + ' ' + 14 * k + '"';
// Curve y0 - H f(x) between two page points.
export const rope = (e, f, x0, x1, y0, H, color, w = 8, extra = '', step = 5) => path(e, Array.from({ length: Math.round((x1 - x0) / step) + 1 }, (_, i) => x0 + i * step).map(x => [x, y0 - H * f(x)]), color, w, extra);
// f(x, y) from 0 to 1 at page points, coloured from c0 to c1.
export function raster({ k, add, P }, { x, y, w, h, cell = 5 }, f, c0, c1) {
  const nx = Math.round(w / cell), ny = Math.round(h / cell), a = hexRgb(c0), b = hexRgb(c1), px = new Uint8Array(nx * ny * 4);
  for (let j = 0, i = 0; j < ny; j++) for (let q = 0; q < nx; q++, i += 4) { const v = Math.max(0, Math.min(1, f(x + (q + 0.5) * cell, y + (j + 0.5) * cell))); for (let c = 0; c < 3; c++) px[i + c] = Math.round(a[c] + (b[c] - a[c]) * v); px[i + 3] = 255; }
  add('<image x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" preserveAspectRatio="none" href="' + pngDataUri(nx, ny, px) + '"/><rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>');
}
export const spot = (e, x, y, color, r = 13) => e.add(dot([x * e.k, y * e.k], e.P.ground, e.k, r + 5), dot([x * e.k, y * e.k], color, e.k, r));
