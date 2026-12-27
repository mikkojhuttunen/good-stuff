// A point runs along a curve; the graph below collects its slope. Tops and bottoms of the curve are zeros of the derivative.
import { seg } from '../../../engine/core.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { lineAt, dot, dotted } from '../../../engine/board.mjs';
import { slope } from '../../../engine/physics/calculus.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
const A = 2.2, f = x => x ** 3 / 3 - x, at = s => -A + 2 * A * seg(s, 0.6, 9.4), when = x => 0.6 + (8.8 * (x + A)) / (2 * A);
export const keys = [when(-1.7), when(-1), when(0), when(1), when(A)];

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt } = e, x = at(s), m = slope(f, x), xlim = [-2.4, 2.4], box = { x: 260 * k, w: 900 * k, xlim, k }, xt = [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']];
  const g = plot(P, o, { ...box, y: 280 * k, h: 280 * k, ylim: [-1.8, 1.8], ticks: { y: [[0, '0']] } }), d = plot(P, o, { ...box, y: 660 * k, h: 270 * k, ylim: [-1.5, 4], ticks: { x: xt, y: [[0, '0']] } }), pts = (F, a, b) => Array.from({ length: 121 }, (_, i) => a + ((b - a) * i) / 120).map(u => [u, F(u)]), df = u => slope(f, u);
  add(g.axes, d.axes, ...[g, d].map(q => dotted([q.tf([xlim[0], 0]), q.tf([xlim[1], 0])], P.ink, k, 2)), curve(pts(f, -A, A), g.tf, P.accent, 5, k), dotted([g.tf([x, f(x)]), d.tf([x, m])], P.ink, k), lineAt(g.tf, [x, f(x)], m, { xlim: [Math.max(xlim[0], x - 0.7), Math.min(xlim[1], x + 0.7)], ylim: [-1.8, 1.8], color: P.main, k, width: 5 }));
  if (x > -A + 0.02) add(curve(pts(df, -A, x), d.tf, P.main, 5, k)); add(dot(g.tf([x, f(x)]), P.ink, k), dot(d.tf([x, m]), P.extra, k));
  W(1260, 330, T.fn, 34, P.ink); W(1260, 390, 'f(x) = x³/3 − x', 42, P.accent); W(1260, 700, T.dfn, 34, P.ink); W(1260, 760, 'f’(x) = x² − 1', 42, P.main); W(1260, 860, T.now, 34, P.ink); W(1260, 930, fmt(m, 1), 60, P.main);
  return { x, slope: m };
}
