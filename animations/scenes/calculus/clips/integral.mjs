// The area under x^2 from 0 to 2 from more and more rectangles.
import { plot, curve } from '../../../engine/plot.mjs';
import { strips, area } from '../../../engine/board.mjs';
import { riemann, integral } from '../../../engine/physics/calculus.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 1.6, 3.1, 6.1, 9];
const f = x => x * x, N = [4, 8, 16, 32, 64], STEP = 1.5;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt } = e, i = Math.floor(Math.max(0, s) / STEP), done = i >= N.length, n = N[Math.min(i, N.length - 1)], R = riemann(f, 0, 2, n), exact = integral(f, 0, 2);
  const g = plot(P, o, { x: 200 * k, y: 270 * k, w: 860 * k, h: 570 * k, xlim: [0, 2.2], ylim: [0, 4.8], xlabel: 'x', k, ticks: { x: [[0, '0'], [1, '1'], [2, '2']], y: [[1, '1'], [4, '4']] } });
  add(done ? area(P, { tf: g.tf, f, a: 0, b: 2, k }) : strips(P, { tf: g.tf, list: R.strips, k }), g.axes, curve(Array.from({ length: 56 }, (_, j) => [j / 25, f(j / 25)]).filter(p => p[0] <= 2.19), g.tf, P.accent, 5, k)); W(700, 420, 'f(x) = x²', 38, P.accent);
  W(1220, 420, T.count, 34, P.ink); W(1220, 500, done ? T.many : String(n), 60, P.accent); W(1220, 620, T.sum, 34, P.ink); W(1220, 710, done ? '8/3' : fmt(R.sum, 3), 72, P.main); if (done) W(1220, 780, '= ' + fmt(exact, 3) + '…', 40, P.main);
  return { n: done ? Infinity : n, sum: done ? exact : R.sum };
}
