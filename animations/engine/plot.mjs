// plot: a small shared helper so graphs look the same in every scene (axes, curves, ticks, labels).
// plot(P, o, { x, y, w, h, xlim, ylim, xlabel, ylabel, k }) -> { tf, axes, box }
//   tf maps data [u, v] to pixels; axes is the SVG of an L-shaped axis pair with labels (labels dropped when o.text is false).

import { r1, esc, fontFamily } from './core.mjs';
import { drawLine, resample } from './line-styles.mjs';

export const poly = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('');

// The L-shaped axis pair (and any tick strokes) in the line style o.axisStyle; scenes with their own graph transform call this instead of drawing a path.
// Returns an SVG string already wrapped at 60 % ink. ticks: [[[x1, y1], [x2, y2]], ...] extra strokes (px).
export function lAxis(P, o, { x, y, w, h, k = 1, ticks = [], seed = 'ax' }) {
  const sty = o.axisStyle || 'plain';
  const stroke = (pts, width, sd) => drawLine(sty, { pts: sty === 'plain' ? pts : resample(pts, 8 * k), color: P.ink, ink: P.ink, width: width * k, t: o.t || 0, seed: (o.uid || 'u') + ':' + seed + ':' + sd, uid: (o.uid || 'u') + '-' + seed + sd, opts: o.axisOpts || {} });
  let ln = stroke([[x, y + h], [x, y - 16 * k]], 3, 'y') + stroke([[x, y + h], [x + w + 16 * k, y + h]], 3, 'x');
  ticks.forEach((t, i) => { ln += stroke(t, 2.5, 't' + i); });
  return '<g opacity=".6">' + ln + '</g>';
}

export function plot(P, o, { x, y, w, h, xlim, ylim, xlabel = '', ylabel = '', k = 1, ticks = null }) {
  const tf = ([u, v]) => [x + (w * (u - xlim[0])) / (xlim[1] - xlim[0]), y + h - (h * (v - ylim[0])) / (ylim[1] - ylim[0])];
  // Axes and ticks are drawn in the line style o.axisStyle (default 'plain'); a look module (see look.mjs) can register others.
  const sty = o.axisStyle || 'plain';
  const stroke = (pts, width, seed) => drawLine(sty, { pts: sty === 'plain' ? pts : resample(pts, 8 * k), color: P.ink, ink: P.ink, width: width * k, t: o.t || 0, seed: (o.uid || 'u') + ':ax:' + seed, uid: (o.uid || 'u') + '-ax' + seed, opts: o.axisOpts || {} });
  const txt = (px, py, str, size, anchor = 'start') => '<text x="' + r1(px) + '" y="' + r1(py) + '" text-anchor="' + anchor + '" font-family="' + fontFamily(o) + '" font-size="' + r1(size * k) + '" font-weight="700" fill="' + P.ink + '">' + esc(str) + '</text>';
  let ln = stroke([[x, y + h], [x, y - 16 * k]], 3, 'y') + stroke([[x, y + h], [x + w + 16 * k, y + h]], 3, 'x'), s = '';
  if (ticks) for (const [u, str] of ticks.x || []) { const [px] = tf([u, ylim[0]]); ln += stroke([[px, y + h], [px, y + h + 10 * k]], 2.5, 'tx' + u); if (o.text) s += txt(px, y + h + 40 * k, str, 28, 'middle'); }
  if (ticks) for (const [v, str] of ticks.y || []) { const [, py] = tf([xlim[0], v]); ln += stroke([[x, py], [x - 10 * k, py]], 2.5, 'ty' + v); if (o.text) s += txt(x - 18 * k, py + 10 * k, str, 28, 'end'); }
  if (o.text) { if (xlabel) s += txt(x + w / 2, y + h + 82 * k, xlabel, 32, 'middle'); if (ylabel) s += txt(x, y - 30 * k, ylabel, 32, 'start'); }
  return { tf, axes: '<g opacity=".6">' + ln + '</g>' + s, box: [x, y, w, h] };
}
export const curve = (pts, tf, color, width = 5, k = 1, extra = '') => '<path d="' + poly(pts.map(tf)) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>';
