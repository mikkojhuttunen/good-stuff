// The weight draws its own graph: the dot is always at the height of the weight.
import { say, faded, trace } from '../../../engine/pair.mjs';
import { plot } from '../../../engine/plot.mjs';
import { dotted } from '../../../engine/board.mjs';
import { hang } from '../../../engine/oscillators.mjs';
import { state } from '../../../engine/physics/oscillation.mjs';
import { seg } from '../../../engine/core.mjs';
import { Q, T1 } from '../setup.mjs';

export const spec = { dur: 10.2, t0: 1.4, slow: 0.5 };
export const keys = [-0.2, T1 / 4, T1 / 2, T1, 3 * T1]; const MID = 640, PX = 1200;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, s), m = state(Q, t), y = MID - m.x * PX;
  add(hang(P, { x: 300, ceiling: 250, y, k }), dotted([[190 * k, MID * k], [430 * k, MID * k]], P.ink, k, 3)); say(e, 372, 850, T.rest, 28, P.ink); say(e, 372, 892, T.gravity, 28, P.ink);
  const g = plot(P, o, { x: 760 * k, y: (MID - 0.12 * PX) * k, w: 960 * k, h: 0.24 * PX * k, xlim: [0, 4], ylim: [-0.12, 0.12], xlabel: T.time, ylabel: T.height, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [-0.1, 0, 0.1].map(v => [v, String(Math.round(v * 100)).replace('-', '−')]) } }), p = g.tf([t, m.x]);
  add(g.axes, dotted([g.tf([0, 0]), g.tf([4, 0])], P.ink, k, 2), dotted([[365 * k, y * k], [p[0], p[1]]], P.main, k, 4)); trace(e, g.tf, q => state(Q, q).x, t, P.main, { width: 7, step: 0.01 });
  faded(e, seg(s, T1 * 0.93, T1), () => { const a = g.tf([0, 0.115]), b = g.tf([T1, 0.115]); add(dotted([a, b], P.accent, k, 5), dotted([b, g.tf([T1, 0])], P.accent, k, 3)); say(e, b[0] / k + 14, 484, 'T = ' + fmt(T1, 2) + ' s', 38, P.accent, 'start'); });
  faded(e, seg(s, 2.4, 2.7), () => { say(e, 1450, 350, 'y = A cos(2πt/T)', 48, P.main); say(e, 1450, 405, T.swing + ' A = 10 cm', 32, P.ink); }); return { x: m.x, v: m.v, T: T1 };
}
