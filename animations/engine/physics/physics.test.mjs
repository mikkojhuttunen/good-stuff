import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from './waves.mjs';
import * as O from './ode.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

test('standing mode: nodes stay at rest, antinode reaches A', () => {
  for (const n of [1, 2, 3, 5]) {
    for (let j = 0; j <= n; j++) close(W.standing({ n, f1: 2 }, j / n, 0.37), 0, 1e-12, 'node');
  }
  close(W.standing({ n: 3, f1: 1, A: 0.4 }, 1 / 6, 0), 0.4, 1e-12);
  close(W.standing({ n: 2, f1: 5 }, 0.25, 1 / 10), W.standing({ n: 2, f1: 5 }, 0.25, 0), 1e-12, 'period 1/(n f1)');
});
test('plucked string: at t=0 the modes sum to the triangle, peak h at the pluck point', () => {
  const m = W.pluckedModes(0.1, 0.3, 400);
  close(W.modeSum(m, 1, 0.3, 0), 0.1, 2e-3);
  close(W.modeSum(m, 1, 0.15, 0), 0.05, 2e-3);
  close(W.modeSum(m, 1, 0.65, 0), 0.1 * (0.35 / 0.7), 2e-3);
});
test('travelling wave moves at w/k', () => {
  const p = { k: 3, w: 6 }; // speed 2
  close(W.travelling(p, 5, 0), W.travelling(p, 5 + 2 * 0.7, 0.7), 1e-12);
});
test('group velocity: linear equals phase velocity, deep water is half of it', () => {
  const lin = W.dispersion.linear(4);
  close(W.groupVelocity(lin, 7), 4, 1e-6); close(W.phaseVelocity(lin, 7), 4, 1e-12);
  const dw = W.dispersion.deepWater();
  close(W.groupVelocity(dw, 2) / W.phaseVelocity(dw, 2), 0.5, 1e-5);
});
test('packet: peak travels at the group velocity', () => {
  const w = W.dispersion.deepWater(), k0 = 20, vg = W.groupVelocity(w, k0), t = 1;
  const f = (x) => Math.abs(W.packet({ k0, sigmaK: 1.5, w, x0: 0 }, x, t));
  let best = -1, bx = 0; for (let x = -1; x <= 3; x += 0.002) { const y = f(x); if (y > best) { best = y; bx = x; } }
  close(bx, vg * t, 0.12, 'peak position');
});
test('beats: envelope period is 1/|f1-f2|', () => {
  const b = W.beats(10, 12, 0.25);
  close(b.envelope, 2 * Math.abs(Math.cos(Math.PI * 2 * 0.25)), 1e-12);
  assert.ok(Math.abs(b.y) <= b.envelope + 1e-9);
});
test('loopTime is a whole number of cycles for each mode', () => {
  const T = W.loopTime([2, 4, 6], 3);
  for (const n of [2, 4, 6]) { const c = T * 3 * n; close(c, Math.round(c), 1e-9); }
});

test('rk4 solves y\' = -y to high accuracy', () => {
  const s = O.integrate((t, y) => [-y[0]], [1], { tEnd: 2, dt: 0.01 });
  close(s.ys.at(-1)[0], Math.exp(-2), 1e-9);
  close(O.at(s, 1.005)[0], Math.exp(-1.005), 1e-4);
});
test('free damped oscillator matches the closed form', () => {
  const p = { w0: 4, gamma: 0.3 };
  const s = O.integrate(O.oscillator(p), [1, 0], { tEnd: 5, dt: 0.001 });
  for (const t of [0.5, 1.7, 4.2]) close(O.at(s, t)[0], O.underdamped({ ...p, x0: 1, v0: 0 }, t), 1e-8);
});
test('driven oscillator settles to the resonance amplitude', () => {
  const p = { w0: 3, gamma: 0.25, F: 1, wd: 2.5 };
  const s = O.integrate(O.oscillator(p), [0, 0], { tEnd: 60, dt: 0.002 });
  let mx = 0; for (let t = 50; t <= 60; t += 0.01) mx = Math.max(mx, Math.abs(O.at(s, t)[0]));
  close(mx, O.resonanceAmplitude(p, p.wd), 1e-3);
});
test('pendulum period follows 2 pi sqrt(L/g) (1 + th0^2/16)', () => {
  const th0 = 0.4, s = O.integrate(O.pendulum({ g: 9.81, L: 1 }), [th0, 0], { tEnd: 3, dt: 0.0005 });
  const T = 2 * Math.PI * Math.sqrt(1 / 9.81) * (1 + th0 * th0 / 16);
  close(O.at(s, T)[0], th0, 2e-3);
});
test('verlet keeps the energy of a spring bounded', () => {
  let st = [1, 0]; const a = (x) => -4 * x, E0 = 0.5 * 4;
  for (let i = 0; i < 100000; i++) st = O.verletStep(a, 0, st, 0.001);
  close(0.5 * st[1] ** 2 + 0.5 * 4 * st[0] ** 2, E0, 1e-5);
});
test('verlet works with vector positions', () => {
  const [X, V] = O.verletStep((x) => x.map((v) => -v), 0, [[1, 2], [0, 0]], 0.01);
  assert.equal(X.length, 2); assert.equal(V.length, 2); assert.ok(X[0] < 1 && X[1] < 2);
});
test('chain: a normal mode returns to its start after one period', () => {
  const N = 6, n = 2, sh = O.chainModeShape(N, n), w = O.chainModeOmega(N, n), T = 2 * Math.PI / w;
  const s = O.integrate(O.chain({ N }), [...sh, ...new Array(N).fill(0)], { tEnd: T, dt: 0.0005 });
  const e = O.at(s, T); for (let i = 0; i < N; i++) close(e[i], sh[i], 1e-6);
});
test('deterministic: same input gives identical output', () => {
  const run = () => O.integrate(O.pendulum({}), [1, 0], { tEnd: 1, dt: 0.01 }).ys.at(-1);
  assert.deepEqual(run(), run());
});
