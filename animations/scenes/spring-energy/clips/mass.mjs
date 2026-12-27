// What does change the period: the mass and the spring.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { cart } from '../../../engine/oscillators.mjs';
import { state, period } from '../../../engine/physics/oscillation.mjs';
import { seg } from '../../../engine/core.mjs';
import { ROWS } from '../setup.mjs';

export const spec = { dur: 9.4, t0: 1.4, slow: 0.4 };
export const keys = [-0.2, period(ROWS[0]), period(ROWS[1]), 2.4, 2.95]; const X0 = 470, PX = 1200;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, s), rounds = [], C = [P.accent, P.main, dark(P.extra)];
  ROWS.forEach((q, i) => { const track = [440, 650, 840][i], big = q.m > 1, per = period(q), n = Math.floor(t / per + 1e-6), c = C[i]; rounds.push(n); add(cart(P, { wall: 150, x: X0 + state(q, t).x * PX, track, k, end: 660, w: big ? 190 : 120, h: big ? 112 : 66, stiff: q.k > 50, color: i === 2 ? P.extra : c })); say(e, 700, track - 62, fmt(q.m, 1) + ' kg, ' + q.k + ' N/m', 32, c, 'start'); say(e, 700, track - 12, T.rounds + ' ' + n, 32, P.ink, 'start'); });
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 420 * k, xlim: [0, 2.4], ylim: [0, 2.4], xlabel: T.massKg, ylabel: T.periodS, k, ticks: { x: [0, 0.5, 1, 1.5, 2].map(v => [v, v % 1 ? fmt(v, 1) : String(v)]), y: [0, 0.5, 1, 1.5, 2].map(v => [v, v % 1 ? fmt(v, 1) : String(v)]) } }), f = stiff => Array.from({ length: 81 }, (_, i) => 2.3 * (i / 80) ** 2).map(m => [m, period({ m, k: stiff })]); add(g.axes);
  faded(e, seg(s, 2.05, 2.25), () => { add(curve(f(20), g.tf, P.ink, 5, k), curve(f(80), g.tf, P.ink, 5, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); say(e, 1545, 400, '20 N/m', 30, P.ink, 'end'); say(e, 1740, 660, '80 N/m', 30, P.ink, 'end'); });
  ROWS.forEach((q, i) => { const T0 = period(q); if (t >= T0 - 1e-9) { const p = g.tf([q.m, T0]); add(dot(p, C[i], k, 15)); say(e, p[0] / k + (i === 1 ? 0 : 62), p[1] / k + (i === 1 ? 48 : 36), fmt(T0, 2) + ' s', 32, C[i]); } });
  faded(e, seg(s, 2.6, 2.8), () => { say(e, 1460, 905, 'T = 2π √(m/k)', 50, P.main); say(e, 1460, 957, T.noSwing, 30, P.ink); }); return { T: ROWS.map(period), rounds };
}
