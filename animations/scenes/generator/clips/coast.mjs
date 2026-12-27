// The drive stops and the machine coasts: the voltage and the frequency fall together. The sine formula needs a steady speed.
import { seg, r1 } from '../../../engine/core.mjs';
import { dotted } from '../../../engine/board.mjs';
import { coast, OFF, NBS, W, TAU } from '../setup.mjs';
import { machine, pair, trace, say } from '../draw.mjs';

export const spec = { dur: 12.5, t0: 0.5, slow: 1 };
const END = 10; export const keys = [0, OFF, 6, END, 11.4];

export function draw(e) {
  const { P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s, 0, END), m = coast(t), U = 2 * NBS * W, last = seg(s, 10.2, 10.8), g = pair(e, { end: END, xticks: [0, 2, 4, 6, 8, 10], xlabel: T.time, top: { lim: [-0.62, 0.62], ticks: [-0.5, 0, 0.5], label: T.flux }, low: { lim: [-1.8, 1.8], ticks: [-1.6, 0, 1.6], label: T.volt } });
  add(machine(e, { x: 480, y: 440, m, on: (m.u / U) ** 2, flow: m.u / U, turn: true })); if (t > OFF) add(dotted([g.f.tf([OFF, 0.6]), g.v.tf([OFF, -1.8])], P.ink, k)); trace(e, g.f.tf, q => coast(q).flux, t, P.accent, { mark: P.ink }); trace(e, g.v.tf, q => coast(q).u, t, P.main, { mark: P.extra });
  if (t > OFF) say(e, 1110 + 640 * OFF / END + 12, 555, T.off, 28, P.ink, 'start');
  if (last === 0) { say(e, 300, 875, T.rate, 32, P.ink); say(e, 300, 930, fmt(m.w / TAU, 2) + ' Hz', 44, P.accent); say(e, 660, 875, T.height, 32, P.ink); say(e, 660, 930, fmt(NBS * m.w, 2) + ' V', 44, dark(P.extra)); }
  else { add('<g opacity="' + r1(last * 10) / 10 + '">'); say(e, 480, 855, 'u = NBAω(t) sin α(t)', 50, P.main); say(e, 480, 900, T.always, 30, P.main); say(e, 480, 950, 'u = NBAω sin ωt: ' + T.steadyOnly, 30, dark(P.extra)); add('</g>'); }
  return { w: m.w, u: m.u, height: NBS * m.w };
}
