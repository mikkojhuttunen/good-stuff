// The battery's 9 V are shared: what the capacitor has got, the resistor has lost. The current follows the resistor's share.
import { r1, seg } from '../../../engine/core.mjs';
import { stack, baseline, level } from '../../../engine/bars.mjs';
import { pair, trace, say, faded, DASH } from '../../../engine/pair.mjs';
import { base, END, TAU, E0 } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
const HALF = TAU * Math.LN2; export const keys = [0, HALF, 2 * HALF, END, 9];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s, 0, END), m = base(t), ur = E0 - m.u, last = seg(s, 7.8, 8.4), Y = 720, unit = 46;
  add(stack(300 * k, Y * k, 150 * k, [{ v: m.u, fill: P.main, op: 0.75 }, { v: ur, fill: P.lens || P.accent, edge: P.lensEdge || P.accent, op: P.lens ? 1 : 0.45 }], unit, k), baseline(P, 250 * k, 500 * k, Y * k, k), level(P, 250 * k, 500 * k, (Y - 9 * unit) * k, k)); say(e, 375, Y - 9 * unit - 18, '9 V', 34, P.ink);
  if (ur > 0.8) say(e, 480, Y - (m.u + ur / 2) * unit + 10, T.uR + ' ' + fmt(ur, 1) + ' V', 34, P.accent, 'start'); if (m.u > 0.8) say(e, 480, Y - (m.u / 2) * unit + 10, T.uC + ' ' + fmt(m.u, 1) + ' V', 34, P.main, 'start');
  const g = pair(e, { end: 8, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [0, 10], ticks: [0, 4.5, 9], label: T.volt }, low: { lim: [0, 10], ticks: [0, 4.5, 9], label: T.cur } });
  trace(e, g.f.tf, q => E0 - base(q).u, t, P.accent, { extra: DASH(k) }); trace(e, g.f.tf, q => base(q).u, t, P.main); trace(e, g.v.tf, q => base(q).i * 1000, t, P.accent);
  if (t > 4) { const p = g.f.tf([6.2, 8.5]), q = g.f.tf([6.2, 0.5]); say(e, p[0] / k, p[1] / k + 40, T.uC, 28, P.main); say(e, q[0] / k, q[1] / k - 14, T.uR, 28, P.accent); }
  faded(e, 1 - last, () => { say(e, 480, 820, 'i = (' + fmt(E0, 0) + ' V − ' + fmt(m.u, 1) + ' V) / 1 kΩ', 40, P.ink); say(e, 480, 890, '= ' + fmt(m.i * 1000, 1) + ' mA', 52, P.accent); });
  faded(e, last, () => { say(e, 480, 830, 'Δu/Δt = i/C = (E − u)/RC', 46, P.main); say(e, 480, 900, T.gapLaw, 32, P.ink); });
  return { u: m.u, ur, i: m.i * 1000 };
}
