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
