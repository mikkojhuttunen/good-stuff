// The logarithm undoes the exponential function: mirror images in the line y = x.
import { say, faded, rich } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
export const keys = [1.7, 3.2, 5.6, 7.8, 11];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, B = [-1.6, 5.4], g = plot(P, o, { x: 260 * k, y: 280 * k, w: 600 * k, h: 600 * k, xlim: B, ylim: B, k, ticks: { x: [-1, 1, 2, 3, 4, 5].map(v => [v, String(v).replace('-', '−')]), y: [-1, 1, 2, 3, 4, 5].map(v => [v, String(v).replace('-', '−')]) } }), top = Math.log10(5.4);
  add(g.axes, dotted([g.tf([B[0], 0]), g.tf([B[1], 0])], P.ink, k, 3), dotted([g.tf([0, B[0]]), g.tf([0, B[1]])], P.ink, k, 3)); const run = u => Array.from({ length: 101 }, (_, i) => -1.6 + ((u + 1.6) * i) / 100), u1 = -1.6 + (top + 1.6) * seg(s, 0.1, 1.5), u2 = -1.6 + (top + 1.6) * seg(s, 3.6, 5.2);
  add(curve(run(u1).map(u => [u, 10 ** u]), g.tf, P.accent, 6, k)); if (s > 1.4) rich(e, g.tf([0, 0])[0] / k - 8, 345, ['y = 10', ['x']], 34, P.accent, 'end');
  faded(e, seg(s, 2.4, 2.9), () => { add(curve([[-1.6, -1.6], [5.4, 5.4]], g.tf, P.ink, 3, k, 'stroke-dasharray="' + 14 * k + ' ' + 10 * k + '"')); say(e, g.tf([5.4, 0])[0] / k + 14, 310, 'y = x', 32, P.ink, 'start'); });
  if (s > 3.6) { add(curve(run(u2).map(u => [10 ** u, u]), g.tf, P.main, 6, k), dotted([g.tf([u2, 10 ** u2]), g.tf([10 ** u2, u2])], P.ink, k, 3), dot(g.tf([u2, 10 ** u2]), P.accent, k, 12), dot(g.tf([10 ** u2, u2]), P.main, k, 12)); if (s > 5) say(e, g.tf([5.4, 0])[0] / k + 14, g.tf([0, 0.7])[1] / k - 8, 'y = ' + T.lg + ' x', 38, P.main, 'start'); }
  faded(e, seg(s, 6.6, 7), () => { const X = [1290, 1650]; say(e, X[0], 420, 'x', 38, P.ink, 'end'); say(e, X[1], 420, T.lg + ' x', 38, P.main, 'end'); [[0.1, 1], [1, 0], [10, 0], [100, 0], [1000, 0]].forEach(([v, n], i) => { say(e, X[0], 485 + 60 * i, fmt(v, n), 38, P.ink, 'end'); say(e, X[1], 485 + 60 * i, String(i - 1).replace('-', '−'), 38, P.main, 'end'); }); });
  faded(e, seg(s, 9, 9.4), () => { say(e, 1470, 830, T.slowly, 34, P.ink); say(e, 1470, 885, T.zero, 34, P.main); }); return { u: u2, inverse: Math.log10(10 ** u2) };
}
