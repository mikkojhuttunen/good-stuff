// A point goes round the unit circle and its height draws the sine curve.
import { plot, curve } from '../../../engine/plot.mjs';
import { unitCircle, dot, dotted } from '../../../engine/board.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
const TAU = 2 * Math.PI, W0 = TAU / 8.5, when = a => a / W0;
export const keys = [0, when(TAU / 12), when(TAU / 4), when(TAU / 2), when((3 * TAU) / 4)];

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt } = e, a = Math.max(0, Math.min(TAU, s * W0)), cy = 570, r = 210, C = unitCircle(P, o, { x: 440 * k, y: cy * k, r, k, angle: a });
  const g = plot(P, o, { x: 880 * k, y: (cy - 1.2 * r) * k, w: 880 * k, h: 2.4 * r * k, xlim: [0, TAU], ylim: [-1.2, 1.2], xlabel: T.angle, ylabel: T.sine, k, ticks: { x: [[0, '0'], [TAU / 4, '90°'], [TAU / 2, '180°'], [(3 * TAU) / 4, '270°'], [TAU, '360°']], y: [[1, '1'], [0, '0'], [-1, '−1']] } }), q = g.tf([a, Math.sin(a)]);
  add(g.axes, dotted([g.tf([0, 0]), g.tf([TAU, 0])], P.ink, k, 2), dotted([C.point, q], P.ink, k), C.svg); if (a > 0.02) add(curve(Array.from({ length: 121 }, (_, i) => (a * i) / 120).map(u => [u, Math.sin(u)]), g.tf, P.main, 5, k)); add(dot(C.point, P.extra, k, 13), dot(q, P.extra, k));
  W(200, 930, T.angle.replace(/ .*/, '') + ' ' + fmt((a * 360) / TAU, 0) + '°', 40, P.ink); W(560, 930, 'sin = ' + fmt(Math.sin(a), 2), 40, P.main);
  return { angle: a, sin: Math.sin(a) };
}
