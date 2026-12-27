// Electric and magnetic force against each other: only one speed goes straight.
import { page } from '../../../engine/magnets.mjs';
import { plate, charge } from '../../../engine/charges.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1 } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { PATHS, SPEEDS, LONG, HALF, E0, B, DT, WALL } from '../setup.mjs';

export const spec = { dur: 12, t0: 0.5, slow: 1 };
export const keys = [0, 1.9, 5.2, 8.5, 10.8]; const START = [1, 4, 7], ORDER = [1, 2, 0], PX = 3600, X0 = 130, Y = 560, RATE = 1e-7;   // seconds of flight shown in one second

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, col = [P.accent, P.main, dark(P.extra)], xy = p => [(X0 + p[0] * PX) * k, (Y - p[1] * PX) * k], pts = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) pts.push([(X0 + 50 + x * 104) * k, (Y - 95 + y * 95) * k]);
  add(page(P, o, { pts, k, dir: -1, r: 12 }), plate(P, o, { x: (X0 + (LONG * PX) / 2) * k, y: (Y - HALF * PX - 13) * k, k, length: LONG * PX, vertical: false, sign: 1, marks: 9 }), plate(P, o, { x: (X0 + (LONG * PX) / 2) * k, y: (Y + HALF * PX + 13) * k, k, length: LONG * PX, vertical: false, sign: -1, marks: 9 }));
  const w = X0 + (WALL + 0.004) * PX; for (const [a, b] of [[Y - 190, Y - 22], [Y + 22, Y + 190]]) add('<path d="M' + r1(w * k) + ' ' + r1(a * k) + 'V' + r1(b * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(14 * k) + '"/>');
  let now = null; ORDER.forEach((i, j) => { const t = (s - START[j]) * RATE; if (t < 0) return; const path = PATHS[i], n = Math.min(Math.floor(t / DT), path.length - 1), last = path[Math.max(0, n)], p = xy(last), moving = j === START.filter(q => s >= q).length - 1; if (n > 0) add('<path d="M' + path.slice(0, n + 1).map(q => xy(q).map(r1).join(' ')).join('L') + '" fill="none" stroke="' + col[i] + '" stroke-width="' + r1(5 * k) + '" stroke-opacity="' + (moving ? 1 : 0.55) + '"/>');
    if (moving) { now = i; const m = SPEEDS[i] / 1e6; if (last[0] < LONG) add(vector(p[0], p[1], p[0], p[1] + 85 * k, { color: P.ink, k, width: 7, o }), vector(p[0], p[1], p[0], p[1] - 85 * m * k, { color: P.extra, k, width: 7, o })); } add(charge(P, o, { x: p[0], y: p[1], k, sign: 1, r: 18 })); });
  say(e, 490, 300, 'E = 100 kV/m', 34, P.ink); say(e, 490, 830, 'B = 0' + (o.lang === 'fi' ? ',' : '.') + '1 T, ' + T.into, 34, P.ink); const X = 1130; say(e, X, 350, T.electric, 34, P.ink, 'start'); say(e, X, 400, 'F = qE', 44, P.ink, 'start'); say(e, X, 480, T.magnetic, 34, dark(P.extra), 'start'); say(e, X, 530, 'F = qvB', 44, dark(P.extra), 'start');
  if (s > 0.9) ORDER.forEach((i, j) => { if (s >= START[j]) say(e, X, 640 + 60 * j, fmt(SPEEDS[i] / 1000, 0) + ' km/s: ' + T.fate[i], 38, col[i], 'start'); }); if (s > 10) say(e, X, 850, 'v = E/B = 1000 km/s', 50, P.main, 'start');
  return { now, v: E0 / B, ends: PATHS.map(p => p.at(-1)[1] * 100), reach: PATHS.map(p => p.at(-1)[0] * 100) };
}
