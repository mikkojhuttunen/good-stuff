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

import { structureFactor3, CUBIC, powderShells, ewaldDistance, ewaldAngles, rotate } from './xray.mjs';
test('cubic selection rules: sc all, bcc h+k+l even, fcc all odd or all even', () => {
  for (let h = 0; h <= 4; h++) for (let k = 0; k <= 4; k++) for (let l = 0; l <= 4; l++) {
    near(structureFactor3(h, k, l, CUBIC.sc), 1);
    near(structureFactor3(h, k, l, CUBIC.bcc), (h + k + l) % 2 === 0 ? 4 : 0);
    const same = h % 2 === k % 2 && k % 2 === l % 2; near(structureFactor3(h, k, l, CUBIC.fcc), same ? 16 : 0);
  }
});
test('NaCl: all even (4 (fA + fB))^2, all odd (4 (fA - fB))^2, mixed zero; CsCl: odd sum (fA - fB)^2', () => {
  const N = CUBIC.nacl(0.6), C = CUBIC.cscl(0.6);
  near(structureFactor3(2, 0, 0, N), (4 * 1.6) ** 2); near(structureFactor3(1, 1, 1, N), (4 * 0.4) ** 2); near(structureFactor3(2, 1, 0, N), 0);
  near(structureFactor3(1, 0, 0, C), 0.16); near(structureFactor3(1, 1, 0, C), 2.56);
});
test('powder shells: first lines of sc, bcc, fcc are N = 1 2 3 ..., 2 4 6 ..., 3 4 8 ...; multiplicity counts', () => {
  const first = (b) => powderShells(b, { lambdaOverA: 0.45, ff: () => 1 }).slice(0, 5).map((s) => s.N);
  assert.deepEqual(first(CUBIC.sc), [1, 2, 3, 4, 5]); assert.deepEqual(first(CUBIC.bcc), [2, 4, 6, 8, 10]); assert.deepEqual(first(CUBIC.fcc), [3, 4, 8, 11, 12]);
  const sc = powderShells(CUBIC.sc, { lambdaOverA: 0.45, ff: () => 1 }); near(sc[0].I, 6); near(sc[1].I, 12); near(sc[2].I, 8);   // {100}: 6, {110}: 12, {111}: 8
  near(powderShells(CUBIC.sc, { lambdaOverA: 0.45, ff: () => 1 })[0].twoTheta, 2 * Math.asin(0.225));
});
test('Ewald: a point on the circle has |k′| = k and 2 theta with sin(theta) = |G| / 2k; the circle passes through the origin', () => {
  const k = 2.2; near(ewaldDistance([0, 0], k), 0);
  for (const g of [0.8, 1.7, 3.1]) for (const a of ewaldAngles(g, k)) {
    const G = rotate([g, 0], a), kp = [G[0] + k, G[1]]; near(ewaldDistance(G, k), 0, 1e-12); near(Math.hypot(kp[0], kp[1]), k, 1e-12);
    const two = Math.acos(kp[0] / k); near(Math.sin(two / 2), g / (2 * k), 1e-12);
  }
  assert.deepEqual(ewaldAngles(5, 2.2), []);
});

test('zinc blende and diamond: S^2 = 16 |fA + fB i^(h+k+l)|^2 for unmixed (h k l), zero for mixed; diamond kills h+k+l = 4n+2', () => {
  for (const fB of [1, 0.6, 0]) for (let h = 0; h <= 5; h++) for (let k = 0; k <= 5; k++) for (let l = 0; l <= 5; l++) {
    const same = h % 2 === k % 2 && k % 2 === l % 2, ph = (Math.PI * (h + k + l)) / 2, expect = same ? 16 * ((1 + fB * Math.cos(ph)) ** 2 + (fB * Math.sin(ph)) ** 2) : 0;
    near(structureFactor3(h, k, l, CUBIC.zincblende(fB)), expect, 1e-9);
  }
  const D = CUBIC.zincblende(1);
  near(structureFactor3(2, 0, 0, D), 0); near(structureFactor3(2, 2, 2, D), 0); near(structureFactor3(4, 2, 0, D), 0);   // forbidden
  near(structureFactor3(1, 1, 1, D), 16 * 2); near(structureFactor3(2, 2, 0, D), 16 * 4); near(structureFactor3(4, 0, 0, D), 16 * 4);
  near(structureFactor3(2, 0, 0, CUBIC.zincblende(0.6)), 16 * 0.16);   // weak but present
});
test('powder lines: diamond loses N = 4, 12, 20 from the fcc sequence', () => {
  const l = (b) => powderShells(b, { lambdaOverA: 0.45, ff: () => 1 }).map((s) => s.N);
  assert.deepEqual(l(CUBIC.fcc), [3, 4, 8, 11, 12, 16, 19]); assert.deepEqual(l(CUBIC.zincblende(1)), [3, 8, 11, 16, 19]); assert.deepEqual(l(CUBIC.zincblende(0.6)), [3, 4, 8, 11, 12, 16, 19]);
});

test('glints: specular reflection keeps the length and turns the beam by twice the glancing angle', async () => {
  const { specular, glancing, angleBetween, braggWeight } = await import('./xray.mjs');
  const b = [1, 0, 0];
  for (const n of [[0, 1, 0], [-0.6, 0.8, 0], [-0.3, 0.5, Math.sqrt(1 - 0.34)]]) {
    const o = specular(b, n); assert.ok(Math.abs(Math.hypot(...o) - 1) < 1e-12);
    assert.ok(Math.abs(angleBetween(b, o) - 2 * glancing(b, n)) < 1e-9 || Math.abs(angleBetween(b, o) - (Math.PI - 2 * glancing(b, n))) < 1e-9);
  }
  assert.equal(braggWeight(0.3, 0.3, 0.05), 1); assert.ok(braggWeight(0.4, 0.3, 0.05) < 0.02);
});
