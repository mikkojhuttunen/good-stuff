// The length of a x b is the area of the parallelogram: |a||b| sin.
import { eio, seg } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { spanned, sine } from '../draw.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.2, 7.4, 10.4]; const U = 85;

export function draw(e) {
  const { P, T, s, fmt, dark } = e, alpha = 30 + 60 * eio(seg(s, 1, 2.6)) + 60 * eio(seg(s, 3.4, 5)) + 30 * eio(seg(s, 5.8, 7.2)) + 90 * eio(seg(s, 8.2, 10.2)); spanned(e, { alpha, a: 4 * U, b: 3 * U, names: ['a', 'b'] });
  const A = sine(e, { alpha, seen: alpha, max: 12, ticks: [[-12, '−12'], [0, '0'], [6, '6'], [12, '12']], xlabel: T.angle, ylabel: T.product }); say(e, 110, 260, '|a| = 4', 36, P.accent, 'start'); say(e, 270, 260, '|b| = 3', 36, P.main, 'start'); say(e, 620, 260, 'α = ' + fmt(alpha, 0) + '°', 36, P.ink, 'start'); say(e, 1470, 915, '4 × 3 × sin α = ' + fmt(A, 1).replace('-', '−').replace(/^−?0[.,]0$/, '0').replace(/[.,]0$/, ''), 46, dark(P.extra)); return { alpha, A };
}
