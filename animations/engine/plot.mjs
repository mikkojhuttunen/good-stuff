// plot: a small shared helper so graphs look the same in every scene (axes, curves, ticks, labels).
// plot(P, o, { x, y, w, h, xlim, ylim, xlabel, ylabel, k }) -> { tf, axes, box }
//   tf maps data [u, v] to pixels; axes is the SVG of an L-shaped axis pair with labels (labels dropped when o.text is false).

import { r1, esc, fontFamily } from './core.mjs';

export const poly = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('');

export function plot(P, o, { x, y, w, h, xlim, ylim, xlabel = '', ylabel = '', k = 1, ticks = null }) {
  const tf = ([u, v]) => [x + (w * (u - xlim[0])) / (xlim[1] - xlim[0]), y + h - (h * (v - ylim[0])) / (ylim[1] - ylim[0])];
  let s = '<path d="M' + r1(x) + ' ' + r1(y - 16 * k) + ' V' + r1(y + h) + ' H' + r1(x + w + 16 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const txt = (px, py, str, size, anchor = 'start') => '<text x="' + r1(px) + '" y="' + r1(py) + '" text-anchor="' + anchor + '" font-family="' + fontFamily(o) + '" font-size="' + r1(size * k) + '" font-weight="700" fill="' + P.ink + '">' + esc(str) + '</text>';
  if (ticks) for (const [u, str] of ticks.x || []) { const [px] = tf([u, ylim[0]]); s += '<path d="M' + r1(px) + ' ' + r1(y + h) + ' v' + r1(10 * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(2.5 * k) + '"/>' + (o.text ? txt(px, y + h + 40 * k, str, 28, 'middle') : ''); }
  if (ticks) for (const [v, str] of ticks.y || []) { const [, py] = tf([xlim[0], v]); s += '<path d="M' + r1(x) + ' ' + r1(py) + ' h' + r1(-10 * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(2.5 * k) + '"/>' + (o.text ? txt(x - 18 * k, py + 10 * k, str, 28, 'end') : ''); }
  if (o.text) { if (xlabel) s += txt(x + w / 2, y + h + 82 * k, xlabel, 32, 'middle'); if (ylabel) s += txt(x, y - 30 * k, ylabel, 32, 'start'); }
  return { tf, axes: s, box: [x, y, w, h] };
}
export const curve = (pts, tf, color, width = 5, k = 1, extra = '') => '<path d="' + poly(pts.map(tf)) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>';
