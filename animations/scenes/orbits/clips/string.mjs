// A ball on a string: the velocity turns, the acceleration points to the centre. Cut the string and the ball goes straight on.
import { body, path, formula } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.5, 3, 6, 8.8]; const R = 0.8, V = [2, 4], PX = 250, SLOW = 4, FAST = 4, CUT = 8.2, w = v => v / R / SLOW;   // metres, m/s, px per m, shown four times slower

const turned = s => w(V[0]) * Math.min(s, FAST) + w(V[1]) * Math.max(0, Math.min(s, CUT) - FAST);
export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, u = Math.max(0, s), v = u < FAST ? V[0] : V[1], g = turned(u) - turned(CUT) - Math.PI / 2 + 0.15, C = [500, 600], r = R * PX, tan = [-Math.sin(g), Math.cos(g)], q = [Math.cos(g), Math.sin(g)], d = Math.max(0, u - CUT) * (v / SLOW) * PX, x = [C[0] + r * q[0] + d * tan[0], C[1] - r * q[1] - d * tan[1]], a = (v * v) / R;
  add(path(P, Array.from({ length: 73 }, (_, i) => [C[0] + r * Math.cos(i * Math.PI / 36), C[1] + r * Math.sin(i * Math.PI / 36)]), { k, color: P.ink, width: 3, dash: '4 12', op: 0.6 })); if (u < CUT) add(path(P, [C, x], { k, width: 4 })); add(body(P, { x: C[0], y: C[1], r: 9, k, color: P.ink }));
  if (s > 0.8) { const L = v * 50; add(vector(x[0] * k, x[1] * k, (x[0] + tan[0] * L) * k, (x[1] - tan[1] * L) * k, { color: P.accent, k, width: 9, o })); say(e, x[0] + tan[0] * (L + 34), x[1] - tan[1] * (L + 34) + 12, 'v', 42, P.accent); } if (s > 2.2 && u < CUT) { const L = 60 + a * 5; add(vector(x[0] * k, x[1] * k, (x[0] - q[0] * L) * k, (x[1] + q[1] * L) * k, { color: P.main, k, width: 9, o })); say(e, x[0] - q[0] * L * 0.6 + tan[0] * -34, x[1] + q[1] * L * 0.6 + tan[1] * 34 + 12, 'a', 42, P.main); } add(body(P, { x: x[0], y: x[1], r: 24, k, color: P.extra }));
  if (o.key == null) say(e, 130, 290, T.slower, 28, P.ink, 'start'); const G = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 370 * k, xlim: [0, 5], ylim: [0, 30], xlabel: T.speedMs, ylabel: T.accel, k, ticks: { x: [0, 2, 4].map(n => [n, String(n)]), y: [5, 20].map(n => [n, String(n)]) } }); if (s > 2.2) { formula(e, 1180, 300, ['a = v² / r'], 50, P.main); add(G.axes, curve(Array.from({ length: 41 }, (_, i) => [i / 8, (i / 8) ** 2 / R]).filter(p => p[1] <= 30), G.tf, P.main, 5, k), dotted([G.tf([0, a]), G.tf([v, a]), G.tf([v, 0])], P.ink, k, 3), dot(G.tf([v, a]), P.main, k, 14)); } return { v, a, cut: u >= CUT, dist: d };
}
