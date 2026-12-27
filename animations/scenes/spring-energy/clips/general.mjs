// Beyond the core: near its bottom every valley of energy is a parabola. A pendulum shows where that stops.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { bob } from '../../../engine/oscillators.mjs';
import { at } from '../../../engine/physics/ode.mjs';
import { seg } from '../../../engine/core.mjs';
import { SWINGS, SMALL, LARGE, TS, TL } from '../setup.mjs';

export const spec = { dur: 13, t0: 1.4, slow: 0.45 };
export const keys = [-0.2, TS, TL, 3.4, 4.6];

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, t = Math.max(0, s), [a, b] = SWINGS.map(q => at(q, t)[0]), X = 540, Y = 360, L = 290; add(dotted([[X * k, Y * k], [X * k, (Y + L + 60) * k]], P.ink, k, 3), bob(P, { x: X, y: Y, L, angle: b, k, color: P.main }), bob(P, { x: X, y: Y, L, angle: a, k, r: 20, color: P.accent })); add('<circle cx="' + X * k + '" cy="' + Y * k + '" r="' + 9 * k + '" fill="' + P.ink + '"/>'); say(e, X, 305, T.length, 28, P.ink);
  const row = (y, n, per, c) => { say(e, 250, y, n, 34, c, 'start'); if (t >= per - 1e-9) say(e, 830, y, T.round + ' ' + fmt(per, 2) + ' s', 36, c, 'end'); }; row(800, '10°', TS, P.accent); row(860, '90°', TL, P.main);
  const deg = 180 / Math.PI, U = q => 1 - Math.cos(q), g = plot(P, o, { x: 1170 * k, y: 330 * k, w: 570 * k, h: 440 * k, xlim: [-190, 190], ylim: [0, 2.4], xlabel: T.angle, ylabel: T.energyRel, k, ticks: { x: [-180, -90, 0, 90, 180].map(v => [v, String(v).replace('-', '−') + '°']), y: [0, 1, 2].map(v => [v, String(v)]) } }), f = (n, lim) => Array.from({ length: 91 }, (_, i) => (i / 45 - 1) * lim).map(q => [q * deg, n(q)]);
  add(g.axes, curve(f(U, Math.PI), g.tf, P.main, 6, k)); faded(e, seg(s, 2.7, 3), () => { add(curve(f(q => q * q / 2, 2.15), g.tf, P.accent, 5, k, 'stroke-dasharray="' + 16 * k + ' ' + 9 * k + '"')); say(e, 1455, 372, T.parabola, 32, P.accent); say(e, 1455, 430, T.pendulum, 32, P.main); });
  add(dot(g.tf([b * deg, U(b)]), P.main, k, 16), dot(g.tf([a * deg, U(a)]), P.accent, k, 12)); faded(e, seg(s, 3.9, 4.2), () => { say(e, 1455, 910, T.valley[0], 31, P.ink); say(e, 1455, 955, T.valley[1], 31, P.ink); }); return { a: a * deg, b: b * deg, TS, TL };
}
