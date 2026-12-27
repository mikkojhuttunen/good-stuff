// The loop turns at a steady speed: the voltage is largest when the flux is zero.
import { lineAt, dotted } from '../../../engine/board.mjs';
import { seg } from '../../../engine/core.mjs';
import { steady, NBS, W, TAU } from '../setup.mjs';
import { machine, pair, trace, say } from '../draw.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
const END = 8; export const keys = [0, 0.5, 1, 2, 3, 9];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s, 0, END), m = steady(t), U = NBS * W, last = seg(s, 8.2, 8.7), g = pair(e, { end: END, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [-0.62, 0.62], ticks: [-0.5, 0, 0.5], label: T.flux }, low: { lim: [-1, 1], ticks: [-0.8, 0, 0.8], label: T.volt } });
  add(machine(e, { x: 480, y: 440, m, on: (m.u / U) ** 2, flow: m.u / U, turn: true })); if (s < 8.2) add(lineAt(g.f.tf, [t, m.flux], -m.u, { xlim: [Math.max(0, t - 0.6), Math.min(END, t + 0.6)], ylim: [-0.62, 0.62], color: P.main, k, width: 5 }));
  trace(e, g.f.tf, q => steady(q).flux, t, P.accent, { mark: P.ink }); trace(e, g.v.tf, q => steady(q).u, t, P.main, { mark: P.extra }); add(dotted([g.f.tf([t, m.flux]), g.v.tf([t, m.u])], P.ink, k));
  const sg = (x, n) => (Math.abs(x) < 0.5 * 10 ** -n ? '0' : (x < 0 ? '−' : '') + fmt(Math.abs(x), n));
  if (last === 0) { [[200, T.angle, fmt(((m.angle * 360) / TAU) % 360, 0) + '°', P.ink], [480, 'NΦ', sg(m.flux, 2) + ' Wb', P.accent], [760, T.voltage, sg(m.u, 2) + ' V', dark(P.extra)]].forEach(([x, a, b, c]) => { say(e, x, 875, a, 32, P.ink); say(e, x, 930, b, 44, c); }); }
  else { add('<g opacity="' + Math.round(last * 100) / 100 + '">'); say(e, 480, 910, 'u = NBAω sin ωt', 60, P.main); add('</g>'); }
  return { flux: m.flux, u: m.u, peak: U };
}
