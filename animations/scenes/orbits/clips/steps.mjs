// The equation of motion and how it is really solved: acceleration, new velocity, new place, again and again.
import { body, path, formula } from '../../../engine/orbits.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { year, miss, sunPull } from '../setup.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 1.9, 4.8, 7.2, 10.6]; const RUNS = [[12, 0.8, 6], [52, 6.2, 2.2], [365, 8.6, 1.8]];   // steps in a year, start, length on screen

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, C = [500, 585], SC = 205, pt = x => [C[0] + x[0] * SC, C[1] - x[1] * SC], i = s < RUNS[1][1] ? 0 : s < RUNS[2][1] ? 1 : 2, [n, a, L] = RUNS[i], q = year(n), col = [P.main, dark(P.extra), P.accent][i], m = s < a ? 0 : Math.min(n, i ? Math.floor((n * (s - a)) / L) : s < 2.4 ? 1 : 1 + Math.floor((11 * (s - 2.4)) / 3.2));
  add(path(P, Array.from({ length: 73 }, (_, j) => pt([Math.cos(j * Math.PI / 36), Math.sin(j * Math.PI / 36)])), { k, width: 3, dash: '4 12', op: 0.6 }), body(P, { x: C[0], y: C[1], r: 24, k, color: P.extra })); if (m > 0) add(path(P, q.list.slice(0, m + 1).map(b => pt(b.x)), { k, color: col, width: 5 })); if (i < 2) for (let j = 0; j <= m; j++) { const p = pt(q.list[j].x); add(body(P, { x: p[0], y: p[1], r: i ? 5 : 9, k, color: col })); }
  const b = q.list[Math.max(0, m - (i ? 0 : m === 1 && s < 2.4 ? 1 : 0))], p = pt(b.x); if (i === 0 && s < 5.6) { const f = sunPull(b.x), z = Math.hypot(...f); add(vector(p[0] * k, p[1] * k, (p[0] + (f[0] / z) * 95) * k, (p[1] - (f[1] / z) * 95) * k, { color: P.main, k, width: 8, o }), vector(p[0] * k, p[1] * k, (p[0] + b.v[0] * 20) * k, (p[1] - b.v[1] * 20) * k, { color: P.accent, k, width: 8, o })); if (s < 2.4) { say(e, p[0] - 60, p[1] + 50, 'a', 40, P.main); say(e, p[0] + 32, p[1] - 80, 'v', 40, P.accent); } } add(body(P, { x: pt(q.list[m].x)[0], y: pt(q.list[m].x)[1], r: 13, k, color: P.accent }));
  say(e, 1100, 300, T.law, 32, P.ink, 'start'); formula(e, 1100, 370, [['a'], ' = −GM ', ['r'], ' / r³'], 54, P.main); faded(e, seg(s, 0.8, 1.4), () => { say(e, 1100, 470, T.eachStep, 32, P.ink, 'start'); formula(e, 1100, 540, [['v'], ' ← ', ['v'], ' + ', ['a'], ' Δt'], 50, P.accent); formula(e, 1100, 615, [['r'], ' ← ', ['r'], ' + ', ['v'], ' Δt'], 50, P.accent); });
  RUNS.forEach(([N, st, len], j) => { if (s < st + (j ? 0 : 1.6)) return; const y = 725 + 62 * j, done = s >= (j ? st + len : 5.6); say(e, 1100, y, 'Δt = ' + T.steps[j], 36, [P.main, dark(P.extra), P.accent][j], 'start'); if (done) say(e, 1740, y, T.miss + ' ' + fmt(100 * miss(N), N > 100 ? 1 : 0) + ' %', 36, P.ink, 'end'); }); return { m, n, miss: RUNS.map(r => miss(r[0])) };
}
