// bars: stacked bars for energy bookkeeping (potential, kinetic, heat). Same axis look as plot.mjs (grey baseline, 3 px, round ends).
// stack(...) draws one bar from its parts, bottom first; each part is { v, fill, edge, op } with v in the same unit as `unit` (px per unit).
import { r1 } from './core.mjs';
import { guide } from './vectors.mjs';

export function stack(x, yBase, w, parts, unit, k = 1) {
  let y = yBase, out = '';
  for (const p of parts) {
    const h = p.v * unit * k; if (h > 0.3) out += '<rect x="' + r1(x) + '" y="' + r1(y - h) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + p.fill + '" fill-opacity="' + (p.op ?? 0.9) + '"' + (p.edge ? ' stroke="' + p.edge + '" stroke-width="' + r1(2.5 * k) + '"' : '') + '/>';
    y -= h;
  }
  return out;
}
export const baseline = (P, x1, x2, y, k = 1) => '<path d="M' + r1(x1) + ' ' + r1(y) + ' H' + r1(x2) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '" stroke-linecap="round"/>';
// A dotted level across the bars (the total that does not change).
export const level = (P, x1, x2, y, k = 1) => guide(x1, y, x2, y, { color: P.ink, k, op: 0.55 });
