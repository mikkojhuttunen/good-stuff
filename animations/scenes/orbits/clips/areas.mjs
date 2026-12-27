// Kepler's first and second law: an ellipse with the Sun in one focus, and equal areas in equal times.
import { body, path, sector } from '../../../engine/orbits.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say } from '../../../engine/pair.mjs';
import { comet, speed, swept, COMET, ellipse, SUN } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 1.02, 4, 8, 9.2]; const SC = 82, C = [765, 580];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, Math.min(8, s)), pt = x => [C[0] + x[0] * SC, C[1] - x[1] * SC], q = comet(), arc = (a, b) => Array.from({ length: 41 }, (_, j) => q.at(a + ((b - a) * j) / 40).x), n = Math.min(8, Math.ceil(t)); add(path(P, Array.from({ length: 161 }, (_, j) => pt(ellipse(SUN, 4, 0.6, j / 20))), { k, width: 3, dash: '4 12', op: 0.6 })); const A = [];
  for (let i = 0; i < n; i++) { const p = arc(i, Math.min(t, i + 1)); A.push(swept(p)); add(sector(P, C, p.map(pt), { k, color: i % 2 ? P.accent : P.extra, op: t < 8 || s < 8.6 ? 0.32 : i === 0 || i === 4 ? 0.75 : 0.12 })); } add(body(P, { x: C[0], y: C[1], r: 24, k, color: P.extra })); say(e, C[0] + 8, C[1] + 62, T.sun, 28, dark(P.extra)); const now = q.at(t), p = pt(now.x), v = speed(now); add(body(P, { x: p[0], y: p[1], r: 13, k, color: P.main }));
  if (t >= 1) for (const i of [0, 4]) if (t >= i + 1) { const m = pt(q.at(i + 0.5).x); say(e, i ? m[0] + 100 : m[0] + 52, i ? m[1] + 12 : m[1] - 36, i ? fmt(A[i], 1) : fmt(A[i], 1), 32, P.ink); }
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 8], ylim: [0, 33], xlabel: T.years, ylabel: T.speedKm, k, ticks: { x: [0, 2, 4, 6, 8].map(u => [u, String(u)]), y: [10, 20, 30].map(u => [u, String(u)]) } }); add(g.axes); if (t > 0) add(curve(Array.from({ length: 101 }, (_, i) => (t * i) / 100).map(u => [u, speed(q.at(u))]), g.tf, P.main, 6, k)); add(dot(g.tf([t, v]), P.main, k)); say(e, 520, 925, T.areaUnit, 30, P.ink); return { t, v, areas: A, near: speed(q.at(0)), far: speed(q.at(4)) };
}
