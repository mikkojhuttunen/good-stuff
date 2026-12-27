// The same number from the components, and the angle from the number.
import { say, faded } from '../../../engine/pair.mjs';
import { dotted } from '../../../engine/board.mjs';
import { arrow, angleArc } from '../../../engine/plane.mjs';
import { dot, size, between } from '../../../engine/physics/work.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.4, 4.6, 7.2, 11]; const A = [4, 1], B = [2, 3], C = [-1, 4], O = [380, 780], U = 105, at = v => [O[0] + U * v[0], O[1] - U * v[1]], dir = v => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e; for (let i = -2; i <= 5; i++) add(dotted([[(O[0] + i * U) * k, (O[1] + 0.6 * U) * k], [(O[0] + i * U) * k, (O[1] - 4.5 * U) * k]], P.ink, k, i ? 2 : 5)); for (let j = 0; j <= 4; j++) add(dotted([[(O[0] - 2.3 * U) * k, (O[1] - j * U) * k], [(O[0] + 5.4 * U) * k, (O[1] - j * U) * k]], P.ink, k, j ? 2 : 5));
  const last = seg(s, 8.6, 9), band = (v, i, c, off) => { const p = at(i ? [0, v[1]] : [v[0], 0]); add('<path d="M' + (O[0] - (i ? off : 0)) * k + ' ' + (O[1] + (i ? 0 : off)) * k + 'L' + (i ? O[0] - off : p[0]) * k + ' ' + (i ? p[1] : O[1] + off) * k + '" stroke="' + c + '" stroke-width="' + 12 * k + '"/>'); };
  faded(e, seg(s, 1.4, 1.8) * (1 - last), () => { band(A, 0, P.accent, 18); band(B, 0, P.main, 36); }); faded(e, seg(s, 3.6, 4) * (1 - last), () => { band(A, 1, P.accent, 18); band(B, 1, P.main, 36); });
  arrow(e, O, at(A), P.accent, 10); say(e, at(A)[0] + 26, at(A)[1] + 10, 'a', 42, P.accent); faded(e, 1 - last, () => { arrow(e, O, at(B), P.main, 10); say(e, at(B)[0] + 22, at(B)[1] - 6, 'b', 42, P.main); }); faded(e, last, () => { arrow(e, O, at(C), dark(P.extra), 10); say(e, at(C)[0] - 24, at(C)[1] + 4, 'c', 42, dark(P.extra)); });
  const X = 1120; say(e, X, 370, 'a = (4, 1)', 42, P.accent, 'start'); say(e, X + 330, 370, last > 0.5 ? 'c = (−1, 4)' : 'b = (2, 3)', 42, last > 0.5 ? dark(P.extra) : P.main, 'start');
  faded(e, 1 - last, () => { faded(e, seg(s, 1.4, 1.8), () => say(e, X, 470, T.x + '  4 × 2 = 8', 38, P.ink, 'start')); faded(e, seg(s, 3.6, 4), () => { say(e, X, 530, T.y + '  1 × 3 = 3', 38, P.ink, 'start'); say(e, X, 610, 'a • b = 8 + 3 = ' + dot(A, B), 46, P.main, 'start'); }); faded(e, seg(s, 5.8, 6.2), () => { angleArc(e, { x: O[0], y: O[1], r: 150, from: dir(A), to: dir(B) }); say(e, O[0] + 190 * Math.cos(0.61) + 6, O[1] - 190 * Math.sin(0.61), fmt(between(A, B), 0) + '°', 34, P.ink); say(e, X, 710, 'cos θ = 11/(' + fmt(size(A), 2) + ' × ' + fmt(size(B), 2) + ')', 38, P.ink, 'start'); say(e, X, 770, '= ' + fmt(dot(A, B) / size(A) / size(B), 2), 38, P.ink, 'start'); }); });
  faded(e, last, () => { angleArc(e, { x: O[0], y: O[1], r: 90, from: dir(A), to: dir(C) }); say(e, O[0] + 60, O[1] - 110, '90°', 34, P.ink); say(e, X, 500, 'a • c = 4 × (−1) + 1 × 4 = 0', 42, dark(P.extra), 'start'); say(e, X, 580, T.right, 36, P.ink, 'start'); }); faded(e, seg(s, 10, 10.4), () => say(e, X, 690, T.formula, 44, P.main, 'start')); return { ab: dot(A, B), ac: dot(A, C), angle: between(A, B) };
}
