// A real capacitor leaks: with a second resistor beside it the voltage stops at 6 V, and it gets there sooner.
import { drawCircuit } from '../../../engine/circuit.mjs';
import { seg } from '../../../engine/core.mjs';
import { pair, trace, say, faded, DASH } from '../../../engine/pair.mjs';
import { currentArrow } from '../draw.mjs';
import { LEAK, leak, base, END, E0, R0, RLEAK } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 0.6, 2, END, 9]; const LIM = (E0 * RLEAK) / (R0 + RLEAK);

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s, 0, END), m = leak(t), last = seg(s, 7.8, 8.4);
  add(drawCircuit(P, o, LEAK, { at: [250 * k, 330 * k], unit: 105, k, sol: m, q: m.q, marks: { scale: 30000 }, wires: 'potential' }).svg); say(e, 764, 592, T.leak, 28, P.ink, 'start');
  currentArrow(e, 490, 370, m.I.C * 1000); currentArrow(e, 680, 370, m.I.V * 1000);
  const g = pair(e, { end: 8, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [0, 10], ticks: [0, 3, 6, 9], label: T.uc }, low: { lim: [0, 10], ticks: [0, 3, 6, 9], label: T.curBat } });
  trace(e, g.f.tf, q => base(q).u, t, P.extra, { extra: DASH(k), mark: null }); trace(e, g.v.tf, q => base(q).i * 1000, t, P.extra, { extra: DASH(k), mark: null }); trace(e, g.f.tf, q => leak(q).u, t, P.main); trace(e, g.v.tf, q => leak(q).i * 1000, t, P.accent);
  if (t > 5) { const p = g.f.tf([6.6, 9]); say(e, p[0] / k, p[1] / k + 34, T.ideal, 28, dark(P.extra)); }
  faded(e, 1 - last, () => { say(e, 300, 860, T.voltage, 32, P.ink); say(e, 300, 920, fmt(m.u, 1) + ' V', 48, P.main); say(e, 660, 860, T.curBatShort, 32, P.ink); say(e, 660, 920, fmt(m.i * 1000, 1) + ' mA', 48, P.accent); });
  faded(e, last, () => { say(e, 480, 850, T.endVolt + ' 9 V × 2/(1 + 2) = 6 V', 42, P.main); say(e, 480, 915, T.newTau + ' 1' + (o.lang === 'fi' ? ',' : '.') + '0 s', 38, P.ink); });
  return { u: m.u, i: m.i * 1000, lim: LIM };
}
