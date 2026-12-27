// Backwards in time: when was everything together? The growth first slowed down, then speeded up.
import { field } from '../../../engine/cosmos.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg } from '../../../engine/core.mjs';
import { AGE, HUBBLE, scale, age, turn } from '../../../engine/physics/cosmos.mjs';

export const spec = { dur: 14, t0: 0.5, slow: 1 };
export const keys = [0.6, 3.4, 6.2, 9.4, 12.6]; const TURN = AGE - age(turn()), LINE = Array.from({ length: 161 }, (_, i) => { const t = -AGE + ((AGE + 9) * i) / 160; return [t, scale(AGE + t)]; });

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, line = s < 3.8, t = line ? -HUBBLE * seg(s, 1.2, 3) : s < 5.2 ? -AGE : s < 9 ? -AGE + AGE * seg(s, 5.2, 8.4) : s < 10 ? 0 : 9 * seg(s, 10, 12), a = line ? 1 + t / HUBBLE : scale(AGE + t); add('<rect x="' + 130 * k + '" y="' + 300 * k + '" width="' + 860 * k + '" height="' + 530 * k + '" rx="' + 20 * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>'); field(e, { x0: 134, x1: 986, y0: 304, y1: 826, a }); say(e, 560, 885, Math.abs(t) < 0.05 ? T.now : fmt(Math.abs(t), 1) + ' ' + (t < 0 ? T.ago : T.later), 38, P.ink);
  const g = plot(P, o, { x: 1180 * k, y: 330 * k, w: 580 * k, h: 440 * k, xlim: [-15.5, 10], ylim: [0, 2], xlabel: T.time, ylabel: T.sizeAxis, k, ticks: { x: [-15, -10, -5, 0, 5, 10].map(v => [v, String(v).replace('-', '−')]), y: [0, 1, 2].map(v => [v, String(v)]) } }), u = seg(s, 1.2, 3), w = seg(s, 5.2, 8.4), f = seg(s, 10, 12); add(g.axes, dotted([g.tf([0, 0]), g.tf([0, 1])], P.ink, k, 3)); if (u > 0) add(curve([[-HUBBLE * u, 1 - u], [0, 1]], g.tf, P.accent, 5, k, 'stroke-dasharray="' + 16 * k + ' ' + 10 * k + '"')); const lim = -AGE + AGE * w + 9 * f; if (w > 0) add(curve(LINE.filter(p => p[0] <= lim), g.tf, P.main, 6, k)); add(dot(g.tf([t, a]), P.ink, k, 14)); faded(e, seg(s, 2.8, 3.1), () => { say(e, 1200, 375, T.even, 30, P.accent, 'start'); say(e, 1200, 412, fmt(HUBBLE, 1) + ' ' + T.gy, 30, P.accent, 'start'); }); faded(e, seg(s, 8.4, 8.8), () => { say(e, 1200, 467, T.real, 30, P.main, 'start'); say(e, 1200, 504, fmt(AGE, 1) + ' ' + T.gy, 30, P.main, 'start'); const q = g.tf([-TURN, turn()]); add(dot(q, P.extra, k, 14)); say(e, q[0] / k + 28, q[1] / k + 88, T.turn, 28, dark(P.extra)); }); return { AGE, HUBBLE, TURN, future: scale(AGE + 9) };
}
