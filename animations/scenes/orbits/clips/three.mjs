// A third body: Jupiter bends the path of an asteroid, and a tiny change in the start changes everything.
import { body, path, formula } from '../../../engine/orbits.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { jupiter, rock } from '../setup.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 3.96, 7, 10.2]; const RATE = 2.4, SC = 47;   // years shown in one second, px per AU

export function draw(e) {
  const { o, P, k, T, s, add, dark } = e, C = [500, 580], t = Math.max(0, Math.min(24, s * RATE)), pt = x => [C[0] + x[0] * SC, C[1] - x[1] * SC], trail = (q, a) => { const n = Math.max(1, Math.ceil((t - a) * 25)); return Array.from({ length: n + 1 }, (_, i) => pt(q.at(a + ((t - a) * i) / n).x)); }, R = q => Math.hypot(...q.x), twin = s > 6.2;
  add(path(P, Array.from({ length: 91 }, (_, i) => pt(rock('alone').at((i * 6.8306) / 90).x)), { k, width: 3, dash: '4 12', op: 0.6 }), path(P, Array.from({ length: 73 }, (_, j) => [C[0] + 5.203 * SC * Math.cos(j * Math.PI / 36), C[1] + 5.203 * SC * Math.sin(j * Math.PI / 36)]), { k, color: dark(P.extra), width: 2.5, op: 0.5 }), body(P, { x: C[0], y: C[1], r: 18, k, color: P.extra }));
  if (twin) add(path(P, trail(rock('twin'), Math.max(0, t - 7)), { k, color: P.accent, width: 4, dash: '14 9' })); add(path(P, trail(rock('real'), Math.max(0, t - 7)), { k, color: P.main, width: 5 })); const j = pt(jupiter(t)); add(body(P, { x: j[0], y: j[1], r: 17, k, color: P.extra })); say(e, j[0], j[1] + (j[0] < 300 && j[1] < 600 ? -44 : -32), T.planets.jupiter, 26, dark(P.extra)); for (const [kind, c] of twin ? [['twin', P.accent], ['real', P.main]] : [['real', P.main]]) { const p = pt(rock(kind).at(t).x); add(body(P, { x: p[0], y: p[1], r: 10, k, color: c })); }
  if (s > 1) { const x0 = rock('real').at(t).x, z = jupiter(t), p = pt(x0), arrow = (to, L, c) => { const dx = to[0] - x0[0], dy = to[1] - x0[1], d = Math.hypot(dx, dy); add(vector(p[0] * k, p[1] * k, (p[0] + (dx / d) * L) * k, (p[1] - (dy / d) * L) * k, { color: c, k, width: 7, o })); }; if (s < 6.2) { arrow([0, 0], 90, dark(P.extra)); arrow(z, 60, P.accent); } }
  faded(e, seg(s, 0.8, 1.4), () => { formula(e, 1150, 262, [['a'], ' = −GM ', ['r'], ' / r³ − Gm ', ['d'], ' / d³'], 44, P.main); say(e, 1310, 305, T.pullSun, 24, dark(P.extra)); say(e, 1570, 305, T.pullJup, 24, P.accent); });
  const g = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 370 * k, xlim: [0, 24], ylim: [0, 7], xlabel: T.years, ylabel: T.fromSun, k, ticks: { x: [0, 6, 12, 18, 24].map(v => [v, String(v)]), y: [2, 4, 6].map(v => [v, String(v)]) } }), row = q => Array.from({ length: Math.ceil(t * 10) + 1 }, (_, i) => Math.min(t, i / 10)).map(u => [u, R(q.at(u))]); add(g.axes); if (t > 0) { add(curve(row(rock('alone')), g.tf, P.ink, 3, k, 'stroke-opacity=".55" stroke-dasharray="' + 4 * k + ' ' + 9 * k + '"')); if (twin) add(curve(row(rock('twin')), g.tf, P.accent, 4, k, 'stroke-dasharray="' + 14 * k + ' ' + 8 * k + '"')); add(curve(row(rock('real')), g.tf, P.main, 5, k)); } add(dot(g.tf([t, R(rock('real').at(t))]), P.main, k));
  if (twin) say(e, 1180, 925, T.twin, 32, P.accent, 'start'); say(e, 500, 925, T.dottedAlone, 30, P.ink); const a = rock('real').at(t).x, b = rock('twin').at(t).x, z = jupiter(t); return { t, apart: Math.hypot(a[0] - b[0], a[1] - b[1]), toJupiter: Math.hypot(a[0] - z[0], a[1] - z[1]) };
}
