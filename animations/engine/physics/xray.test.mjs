import test from 'node:test';
import assert from 'node:assert/strict';
import { dSpacing, braggAngle, braggPlanes, structureFactor, spotIntensity, phasors, twoAtomBasis } from './xray.mjs';

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b);

test('centred square (equal atoms at 0 and 1/2,1/2): h + k odd reflections vanish, even ones are 4 f^2', () => {
  const B = twoAtomBasis(1, 1, 0.5, 0.5);
  for (let h = -3; h <= 3; h++) for (let k = -3; k <= 3; k++) near(spotIntensity(h, k, B), (h + k) % 2 === 0 ? 4 : 0);
});
test('unequal atoms (CsCl-like): odd reflections give (fA - fB)^2, even (fA + fB)^2; one atom gives f^2 everywhere', () => {
  near(spotIntensity(1, 0, twoAtomBasis(1, 0.4, 0.5, 0.5)), 0.36); near(spotIntensity(1, 1, twoAtomBasis(1, 0.4, 0.5, 0.5)), 1.96);
  near(spotIntensity(2, 1, twoAtomBasis(1, 0, 0.5, 0.5)), 1);
});
test('phasors add up to the structure factor', () => {
  const B = twoAtomBasis(1, 0.7, 0.3, 0.2), [re, im] = structureFactor(2, 1, B), p = phasors(2, 1, B);
  near(p.reduce((s, q) => s + q.f * Math.cos(q.phase), 0), re); near(p.reduce((s, q) => s + q.f * Math.sin(q.phase), 0), im);
});
test('brute force: an M x M crystal sampled at the reciprocal lattice point (h, k) scatters M^4 |S|^2', () => {
  const B = twoAtomBasis(1, 0.6, 0.3, 0.45), M = 5;
  for (const [h, k] of [[1, 0], [1, 1], [2, 1], [0, 3]]) {
    let re = 0, im = 0; for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) for (const { f, u, v } of B) { const ph = 2 * Math.PI * (h * (i + u) + k * (j + v)); re += f * Math.cos(ph); im += f * Math.sin(ph); }
    near(re * re + im * im, M ** 4 * spotIntensity(h, k, B), 1e-6);
  }
});
test('Bragg and Laue agree: sin(theta) = n lambda / 2 d is where the N planes add up fully; zeros between', () => {
  const d = dSpacing(1, 1, 3), lam = 1.1;
  for (const n of [1, 2]) { const th = braggAngle(d, lam, n); near(braggPlanes(th, { d, lambda: lam, N: 8 }), 1, 1e-6); }
  const th1 = braggAngle(d, lam, 1), th2 = braggAngle(d, lam, 2), mid = Math.asin((Math.sin(th1) + Math.sin(th2)) / 2);
  assert.ok(braggPlanes(mid, { d, lambda: lam, N: 8 }) < 0.01);
  assert.ok(Number.isNaN(braggAngle(1, 3, 1)));
  near(dSpacing(1, 0, 2), 2); near(dSpacing(1, 1, 2), Math.SQRT2);
  // the Laue condition: |q| = 2 k sin(theta) = 2 pi n / d
  const kk = (2 * Math.PI) / lam; near(2 * kk * Math.sin(th1), (2 * Math.PI) / d, 1e-9);
});
