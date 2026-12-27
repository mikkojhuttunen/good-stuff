// Between two plates the force is the same everywhere, and the potential falls evenly: E = U / d.
import { plate, charge, force } from '../../../engine/charges.mjs';
import { fieldLines } from '../../../engine/magnets.mjs';
import { eio, seg } from '../../../engine/core.mjs';
import { pair, say } from '../../../engine/pair.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { curve } from '../../../engine/plot.mjs';
import { E0, volt, GAP, FB, U } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.6, 6.8, 9]; const X0 = 220, PX = 118, Y = 500;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, x = 0.6 + 1.9 * eio(seg(s, 0.8, 2.2)) + 1.1 * eio(seg(s, 3, 4.4)) - 1.1 * eio(seg(s, 7.2, 8.4)), y = -140 * eio(seg(s, 5.2, 6.6)) , X = v => X0 + v * PX, last = seg(s, 7.2, 7.8);
  add(fieldLines(P, o, { lines: [-180, -120, -60, 0, 60, 120, 180].map(d => Array.from({ length: 12 }, (_, i) => [0.12 + (4.76 * i) / 11, d])), tf: ([v, d]) => [X(v) * k, (Y + d) * k], k, op: 0.45, mark: 0.5 }));
  add(plate(P, o, { x: (X0 - 13) * k, y: Y * k, k, length: 460, sign: 1 }), plate(P, o, { x: (X(GAP) + 13) * k, y: Y * k, k, length: 460, sign: -1 })); const bx = X(x) * k, by = (Y + y) * k; add(force(P, o, { x: bx, y: by, dx: 100 * k, dy: 0, k, r: 22 }), charge(P, o, { x: bx, y: by, k, sign: 1, r: 22 }));
  for (const px of [X0 - 26, X0, X(GAP), X(GAP) + 26]) for (const sg of [-1, 1]) add(dotted([[px * k, (Y + sg * 236) * k], [px * k, (Y + sg * 276) * k]], P.ink, k));
  say(e, X0, 812, '+1000 V', 32, P.main); say(e, X(GAP), 812, '0 V', 32, P.accent); say(e, X(GAP / 2), 770, T.gap, 32, P.ink); say(e, X(GAP / 2), 812, T.above, 28, P.ink);
  const g = pair(e, { end: 5, xticks: [0, 1, 2, 3, 4, 5], xlabel: T.distPlate, top: { lim: [0, 28], ticks: [0, 10, 20], label: T.fieldAx }, low: { lim: [0, 1150], ticks: [0, 500, 1000], label: T.potAx } });
  add(curve([[0, 20], [5, 20]], g.f.tf, P.accent, 5, k), curve([[0, U], [5, 0]], g.v.tf, P.main, 5, k), dot(g.f.tf([x, E0 / 1000]), P.extra, k), dot(g.v.tf([x, volt(x)]), P.extra, k));
  if (last > 0) { say(e, 480, 872, 'E = U/d = 1000 V / 0' + (o.lang === 'fi' ? ',' : '.') + '05 m', 44, P.accent); say(e, 480, 928, '= 20 000 V/m', 44, P.accent); } else { say(e, 480, 868, T.ballForce, 32, P.ink); say(e, 480, 928, fmt(FB * 1e6, 0) + ' µN', 52, dark(P.extra)); }
  return { x, E: E0, f: FB, v: volt(x) };
}
