// On the grid the rotor hangs as if on a spring: more push, larger angle, more power.
import { hand, spring } from '../../../engine/grid.mjs';
import { curve, plot } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { path, body } from '../../../engine/orbits.mjs';
import { seg } from '../../../engine/core.mjs';
import { angle, push } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 2.3, 5, 7.6, 10];
// The picture on the left and the power curve on the right; also used by limit.mjs.
export function machine(e, d, pm, gone = false) {
  const { P, k, T, add, fmt, dark } = e, C = [500, 560], R = 265, up = Math.PI / 2, a = up + d, tip = q => [C[0] + R * Math.cos(q), C[1] - R * Math.sin(q)];
  add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + R * Math.cos((j * Math.PI) / 36), C[1] + R * Math.sin((j * Math.PI) / 36)]), { k, width: 3, op: 0.4 })); if (!gone && d < 2.6) add(spring(P, tip(up), tip(a), { k, color: P.main }));
  add(hand(P, { x: C[0], y: C[1], r: R, angle: up, k, color: P.accent, o: e.o, width: 10 }), hand(P, { x: C[0], y: C[1], r: R, angle: a, k, color: dark(P.extra), o: e.o, width: 10 }), body(P, { x: C[0], y: C[1], r: 16, k, color: P.ink })); const arc = Array.from({ length: 25 }, (_, i) => up + (Math.min(d, 6) * i) / 24); add(path(P, arc.map(q => [C[0] + 90 * Math.cos(q), C[1] - 90 * Math.sin(q)]), { k, width: 4 })); say(e, C[0] + 4, C[1] - R - 20, T.gridShort, 32, P.accent, 'start'); const t = tip(a); say(e, C[0] + (R + 26) * Math.cos(a), C[1] - (R + 26) * Math.sin(a) + 10, T.genShort, 32, dark(P.extra), Math.cos(a) < -0.05 ? 'end' : 'middle'); say(e, 500, 925, T.angleIs + ' ' + fmt((d * 180) / Math.PI, 0) + '°', 36, P.ink); say(e, 500, 965, T.along, 26, P.ink);
}
export function power(e, d, pm, gone = false) {
  const { o, P, k, T, add, dark } = e, g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 180], ylim: [0, 1.15], xlabel: T.angleX, ylabel: T.powerY, k, ticks: { x: [0, 45, 90, 135, 180].map(u => [u, String(u)]), y: [[0.5, e.fmt(0.5, 1)], [1, '1']] } }), x = (d * 180) / Math.PI;
  add(g.axes, curve(Array.from({ length: 91 }, (_, i) => [2 * i, Math.sin((i * Math.PI) / 90)]), g.tf, P.accent, 5, k), curve([[0, pm], [180, pm]], g.tf, dark(P.extra), 4, k, 'stroke-dasharray="' + 14 * k + ' ' + 9 * k + '"')); say(e, 1470, 895, T.push, 28, dark(P.extra)); if (!gone) add(dot(g.tf([Math.min(180, x), Math.max(0, Math.sin(d))]), P.main, k, 15)); return g;
}
export function draw(e) {
  const { P, k, T, s, add, fmt } = e, t = Math.max(0, s), d = angle().at(t).d, pm = push(t); machine(e, d, pm); power(e, d, pm); faded(e, seg(s, 8.4, 9), () => say(e, 1470, 700, 'P = P₀ sin δ', 46, P.main)); return { d: (d * 180) / Math.PI, pm, p: Math.sin(d) };
}
