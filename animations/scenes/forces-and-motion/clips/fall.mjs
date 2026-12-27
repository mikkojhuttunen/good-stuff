// Beyond the core course: air drag grows until it balances the weight. Then the speed stays constant although forces act.
import { plot, curve } from '../../../engine/plot.mjs';
import { ball, ballDefs } from '../../../engine/atoms.mjs';
import { guide } from '../../../engine/vectors.mjs';
import { glowDot, seg } from '../../../engine/core.mjs';
import { fall, limit, JUMP, G } from '../../../engine/physics/forces.mjs';
import { say, faded, arrow, choices, clock, DASH } from '../draw.mjs';
export const spec = { dur: 24, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.4, 11, 17, 20.6]; const X = 380, Y = 560, U = 6, END = 20;
export function draw(e) {
  const { o, P, st, k, T, s, add, fmt, dark } = e, t = clock(s, [[4.4, 6, 0, 1], [7.4, 10.4, 1, 4], [12, 16.4, 4, END]]), { v, x } = fall(t), w = JUMP.m * G, drag = JUMP.k * v * v, h = 0.22; add(ballDefs([P.accent])); for (let i = 0; i < 7; i++) { const y = 300 + ((((i * 100 - x * U) % 700) + 700) % 700); if (y < 905) add(guide(130 * k, y * k, 300 * k, y * k, { color: P.ink, k: k * 1.6, op: 0.5 })); } add(ball(X * k, Y * k, 46 * k, P.accent)); say(e, 120, 262, T.jumper, 34, P.ink, 'start');
  faded(e, seg(s, 4.2, 4.7), () => { arrow(e, X, Y + 52, X, Y + 52 + w * h, dark(P.extra), 12); say(e, X + 30, Y + 190, T.weight + ' ' + fmt(w, 0) + ' N', 32, dark(P.extra), 'start'); if (drag > 20) arrow(e, X, Y - 52, X, Y - 52 - drag * h, P.main, 12); say(e, X + 30, Y - 90, T.drag + ' ' + fmt(drag, 0) + ' N', 32, P.main, 'start'); });
  choices(e, seg(s, 0.6, 1.1) * (1 - seg(s, 3.8, 4.2)), T.answers.fall, 760, 480); faded(e, seg(s, 4.2, 4.7), () => { const g = plot(P, o, { x: 800 * k, y: 330 * k, w: 540 * k, h: 380 * k, xlim: [0, 21], ylim: [0, 75], xlabel: T.time, ylabel: T.speed, k, ticks: { x: [0, 5, 10, 15, 20].map(q => [q, String(q)]), y: [0, 20, 40, 56].map(q => [q, String(q)]) } }), run = Array.from({ length: 121 }, (_, i) => (t * i) / 120).map(u => [u, fall(u).v]); add(g.axes, guide(...g.tf([0, limit()]), ...g.tf([21, limit()]), { color: P.ink, k: k * 1.6, op: 0.5 }), curve([[0, 0], [Math.min(t, 7.4), G * Math.min(t, 7.4)]], g.tf, P.ink, 4, k, DASH(k)), curve(run, g.tf, P.accent, 7, k), glowDot(st, P, ...g.tf([t, v]), 13 * k, P.extra)); faded(e, seg(s, 12.6, 13.2), () => say(e, g.tf([8, 0])[0] / k, g.tf([0, 68])[1] / k, T.noAir, 28, P.ink, 'start')); }); faded(e, seg(s, 5, 5.5), () => say(e, 1070, 850, fmt(t, 0) + ' s: ' + fmt(v, 0) + ' m/s = ' + fmt(v * 3.6, 0) + ' km/h', 40, P.accent)); faded(e, seg(s, 18.6, 19.2), () => say(e, 1070, 920, T.eq, 36, P.main)); return { t, v, drag, w, limit: limit() };
}
