// The general case: velocity at an angle to the field. The part along the field is not touched, so the circle is drawn out into a spiral.
import { charge } from '../../../engine/charges.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1 } from '../../../engine/core.mjs';
import { say } from '../../../engine/pair.mjs';
import { PITCH, V, spiral } from '../setup.mjs';

export const spec = { dur: 8.8, t0: 0.5, slow: 1 };
export const keys = [0, 1.65, 3.5, 5.9, 7.4]; const PX = 500, X0 = 250, ROW = [370, 600, 830], TS = 1.7, TURNS = 3;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark, clamp } = e, ph = clamp((s - 0.8) / TS, 0, TURNS) * 2 * Math.PI, col = [P.main, dark(P.extra), P.accent];
  PITCH.forEach((g, i) => {
    const y = ROW[i], see = ([x, u, z]) => [(X0 + (x - 1.05 * z) * PX) * k, (y + (-u + 0.3 * z) * PX) * k], at = a => see(spiral(g, a)), n = Math.max(1, Math.ceil(ph * 16)), p = at(ph), c = (g.a * Math.PI) / 180;
    for (const d of [-0.6, 0, 0.6]) add(vector(110 * k, (y + d * 90) * k, 1110 * k, (y + d * 90) * k, { color: P.accent, k, width: 2.5, op: 0.45, o })); if (ph > 0) for (let j = 0; j < n; j++) { const a0 = (ph * j) / n, a1 = (ph * (j + 1)) / n, front = spiral(g, (a0 + a1) / 2)[2] > 0; add('<path d="M' + at(a0).map(r1).join(' ') + 'L' + at(a1).map(r1).join(' ') + '" stroke="' + col[i] + '" stroke-width="' + r1((front ? 7 : 4) * k) + '" stroke-opacity="' + (front ? 1 : 0.55) + '" stroke-linecap="round"/>'); }
    if (s < 0.8) { const q = see([0.2 * Math.cos(c), g.r, -0.2 * Math.sin(c)]); add(vector(p[0], p[1], q[0], q[1], { color: P.ink, k, width: 7, o })); if (!i) say(e, q[0] / k + 16, q[1] / k + 4, 'v', 36, P.ink, 'start'); } add(charge(P, o, { x: p[0], y: p[1], k, sign: 1, r: 17 })); say(e, 110, y + 14, g.a + '°', 44, col[i], 'start'); say(e, 1180, y - 28, T.along + ' ' + fmt((V * Math.cos(c)) / 1000, 0) + ' km/s', 34, P.ink, 'start'); say(e, 1180, y + 20, 'r = ' + fmt(g.r * 100, 1) + ' cm', 38, col[i], 'start'); say(e, 1480, y + 20, T.perTurn + ' ' + fmt(g.step * 100, 0) + ' cm', 38, col[i], 'start');
  });
  say(e, 1180, 930, 'T = ' + fmt(PITCH[0].T * 1e6, 2) + ' µs ' + T.every, 36, P.ink, 'start'); say(e, 1060, 268, 'B', 38, P.accent); return { ph, r: PITCH.map(g => g.r * 100), step: PITCH.map(g => g.step * 100) };
}
