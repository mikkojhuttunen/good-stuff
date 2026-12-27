// Power off at 80 °C: the hot plate goes on heating, the induction hob stops at once.
import { pot, hobTop } from '../../../engine/kitchen.mjs';
import { pair, trace, say, DASH } from '../../../engine/pair.mjs';
import { after } from '../setup.mjs';

export const spec = { dur: 10, t0: 1, slow: 1 };
export const keys = [0, 1, 2.5, 5, 8]; const RATE = 0.75;   // minutes shown in one second

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, m = clamp(s * RATE, -0.5, 6), X = [290, 740], col = [P.main, P.accent], q = ['plate', 'induction'].map(kind => after(kind, m));
  ['plate', 'induction'].forEach((kind, i) => { add(hobTop(P, o, { x: X[i] * k, y: 600 * k, k, kind, T: q[i][0], on: s < 0 ? 1 : 0 }), pot(P, o, { x: X[i] * k, y: 600 * k, k, T: q[i][2] })); say(e, X[i], 300, T[kind], 38, col[i]); say(e, X[i], 770, T.waterIs + ' ' + fmt(q[i][2], 0) + ' °C', 48, col[i]); say(e, X[i], 830, (i ? T.glassIs : T.plateIs) + ' ' + fmt(q[i][0], 0) + ' °C', 34, P.ink); });
  say(e, 515, 920, s < 0.02 ? T.offNow : fmt(Math.max(0, m), 1) + ' min ' + T.later, 40, P.ink);
  const g = pair(e, { end: 6, xticks: [0, 2, 4, 6], xlabel: T.afterMin, top: { lim: [0, 240], ticks: [20, 100, 200], label: T.hobT }, low: { lim: [76, 92], ticks: [80, 85, 90], label: T.water } }), u = Math.max(0, m);
  ['plate', 'induction'].forEach((kind, i) => { trace(e, g.f.tf, x => after(kind, x)[0], u, col[i], { step: 0.05, extra: i ? '' : DASH(k) }); trace(e, g.v.tf, x => after(kind, x)[2], u, col[i], { step: 0.05, extra: i ? '' : DASH(k) }); }); return { m, water: q.map(v => v[2]), hob: q.map(v => v[0]) };
}
