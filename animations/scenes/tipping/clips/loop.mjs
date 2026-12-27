// Hysteresis: the Sun dims by 11 per cent and comes back, but the Earth stays frozen.
import { valley } from '../../../engine/landscape.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say, minus } from '../../../engine/pair.mjs';
import { potential, equilibria, sent, taken, TIP } from '../../../engine/physics/tipping.mjs';
import { C, K, sun, looped } from '../setup.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.5, 4, 6, 10]; const BR = (() => { const cold = [], warm = []; for (let c = -40; c <= C(262) + 1e-9; c += 0.5) cold.push([(100 * sent(K(c))) / 136.1, c]); for (let c = C(280); c <= 32; c += 0.5) warm.push([(100 * sent(K(c))) / 238.175, c]); return { cold, warm }; })();

export function draw(e) {
  const { o, P, k, T, s, add, fmt } = e, u = Math.max(0, s), a = sun(u), t = C(looped(u)), lim = [-36, 32], col = t > -5 ? P.main : P.accent, ref = potential(K(-5), a), f = c => potential(K(c), a) - ref, V = Array.from({ length: 35 }, (_, i) => f(-36 + 2 * i)), lo = Math.min(...V), hi = Math.max(...V); add(valley(P, { x: 130, y: 330, w: 800, h: 400, k, f, lim, range: [lo - 0.06 * (hi - lo), hi], at: t, color: col }));
  say(e, 530, 850, T.sunNow + ' ' + fmt(100 * a, 0) + ' %', 44, dark(e)); say(e, 530, 925, (t < 0 ? '−' : '+') + fmt(Math.abs(t), 0) + ' °C', 60, col);
  const g = plot(P, o, { x: 1140 * k, y: 330 * k, w: 600 * k, h: 440 * k, xlim: [80, 125], ylim: [-40, 40], xlabel: T.sunPower, ylabel: T.temp, k, ticks: { x: [80, 90, 100, 110, 120].map(v => [v, v + (v === 80 ? ' %' : '')]), y: [-40, -20, 0, 20, 40].map(v => [v, minus(o, v)]) } }); add(g.axes, dotted([g.tf([100, -40]), g.tf([100, 40])], P.ink, k, 2)); for (const [b, c] of [[BR.cold, P.accent], [BR.warm, P.main]]) add(curve(b.filter(p => p[0] >= 80 && p[0] <= 125 && p[1] >= -40), g.tf, c, 4, k, 'stroke-opacity=".35"'));
  if (u > 0) add(curve(Array.from({ length: Math.ceil(u * 40) + 1 }, (_, i) => Math.min(u, i / 40)).map(q => [100 * sun(q), C(looped(q))]), g.tf, P.ink, 5, k)); add(dot(g.tf([100 * a, t]), col, k, 15)); if (s > 3) say(e, g.tf([88.6, 0])[0] / k - 12, g.tf([0, -8])[1] / k, fmt(100 * TIP.down, 0) + ' %', 32, P.accent, 'end'); if (s > 8) say(e, g.tf([120, 0])[0] / k - 14, g.tf([0, 2])[1] / k, fmt(100 * TIP.up, 0) + ' %', 32, P.main, 'end'); return { sun: a, t, tips: TIP };
}
const dark = e => e.dark(e.P.extra);
