// Two valleys: a small push rolls back, a big one goes over the hill and stays.
import { valley } from '../../../engine/landscape.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { say } from '../../../engine/pair.mjs';
import { potential, taken, sent } from '../../../engine/physics/tipping.mjs';
import { minus } from '../../../engine/pair.mjs';
import { C, K, NOW, pushed, PUSH } from '../setup.mjs';

export const spec = { dur: 11, t0: 0.5, slow: 1 };
export const keys = [0, 1.8, 4.6, 6.2, 9.8];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = C(pushed(Math.max(0, s))), lim = [-40, 30], col = t > C(NOW[1].T) ? P.main : P.accent; add(valley(P, { x: 130, y: 330, w: 800, h: 420, k, f: c => potential(K(c)), lim, range: [-60, 330], at: t, color: col })); const X = c => 130 + (800 * (c + 40)) / 70;
  say(e, X(-23), 830, T.frozen, 34, P.accent); say(e, X(15), 830, T.warm, 34, P.main); say(e, 530, 925, (t < 0 ? '−' : '+') + fmt(Math.abs(t), 0) + ' °C', 60, col); if (PUSH.some(p => s >= p.from && s <= p.to)) say(e, X(t) + 10, 300, T.push, 34, P.ink);
  const g = plot(P, o, { x: 1140 * k, y: 330 * k, w: 600 * k, h: 440 * k, xlim: lim, ylim: [100, 300], xlabel: T.temp, ylabel: T.flux, k, ticks: { x: [-40, -20, 0, 20].map(v => [v, minus(o, v)]), y: [100, 200, 300].map(v => [v, String(v)]) } }), row = f => Array.from({ length: 141 }, (_, i) => -40 + i / 2).map(c => [c, f(K(c))]); add(g.axes, curve(row(T => taken(T)), g.tf, P.extra, 6, k), curve(row(sent), g.tf, P.main, 5, k, 'stroke-opacity=".7" stroke-dasharray="' + 18 * k + ' ' + 9 * k + '"'));
  say(e, 1735, 505, T.sunIn, 30, dark(P.extra), 'end'); say(e, 1665, 365, T.out, 30, P.main, 'end'); NOW.forEach(q => add(dot(g.tf([C(q.T), sent(q.T)]), q.stable ? P.ink : P.ground, k, 13), '<circle cx="' + g.tf([C(q.T), 0])[0] + '" cy="' + g.tf([0, sent(q.T)])[1] + '" r="' + 13 * k + '" fill="none" stroke="' + P.ink + '" stroke-width="' + 4 * k + '"/>')); add(dotted([g.tf([t, 100]), g.tf([t, Math.max(taken(K(t)), sent(K(t)))])], col, k, 5)); return { t, states: NOW.map(q => C(q.T)) };
}
