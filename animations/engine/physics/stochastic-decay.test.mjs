import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from './stochastic.mjs';
import * as D from './decay.mjs';
import { integrate, at } from './ode.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, variance = (v) => { const m = mean(v); return mean(v.map((x) => (x - m) ** 2)); };

test('seeded rng: same seed same numbers, different seed differs, string seeds work', () => {
  const a = S.rng(5), b = S.rng(5), c = S.rng(6);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]); assert.notEqual(S.rng(5)(), c());
  assert.equal(S.rng('abc')(), S.rng('abc')());
});
test('distributions: normal, exponential, Poisson have the right moments', () => {
  const r = S.rng(1), N = 40000, nn = Array.from({ length: N }, () => S.normal(r)), ee = Array.from({ length: N }, () => S.exponential(r, 2)), pp = Array.from({ length: N }, () => S.poisson(r, 4));
  close(mean(nn), 0, 0.03); close(variance(nn), 1, 0.04); close(mean(ee), 0.5, 0.01); close(mean(pp), 4, 0.05); close(variance(pp), 4, 0.15);
  close(mean(Array.from({ length: 5000 }, () => S.poisson(r, 100))), 100, 0.8);
});
test('random walks: mean square displacement equals the number of steps (1D and 2D)', () => {
  const w = S.walkers1d(4000, 60, 3), x2 = (s) => mean(w[s].map((x) => x * x));
  close(x2(60) / 60, 1, 0.06); close(x2(10) / 10, 1, 0.08);
  const w2 = S.walkers2d(4000, 60, 4), r2 = mean(w2.x[60].map((x, i) => x * x + w2.y[60][i] ** 2));
  close(r2 / 60, 1, 0.06);
  assert.deepEqual(S.walkers1d(50, 10, 9), S.walkers1d(50, 10, 9));
});
test('histogram counts everything inside the range and the Gaussian pdf integrates to 1', () => {
  const h = S.histogram([0.1, 0.5, 0.9, 1.5, -1], 0, 1, 2); assert.deepEqual(h, [1, 2]);
  let s = 0; for (let x = -10; x <= 10; x += 0.01) s += S.gaussianPdf(x, 0, 2) * 0.01; close(s, 1, 1e-3);
});

test('decay law, half-life, and random decay times follow the exponential law', () => {
  const lam = D.decayConstant(2); close(D.halfLife(lam), 2, 1e-12); close(D.survivors(100, lam, 2), 50, 1e-9); close(D.survivors(100, lam, 6), 12.5, 1e-9);
  const times = D.decayTimes(20000, lam, S.rng(2));
  close(D.countAlive(times, 2) / 20000, 0.5, 0.01); close(mean(times), 1 / lam, 0.05);
  assert.equal(D.countAlive([1, 2, 3], 1.5), 2);
});
test('counting statistics: the variance of counts in fixed intervals is close to the mean (Poisson)', () => {
  const r = S.rng(8), counts = Array.from({ length: 4000 }, () => S.poisson(r, 9)); close(variance(counts) / mean(counts), 1, 0.06);
});
test('Bateman chain matches numerical integration and conserves the total', () => {
  const lam = [0.4, 0.15, 0.07], N0 = 100, sol = integrate(D.chainRates(lam), [N0, 0, 0, 0], { tEnd: 20, dt: 0.001 });
  for (const t of [0.5, 3, 9, 20]) {
    const b = D.bateman(N0, lam, t), n = at(sol, t);
    for (let i = 0; i < 4; i++) close(b[i], n[i], 1e-6, 'member ' + i + ' t=' + t);
    close(b.reduce((a, c) => a + c, 0), N0, 1e-9);
  }
  close(D.bateman(100, [0.5], 0)[0], 100, 1e-12);
});
