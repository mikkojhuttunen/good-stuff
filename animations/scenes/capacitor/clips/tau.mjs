// The time constant RC: the first tangent reaches 9 V at t = RC, and then 63 % is done. Twice the resistance, twice the time.
import { drawCircuit } from '../../../engine/circuit.mjs';
import { lineAt, dotted } from '../../../engine/board.mjs';
import { pair, trace, say, DASH } from '../../../engine/pair.mjs';
import { BASE, SLOWER, base, slower, END, TAU, E0 } from '../setup.mjs';

export const spec = { dur: 9, t0: 0.5, slow: 1 };
export const keys = [0, TAU, 2 * TAU, 5, END];

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, clamp } = e, t = clamp(s, 0, END), g = pair(e, { end: 8, xticks: [0, 1.5, 3, 4.5, 6, 7.5], xlabel: T.time, top: { lim: [0, 10], ticks: [0, 5.7, 9], label: T.uc }, low: { lim: [0, 10], ticks: [0, 4.5, 9], label: T.cur } }), out = [];
  [[BASE, base, 295, P.accent, '', 1], [SLOWER, slower, 665, P.main, DASH(k), 2]].forEach(([c, f, y, col, extra, n]) => {
    const m = f(t), U = 60; add(drawCircuit(P, o, c, { at: [250 * k, y * k], unit: U, k, sol: m, q: m.q, marks: { scale: 30000 } }).svg); say(e, 700, y + 100, 'RC = ' + fmt(n * TAU, 1) + ' s', 44, col, 'start'); say(e, 700, y + 160, fmt(m.u, 1) + ' V', 40, col, 'start');
    add(lineAt(g.f.tf, [0, 0], E0 / (n * TAU), { xlim: [0, n * TAU], ylim: [0, 9], color: P.ink, k, width: 2.5 })); if (t >= n * TAU - 1e-9) add(dotted([g.f.tf([n * TAU, 9]), g.f.tf([n * TAU, 0])], P.ink, k));
    trace(e, g.f.tf, q => f(q).u, t, col, { extra }); trace(e, g.v.tf, q => f(q).i * 1000, t, col, { extra }); out.push(m.u);
  });
  if (s >= END) say(e, 120, 958, T.capNote, 28, P.ink, 'start');
  return { a: out[0], b: out[1] };
}
