// plane: helpers for pictures with vectors in a plane, and a sled to pull. Page units, k scales to the frame.
//   arrow(e, from, to, color, width)          vector between two page points
//   angleArc(e, { x, y, r, from, to })        arc between two directions (degrees, counterclockwise from the right)
//   cosineGraph(e, {...})                     size against angle from 0 to 180 degrees with the visited points; returns the plot
//   sled(P, { x, y, k, color })               sled with a load; x: middle, y: ground
import { r1 } from './core.mjs';
import { vector } from './vectors.mjs';
import { plot, curve } from './plot.mjs';
import { dot, dotted } from './board.mjs';
const RAD = Math.PI / 180;
export const arrow = ({ add, o, k }, a, b, color, width = 9) => add(vector(a[0] * k, a[1] * k, b[0] * k, b[1] * k, { color, k, width, o }));
export function angleArc({ add, k, P }, { x, y, r = 80, from = 0, to, color = P.ink, width = 4 }) { if (Math.abs(to - from) < 1) return; const p = d => r1((x + r * Math.cos(d * RAD)) * k) + ' ' + r1((y - r * Math.sin(d * RAD)) * k); add('<path d="M' + p(from) + 'A' + r1(r * k) + ' ' + r1(r * k) + ' 0 ' + (Math.abs(to - from) > 180 ? 1 : 0) + ' ' + (to > from ? 0 : 1) + ' ' + p(to) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(width * k) + '"/>'); }
export function cosineGraph(e, { top, ticks, xlabel, ylabel, now, seen = [], all = 0, color }) {
  const { P, o, k, add } = e, g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 185], ylim: [-1.15 * top, 1.15 * top], xlabel, ylabel, k, ticks: { x: [0, 60, 90, 120, 180].map(v => [v, v + '°']), y: ticks } }), f = d => top * Math.cos(d * RAD); add(g.axes, dotted([g.tf([0, 0]), g.tf([185, 0])], P.ink, k, 3));
  if (all > 0) add('<g opacity="' + r1(all * 10) / 10 + '">' + curve(Array.from({ length: 91 }, (_, i) => [2 * i, f(2 * i)]), g.tf, color, 6, k) + '</g>'); for (const d of seen) add(dot(g.tf([d, f(d)]), color, k, 12)); add(dotted([g.tf([now, 0]), g.tf([now, f(now)])], color, k, 5), dot(g.tf([now, f(now)]), color, k, 16)); return g;
}
export function sled(P, { x, y, k = 1, color = P.accent }) { const q = (a, b) => r1((x + a) * k) + ' ' + r1((y + b) * k), S = w => ' stroke="' + P.ink + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" stroke-linejoin="round"'; return '<rect x="' + r1((x - 58) * k) + '" y="' + r1((y - 104) * k) + '" width="' + r1(100 * k) + '" height="' + r1(62 * k) + '" rx="' + r1(8 * k) + '" fill="' + color + '"' + S(4) + '/><path d="M' + q(-72, -40) + 'H' + r1((x + 72) * k) + '" fill="none"' + S(9) + '/><path d="M' + q(-44, -38) + 'V' + r1((y - 6) * k) + 'M' + q(36, -38) + 'V' + r1((y - 6) * k) + '" fill="none"' + S(5) + '/><path d="M' + q(-80, -5) + 'H' + r1((x + 66) * k) + 'C' + q(96, -5) + ' ' + q(98, -34) + ' ' + q(76, -40) + '" fill="none"' + S(6) + '/>'; }
