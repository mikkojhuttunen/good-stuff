// The slope of x^2 at x = 1: the second point slides to the first one and the secant becomes the tangent.
import { eio, seg } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { lineAt, slopeTriangle, dot } from '../../../engine/board.mjs';
import { secant, slope } from '../../../engine/physics/calculus.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 3.4, 4.5, 7.5];
const f = x => x * x, X0 = 1;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, dark } = e, h = 1.8 * (1 - eio(seg(s, 1, 6.5))), done = h < 0.004, m = done ? slope(f, X0) : secant(f, X0, h), xlim = [0, 3], ylim = [0, 9];
  const g = plot(P, o, { x: 200 * k, y: 270 * k, w: 860 * k, h: 570 * k, xlim, ylim, xlabel: 'x', k, ticks: { x: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], y: [[1, '1'], [4, '4'], [9, '9']] } });
  add(g.axes, curve(Array.from({ length: 61 }, (_, i) => [i / 20, f(i / 20)]), g.tf, P.accent, 5, k), lineAt(g.tf, [X0, 1], m, { xlim, ylim, color: P.main, k }));
  if (!done) add(slopeTriangle(P, o, { tf: g.tf, p: [X0, 1], q: [X0 + h, f(X0 + h)], k }), dot(g.tf([X0 + h, f(X0 + h)]), P.extra, k));
  add(dot(g.tf([X0, 1]), P.ink, k)); const q = g.tf([2.62, 8.1]); W(q[0] / k - 170, q[1] / k, 'f(x) = x²', 38, P.accent);
  W(1220, 420, T.dx, 34, P.ink); W(1560, 420, done ? '→ 0' : fmt(h, 2), 40, P.accent); W(1220, 500, T.dy, 34, P.ink); W(1560, 500, done ? '→ 0' : fmt(f(X0 + h) - 1, 2), 40, dark(P.extra));
  W(1220, 620, done ? T.deriv : T.ratio, 34, P.ink); W(1220, 710, done ? 'f’(1) = 2' : fmt(m, 2), 72, P.main);
  return { h, slope: m };
}
