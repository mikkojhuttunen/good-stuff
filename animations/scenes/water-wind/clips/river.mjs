// The same river twice: power against flow for two heights of fall.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { water } from '../../../engine/physics/turbines.mjs';
import { dam, height } from './fall.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.6, 7.4, 10];
const flow = s => 900 - 300 * eio(seg(s, 0.8, 1.8)) - 300 * eio(seg(s, 3, 4.2)) + 600 * eio(seg(s, 5.4, 6.8)), moved = s => { let x = 0; for (let t = 0; t < s; t += 0.02) x += flow(t) * 0.02; return x / 6; };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, Q = flow(s), low = eio(seg(s, 5.4, 6.8)), h = 24 - 16.2 * low, p = q => water({ Q: q, h: 24 }) / 1e6, p2 = q => water({ Q: q, h: 7.8 }) / 1e6, u = moved(Math.max(0, s)), d = dam(e, { drop: h * 13.75, flow: Q / 900, phase: u, turn: u / 50 }); height(e, d, fmt(h, h > 23.9 ? 0 : 1) + ' m'); say(e, d.generator[0], d.generator[1] + 14, 'G', 44, P.ink); say(e, 500, 935, low < 0.5 ? 'Imatra' : 'Tainionkoski', 36, P.ink); say(e, 270, d.top - 24, fmt(Q, 0) + ' m³/s', 36, P.accent);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 1000], ylim: [0, 230], xlabel: T.flowX, ylabel: T.powerMW, k, ticks: { x: [0, 300, 600, 900].map(v => [v, String(v)]), y: [50, 100, 150, 200].map(v => [v, String(v)]) } }), line = (f, c, dash) => add(curve([[0, 0], [980, f(980)]], g.tf, c, 5, k, dash ? 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"' : '')); add(g.axes); line(p, P.main); say(e, 1520, 480, '24 m', 32, P.main, 'end'); if (low > 0) { faded(e, low, () => line(p2, P.accent, true)); faded(e, low, () => say(e, 1660, 728, '7,8 m'.replace(',', o.lang === 'fi' ? ',' : '.'), 32, P.accent, 'end')); }
  if (s > 8.6) add(dot(g.tf([900, p(900)]), P.main, k, 13)); const now = water({ Q, h }) / 1e6, at = g.tf([Q, now]); add(dotted([g.tf([Q, 0]), at, g.tf([0, now])], P.ink, k, 3), dot(at, low > 0.5 ? P.accent : P.main, k, 13)); faded(e, 1, () => say(e, 1460, 925, s > 8.6 ? '192 + 62 ≈ 250 MW' : fmt(now, 0) + ' MW', 46, s > 8.6 ? P.ink : low > 0.5 ? P.accent : P.main)); return { Q, h, now, both: p(900) + p2(900) };
}
