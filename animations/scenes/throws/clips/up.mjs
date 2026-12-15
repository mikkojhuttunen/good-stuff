// Clip `up` (video 2): a ball thrown straight up. Velocity arrow, gravity arrow, strobe copies, v(t) with its constant slope.
// Physics: constantAccel (engine/physics/kinematics.mjs). Drawing: atoms (ball, ghost), vectors, surfaces, plot, trace.
import { ballDefs, ball, ghost, ATOM_RED } from '../../../engine/atoms.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { surface } from '../../../engine/surfaces.mjs';
import { trace } from '../../../engine/trace.mjs';
import { plot } from '../../../engine/plot.mjs';
import { glowDot } from '../../../engine/core.mjs';
import { constantAccel } from '../../../engine/physics/kinematics.mjs';

export const G = 9.81, V_UP = 14;
export const spec = { dur: 8, t0: 0.6, slow: 0.5 };
export const keys = [0.3, 0.8, V_UP / G, 2.1, 2.6];   // key moments (s since release): thrown, rising, top, falling, nearly back at the start

export function draw(e) {
  const { o, P, st, k, T, t, s, add, W, fmt, clamp } = e, m = constantAccel({ v0: V_UP, a: -G }), Tf = (2 * V_UP) / G, sc = 56, gy = 960, r = 26;
  const u = clamp(s, 0, Tf), h = m.x(u), v = m.v(u), flying = s > 0 && s < Tf, y = hh => (gy - r - sc * hh) * k;
  add(ballDefs([ATOM_RED]), surface(P, 120 * k, gy * k, 1800 * k, gy * k, { k }));
  for (let n = 0; n * 0.25 <= u && s > 0; n++) add(ghost(640 * k, y(m.x(n * 0.25)), r * k, ATOM_RED));
  if (flying) {
    add(vector(330 * k, y(h), 330 * k, y(h) - 12 * v * k, { color: P.accent, k, o }), vector(510 * k, y(h), 510 * k, y(h) + 10 * G * k, { color: P.extra, k, o }));
    W(292, y(h) / k + 10, 'v', 38, P.accent); W(530, y(h) / k + 10, 'a', 38, P.extra);
  }
  add(ball(420 * k, y(h), r * k, ATOM_RED));
  W(560, 300, T.strobe, 30, P.ink);
  const pl = plot(P, o, { x: 1000 * k, y: 330 * k, w: 680 * k, h: 400 * k, xlim: [0, 3], ylim: [-16, 16], xlabel: T.timeAxis, ylabel: T.velAxis, k, ticks: { x: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], y: [[V_UP, String(V_UP)], [0, '0'], [-V_UP, '-' + V_UP]] } });
  add(pl.axes, trace({ ...o, line: 'plain' }, P, [[0, 0], [3, 0]].map(pl.tf), { color: P.ink, width: 2, k, seed: 'zero', op: 0.35 }),
    trace(o, P, [[0, V_UP], [Tf, -V_UP]].map(pl.tf), { color: P.accent, width: 4, k, seed: 'vfull', t, op: 0.3 }));
  if (s > 0) add(trace(o, P, Array.from({ length: 41 }, (_, i) => { const q = (u * i) / 40; return pl.tf([q, m.v(q)]); }), { color: P.accent, width: 5, k, seed: 'vnow', t }));
  if (flying) {
    add(glowDot(st, P, ...pl.tf([u, v]), 11 * k, P.extra));
    W(1000, 880, T.vel(fmt(Math.abs(v)), Math.abs(v) < 0.05 ? 0 : v), 40, P.accent); W(1000, 928, T.acc(fmt(G, 2)), 40, P.extra);
  }
  W(1450, 300, T.clock(fmt(u, 2)), 38, P.ink);
  return { u, h, v, a: -G, flying, Tf, apex: m.x(V_UP / G) };
}
