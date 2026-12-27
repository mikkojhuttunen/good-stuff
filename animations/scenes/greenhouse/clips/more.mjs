// Twice the carbon dioxide: radiation leaves from higher and colder air, so less gets out, until everything has warmed.
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { pair, trace, say, broken, minus } from '../../../engine/pair.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { Q, TE, C, H0, DT, UP, F2, warm, leaving } from '../setup.mjs';
import { LAPSE } from '../../../engine/physics/climate.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 4.4, 6.4, 10.4]; const RATE = 3.2, START = 4.6;

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, up = UP * eio(seg(s, 1, 2.4)), y = Math.max(0, (s - START) * RATE), dT = warm(y), h = H0 + up, Th = C(TE) - LAPSE * up + dT, g = plot(P, o, { x: 200 * k, y: 330 * k, w: 640 * k, h: 440 * k, xlim: [-21, -16], ylim: [4.7, 5.6], xlabel: T.airT, ylabel: T.height, k, ticks: { x: [-21, -20, -19, -18, -17, -16].map(v => [v, minus(o, v)]), y: [4.8, 5, 5.2, 5.4].map(v => [v, minus(o, v)]) } });
  const line = (d, col, w, extra) => add(curve([4.7, 5.6].map(z => [C(TE) - LAPSE * (z - H0) + d, z]).map(([u, z]) => (u < -21 ? [-21, H0 + (C(TE) + d + 21) / LAPSE] : u > -16 ? [-16, H0 + (C(TE) + d + 16) / LAPSE] : [u, z])), g.tf, col, w, k, extra)); add(g.axes, dotted([g.tf([C(TE), 4.96]), g.tf([C(TE), 5.6])], P.ink, k)); line(0, P.ink, 4, 'stroke-opacity=".35"'); if (dT > 0) line(dT, P.main, 6); else line(0, P.ink, 5); if (dT > 0.45) { const a = g.tf([-16.6, H0 + (C(TE) + 16.6) / LAPSE]), b = g.tf([-16.6, H0 + (C(TE) + dT + 16.6) / LAPSE]); say(e, a[0] / k - 10, a[1] / k + 42, T.before, 28, P.ink, 'end'); say(e, b[0] / k, b[1] / k - 22, T.now, 28, P.main, 'start'); }
  add(dotted([g.tf([-21, h]), g.tf([Th, h])], P.accent, k, 4), dot(g.tf([Th, h]), P.accent, k, 15)); say(e, 222, 700, T.leavesHere, 30, P.accent, 'start'); say(e, 222, 742, fmt(h, 2) + ' km, ' + fmt(Th, 1).replace('-', '−') + ' °C', 34, P.accent, 'start'); if (s > 2.9) say(e, 520, 925, T.missing + ' ' + fmt(Math.max(0, Q - leaving(y)), 1) + ' W/m²', 40, P.main);
  const q = pair(e, { end: 20, xticks: [0, 5, 10, 15, 20], xlabel: T.years, top: { lim: [233, 240], ticks: [234, 236, 238], label: T.outFlux }, low: { lim: [0, 1.2], ticks: [0, 0.5, 1], label: T.warming } }); broken(e, 1110, 490); add(dotted([q.f.tf([0, Q]), q.f.tf([20, Q])], P.extra, k, 4)); if (s > 2.4) { trace(e, q.f.tf, leaving, Math.min(20, y), P.accent, { step: 0.1 }); trace(e, q.v.tf, warm, Math.min(20, y), P.main, { step: 0.1 }); } return { h, Th, dT, missing: Q - leaving(y), F: F2, final: DT };
}
