// Newton's mountain: throw harder and harder, until the ball falls round the Earth.
import { earth, body, path } from '../../../engine/orbits.mjs';
import { say } from '../../../engine/pair.mjs';
import { EARTH, THROWS, shot } from '../setup.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 1.3, 2.8, 5, 9.4]; const START = [0.5, 1.7, 3, 6.5], RATE = 1800, SC = 170 / EARTH.r;   // seconds shown in one second, px per metre

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, C = [500, 535], pt = x => [C[0] + x[0] * SC, C[1] - x[1] * SC], ground = i => { const [x, y] = shot(i).at(shot(i).tEnd).x; return (EARTH.r * Math.atan2(x, y)) / 1000; }, col = [P.accent, P.ink, P.main, dark(P.extra)], top = pt([0, EARTH.r + 4e5]); let n = -1;
  THROWS.forEach((v, i) => { if (s < START[i]) return; n = i; const q = shot(i), t = Math.min(q.tEnd, (s - START[i]) * RATE), m = Math.max(1, Math.ceil(t / 60)); add(path(P, Array.from({ length: m + 1 }, (_, j) => pt(q.at((t * j) / m).x)), { k, color: col[i], width: 5, dash: i === 3 ? '18 10' : '' })); });
  add(earth(P, { x: C[0], y: C[1], r: 170, k, turn: 0 }), path(P, [[C[0] - 16, C[1] - 168], [top[0] - 3, top[1]], [top[0] + 3, top[1]], [C[0] + 16, C[1] - 168]], { k, width: 5 })); if (n < 0) add(body(P, { x: top[0], y: top[1], r: 9, k, color: P.accent })); else { const q = shot(n), t = Math.min(q.tEnd, (s - START[n]) * RATE), p = pt(q.at(t).x); add(body(P, { x: p[0], y: p[1], r: 11, k, color: col[n] })); }
  THROWS.slice(0, 2).forEach((v, i) => { const q = shot(i); if (s >= START[i] + q.tEnd / RATE) { const p = pt(q.at(q.tEnd).x), z = 13; add(path(P, [[p[0] - z, p[1] - z], [p[0] + z, p[1] + z]], { k, color: P.main, width: 7 }), path(P, [[p[0] - z, p[1] + z], [p[0] + z, p[1] - z]], { k, color: P.main, width: 7 })); } }); say(e, 1330, 330, T.throwAt, 34, P.ink, 'end'); THROWS.forEach((v, i) => { const y = 420 + 112 * i, on = s >= START[i]; say(e, 1330, y, fmt(v, 1) + ' km/s', 44, on ? col[i] : P.ink, 'end'); if (s >= START[i] + [0.6, 0.8, 1.8, 2.6][i]) say(e, 1380, y, T.ends[i], 36, P.ink, 'start'); }); return { n, ground: [ground(0), ground(1)], hits: THROWS.map((_, i) => shot(i).hit), round: shot(2).tEnd / 60, top: Math.max(...shot(3).list.map(q => Math.hypot(...q.x))) / 1000 - EARTH.r / 1000 };
}
