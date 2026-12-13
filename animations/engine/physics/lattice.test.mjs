import test from 'node:test';
import assert from 'node:assert/strict';
import { monoOmega, fixedFreeShape, fixedFreeOmega, diatomicOmega, diatomicAmplitudes } from './lattice.mjs';

test('fixed-free chain: modes satisfy the equations of motion with a free end', () => {
  const N = 15;
  for (const n of [1, 2, 7, 15]) {
    const u = [0, ...fixedFreeShape(N, n)], w = fixedFreeOmega(N, n);
    u.push(u[N]);   // free end: u(N+1) = u(N)
    for (let j = 1; j <= N; j++) assert.ok(Math.abs(-w * w * u[j] - (u[j - 1] - 2 * u[j] + u[j + 1])) < 1e-9, 'n=' + n + ' j=' + j);
  }
});
test('fixed-free frequencies are below the band edge and increase with n', () => {
  const w = Array.from({ length: 15 }, (_, i) => fixedFreeOmega(15, i + 1));
  for (let i = 1; i < 15; i++) assert.ok(w[i] > w[i - 1]);
  assert.ok(w[14] < 2);
});
test('diatomic: limits at k = 0 and the zone edge', () => {
  const p = { K: 1, m1: 1, m2: 2 }, g = diatomicOmega(0, p), e = diatomicOmega(Math.PI, p);
  assert.ok(Math.abs(g.acoustic) < 1e-9);
  assert.ok(Math.abs(g.optical - Math.sqrt(2 * (1 + 0.5))) < 1e-9);
  assert.ok(Math.abs(e.acoustic - Math.sqrt(2 / 2)) < 1e-9 && Math.abs(e.optical - Math.sqrt(2)) < 1e-9);   // sqrt(2K/m2), sqrt(2K/m1)
});
test('diatomic: acoustic slope is the sound speed sqrt(K / (2 (m1 + m2))) at small k', () => {
  const p = { K: 1, m1: 1, m2: 2 }, k = 0.01;
  assert.ok(Math.abs(diatomicOmega(k, p).acoustic / k - Math.sqrt(1 / (2 * (p.m1 + p.m2)))) < 1e-3);
});
test('diatomic amplitudes satisfy both equations; acoustic in phase, optical out of phase at small k', () => {
  const p = { K: 1, m1: 1, m2: 2 };
  for (const k of [0.1, 0.8, 1.6, 2.5, Math.PI]) for (const br of ['acoustic', 'optical']) {
    const w = diatomicOmega(k, p)[br], [u, v] = diatomicAmplitudes(k, w, p), c = 2 * Math.cos(k / 2);
    assert.ok(Math.abs((2 - p.m1 * w * w) * u - c * v) < 1e-9, br + ' ' + k + ' eq1');
    assert.ok(Math.abs((2 - p.m2 * w * w) * v - c * u) < 1e-9, br + ' ' + k + ' eq2');
  }
  const a = diatomicAmplitudes(0.1, diatomicOmega(0.1).acoustic), o = diatomicAmplitudes(0.1, diatomicOmega(0.1).optical);
  assert.ok(a[0] * a[1] > 0 && o[0] * o[1] < 0);
});
test('monatomic dispersion', () => { assert.ok(Math.abs(monoOmega(Math.PI) - 2) < 1e-12 && monoOmega(0) === 0); });

import { squareModes } from './lattice.mjs';
test('square lattice: along an axis the branches are exactly longitudinal and transverse', () => {
  const p = { K1: 1, K2: 0.5 }, q = 0.9, m = squareModes([q, 0], p);
  assert.ok(Math.abs(m.omegaL ** 2 - 2 * (p.K1 + p.K2) * (1 - Math.cos(q))) < 1e-12);
  assert.ok(Math.abs(m.omegaT ** 2 - 2 * p.K2 * (1 - Math.cos(q))) < 1e-12);
  assert.ok(Math.abs(Math.abs(m.eL[0]) - 1) < 1e-12 && Math.abs(m.eT[1]) - 1 < 1e-12);
  const v = squareModes([0, q], p); assert.ok(Math.abs(Math.abs(v.eL[1]) - 1) < 1e-12 && Math.abs(v.omegaL - m.omegaL) < 1e-12);   // square symmetry
});
test('square lattice: modes at an oblique angle satisfy the equations of motion of an explicitly built lattice', () => {
  const p = { K1: 1, K2: 0.5, m: 1 }, k = [0.3 * Math.PI * Math.cos(Math.PI / 6), 0.3 * Math.PI * Math.sin(Math.PI / 6)], m = squareModes(k, p);
  // independent check: force on the central atom from a plane wave u_R = e cos(k.R - w t) is -w^2 e cos(...), with springs along each neighbour vector
  const nbrs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 0.5], [-1, -1, 0.5], [1, -1, 0.5], [-1, 1, 0.5]];
  for (const [w, e] of [[m.omegaL, m.eL], [m.omegaT, m.eT]]) {
    // at t = 0 and r = 0: u_n = e cos(k.n); central u_0 = e. Force = sum K (R^ . (u_n - u_0)) R^
    const F = [0, 0];
    for (const [rx, ry, K] of nbrs) { const n = Math.hypot(rx, ry), rh = [rx / n, ry / n], du = [e[0] * (Math.cos(k[0] * rx + k[1] * ry) - 1), e[1] * (Math.cos(k[0] * rx + k[1] * ry) - 1)], s = K * (rh[0] * du[0] + rh[1] * du[1]); F[0] += s * rh[0]; F[1] += s * rh[1]; }
    assert.ok(Math.abs(F[0] + w * w * e[0]) < 1e-9 && Math.abs(F[1] + w * w * e[1]) < 1e-9);
  }
  assert.ok(Math.abs(m.eL[0] * m.eT[0] + m.eL[1] * m.eT[1]) < 1e-9);   // orthogonal
  assert.ok(m.omegaL > m.omegaT);
});
