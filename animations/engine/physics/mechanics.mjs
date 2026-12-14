// physics/mechanics: Newtonian mechanics for animations. Pure and deterministic; time stepping uses ode.mjs.
// Vectors are plain arrays. Units are the caller's (use SI in scenes, convert to pixels only when drawing).

import { integrate, at, rk4Step, verletStep } from './ode.mjs';

export const add = (a, b) => a.map((v, i) => v + b[i]);
export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const scale = (a, s) => a.map((v) => v * s);
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const norm = (a) => Math.hypot(...a);

// Particles in a force field. bodies: [{ m, x: [..], v: [..] }]. force(i, X, V, t) -> force vector on body i,
// where X and V are arrays of position and velocity vectors. Returns { at(t) -> { x, v }, dt }.
// method 'verlet' (default, good energy for conservative forces) or 'rk4'.
export function simulate(bodies, force, { tEnd = 10, dt = 0.001, method = 'verlet' } = {}) {
  const n = bodies.length, d = bodies[0].x.length, m = bodies.map((b) => b.m);
  const unpack = (flat) => Array.from({ length: n }, (_, i) => flat.slice(i * d, (i + 1) * d));
  const accel = (flatX, flatV, t) => {
    const X = unpack(flatX), V = unpack(flatV), out = [];
    for (let i = 0; i < n; i++) out.push(...scale(force(i, X, V, t), 1 / m[i]));
    return out;
  };
  const x0 = bodies.flatMap((b) => b.x), v0 = bodies.flatMap((b) => b.v);
  let sol;
  if (method === 'rk4') {
    const f = (t, y) => [...y.slice(n * d), ...accel(y.slice(0, n * d), y.slice(n * d), t)];
    sol = integrate(f, [...x0, ...v0], { tEnd, dt, step: rk4Step });
  } else {
    const step = (_f, t, y, h) => { const [X, V] = verletStep(accel, t, [y.slice(0, n * d), y.slice(n * d)], h); return [...X, ...V]; };
    sol = integrate(null, [...x0, ...v0], { tEnd, dt, step });
  }
  return { dt, at: (t) => { const y = at(sol, t); return { x: unpack(y.slice(0, n * d)), v: unpack(y.slice(n * d)) }; } };
}

// Common forces on one body, each returns a vector.
export const gravityForce = (m, g = 9.81, dim = 2) => Array.from({ length: dim }, (_, i) => (i === dim - 1 ? -m * g : 0));   // last axis is up
export const springForce = (x, anchor, k, L0 = 0) => { const d = sub(x, anchor), r = norm(d) || 1e-12; return scale(d, -k * (r - L0) / r); };
export const dragForce = (v, c) => scale(v, -c * norm(v));                  // quadratic drag
export const viscousForce = (v, b) => scale(v, -b);                         // linear drag

// 1D collision of masses m1, m2 with velocities v1, v2 and coefficient of restitution e (1 elastic, 0 sticking).
export function collide1d(m1, v1, m2, v2, e = 1) {
  const p = m1 * v1 + m2 * v2, M = m1 + m2;
  return [(p + m2 * e * (v2 - v1)) / M, (p + m1 * e * (v1 - v2)) / M];
}

// Block on an incline of angle theta with kinetic friction mu, sliding down: a = g (sin - mu cos).
// Returns 0 if static friction holds it (mu >= tan theta, assuming mu is also the static coefficient).
export function inclineAcceleration({ theta, g = 9.81, mu = 0 }) {
  return mu >= Math.tan(theta) ? 0 : g * (Math.sin(theta) - mu * Math.cos(theta));
}

// Atwood machine, massless pulley: acceleration of m1 (down positive) and the string tension.
export function atwood(m1, m2, g = 9.81) {
  return { a: ((m1 - m2) * g) / (m1 + m2), T: (2 * m1 * m2 * g) / (m1 + m2) };
}

// Moments of inertia about the symmetry axis through the centre.
export const inertia = {
  solidCylinder: (m, r) => 0.5 * m * r * r,
  hoop: (m, r) => m * r * r,
  solidSphere: (m, r) => 0.4 * m * r * r,
  hollowSphere: (m, r) => (2 / 3) * m * r * r,
  rodCentre: (m, L) => (m * L * L) / 12,
  rodEnd: (m, L) => (m * L * L) / 3,
};

// Rolling without slipping down an incline: a = g sin(theta) / (1 + I / (m r^2)).
export const rollingAcceleration = ({ theta, g = 9.81, I, m, r }) => (g * Math.sin(theta)) / (1 + I / (m * r * r));

// Rotation about a fixed axis: alpha = torque / I.
export const angularAcceleration = (torque, I) => torque / I;

export const kineticEnergy = (m, v) => 0.5 * m * dot(v, v);
export const springEnergy = (k, extension) => 0.5 * k * extension * extension;
export const gravityEnergy = (m, h, g = 9.81) => m * g * h;

// Signed time from impact. x measures each centre's displacement from its own contact position.
export function collisionState(t, m1, u1, m2, u2, e = 1) {
  const v = t < 0 ? [u1, u2] : collide1d(m1, u1, m2, u2, e);
  return {
    x: v.map(speed => speed * t), v,
    momentum: m1 * v[0] + m2 * v[1],
    kinetic: (m1 * v[0] ** 2 + m2 * v[1] ** 2) / 2,
  };
}

// Frictionless slide of a body released from rest along a path given as points [[x, y], ...] (y up), g in m/s^2.
// On each straight piece the acceleration is constant, so the time follows exactly from the mean speed: dt = 2 ds / (v0 + v1).
// Returns { length, duration, at(t) -> { s, x, y, v, angle, height } } where angle is the slope direction of the path (radians, downhill positive).
// The first piece must slope downhill. Speed is sqrt(2 g (y0 - y)): it depends only on the drop, never on the shape of the path.
export function slideAlong(points, g = 9.81) {
  const n = points.length, s = [0], T = [0], V = [0];
  for (let i = 1; i < n; i++) {
    const ds = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]), v = Math.sqrt(Math.max(0, 2 * g * (points[0][1] - points[i][1])));
    s.push(s[i - 1] + ds); V.push(v); T.push(T[i - 1] + (V[i - 1] + v > 0 ? (2 * ds) / (V[i - 1] + v) : Infinity));
  }
  const find = (arr, q) => { let lo = 0, hi = arr.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (arr[mid] <= q) lo = mid; else hi = mid; } return lo; };
  return {
    length: s[n - 1], duration: T[n - 1],
    at(t) {
      const tt = Math.max(0, Math.min(T[n - 1], t)), i = find(T, tt), ds = s[i + 1] - s[i], dt = T[i + 1] - T[i], v0 = V[i], a = (V[i + 1] - V[i]) / dt;
      const u = tt - T[i], run = v0 * u + 0.5 * a * u * u, f = ds > 0 ? run / ds : 0, p = points[i], q = points[i + 1];
      const x = p[0] + f * (q[0] - p[0]), y = p[1] + f * (q[1] - p[1]);
      return { s: s[i] + run, x, y, v: Math.sqrt(Math.max(0, 2 * g * (points[0][1] - y))), angle: Math.atan2(p[1] - q[1], q[0] - p[0]), height: y };
    },
  };
}
