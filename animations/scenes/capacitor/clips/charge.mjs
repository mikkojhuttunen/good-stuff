// The switch closes: the voltage grows fast at first, then more and more slowly, and the current fades.
import { drawCircuit } from '../../../engine/circuit.mjs';
import { pair, trace, say } from '../../../engine/pair.mjs';
import { dotted } from '../../../engine/board.mjs';
import { currentArrow } from '../draw.mjs';
import { BASE, OPEN, base, END, TAU } from '../setup.mjs';

export const spec = { dur: 9.5, t0: 1, slow: 1 };
export const keys = [0, 0.4, TAU, 3 * TAU, END];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, on = s > 0, t = clamp(s, 0, END), m = base(t);
  add(drawCircuit(P, o, on ? BASE : OPEN, { at: [270 * k, 330 * k], unit: 105, k, sol: on ? m : OPEN.solve(), q: on ? m.q : { B: 0, S: 0, R: 0, C: 0 }, marks: { scale: 30000 }, wires: 'potential' }).svg);
  const g = pair(e, { end: 8, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [0, 10], ticks: [0, 3, 6, 9], label: T.uc }, low: { lim: [0, 10], ticks: [0, 3, 6, 9], label: T.cur } });
  trace(e, g.f.tf, q => base(q).u, t, P.main, { mark: P.extra }); if (on) { trace(e, g.v.tf, q => base(q).i * 1000, t, P.accent, { mark: P.extra }); add(dotted([g.f.tf([t, m.u]), g.v.tf([t, m.i * 1000])], P.ink, k)); currentArrow(e, 655, 370, m.i * 1000); }
  say(e, 300, 860, T.voltage, 32, P.ink); say(e, 300, 920, fmt(on ? m.u : 0, 1) + ' V', 48, P.main); say(e, 660, 860, T.current, 32, P.ink); say(e, 660, 920, fmt(on ? m.i * 1000 : 0, 1) + ' mA', 48, P.accent);
  return { u: m.u, i: m.i * 1000 };
}
