// Field lines of two charges while the second one changes: none, minus, plus, four times plus. A small test charge finds the empty spot, which then moves.
import { fieldLines } from '../../../engine/magnets.mjs';
import { charge, force } from '../../../engine/charges.mjs';
import { eio, seg, r1 } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { linesOf, zeroAt, D } from '../setup.mjs';

export const spec = { dur: 14.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.8, 5.8, 7, 8.8, 12.6];

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, share = -eio(seg(s, 1, 2.4)) + 2 * eio(seg(s, 3.4, 5.4)) + 3 * eio(seg(s, 9.8, 11.8)), X = 660, Y = 600, PX = 38, tf = ([x, y]) => [(X + x * PX) * k, (Y - y * PX) * k], show = seg(s, 6.2, 6.6), off = 1.5 * (1 - eio(seg(s, 7.4, 8.4))), found = seg(s, 8.3, 8.6);
  add(fieldLines(P, o, { lines: linesOf(share), tf, k, op: 0.8, mark: 0.42 })); const [a, b] = [tf([-D / 2, 0]), tf([D / 2, 0])];
  add(charge(P, o, { x: a[0], y: a[1], k, sign: 1, r: 26 }), Math.abs(share) > 0.02 ? charge(P, o, { x: b[0], y: b[1], k, sign: Math.sign(share), r: 26 * Math.cbrt(Math.max(0.25, Math.abs(share))) }) : '');
  const z = share > 0.05 ? zeroAt(share) : null; let pushes = null;
  if (show > 0 && z) { const at = z - off, L = [25 / (at * at), (share * 25) / ((D - at) * (D - at))].map(v => 38 * v), q = tf([-D / 2 + at, 0]), g = { x: q[0], y: q[1], dy: 0, k, r: 14 }; pushes = L; add('<g opacity="' + r1(show * 10) / 10 + '">', force(P, o, { ...g, dx: L[0] * k }), force(P, o, { ...g, dx: -L[1] * k }), charge(P, o, { x: q[0], y: q[1], k, r: 14 }), '</g>'); }
  if (found > 0 && z) { const p = tf([-D / 2 + z, 0]); add('<g opacity="' + r1(found * 10) / 10 + '"><circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(26 * k) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(6 * k) + '"/></g>'); }
  const x = 1330, val = v => (Math.abs(v) < 0.01 ? '0' : (v < 0 ? '−' : '+') + fmt(Math.abs(50 * v), 0)) + ' nC'; say(e, x, 400, T.leftQ, 32, P.ink, 'start'); say(e, x, 455, '+50 nC', 48, P.main, 'start'); say(e, x, 560, T.rightQ, 32, P.ink, 'start'); say(e, x, 615, val(share), 48, share < -0.01 ? P.accent : P.main, 'start');
  if (found > 0 && z) { say(e, x, 720, T.zero, 32, P.ink, 'start'); say(e, x, 775, fmt(z, 1) + ' cm', 48, e.dark(P.extra), 'start'); say(e, x, 820, T.fromLeft, 28, P.ink, 'start'); }
  return { share, zero: z, pushes };
}
