// Potential as height: the charge between the plates moves as a ball on a slope. What it loses in potential energy it gains in motion.
import { plate, charge, force } from '../../../engine/charges.mjs';
import { ball as rollBall, ballDefs } from '../../../engine/atoms.mjs';
import { fieldLines } from '../../../engine/magnets.mjs';
import { dotted } from '../../../engine/board.mjs';
import { r1, seg } from '../../../engine/core.mjs';
import { pair, say, trace, faded } from '../../../engine/pair.mjs';
import { ball, T1, GAP, volt, U, q } from '../setup.mjs';

export const spec = { dur: 6, t0: 0.6, slow: 0.15 };
export const keys = [0, T1 / 2, T1 / Math.SQRT2, T1, 0.68]; const X0 = 220, PX = 118;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, t = clamp(s, 0, T1), b = ball(t), X = v => X0 + v * PX, Y = 370, H = v => 850 - 200 * (v / U), last = seg(s, 0.56, 0.62);
  add(fieldLines(P, o, { lines: [-90, -45, 0, 45, 90].map(d => Array.from({ length: 12 }, (_, i) => [0.12 + (4.76 * i) / 11, d])), tf: ([v, d]) => [X(v) * k, (Y + d) * k], k, op: 0.45, mark: 0.55 }), plate(P, o, { x: (X0 - 13) * k, y: Y * k, k, length: 230, sign: 1, marks: 5 }), plate(P, o, { x: (X(GAP) + 13) * k, y: Y * k, k, length: 230, sign: -1, marks: 5 }));
  const bx = X(clamp(b.x, 0.2, 4.8)) * k; add(b.x < 4.5 ? force(P, o, { x: bx, y: Y * k, dx: 70 * k, dy: 0, k, r: 20 }) : '', charge(P, o, { x: bx, y: Y * k, k, sign: 1, r: 20 }));
  // The slope: the height is the potential.
  const a = [X(0), H(U)], c = [X(GAP), H(0)], n = [Math.sin(Math.atan2(200, GAP * PX)), Math.cos(Math.atan2(200, GAP * PX))], px = clamp(b.x, 0.2, 4.8), hx = X(px), hy = H(volt(px));
  add('<path d="M' + a.map(v => r1(v * k)).join(' ') + 'L' + c.map(v => r1(v * k)).join(' ') + 'L' + r1(a[0] * k) + ' ' + r1(c[1] * k) + 'Z" fill="' + (P.lens || P.accent) + '" fill-opacity=".55" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>', dotted([[bx, (Y + 22) * k], [bx, (hy - 44) * k]], P.ink, k), ballDefs([P.main]), rollBall((hx + 22 * n[0]) * k, (hy - 22 * n[1]) * k, 22 * k, P.main));
  say(e, X0 - 20, H(U) + 10, '1000 V', 28, P.ink, 'end'); say(e, X0 - 20, H(0) + 10, '0 V', 28, P.ink, 'end'); say(e, X(0.12), H(0) - 20, T.asHeight, 26, P.ink, 'start'); say(e, X(GAP / 2), 236, T.above, 28, P.ink);
  const g = pair(e, { end: 0.6, xticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], xlabel: T.time, top: { lim: [0, 2.4], ticks: [0, 1, 2], label: T.ep }, low: { lim: [0, 2.4], ticks: [0, 1, 2], label: T.ek } });
  trace(e, g.f.tf, v => ball(v).ep, t, P.main, { step: 0.005 }); trace(e, g.v.tf, v => ball(v).ek, t, P.accent, { step: 0.005 });
  faded(e, 1 - last, () => { say(e, 510, 925, T.speed + ' ' + (b.v < 0.005 ? '0' : fmt(b.v, 2)) + ' m/s', 44, P.accent); }); faded(e, last, () => { say(e, 510, 925, 'W = qU = 2 nC × 1000 V = 2 µJ', 44, P.main); });
  return { x: b.x, v: b.v, ep: b.ep, ek: b.ek };
}
