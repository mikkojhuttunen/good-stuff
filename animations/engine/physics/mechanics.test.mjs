import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from './kinematics.mjs';
import * as M from './mechanics.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

test('constant acceleration: v^2 = v0^2 + 2 a dx and time to speed', () => {
  const m = K.constantAccel({ x0: 2, v0: 3, a: 4 });
  close(m.speedAt(m.x(1.5)), m.v(1.5), 1e-12);
  close(m.x(m.timeToSpeed(11)), 2 + (121 - 9) / 8, 1e-12);
});
test('varying acceleration: a = 2t gives x = t^3/3', () => {
  const m = K.fromAcceleration((t) => 2 * t, { tEnd: 3, dt: 0.001 });
  close(m.x(2), 8 / 3, 1e-5); close(m.v(2), 4, 1e-6);
});
test('drag fall: reaches terminal velocity and matches the integrated ODE', () => {
  const f = K.fallWithDrag({ m: 2, g: 9.81, k: 0.5 });
  close(f.v(50), f.vt, 1e-6);
  // numeric check: dx/dt of closed-form x equals v
  close((f.x(2.001) - f.x(1.999)) / 0.002, f.v(2), 1e-5);
});
test('projectile: range v^2 sin(2a)/g, apex height, landing at y = 0', () => {
  const p = K.projectile({ speed: 20, angle: Math.PI / 6, g: 9.81 });
  close(p.range, (400 * Math.sin(Math.PI / 3)) / 9.81, 1e-9);
  close(p.pos(p.tFlight)[1], 0, 1e-9);
  close(p.pos(p.tApex)[1], p.maxHeight, 1e-9);
  const h = K.projectile({ y0: 10, speed: 0, g: 10 });
  close(h.tFlight, Math.SQRT2, 1e-12);
});
test('projectile with drag: c = 0 matches the closed form, drag shortens the range', () => {
  const free = K.projectile({ speed: 30, angle: Math.PI / 4 });
  const d0 = K.projectileDrag({ speed: 30, angle: Math.PI / 4, c: 0 });
  close(d0.range, free.range, 1e-3);
  assert.ok(K.projectileDrag({ speed: 30, angle: Math.PI / 4, c: 0.05 }).range < free.range);
});
test('circular motion: a = v^2 / R pointing to the centre, period 2 pi / w', () => {
  const c = K.circular({ R: 2, w: 3 });
  const a = c.acc(0.7), p = c.pos(0.7);
  close(Math.hypot(...a), 9 * 2, 1e-12);
  close(a[0] * p[0] + a[1] * p[1], -9 * 4, 1e-9);
  close(c.pos(c.period)[0], 2, 1e-12);
});
test('sampleMotion returns equal-length arrays', () => {
  const s = K.sampleMotion(K.constantAccel({ a: 1 }), 0, 2, 20);
  assert.equal(s.t.length, 21); assert.equal(s.a.at(-1), 1);
});

test('simulate: harmonic spring in 2D conserves energy and matches the period', () => {
  const k = 4, m = 1, w = Math.sqrt(k / m);
  const sim = M.simulate([{ m, x: [1, 0], v: [0, 0] }], (i, X) => M.springForce(X[i], [0, 0], k), { tEnd: 2 * Math.PI / w, dt: 0.0005 });
  const s = sim.at(2 * Math.PI / w);
  close(s.x[0][0], 1, 1e-5);
  const e = M.kineticEnergy(m, s.v[0]) + M.springEnergy(k, M.norm(s.x[0]));
  close(e, 2, 1e-5);
});
test('simulate: projectile under gravity matches the closed form (rk4 and verlet)', () => {
  for (const method of ['verlet', 'rk4']) {
    const sim = M.simulate([{ m: 3, x: [0, 0], v: [4, 5] }], (i) => M.gravityForce(3, 10), { tEnd: 1, dt: 0.001, method });
    const s = sim.at(0.8);
    close(s.x[0][0], 3.2, 1e-9, method); close(s.x[0][1], 5 * 0.8 - 5 * 0.64, 1e-9, method);
  }
});
test('simulate: two bodies with equal and opposite spring force keep total momentum', () => {
  const sim = M.simulate([{ m: 1, x: [0], v: [1] }, { m: 2, x: [1.5], v: [0] }],
    (i, X) => { const f = M.springForce([X[1][0] - X[0][0]], [0], 5, 1); return i === 0 ? M.scale(f, -1) : f; }, { tEnd: 3, dt: 0.001 });
  const s = sim.at(3);
  close(1 * s.v[0][0] + 2 * s.v[1][0], 1, 1e-9);
});
test('collisions: momentum always, energy when e = 1, common velocity when e = 0', () => {
  const [a, b] = M.collide1d(2, 3, 5, -1, 1);
  close(2 * a + 5 * b, 2 * 3 - 5, 1e-12);
  close(0.5 * 2 * a * a + 0.5 * 5 * b * b, 0.5 * 2 * 9 + 0.5 * 5, 1e-9);
  const [c, d] = M.collide1d(2, 3, 5, -1, 0);
  close(c, d, 1e-12);
  const [e1, e2] = M.collide1d(1, 1, 1, 0, 1); close(e1, 0, 1e-12); close(e2, 1, 1e-12);
});
test('incline: frictionless g sin, holds when mu >= tan theta', () => {
  close(M.inclineAcceleration({ theta: Math.PI / 6, g: 10 }), 5, 1e-12);
  assert.equal(M.inclineAcceleration({ theta: Math.PI / 6, mu: 0.6 }), 0);
  close(M.inclineAcceleration({ theta: Math.PI / 4, g: 10, mu: 0.5 }), 10 * Math.SQRT1_2 * 0.5, 1e-12);
});
test('Atwood machine and rolling', () => {
  const { a, T } = M.atwood(3, 1, 10);
  close(a, 5, 1e-12); close(T, 3 * (10 - 5), 1e-12);
  const th = Math.PI / 6;
  close(M.rollingAcceleration({ theta: th, g: 10, I: M.inertia.solidCylinder(2, 0.1), m: 2, r: 0.1 }), (10 * 0.5) / 1.5, 1e-12);
  close(M.rollingAcceleration({ theta: th, g: 10, I: M.inertia.solidSphere(2, 0.1), m: 2, r: 0.1 }), (10 * 0.5) / 1.4, 1e-12);
});

test('collision state agrees with center-of-mass motion and relative energy loss', () => {
  for (const e of [0, 0.5, 1]) for (const t of [-1, 0, 1.5]) {
    const { x, v, momentum, kinetic } = M.collisionState(t, 2, 3, 1, -3, e);
    close((2 * x[0] + x[1]) / 3, t, 1e-12);
    close(x[1] - x[0], t < 0 ? -6 * t : 6 * e * t, 1e-12);
    close(momentum, 3, 1e-12);
    // Relative kinetic energy = reduced mass times relative speed squared / 2.
    close(kinetic, 1.5 + 12 * (t < 0 ? 1 : e ** 2), 1e-12);
    if (t >= 0) close(v[1] - v[0], 6 * e, 1e-12);
  }
});
