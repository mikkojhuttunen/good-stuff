import test from 'node:test';
import assert from 'node:assert/strict';
import { omega, period, stretch, state, steps, envelope, halving, small, swing } from './oscillation.mjs';
import { integrate, at, oscillator, underdamped, pendulum } from './ode.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), q = { m: 0.5, k: 20, A: 0.1 };
test('the formulas agree with the solved equation of motion', () => { const sol = integrate(oscillator({ w0: omega(q) }), [q.A, 0], { tEnd: 3 }); for (const t of [0.1, 0.7, 1.9, 2.8]) { const [x, v] = at(sol, t), s = state(q, t); near(s.x, x, 1e-6); near(s.v, v, 1e-6); near(s.Ep + s.Ek, 0.1, 1e-12); near(s.F, q.m * s.a, 1e-12); } near(period(q), 0.9935, 1e-4); near(stretch(q), 0.24525, 1e-9); });
test('swing does not change the period; mass and stiffness do', () => { near(period({ ...q, A: 0.2 }), period(q), 0); near(period({ ...q, m: 2 }) / period(q), 2, 1e-12); near(period({ ...q, k: 80 }) / period(q), 0.5, 1e-12); });
test('drag: small steps follow the closed form, and no energy is lost from the books', () => { const d = { ...q, b: 0.2 }, s = steps(d), g = d.b / (2 * d.m); for (const i of [500, 2000, 5000, 8000]) { near(s[i].x, underdamped({ w0: omega(d), gamma: g, x0: d.A }, i / 1000), 6e-4); near(s[i].E + s[i].heat, 0.1, 1e-12); } near(envelope(d, halving(d)), 0.05, 1e-12); near(halving(d), 3.466, 1e-3); for (let i = 200; i < s.length; i += 200) assert.ok(s[i].E < s[i - 200].E); });
test('a pendulum with a large swing is slower', () => { near(small(1), 2.0061, 1e-4); near(swing(1, 1e-4), small(1), 1e-8); near(swing(1, Math.PI / 2) / small(1), 1.18034, 1e-5); const T = swing(1, Math.PI / 2), sol = integrate(pendulum({ L: 1 }), [Math.PI / 2, 0], { tEnd: 3 }); near(at(sol, T)[0], Math.PI / 2, 1e-5); });
