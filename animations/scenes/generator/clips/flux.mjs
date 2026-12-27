// Seen along the axis: the height of the end of the loop is the flux. It draws a cosine, as the circle drew the sine.
import { plot, curve } from '../../../engine/plot.mjs';
import { dotted, dot } from '../../../engine/board.mjs';
import { TAU } from '../setup.mjs';
import { endView, say } from '../draw.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
const W0 = TAU / 8.5, when = a => a / W0;
export const keys = [0, when(TAU / 6), when(TAU / 4), when(TAU / 2), when(TAU)];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, a = Math.max(0, Math.min(TAU, s * W0)), x = 460, y = 540, r = 170, V = endView(e, { x, y, r, angle: a });
  const g = plot(P, o, { x: 960 * k, y: (y - 1.2 * r) * k, w: 800 * k, h: 2.4 * r * k, xlim: [0, TAU], ylim: [-1.2, 1.2], xlabel: T.angle, ylabel: T.share, k, ticks: { x: [[0, '0'], [TAU / 4, '90°'], [TAU / 2, '180°'], [(3 * TAU) / 4, '270°'], [TAU, '360°']], y: [[1, '1'], [0, '0'], [-1, '−1']] } }), q = g.tf([a, Math.cos(a)]);
  add(g.axes, dotted([g.tf([0, 0]), g.tf([TAU, 0])], P.ink, k, 2), V.svg, dotted([V.A.map(v => v * k), q], P.ink, k)); if (a > 0.02) add(curve(Array.from({ length: 121 }, (_, i) => (a * i) / 120).map(u => [u, Math.cos(u)]), g.tf, P.accent, 5, k)); add(dot(q, P.extra, k));
  say(e, 260, 850, T.angle, 32, P.ink); say(e, 260, 905, fmt((a * 360) / TAU, 0) + '°', 48, P.ink); say(e, 660, 850, T.lines, 32, P.accent); say(e, 660, 905, V.through + ' / 12', 48, P.accent); say(e, 1360, 905, 'Φ = BA cos α = ' + (Math.cos(a) < -0.005 ? '−' : '') + fmt(Math.abs(Math.cos(a)), 2) + ' BA', 44, P.accent);
  return { angle: a, cos: Math.cos(a), through: V.through };
}
