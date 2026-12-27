// Kepler's third law: four times the distance, eight times the period.
import { body, path } from '../../../engine/orbits.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded, minus } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { PLANETS } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2, 4, 6, 8.6]; const RATE = 0.25, SC = 172, lg = Math.log10;   // years shown in one second, px per AU

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, C = [500, 575], t = Math.max(0, s) * RATE, col = [P.ink, dark(P.extra), P.accent, P.main]; add(body(P, { x: C[0], y: C[1], r: 24, k, color: P.extra }));
  PLANETS.slice(0, 4).forEach((q, i) => { const r = q.a * SC, g = (2 * Math.PI * t) / q.T + [0.4, 1.2, 0, 4][i], x = C[0] + r * Math.cos(g), y = C[1] - r * Math.sin(g); add(path(P, Array.from({ length: 73 }, (_, j) => [C[0] + r * Math.cos(j * Math.PI / 36), C[1] + r * Math.sin(j * Math.PI / 36)]), { k, color: P.ink, width: 2.5, op: 0.4 }), body(P, { x, y, r: [9, 13, 13, 11][i], k, color: col[i] })); say(e, x + (Math.cos(g) >= 0 ? 20 : -20), y - 16, T.planets[q.name], 26, col[i], Math.cos(g) >= 0 ? 'start' : 'end'); });
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [lg(0.3), lg(40)], ylim: [lg(0.2), lg(250)], xlabel: T.distance, ylabel: T.periodY, k, ticks: { x: [1, 4, 16].map(v => [lg(v), String(v)]), y: [1, 8, 64].map(v => [lg(v), String(v)]) } }), p = q => g.tf([lg(q.a), lg(q.T)]); add(g.axes); faded(e, seg(s, 4.6, 5.4), () => add(curve([[lg(0.3), 1.5 * lg(0.3)], [lg(38), 1.5 * lg(38)]], g.tf, P.main, 4, k)));
  PLANETS.forEach((q, i) => { if (s > 0.8 + 0.3 * i) { add(dot(p(q), i < 4 ? col[i] : P.ink, k, 12)); if (i === 4 || i === 7) { const [x, y] = p(q); say(e, x / k - 18, y / k - 14, T.planets[q.name], 26, P.ink, 'end'); } } }); if (s > 3.4) for (const [a, b] of [[1, 4], [4, 16]]) add(dotted([g.tf([lg(a), lg(a ** 1.5)]), g.tf([lg(b), lg(a ** 1.5)]), g.tf([lg(b), lg(b ** 1.5)])], P.accent, k, 4)); faded(e, seg(s, 2.6, 3.2), () => say(e, 1460, 925, T.logScale, 28, P.accent)); if (s > 6.8) say(e, 1735, 700, 'T² = a³', 50, P.main, 'end'); return { ratio: PLANETS.map(q => q.T / q.a ** 1.5) };
}
