// 1 - e^-x: the gap to the limit shrinks by the same factor in every step, and the first tangent reaches the limit at x = 1.
import { plot, curve } from '../../../engine/plot.mjs';
import { lineAt, dot, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { say, rich, DASH } from '../../../engine/pair.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
const f = x => 1 - Math.exp(-x); export const keys = [0, 1.6, 3.2, 4.8, 9];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, x = 5 * seg(s, 0, 8), g = plot(P, o, { x: 200 * k, y: 270 * k, w: 860 * k, h: 570 * k, xlim: [0, 5.3], ylim: [0, 1.12], xlabel: 'x', k, ticks: { x: [0, 1, 2, 3, 4, 5].map(v => [v, String(v)]), y: [[0, '0'], [1, '1']] } });
  add(g.axes, curve([[0, 1], [5.3, 1]], g.tf, P.extra, 4, k, DASH(k)), lineAt(g.tf, [0, 0], 1, { xlim: [0, 1.1], ylim: [0, 1.1], color: P.ink, k, width: 3 }));
  if (x > 0.01) add(curve(Array.from({ length: 121 }, (_, i) => (x * i) / 120).map(u => [u, f(u)]), g.tf, P.main, 5, k)); add(curve([[x, f(x)], [x, 1]], g.tf, P.accent, 7, k), dot(g.tf([x, f(x)]), P.main, k));
  for (const n of [1, 2, 3]) if (x >= n - 1e-9) { add(dotted([g.tf([n, 0]), g.tf([n, f(n)])], P.ink, k)); const q = g.tf([n, f(n)]); if (x > n + 0.12) say(e, q[0] / k + 14, q[1] / k + 42, fmt(100 * f(n), 0) + ' %', 34, P.main, 'start'); }
  rich(e, 1220, 330, ['f(x) = 1 − e', ['−x']], 52, P.main, 'start'); say(e, 1220, 450, T.now, 34, P.ink, 'start'); say(e, 1220, 520, fmt(100 * f(x), 0) + ' %', 60, P.main, 'start'); say(e, 1220, 630, T.gap, 34, P.ink, 'start'); say(e, 1220, 700, fmt(100 - 100 * f(x), 0) + ' %', 60, P.accent, 'start'); say(e, 1220, 800, T.step, 32, P.ink, 'start');
  return { x, y: f(x) };
}
