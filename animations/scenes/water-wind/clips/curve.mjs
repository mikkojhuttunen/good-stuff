// One turbine of Piiparinmäki in a rising wind: nothing, more and more, full power, stop.
import { turbine as draw3 } from '../../../engine/grid.mjs';
import { say } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot } from '../../../engine/board.mjs';
import { path } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { V150, wind, turbine } from '../../../engine/physics/turbines.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0.8, 2.8, 5, 7.4, 10]; const V = [[0, 0], [0.8, 2], [2.8, 7], [4.6, 13], [5.4, 13], [8.2, 24], [9, 27], [11, 27]];
export const speed = s => { for (let i = 1; i < V.length; i++) if (s <= V[i][0]) return V[i - 1][1] + ((V[i][1] - V[i - 1][1]) * (s - V[i - 1][0])) / (V[i][0] - V[i - 1][0]); return 27; };
const turned = s => { let a = 0; for (let t = 0; t < s; t += 0.02) { const v = speed(t); a += (v < 3 || v > 25 ? 0 : (2 * Math.PI * 10 * Math.min(1, v / 10)) / 60) * 0.02; } return a; };

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, v = speed(Math.max(0, s)), now = turbine(v) / 1e6, p = q => turbine(q) / 1e6; for (let i = 0; i < 6; i++) { const y = 330 + 78 * i, L = 14 + 9 * v; if (v > 1) add(vector(130 * k, y * k, (150 + L) * k, y * k, { color: P.accent, k, width: 4 + v / 6, o })); }
  add(path(P, [[110, 860], [960, 860]], { k, width: 4 }), draw3(P, { x: 640, y: 860, h: 400, k, angle: -turned(Math.max(0, s)) + 0.5, color: now > 0 ? P.accent : P.ground })); say(e, 230, 850, fmt(v, 0) + ' m/s', 46, P.accent); say(e, 500, 925, now === 0 ? (v < 3 ? T.still : T.stopped) : now >= 5.6 ? T.full : T.partly, 32, now === 0 ? P.main : P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 440 * k, xlim: [0, 28], ylim: [0, 7.5], xlabel: T.windX, ylabel: T.powerMW, k, ticks: { x: [0, 3, 11, 25].map(q => [q, String(q)]), y: [2, 4, 5.6].map(q => [q, fmt(q, q === 5.6 ? 1 : 0)]) } }), pts = []; for (let q = 0; q <= Math.min(v, 27); q += 0.05) pts.push([q, p(q)]); add(g.axes); const w = []; for (let q = 0; q < 8.75; q += 0.1) w.push([q, wind(q, V150.A) / 1e6]); add(curve(w, g.tf, P.ink, 3, k, 'stroke-dasharray="' + 4 * k + ' ' + 9 * k + '"')); say(e, 1385, 372, T.inWind, 26, P.ink, 'start'); if (pts.length > 1) add(curve(pts, g.tf, P.main, 6, k)); add(dot(g.tf([v, now]), P.main, k, 13)); say(e, 1460, 925, fmt(now, now === 0 ? 0 : 1) + ' MW', 46, P.main); return { v, now };
}
