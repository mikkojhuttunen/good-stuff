// Twice the swing: does a round take longer?
import { say, faded, trace, rich } from '../../../engine/pair.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { cart } from '../../../engine/oscillators.mjs';
import { state } from '../../../engine/physics/oscillation.mjs';
import { seg } from '../../../engine/core.mjs';
import { Q, HALF, T1 } from '../setup.mjs';

export const spec = { dur: 8, t0: 1.4, slow: 0.4 };
export const keys = [-0.2, T1 / 4, T1 / 2, T1, 2.35]; const X0 = 560, PX = 1700;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, s), a = state(HALF, t), b = state(Q, t);
  for (const [m, track, c, n] of [[a, 470, P.accent, '5 cm'], [b, 760, P.main, '10 cm']]) { add(cart(P, { wall: 150, x: X0 + m.x * PX, track, k, color: c }), dotted([[X0 * k, (track - 130) * k], [X0 * k, (track + 25) * k]], P.ink, k, 3)); say(e, 960, track + 48, T.pulled + ' ' + n, 32, c, 'end'); }
  const g = plot(P, o, { x: 1170 * k, y: 300 * k, w: 570 * k, h: 330 * k, xlim: [0, 2.6], ylim: [-0.12, 0.12], xlabel: T.time, ylabel: T.placeCm, k, ticks: { x: [0, 1, 2].map(v => [v, String(v)]), y: [-10, -5, 0, 5, 10].map(v => [v / 100, String(v).replace('-', '−')]) } }); add(g.axes, dotted([g.tf([0, 0]), g.tf([2.6, 0])], P.ink, k, 2)); trace(e, g.tf, q => state(HALF, q).x, Math.min(t, 2.6), P.accent, { width: 6, step: 0.01, extra: 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"' }); trace(e, g.tf, q => state(Q, q).x, Math.min(t, 2.6), P.main, { width: 6, step: 0.01 });
  faded(e, seg(s, T1 * 0.93, T1), () => { add(dotted([g.tf([T1, -0.12]), g.tf([T1, 0.12])], P.ink, k, 4)); say(e, 1600, 290, T.both + ' ' + fmt(T1, 2) + ' s', 32, P.ink); });
  faded(e, seg(s, 1.5, 1.7), () => { const row = (y, n, u, v) => { say(e, 1170, y, n, 31, P.ink, 'start'); say(e, 1560, y, u, 33, P.accent, 'end'); say(e, 1760, y, v, 33, P.main, 'end'); }, v = q => fmt(q.A * Math.sqrt(q.k / q.m), 2) + ' m/s'; row(790, T.swing, '5 cm', '10 cm'); row(845, T.top, v(HALF), v(Q)); row(900, T.energy, fmt(a.E, 3) + ' J', fmt(b.E, 3) + ' J'); }); return { a: a.x, b: b.x, ratio: b.E / a.E, T: T1 };
}
