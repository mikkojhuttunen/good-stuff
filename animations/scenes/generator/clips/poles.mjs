// Curved poles and an iron core: the field is radial, and the voltage has a flat top. The sine needs a uniform field.
import { lineAt } from '../../../engine/board.mjs';
import { steady, CURVED, W, NBS } from '../setup.mjs';
import { endView, pair, trace, say, DASH } from '../draw.mjs';

export const spec = { dur: 9.5, t0: 0.5, slow: 1 };
const END = 8, A = t => steady(t), B = t => steady(t, W, CURVED); export const keys = [0, 0.5, 1.3, 4, END];

export function draw(e) {
  const { P, k, T, s, add, W: put, clamp } = e, t = clamp(s, 0, END), g = pair(e, { end: END, xticks: [0, 2, 4, 6, 8], xlabel: T.time, top: { lim: [-0.75, 0.75], ticks: [-0.5, 0, 0.5], label: T.flux }, low: { lim: [-1, 1], ticks: [-0.8, 0, 0.8], label: T.volt } });
  [[A, 390, P.accent, '', false], [B, 770, P.main, DASH(k), true]].forEach(([f, y, c, extra, curved], i) => { const m = f(t); add(endView(e, { x: 560, y, r: 105, angle: m.angle, curved, u: m.u, lines: 8, normal: false, gap: 34, pole: 80 }).svg); put(120, y + 10, T.field[i], 34, c); trace(e, g.f.tf, q => f(q).flux, t, c, { extra }); trace(e, g.v.tf, q => f(q).u, t, c, { extra }); });
  // A straight line along the even part of the flux under the curved poles.
  if (t > 2.2) add(lineAt(g.f.tf, [1, 0], -NBS * W, { xlim: [0, 2], ylim: [-0.74, 0.74], color: P.ink, k, width: 3 }));
  if (s >= END) say(e, 560, 945, T.law, 36, P.main);
  return { flat: A(t).u, curved: B(t).u };
}
