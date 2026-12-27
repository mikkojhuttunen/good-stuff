// The dot product: one length times the shadow of the other on it.
import { say, faded } from '../../../engine/pair.mjs';
import { dotted } from '../../../engine/board.mjs';
import { arrow, angleArc, cosineGraph } from '../../../engine/plane.mjs';
import { seg, eio } from '../../../engine/core.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0, 3, 5.6, 8.2, 12]; const TURN = [[1.2, 2.6, 60, 0], [3.8, 5.2, 0, 90], [6.4, 7.8, 90, 120]], RAD = Math.PI / 180, O = [500, 720], U = 88;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e; let d = 60; for (const [a, b, p, q] of TURN) if (s > a) d = p + (q - p) * eio(seg(s, a, b)); const c = Math.cos(d * RAD), tip = [O[0] + 4 * U * c, O[1] - 4 * U * Math.sin(d * RAD)], v = 20 * c, minus = x => fmt(x, Math.abs(x - Math.round(x)) < 0.02 ? 0 : 1).replace('-', '−');
  add('<path d="M' + 130 * k + ' ' + O[1] * k + 'H' + 980 * k + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + 3 * k + '"/>'); if (Math.abs(c) > 0.02) add('<path d="M' + O[0] * k + ' ' + (O[1] + 26) * k + 'H' + tip[0] * k + '" stroke="' + P.extra + '" stroke-width="' + 16 * k + '"/>');
  add(dotted([[tip[0] * k, tip[1] * k], [tip[0] * k, (O[1] + 20) * k]], P.ink, k, 4)); arrow(e, O, [O[0] + 5 * U, O[1]], P.accent, 10); arrow(e, O, tip, P.main, 10); angleArc(e, { x: O[0], y: O[1], r: 78, to: d });
  say(e, O[0] + 5 * U + 26, O[1] + 12, 'a', 44, P.accent); say(e, O[0] + 4.35 * U * c, O[1] - 4.35 * U * Math.sin(d * RAD) + (d < 20 ? -30 : 10), 'b', 44, P.main); if (d > 15) say(e, O[0] + 116 * Math.cos((d / 2) * RAD) + 12, O[1] - 116 * Math.sin((d / 2) * RAD) + 6, fmt(d, 0) + '°', 32, P.ink);
  say(e, 150, 830, T.lengths, 34, P.ink, 'start'); say(e, 150, 885, T.shadow + ' ' + fmt(4 * c, 1).replace('-', '−'), 36, dark(P.extra), 'start'); say(e, 150, 948, 'a • b = 5 × ' + (c < -0.01 ? '(' + minus(4 * c) + ')' : minus(4 * c)) + ' = ' + minus(v), 42, P.main, 'start');
  cosineGraph(e, { top: 20, ticks: [-20, -10, 0, 10, 20].map(q => [q, String(q).replace('-', '−')]), xlabel: T.angle, ylabel: 'a • b', now: d, seen: [60, ...(s > 2.6 ? [0] : []), ...(s > 5.2 ? [90] : []), ...(s > 7.8 ? [120] : [])], all: seg(s, 9, 9.6), color: P.main }); faded(e, seg(s, 9.6, 10), () => say(e, 1460, 920, T.formula, 42, P.main)); return { d, v };
}
