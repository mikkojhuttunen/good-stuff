// The force always points to the middle, and it grows with the distance.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { cart } from '../../../engine/oscillators.mjs';
import { state } from '../../../engine/physics/oscillation.mjs';
import { seg } from '../../../engine/core.mjs';
import { Q, T1 } from '../setup.mjs';

export const spec = { dur: 7.4, t0: 1.4, slow: 0.4 };
export const keys = [-0.2, T1 / 8, T1 / 4, T1 / 2, 2 * T1]; const X0 = 560, PX = 1700;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, m = state(Q, s), x = X0 + m.x * PX, minus = v => v.replace('-', '−'), arrow = (y, d, c, name) => { if (Math.abs(d) < 12) return; add(vector(x * k, y * k, (x + d) * k, y * k, { color: c, k, width: 10, o })); say(e, x - Math.sign(d) * 14, y + 10, name, 30, c, d < 0 ? 'start' : 'end'); };
  add(cart(P, { wall: 150, x, track: 540, k }), dotted([[X0 * k, 340 * k], [X0 * k, 575 * k]], P.ink, k, 3)); say(e, X0, 610, T.middle, 28, P.ink); arrow(395, m.F * 90, P.main, T.force); arrow(335, m.v * 270, dark(P.extra), T.speed);
  const row = (y, a, b, c) => { say(e, 250, y, a, 34, P.ink, 'start'); say(e, 800, y, minus(b), 40, c, 'end'); }; row(710, T.place, fmt(m.x * 100, 1) + ' cm', P.accent); row(780, T.force, fmt(m.F, 1) + ' N', P.main); row(850, T.speed, fmt(m.v, 2) + ' m/s', dark(P.extra));
  const g = plot(P, o, { x: 1170 * k, y: 330 * k, w: 570 * k, h: 440 * k, xlim: [-0.12, 0.12], ylim: [-2.4, 2.4], xlabel: T.placeCm, ylabel: T.forceN, k, ticks: { x: [-10, 0, 10].map(v => [v / 100, minus(String(v))]), y: [-2, 0, 2].map(v => [v, minus(String(v))]) } });
  const far = s <= 0 ? 0.1 : s > T1 / 2 ? -0.1 : m.x; add(g.axes, dotted([g.tf([-0.12, 0]), g.tf([0.12, 0])], P.ink, k, 2), dotted([g.tf([0, -2.4]), g.tf([0, 2.4])], P.ink, k, 2), curve([[0.1, -2], [far, -20 * far]], g.tf, P.main, 7, k), dot(g.tf([m.x, m.F]), P.main, k, 15)); faded(e, seg(s, T1 * 0.9, T1), () => { say(e, 1455, 912, 'F = −k x', 50, P.main); say(e, 1455, 960, T.stiff + ' k = 20 N/m', 30, P.ink); }); return { x: m.x, F: m.F, v: m.v };
}
