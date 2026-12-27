// The push ends. A smooth track and a rough one.
import { plot, curve } from '../../../engine/plot.mjs';
import { block, blockDefs } from '../../../engine/bodies.mjs';
import { glowDot, seg } from '../../../engine/core.mjs';
import { coast } from '../../../engine/physics/forces.mjs';
import { say, faded, arrow, lane, choices, clock, DASH } from '../draw.mjs';
export const spec = { dur: 24, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 12, 16.8, 20.6]; const U = 93, X0 = 280, MU = 0.2;
export function draw(e) {
  const { o, P, st, k, T, s, add, fmt } = e, t = clock(s, [[4.2, 5.8, 0, 1], [8.4, 11, 1, 2.53], [13, 14.8, 2.53, 4]]), A = coast(t), B = coast(t, { mu: MU }); add(blockDefs([P.accent, P.main])); lane(e, 370); lane(e, 570, { rough: true }); say(e, 120, 262, T.smooth, 34, P.accent, 'start'); say(e, 120, 462, T.rough, 34, P.main, 'start');
  [[A, 370, P.accent], [B, 561, P.main]].forEach(([q, y, c]) => { const x = X0 + q.x * U; add(block(x * k, (y - 2) * k, 72, c, { k })); if (q.v > 0.05) { arrow(e, x + 42, y - 40, x + 42 + q.v * 36, y - 40, P.accent); if (q.v > 1) say(e, x + 60 + q.v * 36, y - 30, 'v', 34, P.accent, 'start'); } if (q.pushing && t < 1.0001 && t > 0) { arrow(e, x - 130, y - 22, x - 42, y - 22, e.dark(P.extra), 11); say(e, x - 90, y - 48, T.push, 28, e.dark(P.extra)); } });
  choices(e, seg(s, 0.6, 1.1) * (1 - seg(s, 3.6, 4)), T.answers.push); faded(e, seg(s, 4, 4.5), () => { const g = plot(P, o, { x: 640 * k, y: 680 * k, w: 640 * k, h: 190 * k, xlim: [0, 4.2], ylim: [0, 3.6], xlabel: T.time, ylabel: T.speed, k, ticks: { x: [0, 1, 2, 3, 4].map(v => [v, String(v)]), y: [[0, '0'], [3, '3']] } }), run = mu => Array.from({ length: 121 }, (_, i) => (t * i) / 120).map(u => [u, coast(u, { mu }).v]); add(g.axes); if (t > 0) add(curve(run(MU), g.tf, P.main, 6, k, DASH(k)), curve(run(0), g.tf, P.accent, 6, k)); const p = g.tf([t, B.v]), q = g.tf([t, A.v]); add(glowDot(st, P, ...p, 11 * k, P.extra), glowDot(st, P, ...q, 11 * k, P.extra)); });
  faded(e, seg(s, 5.6, 6), () => { say(e, 120, 740, T.now, 32, P.ink, 'start'); say(e, 120, 796, T.smoothShort + ' ' + fmt(A.v, 1) + ' m/s', 36, P.accent, 'start'); say(e, 120, 848, T.roughShort + ' ' + fmt(B.v, 1) + ' m/s', 36, P.main, 'start'); }); return { t, a: A.v, b: B.v, xa: A.x, xb: B.x, stopped: B.stopped };
}
