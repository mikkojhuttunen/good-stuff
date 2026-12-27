// Equal steps, equal factor: every step halves what is left. Between the steps the curve does the same.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { r1, clamp01 } from '../../../engine/core.mjs';
import { say, rich, minus } from '../../../engine/pair.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
const f = x => 8 * 0.5 ** x, STEP = 1.3; export const keys = [0, STEP, 2 * STEP, 5 * STEP, 8.6];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, x = Math.min(5, Math.max(0, s) / STEP), n = Math.floor(x + 1e-9), g = plot(P, o, { x: 200 * k, y: 270 * k, w: 860 * k, h: 570 * k, xlim: [-0.6, 5.6], ylim: [0, 8.8], xlabel: 'x', k, ticks: { x: [0, 1, 2, 3, 4, 5].map(v => [v, String(v)]), y: [1, 2, 4, 8].map(v => [v, String(v)]) } });
  for (let i = 0; i <= n; i++) { const [a, b] = g.tf([i, f(i)]), h = g.tf([0, 0])[1] - b; add('<rect x="' + r1(a - 34 * k) + '" y="' + r1(b) + '" width="' + r1(68 * k) + '" height="' + r1(h) + '" fill="' + (P.lens || P.accent) + '" stroke="' + (P.lensEdge || P.accent) + '" stroke-width="' + r1(2.5 * k) + '"/>'); }
  add(g.axes); const c = clamp01((s - 6.6) / 1.6) * 5; if (c > 0) add(curve(Array.from({ length: 81 }, (_, i) => (c * i) / 80).map(u => [u, f(u)]), g.tf, P.main, 5, k)); if (c === 5) add(dotted([g.tf([1.5, 0]), g.tf([1.5, f(1.5)])], P.ink, k), dot(g.tf([1.5, f(1.5)]), P.extra, k));
  for (let i = 0; i < n; i++) { const a = g.tf([i + 0.75, f(i) + 0.42]), [p, c, q] = [[i + 0.27, f(i)], [i + 0.95, f(i) + 0.05], [i + 1, f(i + 1) + 0.12]].map(g.tf), z = 13 * k; say(e, a[0] / k, a[1] / k, T.half, 34, e.dark(P.extra)); add('<path d="M' + p.map(r1).join(' ') + 'Q' + c.map(r1).join(' ') + ' ' + q.map(r1).join(' ') + 'M' + r1(q[0] - z * 0.7) + ' ' + r1(q[1] - z) + 'L' + q.map(r1).join(' ') + 'L' + r1(q[0] + z * 0.7) + ' ' + r1(q[1] - z) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(3 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>'); }
  say(e, 1220, 420, T.steps, 34, P.ink, 'start'); say(e, 1220, 500, String(n), 60, P.accent, 'start'); say(e, 1220, 620, T.left, 34, P.ink, 'start'); say(e, 1220, 710, minus(o, f(n)), 72, P.main, 'start');
  if (c === 5) rich(e, 1220, 810, ['f(x) = 8 ', T.times, ' 0' + (o.lang === 'fi' ? ',' : '.') + '5', ['x']], 44, P.main, 'start');
  return { n, left: f(n) };
}
