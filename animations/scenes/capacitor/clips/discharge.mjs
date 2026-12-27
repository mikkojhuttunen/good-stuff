// Discharging: the voltage halves again and again in equal times, as in the mathematics video.
import { drawCircuit } from '../../../engine/circuit.mjs';
import { dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { pair, trace, say, rich, faded } from '../../../engine/pair.mjs';
import { currentArrow } from '../draw.mjs';
import { EMPTY, empty, END, TAU } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const HALF = TAU * Math.LN2; export const keys = [0, HALF, 2 * HALF, 3 * HALF, 9];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, t = clamp(s, 0, END), m = empty(t), last = seg(s, 7.8, 8.4);
  add(drawCircuit(P, o, EMPTY, { at: [270 * k, 330 * k], unit: 105, k, sol: m, q: m.q, marks: { scale: 30000 }, wires: 'potential' }).svg);
  currentArrow(e, 305, 480, Math.abs(m.i) * 1000, { down: false, side: 1 });
  const g = pair(e, { end: 8, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [0, 10], ticks: [0, 2.25, 4.5, 9], label: T.uc }, low: { lim: [0, 10], ticks: [0, 4.5, 9], label: T.cur } });
  for (const n of [1, 2, 3]) if (t >= n * HALF - 1e-9) { const u = 9 / 2 ** n; add(dotted([g.f.tf([0, u]), g.f.tf([n * HALF, u]), g.f.tf([n * HALF, 0])], P.ink, k)); }
  trace(e, g.f.tf, q => empty(q).u, t, P.main, { mark: P.extra }); trace(e, g.v.tf, q => Math.abs(empty(q).i) * 1000, t, P.accent, { mark: P.extra });
  faded(e, 1 - last, () => { say(e, 300, 860, T.voltage, 32, P.ink); say(e, 300, 920, fmt(m.u, 2) + ' V', 48, P.main); say(e, 660, 860, T.halfTime, 32, P.ink); say(e, 660, 920, t >= HALF - 1e-9 ? fmt(HALF, 2) + ' s' : '?', 48, P.ink); });
  faded(e, last, () => { rich(e, 480, 860, ['u = 9 V e', ['−t/RC']], 56, P.main); say(e, 480, 925, T.halfIs, 34, P.ink); });
  return { u: m.u, half: HALF };
}
