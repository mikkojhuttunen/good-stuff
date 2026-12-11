// physics/kinematics: motion without forces as the cause: accelerating motion, projectiles, drag, circles.
// Pure functions of time; numerical cases use ode.mjs with a fixed step.

import { integrate, at } from './ode.mjs';

// Constant acceleration a along one axis: x, v and the time to reach a position or speed.
export function constantAccel({ x0 = 0, v0 = 0, a = 0 }) {
  return {
    x: (t) => x0 + v0 * t + 0.5 * a * t * t,
    v: (t) => v0 + a * t,
    a: () => a,
    // v^2 = v0^2 + 2 a (x - x0)
    speedAt: (x) => Math.sqrt(Math.max(0, v0 * v0 + 2 * a * (x - x0))),
    timeToSpeed: (v) => (a === 0 ? NaN : (v - v0) / a),
  };
}

// Motion from an acceleration that varies with time, a(t): integrates numerically. Returns { x, v, a } of t.
export function fromAcceleration(aFn, { x0 = 0, v0 = 0, tEnd = 10, dt = 0.001 } = {}) {
  const sol = integrate((t, [x, v]) => [v, aFn(t)], [x0, v0], { tEnd, dt });
  return { x: (t) => at(sol, t)[0], v: (t) => at(sol, t)[1], a: aFn };
}

// Free fall with quadratic drag, m dv/dt = m g - k v |v| (downward positive). Closed form from rest:
// v = vt tanh(g t / vt), vt = sqrt(m g / k).
export const terminalVelocity = (m, g, k) => Math.sqrt((m * g) / k);
export function fallWithDrag({ m = 1, g = 9.81, k = 0.1 }) {
  const vt = terminalVelocity(m, g, k);
  return {
    vt,
    v: (t) => vt * Math.tanh((g * t) / vt),
    x: (t) => ((vt * vt) / g) * Math.log(Math.cosh((g * t) / vt)),
  };
}

// Projectile without drag from (x0, y0), speed s at angle theta above the horizontal (radians), gravity g (y up).
export function projectile({ x0 = 0, y0 = 0, speed = 10, angle = Math.PI / 4, g = 9.81 }) {
  const vx = speed * Math.cos(angle), vy = speed * Math.sin(angle);
  // time when the height returns to y = 0 (ground), from y0 + vy t - g t^2 / 2 = 0
  const tFlight = (vy + Math.sqrt(vy * vy + 2 * g * y0)) / g;
  return {
    pos: (t) => [x0 + vx * t, y0 + vy * t - 0.5 * g * t * t],
    vel: (t) => [vx, vy - g * t],
    tFlight,
    range: x0 + vx * tFlight,
    maxHeight: y0 + (vy > 0 ? (vy * vy) / (2 * g) : 0),
    tApex: Math.max(0, vy / g),
  };
}

// Projectile with quadratic drag (coefficient k/m = c, per metre), integrated; ends when it returns to y = 0.
export function projectileDrag({ x0 = 0, y0 = 0, speed = 30, angle = Math.PI / 4, g = 9.81, c = 0.02, dt = 0.001, tMax = 60 }) {
  const f = (t, [x, y, vx, vy]) => { const s = Math.hypot(vx, vy); return [vx, vy, -c * s * vx, -g - c * s * vy]; };
  const sol = integrate(f, [x0, y0, speed * Math.cos(angle), speed * Math.sin(angle)], { tEnd: tMax, dt });
  let i = 1; while (i < sol.ys.length && sol.ys[i][1] > 0) i++;
  // linear interpolation of the landing time between steps i-1 and i
  const a = sol.ys[i - 1][1], b = (sol.ys[i] || sol.ys[i - 1])[1];
  const tFlight = sol.t0 + dt * (i - 1 + (a - 0) / (a - b || 1));
  return { pos: (t) => { const s = at(sol, Math.min(t, tFlight)); return [s[0], s[1]]; }, vel: (t) => { const s = at(sol, t); return [s[2], s[3]]; }, tFlight, range: at(sol, tFlight)[0] };
}

// Uniform circular motion, radius R, angular speed w, start angle phase.
export function circular({ R = 1, w = 1, phase = 0, cx = 0, cy = 0 }) {
  return {
    pos: (t) => [cx + R * Math.cos(w * t + phase), cy + R * Math.sin(w * t + phase)],
    vel: (t) => [-R * w * Math.sin(w * t + phase), R * w * Math.cos(w * t + phase)],
    acc: (t) => [-R * w * w * Math.cos(w * t + phase), -R * w * w * Math.sin(w * t + phase)],   // centripetal, magnitude w^2 R = v^2 / R
    period: (2 * Math.PI) / w,
  };
}

// Sample a motion { x, v, a } for graphs: returns { t, x, v, a } arrays of k + 1 points on [t0, t1].
export function sampleMotion(m, t0, t1, k = 200) {
  const out = { t: [], x: [], v: [], a: [] };
  for (let i = 0; i <= k; i++) { const t = t0 + ((t1 - t0) * i) / k; out.t.push(t); out.x.push(m.x(t)); out.v.push(m.v(t)); out.a.push(m.a(t)); }
  return out;
}
