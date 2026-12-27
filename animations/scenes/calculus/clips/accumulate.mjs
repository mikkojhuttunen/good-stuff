// The area under 2x from 0 to x is x^2, and the slope of that area is 2x: the derivative and the integral undo each other.
import { seg } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { area, lineAt, dot, dotted } from '../../../engine/board.mjs';
import { integral } from '../../../engine/physics/calculus.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 3.6, 6.6, 9.6];
const f = x => 2 * x;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt } = e, x = 3 * seg(s, 0.6, 9.6), F = u => integral(f, 0, u, 20), box = { x: 260 * k, w: 860 * k, xlim: [0, 3.2], k };
  const g = plot(P, o, { ...box, y: 280 * k, h: 280 * k, ylim: [0, 6.6], ticks: { y: [[2, '2'], [4, '4'], [6, '6']] } }), G = plot(P, o, { ...box, y: 660 * k, h: 270 * k, ylim: [0, 10], ticks: { x: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], y: [[1, '1'], [4, '4'], [9, '9']] } });
  add(area(P, { tf: g.tf, f, a: 0, b: x, k }), g.axes, G.axes, curve([[0, 0], [3.2, 6.4]], g.tf, P.accent, 5, k), dotted([g.tf([x, f(x)]), G.tf([x, F(x)])], P.ink, k));
  if (x > 0.02) add(curve(Array.from({ length: 61 }, (_, i) => (x * i) / 60).map(u => [u, F(u)]), G.tf, P.main, 5, k), lineAt(G.tf, [x, F(x)], f(x), { xlim: [Math.max(0, x - 0.55), Math.min(3.2, x + 0.55)], ylim: [0, 10], color: P.ink, k }));
  add(dot(g.tf([x, f(x)]), P.accent, k), dot(G.tf([x, F(x)]), P.extra, k));
  W(1220, 330, T.height, 34, P.ink); W(1220, 400, '2x = ' + fmt(f(x), 1), 48, P.accent); W(1220, 710, T.areaTo, 34, P.ink); W(1220, 780, 'x² = ' + fmt(F(x), 1), 48, P.main); W(1220, 880, T.slopeIs, 34, P.ink); W(1220, 940, fmt(f(x), 1), 48, P.ink);
  return { x, area: F(x) };
}
