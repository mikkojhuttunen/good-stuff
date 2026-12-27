// A plank on two supports: the one who stands on it is carried more by the nearer support. Beyond the support it tips.
import { arrow } from '../../../engine/plane.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { PLANK, G, plankForces, plankLimit } from '../../../engine/physics/statics.mjs';
import { person, beam, pivot, ground, rot } from '../draw.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.2, 5.8, 9, 12.4]; const X0 = 170, U = 158, Y = 640, LIM = plankLimit();

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, x = eio(seg(s, 1.4, 2.8)) + 1 * eio(seg(s, 3.8, 5.2)) + 2 * eio(seg(s, 6.6, 8.4)) + (LIM - 4) * eio(seg(s, 9.8, 11.4)), [A, B] = plankForces(x), over = eio(seg(s, 11.4, 12.2)) * 0.07, C = [X0 + 4 * U, Y], at = (q, h = 0) => rot([X0 + q * U, Y - h], -over, C); const up = (px, f, c) => { if (f > 8) arrow(e, [px, Y + 250], [px, Y + 250 - Math.max(20, f * 0.13)], c, f > 200 ? 13 : 7); }; ground(e, 110, 1060, 790); pivot(e, X0, Y + 12, 132, P.accent); pivot(e, C[0], Y + 12, 132, P.main); beam(e, at(-0.25), at(5), 22); const p = at(x, 12); person(e, p[0], p[1], { h: 270, color: dark(P.extra) });
  up(X0, A, P.accent); say(e, X0 + 30, Y + 236, fmt(Math.max(0, A), 0) + ' N', 36, P.accent, 'start'); up(C[0], B, P.main); say(e, C[0] + 30, Y + 236, fmt(B, 0) + ' N', 36, P.main, 'start'); faded(e, seg(s, 0, 0.3), () => say(e, 560, 940, T.masses, 32, P.ink));
  const g = plot(P, o, { x: 1200 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 5], ylim: [0, 1050], xlabel: T.place, ylabel: T.supportForce, k, ticks: { x: [0, 1, 2, 3, 4, 5].map(v => [v, String(v)]), y: [0, 500, 1000].map(v => [v, String(v)]) } }), run = i => Array.from({ length: 41 }, (_, j) => (x * j) / 40).map(q => [q, plankForces(q)[i]]); add(g.axes, curve(run(0), g.tf, P.accent, 6, k), curve(run(1), g.tf, P.main, 6, k, 'stroke-dasharray="' + 18 * k + ' ' + 10 * k + '"'), dot(g.tf([x, A]), P.accent, k, 13), dot(g.tf([x, B]), P.main, k, 13)); faded(e, seg(s, 3.4, 3.8), () => { say(e, g.tf([0.15, 0])[0] / k, g.tf([0, 890])[1] / k, T.left, 32, P.accent, 'start'); say(e, g.tf([0.15, 0])[0] / k, g.tf([0, 30])[1] / k, T.right, 32, P.main, 'start'); }); faded(e, seg(s, 5.2, 5.6), () => say(e, 1480, 905, T.sum + ' ' + fmt(A + B, 0) + ' N', 38, P.ink)); faded(e, seg(s, 11.2, 11.6), () => { add(dotted([g.tf([LIM, 0]), g.tf([LIM, 1000])], P.ink, k, 4)); say(e, 1480, 955, T.lifts, 34, P.accent); }); return { x, A, B, LIM, sum: A + B };
}
