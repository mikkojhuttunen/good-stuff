// A seesaw: force times distance decides.
import { stack, baseline } from '../../../engine/bars.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { G, balanceAt } from '../../../engine/physics/statics.mjs';
import { person, beam, pivot, ground, rot, span } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 6.6, 9, 12.6]; const UP = 0.7, C = [560, 700], U = 130, A = 75, B = 30, S = 15, D = balanceAt(B, 2, A), D2 = (B * 2 + S * 1) / A;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, third = seg(s, 10, 10.6), d = 2 - (2 - D) * eio(seg(s, 4, 5.6)) - (D - UP) * eio(seg(s, 7.2, 8.2)) + (D2 - UP) * eio(seg(s, 10.8, 11.8)), left = A * d * G, right = (B * 2 + S * (third > 0.5 ? 1 : 0)) * G, tilt = 0.17 * Math.max(-1, Math.min(1, (left - right) / 70)), a = tilt, at = (x, y = 0) => rot([C[0] + x * U, C[1] - y], a, C); ground(e, 130, 990, 800); pivot(e, C[0], C[1] + 8, 92); beam(e, at(-2.7), at(2.7), 20);
  const p = at(-d, 10), q = at(2, 10), r = at(1, 10); person(e, p[0], p[1], { h: 250, color: P.accent, seated: true, lean: a }); person(e, q[0], q[1], { h: 170, color: P.main, seated: true, lean: a }); if (third > 0) faded(e, third, () => person(e, r[0], r[1], { h: 135, color: P.extra, seated: true, lean: a })); say(e, p[0], p[1] - 186, A + ' kg', 34, P.accent); say(e, q[0] + 10, q[1] - 134, B + ' kg', 34, P.main); faded(e, third, () => say(e, r[0], r[1] - 112, S + ' kg', 32, dark(P.extra)));
  faded(e, seg(s, 1.6, 2), () => { span(e, C[0] - d * U, C[0] - 4, 850, P.accent); say(e, C[0] - (d * U) / 2, 896, fmt(d, 1) + ' m', 34, P.accent); span(e, C[0] + 4, C[0] + 2 * U, 850, P.main); say(e, C[0] + U, 896, fmt(2, 1) + ' m', 34, P.main); });
  const Y = 770, H = 0.27, X = [1240, 1520]; faded(e, seg(s, 2, 2.5), () => { add(stack(X[0] * k, Y * k, 130 * k, [{ v: left, fill: P.accent, edge: P.ink, op: 0.75 }], H, k), stack(X[1] * k, Y * k, 130 * k, [{ v: B * 2 * G, fill: P.main, edge: P.ink, op: 0.75 }, { v: third * S * G, fill: P.extra, edge: P.ink, op: 0.8 }], H, k), baseline(P, 1200 * k, 1690 * k, Y * k, k)); [[X[0], left, P.accent], [X[1], right, P.main]].forEach(([x, v, c]) => say(e, x + 65, Y - v * H - 18, fmt(Math.round(v / 10) * 10, 0) + ' Nm', 36, c)); say(e, X[0] + 65, 815, T.left, 32, P.ink); say(e, X[1] + 65, 815, T.right, 32, P.ink); say(e, 1445, 290, T.moment, 38, P.ink); }); faded(e, seg(s, 5.6, 6.1) * (1 - seg(s, 7, 7.3)) + seg(s, 11.7, 12.1), () => say(e, 1445, 890, T.rule, 38, P.accent)); return { left, right, d, D, D2, tilt };
}
