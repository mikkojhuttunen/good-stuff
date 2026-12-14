// A clip module: a ball falls onto hatched ground with a velocity arrow. Replace with your own physics and drawing.
import { ballDefs, ball, ATOM_RED } from '../../../engine/atoms.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { surface } from '../../../engine/surfaces.mjs';
import { constantAccel } from '../../../engine/physics/kinematics.mjs';

export const spec = { dur: 6, t0: 0.5, slow: 0.5 };   // length, release time, simulated seconds per video second
const G = 9.81, H = 4, sc = 100, gy = 900, r = 30;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, clamp } = e, m = constantAccel({ x0: H, a: -G }), Tf = Math.sqrt((2 * H) / G), u = clamp(s, 0, Tf);
  const y = (gy - r - sc * m.x(u)) * k;
  add(ballDefs([ATOM_RED]), surface(P, 120 * k, gy * k, 1800 * k, gy * k, { k }), vector(600 * k, y, 600 * k, y - 10 * m.v(u) * k, { color: P.accent, k, o }), ball(600 * k, y, r * k, ATOM_RED));
  W(1000, 400, T.clock(fmt(u, 2)), 44, P.extra);
  return { u, height: m.x(u), v: m.v(u) };
}
