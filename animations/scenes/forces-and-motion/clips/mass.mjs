// The same push for three masses: a = F / m.
import { plot, curve } from '../../../engine/plot.mjs';
import { block, blockDefs } from '../../../engine/bodies.mjs';
import { glowDot, seg } from '../../../engine/core.mjs';
import { shove } from '../../../engine/physics/forces.mjs';
import { say, faded, arrow, lane, choices, clock } from '../draw.mjs';
export const spec = { dur: 24, t0: 0.5, slow: 1 };
export const keys = [2.6, 7.2, 12, 16.6, 20.6]; const F = 6, M = [1, 2, 4], U = 90, X0 = 310, Y = [345, 475, 605];
export function draw(e) {
  const { o, P, st, k, T, s, add, fmt, dark } = e, t = clock(s, [[4.4, 6.4, 0, 1], [8.8, 10.8, 1, 2]]), v = M.map(m => shove(F, 1, m)), x = v.map(u => (t < 1 ? (u * t * t) / 2 : u / 2 + u * (t - 1))), c = [P.accent, P.main, P.extra]; add(blockDefs(c));
  M.forEach((m, i) => { lane(e, Y[i]); const z = 50 * Math.cbrt(m), q = X0 + x[i] * U; add(block(q * k, (Y[i] - 2) * k, z, c[i], { k })); say(e, 120, Y[i] - 30, m + ' kg', 34, i === 2 ? dark(c[i]) : c[i], 'start'); if (t <= 1 && s < 8.6 && s > 4.4) arrow(e, q - z / 2 - 70, Y[i] - 26, q - z / 2 - 4, Y[i] - 26, dark(P.extra), 11); const u = Math.min(t, 1) * v[i]; if (u > 0.05) { arrow(e, q + z / 2 + 4, Y[i] - 26, q + z / 2 + 4 + u * 20, Y[i] - 26, P.accent); if (t >= 1) say(e, q + z / 2 + 20 + u * 20, Y[i] - 16, fmt(v[i], 1) + ' m/s', 30, P.accent, 'start'); } });
  choices(e, seg(s, 0.6, 1.1) * (1 - seg(s, 3.8, 4.2)), T.answers.mass, 620, 740); faded(e, seg(s, 4.2, 4.7), () => say(e, 120, 740, T.same + ' 6 N, 1 s', 34, dark(P.extra), 'start')); faded(e, seg(s, 13.4, 14), () => { const g = plot(P, o, { x: 700 * k, y: 700 * k, w: 580 * k, h: 180 * k, xlim: [0, 5], ylim: [0, 7], xlabel: T.massAxis, ylabel: T.acc, k, ticks: { x: [1, 2, 4].map(q => [q, String(q)]), y: [1.5, 3, 6].map(q => [q, fmt(q, 1)]) } }); add(g.axes); const all = seg(s, 15, 16); if (all > 0) add(curve(Array.from({ length: 61 }, (_, i) => 0.87 + ((5 - 0.87) * all * i) / 60).map(m => [m, F / m]), g.tf, P.main, 6, k)); M.forEach(m => add(glowDot(st, P, ...g.tf([m, F / m]), 12 * k, P.extra))); }); faded(e, seg(s, 18.4, 19), () => { say(e, 120, 830, 'a = F / m', 56, P.main, 'start'); say(e, 120, 890, '6 N / 2 kg = ' + fmt(3, 1) + ' m/s²', 34, P.ink, 'start'); }); return { t, v, x };
}
