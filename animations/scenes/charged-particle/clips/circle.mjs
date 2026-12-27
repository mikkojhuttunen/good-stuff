// The force is always sideways (arrow length in proportion to vB): a circle. Twice the speed, twice the circle, the same time.
import { page } from '../../../engine/magnets.mjs';
import { charge } from '../../../engine/charges.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1 } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { turn, V, B, G } from '../setup.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2, 3.8, 6.55, 9]; const PX = 1200, X = 520, Y = 880, TS = 3;   // px per metre, start point, seconds shown for one turn in 0.1 T

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, second = s > 5, b = second ? 2 * B : B, ph = (second ? clamp((s - 5.2) / (TS / 2), 0, 1) : clamp((s - 0.8) / TS, 0, 1)) * 2 * Math.PI, pts = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) pts.push([(130 + x * 98) * k, (330 + y * 98) * k]);
  add(page(P, o, { pts, k, dir: second ? -1 : -1, r: 12 })); if (second) add(page(P, o, { pts: pts.map(p => [p[0] + 49 * k, p[1] + 49 * k]).filter(p => p[0] < 930 * k && p[1] < 860 * k), k, dir: -1, r: 12 }));
  const one = (v, col, name) => { const R = turn(v, b).r * PX, at = a => [(X + R * Math.sin(a)) * k, (Y - R + R * Math.cos(a)) * k], p = at(ph), n = Math.max(1, Math.ceil(ph * 20)); if (ph > 0) add('<path d="M' + Array.from({ length: n + 1 }, (_, i) => at((ph * i) / n).map(r1).join(' ')).join('L') + '" fill="none" stroke="' + col + '" stroke-width="' + r1(6 * k) + '" stroke-linecap="round"/>'); const L = v === V ? 70 : 140, F = 32 * (v / V) * (b / B), q = ph; add(vector(p[0], p[1], p[0] + L * Math.cos(q) * k, p[1] - L * Math.sin(q) * k, { color: col, k, width: 8, o }), vector(p[0] - 20 * Math.sin(q) * k, p[1] - 20 * Math.cos(q) * k, p[0] - (20 + F) * Math.sin(q) * k, p[1] - (20 + F) * Math.cos(q) * k, { color: P.extra, k, width: 8, o }), charge(P, o, { x: p[0], y: p[1], k, sign: 1, r: 20 })); return name; };
  one(2 * V, P.accent); one(V, P.main); const X2 = 1130, row = (y, v, col, name) => { const g = turn(v, b); say(e, X2, y, name, 36, col, 'start'); say(e, X2, y + 56, 'r = ' + fmt(g.r * 100, 0) + ' cm', 50, col, 'start'); say(e, X2 + 330, y + 56, 'T = ' + fmt(g.T * 1e6, 2) + ' µs', 50, P.ink, 'start'); };
  say(e, X2, 330, 'B = ' + fmt(b, 1) + ' T, ' + T.into, 36, P.ink, 'start'); if (s > 0.5) { row(450, V, P.main, 'v = 1000 km/s'); row(620, 2 * V, P.accent, 'v = 2000 km/s'); } if (s > 3.5) { say(e, X2, 790, 'r = mv/(qB)', 46, P.ink, 'start'); say(e, X2, 860, 'T = 2πm/(qB)', 46, P.ink, 'start'); }
  return { r: turn(V, b).r, r2: turn(2 * V, b).r, T: turn(V, b).T, ph, g: G.T };
}
