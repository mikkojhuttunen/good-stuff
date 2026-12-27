// The planets: the farther the slower, because nearly all the mass is in the middle.
import { body, path } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { PLANETS, SUN, KMS, circular } from '../../../engine/physics/orbits.mjs';

export const spec = { dur: 10, t0: 0.5, slow: 1 };
export const keys = [0, 2, 4.4, 7, 9]; const RATE = 0.25, SCALE = 172, v = r => circular(SUN, r) * KMS;   // years shown in one second, px per AU

export function draw(e) {
  const { o, P, k, T, s, add, dark } = e, C = [500, 575], t = Math.max(0, s) * RATE, col = [P.ink, dark(P.extra), P.accent, P.main], ring = r => Array.from({ length: 73 }, (_, j) => [C[0] + r * Math.cos(j * Math.PI / 36), C[1] + r * Math.sin(j * Math.PI / 36)]); add(body(P, { x: C[0], y: C[1], r: 24, k, color: P.extra }));
  PLANETS.slice(0, 4).forEach((q, i) => { const r = q.a * SCALE, a = (2 * Math.PI * t) / q.T + [0.4, 1.2, 0, 4][i], x = C[0] + r * Math.cos(a), y = C[1] - r * Math.sin(a), L = v(q.a) * 2.3; add(path(P, ring(r), { k, width: 2.5, op: 0.4 }), vector(x * k, y * k, (x - L * Math.sin(a)) * k, (y - L * Math.cos(a)) * k, { color: col[i], k, width: 6, o }), body(P, { x, y, r: [9, 13, 13, 11][i], k, color: col[i] })); });
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [0, 32], ylim: [0, 55], xlabel: T.au, ylabel: T.speed, k, ticks: { x: [0, 10, 20, 30].map(u => [u, String(u)]), y: [10, 30, 50].map(u => [u, String(u)]) } }); add(g.axes); const to = 0.36 + 31 * seg(s, 4.8, 6.4); if (s > 4.8) add(curve(Array.from({ length: 121 }, (_, i) => 0.36 + (to - 0.36) * (i / 120) ** 2).map(r => [r, v(r)]), g.tf, P.main, 5, k));
  PLANETS.forEach((q, i) => { if (s > 0.6 + 0.4 * i) { const p = g.tf([q.a, v(q.a)]); add(dot(p, i < 4 ? col[i] : P.ink, k, 11)); if ([0, 2, 4, 7].includes(i)) say(e, p[0] / k + (i === 7 ? 10 : 20), p[1] / k - (i === 7 ? 24 : 8), T.planets[i], 28, i < 4 ? col[i] : P.ink, i === 7 ? 'end' : 'start'); } });
  faded(e, seg(s, 7.4, 8), () => say(e, 1740, 420, 'v = √(GM/r)', 50, P.main, 'end')); say(e, 500, 925, T.arrows, 30, P.ink); return { v: PLANETS.map(q => v(q.a)) };
}
