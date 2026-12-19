// Clip `sideways` (video 3): one ball dropped, one thrown sideways from the same height; dotted level lines at equal times.
// Physics: projectile (engine/physics/kinematics.mjs).
import { ballDefs, ball, ghost, ATOM_RED, ATOM_BLUE } from '../../../engine/atoms.mjs';
import { vector, guide } from '../../../engine/vectors.mjs';
import { surface } from '../../../engine/surfaces.mjs';
import { projectile } from '../../../engine/physics/kinematics.mjs';

export const G = 9.81, H_SIDE = 5, V_SIDE = 10;
export const spec = { dur: 7, t0: 0.6, slow: 0.4 };
export const keys = [0.05, 0.3, 0.6, 0.9, Math.sqrt(2 * 5 / 9.81)];   // key moments (s since release): leaving, early, middle, late, landed (H = 5 m)

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, clamp } = e, sc = 90, gy = 960, r = 24, xd = 250, xt = 340;
  const drop = projectile({ y0: H_SIDE, speed: 0, angle: 0, g: G }), thr = projectile({ x0: 0, y0: H_SIDE, speed: V_SIDE, angle: 0, g: G });
  const Tf = thr.tFlight, u = clamp(s, 0, Tf), flying = s > 0 && s < Tf;
  const Y = p => (gy - r - sc * p[1]) * k, Xt = p => (xt + sc * p[0]) * k, pd = drop.pos(u), pt = thr.pos(u), vd = drop.vel(u), vt = thr.vel(u);
  add(ballDefs([ATOM_RED, ATOM_BLUE]), surface(P, 120 * k, gy * k, 1800 * k, gy * k, { k }));
  for (let n = 0; n * 0.2 <= u && s > 0; n++) {
    const a = drop.pos(n * 0.2), b = thr.pos(n * 0.2);
    add(guide((xd + r) * k, Y(a), Xt(b) - r * k, Y(b), { color: P.ink, k }), ghost(xd * k, Y(a), r * k, ATOM_BLUE), ghost(Xt(b), Y(b), r * k, ATOM_RED));
  }
  if (flying) add(vector(xd * k, Y(pd), xd * k, Y(pd) - 10 * vd[1] * k, { color: P.accent, k, o }), vector(Xt(pt), Y(pt), Xt(pt), Y(pt) - 10 * vt[1] * k, { color: P.accent, k, o }), vector(Xt(pt), Y(pt), Xt(pt) + 10 * vt[0] * k, Y(pt), { color: P.accent, k, o }));
  add(ball(xd * k, Y(pd), r * k, ATOM_BLUE), ball(Xt(pt), Y(pt), r * k, ATOM_RED));
  W(1180, 280, T.clock(fmt(u, 2)), 38, P.ink);
  W(1180, 330, T.red + T.side(fmt(vt[0])), 36, e.dark(ATOM_RED)); W(1180, 380, T.red + T.down(fmt(-vt[1])), 36, e.dark(ATOM_RED)); W(1180, 430, T.blue + T.down(fmt(-vd[1])), 36, e.dark(ATOM_BLUE));
  if (s >= Tf) W(1180, 520, T.land + ' ' + fmt(Tf, 2) + ' s', 36, P.ink);
  return { u, Tf, drop: pd, thrown: pt, vDrop: vd, vThrown: vt, landDrop: drop.tFlight, range: thr.range };
}
