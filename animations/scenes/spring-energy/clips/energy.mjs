// Energy moves back and forth between the spring and the motion. The sum stays the same.
import { say, faded } from '../../../engine/pair.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { dot, dotted } from '../../../engine/board.mjs';
import { stack, baseline, level } from '../../../engine/bars.mjs';
import { cart } from '../../../engine/oscillators.mjs';
import { state } from '../../../engine/physics/oscillation.mjs';
import { seg } from '../../../engine/core.mjs';
import { Q, T1 } from '../setup.mjs';

export const spec = { dur: 7.4, t0: 1.4, slow: 0.4 };
export const keys = [-0.2, T1 / 6, T1 / 4, T1 / 2, T1 * 2.25]; const X0 = 560, PX = 1700;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, m = state(Q, s), x = X0 + m.x * PX; add(cart(P, { wall: 150, x, track: 440, k }));
  const g = plot(P, o, { x: (X0 - 0.12 * PX) * k, y: 560 * k, w: 0.24 * PX * k, h: 260 * k, xlim: [-0.12, 0.12], ylim: [0, 0.13], xlabel: T.placeCm, ylabel: '', k, ticks: { x: [-10, 0, 10].map(v => [v / 100, String(v).replace('-', '−')]), y: [0, 0.05, 0.1].map(v => [v, v ? fmt(v, 2) : '0']) } }), pts = Array.from({ length: 61 }, (_, i) => (i - 30) * 0.0037).map(u => [u, 0.5 * Q.k * u * u]);
  say(e, 795, 615, T.potentialJ, 30, P.accent, 'start'); add(g.axes, curve(pts, g.tf, P.accent, 6, k), dotted([[x * k, 455 * k], g.tf([m.x, m.Ep])], P.accent, k, 4), dot(g.tf([m.x, m.Ep]), P.accent, k, 15));
  const base = 770, U = 3600, bar = (cx, parts, name, v, c) => { add(stack((cx - 60) * k, base * k, 120 * k, parts, U, k)); say(e, cx, 815, name, 30, P.ink); say(e, cx, 860, fmt(v, 3) + ' J', 34, c); }, p = { v: m.Ep, fill: P.accent, edge: P.ink }, w = { v: m.Ek, fill: P.extra, edge: P.ink };
  bar(1200, [p], T.potential, m.Ep, P.accent); bar(1430, [w], T.kinetic, m.Ek, dark(P.extra)); bar(1660, [p, w], T.total, m.Ep + m.Ek, P.ink); add(baseline(P, 1100 * k, 1760 * k, base * k, k), level(P, 1100 * k, 1760 * k, (base - 0.1 * U) * k, k));
  faded(e, seg(s, T1 * 1.4, T1 * 1.5), () => { say(e, 1430, 330, '½ k A² = ½ m v²', 46, P.main); say(e, 1430, 935, T.top + ' v = A √(k/m) = ' + fmt(Q.A * Math.sqrt(Q.k / Q.m), 2) + ' m/s', 34, P.main); }); return { ...m };
}
