// pair: two graphs one above the other with the same x axis, and small helpers for the scenes that explain one curve with another.
//   pair(e, { end, xticks, xlabel, top, low })   top, low: { lim, ticks, label }; returns { f, v } (plots of plot.mjs)
//   trace(e, tf, f, t, color)                    the curve f from 0 to t with a dot at t
//   say(e, x, y, text, size, color, anchor)      a label in page units; rich(...) the same with raised parts: ['e', ['−t/RC']]
//   faded(e, share, draw)                        draw inside a group with the given opacity
//   match(e, { x, y, rows }, share)             box that translates the familiar words of a deck into a new situation: rows = [[old, new], ...]
//   broken(e, x, y)                              zigzag on a vertical axis: the scale does not start from zero
// e is the clip object of scene-kit.mjs. Page units: 1920 x 1080.
import { r1, esc, fontFamily, anchoredLabel } from './core.mjs';
import { plot, curve } from './plot.mjs';
import { dot, dotted } from './board.mjs';

export const minus = (o, v) => String(v).replace('-', '−').replace('.', o.lang === 'fi' ? ',' : '.');
export const say = (e, x, y, s, size, color, anchor = 'middle') => e.add(anchoredLabel(e.P, e.o, x * e.k, y * e.k, s, size, color, anchor));
export function rich(e, x, y, parts, size, color, anchor = 'middle') {
  if (!e.o.text) return; const z = size * e.k, up = z * 0.42; let raised = false;
  const body = parts.map(p => { const sup = Array.isArray(p), dy = sup === raised ? 0 : sup ? -up : up; raised = sup; return '<tspan' + (dy ? ' dy="' + r1(dy) + '"' : '') + (sup ? ' font-size="' + r1(z * 0.66) + '"' : '') + '>' + esc(sup ? p[0] : p) + '</tspan>'; }).join('');
  e.add('<text xml:space="preserve" x="' + r1(x * e.k) + '" y="' + r1(y * e.k) + '" text-anchor="' + anchor + '" font-family="' + fontFamily(e.o) + '" font-size="' + r1(z) + '" font-weight="700" fill="' + color + '">' + body + '</text>');
}
export const faded = (e, share, draw) => { if (share > 0) { e.add('<g opacity="' + Math.round(Math.min(1, share) * 100) / 100 + '">'); draw(); e.add('</g>'); } };
export function pair(e, { end, xticks, xlabel, top, low, x = 1110, w = 640 }) {
  const { o, P, k } = e, b = { x: x * k, w: w * k, h: 220 * k, xlim: [0, end], k }, T = q => q.map(v => (Array.isArray(v) ? v : [v, minus(o, v)]));
  const f = plot(P, o, { ...b, y: 290 * k, ylim: top.lim, ylabel: top.label, ticks: { x: T(xticks).map(q => [q[0], '']), y: T(top.ticks) } }), v = plot(P, o, { ...b, y: 640 * k, ylim: low.lim, ylabel: low.label, xlabel, ticks: { x: T(xticks), y: T(low.ticks) } });
  e.add(f.axes, v.axes); for (const [g, q] of [[f, top], [v, low]]) if (q.lim[0] < 0) e.add(dotted([g.tf([0, 0]), g.tf([end, 0])], P.ink, k, 2)); return { f, v };
}
export const trace = (e, tf, f, t, color, { step = 0.03, extra = '', width = 5, mark = color } = {}) => { const n = Math.max(1, Math.ceil(t / step)); if (t > 0) e.add(curve(Array.from({ length: n + 1 }, (_, i) => (t * i) / n).map(q => [q, f(q)]), tf, color, width, e.k, extra)); if (mark) e.add(dot(tf([t, f(t)]), mark, e.k)); };
export const match = (e, { x, y, rows, size = 28 }, share = 1) => faded(e, share, () => { const { P, k, add } = e, h = 42, w = 36 + 0.58 * size * Math.max(...rows.map(([a, b]) => (a + ' → ' + b).length)); add('<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1((h * rows.length + 22) * k) + '" rx="' + r1(12 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '"/>'); rows.forEach(([a, b], i) => say(e, x + 18, y + 40 + h * i, a + ' → ' + b, size, P.ink, 'start')); });
export const broken = ({ add, P, k }, x, y) => add('<path d="M' + r1(x * k) + ' ' + r1((y - 15) * k) + 'V' + r1((y + 15) * k) + '" stroke="' + P.ground + '" stroke-width="' + r1(9 * k) + '"/><path d="M' + r1(x * k) + ' ' + r1((y - 15) * k) + 'l' + r1(-9 * k) + ' ' + r1(7 * k) + 'l' + r1(18 * k) + ' ' + r1(8 * k) + 'l' + r1(-18 * k) + ' ' + r1(8 * k) + 'l' + r1(9 * k) + ' ' + r1(7 * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '" stroke-linejoin="round"/>');
export const DASH = k => 'stroke-dasharray="' + 2 * k + ' ' + 13 * k + '"';
