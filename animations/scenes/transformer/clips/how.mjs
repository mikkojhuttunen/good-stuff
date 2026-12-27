// Two coils that do not touch: a changing flux carries the energy, a steady one does not.
import { say, faded, pair, trace } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { bench, drive, TOP, OFF, ON } from '../setup.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 2.75, 4.375, 6.65, 10.4]; const MS = 0.008;

export function draw(e) {
  const { P, k, T, s, fmt, dark } = e, t = Math.max(0, Math.min(0.0799, s * MS)), q = drive(t), dc = t >= 0.0425, minus = v => fmt(v, 1).replace('-', '−'); bench(e, { n2: 3, phi: q.flux / TOP, dc, open: t >= OFF && t < ON });
  say(e, 330, 800, '600 ' + T.turnsWord, 32, P.ink); say(e, 715, 800, '300 ' + T.turnsWord, 32, P.ink); say(e, 520, 545, T.flux, 34, P.main); say(e, 140, 700, minus(q.u1) + ' V', 40, P.accent); say(e, 905, 700, minus(q.u2) + ' V', 40, dark(P.extra)); say(e, 520, 880, dc ? T.dc : T.ac, 36, P.ink);
  const tick = [[-6, '−6'], [0, '0'], [6, '6']], g = pair(e, { end: 80, xticks: [0, 20, 40, 60, 80], xlabel: T.ms, x: 1180, w: 580, top: { lim: [-10, 10], ticks: tick, label: T.u1 }, low: { lim: [-10, 10], ticks: tick, label: T.u2 } }); trace(e, g.f.tf, m => drive(m / 1000).u1, t * 1000, P.accent, { step: 0.25, width: 6 }); trace(e, g.v.tf, m => drive(m / 1000).u2, t * 1000, dark(P.extra), { step: 0.25, width: 6 });
  return { ...q, dc };
}
