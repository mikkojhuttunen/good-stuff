import test from 'node:test';
import assert from 'node:assert/strict';
import { MU0, ellipticKE, loopA, loopB, magnet, coilFlux, evenCoilVoltage, endFluxes, induced, rotatingLoop, brakingForce, uniformPoles, curvedPoles, loopState, wireB, wireForce, transformer } from './magnetics.mjs';
const rel = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e * Math.max(Math.abs(b), 1e-300), a + ' vs ' + b);

test('elliptic integrals at known values', () => { const [K, E] = ellipticKE(0.5); rel(K, 1.8540746773, 1e-9); rel(E, 1.3506438810, 1e-9); rel(ellipticKE(0)[0], Math.PI / 2); });
test('loop: field on the axis, and far away a dipole', () => {
  rel(loopB(2, 0.1, 1e-6, 0.05)[1], (MU0 * 2 * 0.01) / (2 * (0.01 + 0.0025) ** 1.5), 1e-6);
  const m = Math.PI * 1e-4, r = 1; rel(loopB(1, 0.01, r, 0)[1], (-MU0 * m) / (4 * Math.PI * r ** 3), 1e-3); rel(loopA(1, 0.01, r, 0), (MU0 * m) / (4 * Math.PI * r * r), 1e-3);
});
test('the field is the curl of the potential', () => {
  const a = 0.03, r = 0.05, z = 0.02, h = 1e-5, [br, bz] = loopB(5, a, r, z);
  rel(-(loopA(5, a, r, z + h) - loopA(5, a, r, z - h)) / (2 * h), br, 1e-5); rel(((r + h) * loopA(5, a, r + h, z) - (r - h) * loopA(5, a, r - h, z)) / (2 * h * r), bz, 1e-5);
});
test('bar magnet: axis field against the closed formula', () => {
  const M = magnet({ Br: 1.2, a: 0.01, L: 0.08, slices: 200 }), f = z => (1.2 / 2) * ((z + 0.04) / Math.hypot(z + 0.04, 0.01) - (z - 0.04) / Math.hypot(z - 0.04, 0.01));
  for (const z of [0, 0.03, 0.05, 0.1]) rel(M.B(0, z)[1], f(z), 2e-3);
});
test('field lines keep to a surface of constant flux and run from N to S', () => {
  const M = magnet(); for (const { pts, closed } of M.lines({ n: 5 })) { assert.ok(pts[0][0] > 0); if (closed) assert.ok(pts.at(-1)[0] < 0); const psi = p => p[1] * M.A(p[1], p[0]); for (const p of pts.filter((_, i) => i > 4 && i % 30 === 0)) rel(psi(p), psi(pts[4]), 0.02); }
});
const coil = { N: 300, r: 0.03, l: 0.06 }, M = magnet();
test('flux through the coil is largest with the magnet in the middle and symmetric', () => { rel(coilFlux(M, coil, 0.04), coilFlux(M, coil, -0.04), 1e-9); assert.ok(coilFlux(M, coil, 0) > coilFlux(M, coil, 0.03)); assert.ok(coilFlux(M, coil, 0) < 300 * 1.2 * Math.PI * 1e-4); });
test('magnet through the coil: two opposite pulses, zero in the middle, no net charge', () => {
  const s = induced(M, coil, t => -0.15 + 0.05 * t, { tEnd: 6 }), mid = s.at(3), max = Math.max(...s.rows.map(r => r.u)), min = Math.min(...s.rows.map(r => r.u));
  assert.ok(Math.abs(mid.u) < 1e-6); rel(max, -min, 1e-3); assert.ok(s.at(2).u < 0 && s.at(4).u > 0); assert.ok(Math.abs(s.rows.at(-1).q) < 1e-9);
  // Voltage is minus the slope of the flux: its integral gives the change of flux back.
  let sum = 0; for (let i = 1; i <= 100; i++) sum += (s.h * (s.rows[i].u + s.rows[i - 1].u)) / 2; rel(-sum, s.rows[100].flux - s.rows[0].flux, 1e-3);
});
test('twice the speed gives twice the voltage', () => { const f = v => Math.max(...induced(M, coil, t => -0.15 + v * t, { tEnd: 0.3 / v, dt: 0.001 / v }).rows.map(r => r.u)); rel(f(0.1), 2 * f(0.05), 1e-3); });
test('rotating loop: voltage is minus the slope of the flux', () => { const g = { N: 50, B: 0.2, S: 0.01, w: 3 }, h = 1e-5, t = 0.7; rel(rotatingLoop(g, t).u, -(rotatingLoop(g, t + h).flux - rotatingLoop(g, t - h).flux) / (2 * h), 1e-6); });
test('wires and transformer', () => { rel(wireB(10, 0.05), 40e-6); rel(wireForce(1, 1, 1), 2e-7); const t = transformer({ N1: 200, N2: 50, U1: 230, I2: 4 }); rel(t.U2, 57.5); rel(t.U2 * t.I2, 230 * t.I1); });
test('braking force: equals current times the slope of the flux along the path, and works against the motion', () => {
  const R = 100, v = 0.05, s = induced(M, coil, t => -0.15 + v * t, { tEnd: 6, R }), t = 2.2, h = 1e-4, z = -0.15 + v * t, u = -(coilFlux(M, coil, z + h) - coilFlux(M, coil, z - h)) / (2 * h) * v;
  rel(brakingForce(u, R, v), (u / R) * (coilFlux(M, coil, z + h) - coilFlux(M, coil, z - h)) / (2 * h), 1e-6); assert.ok(brakingForce(u, R, v) < 0 && brakingForce(u, R, -v) > 0); assert.equal(brakingForce(u, R, 0), 0); assert.ok(s.at(t).i * u > 0);
});
test('evenly wound coil: the two ends give the same voltage as the slope of the flux linkage', () => {
  const c = { N: 300, r: 0.03, l: 0.06 }, v = 0.05, h = 1e-5; for (const z of [-0.08, -0.04, 0.01, 0.05]) rel(evenCoilVoltage(M, c, z, v), (-v * (coilFlux(M, c, z + h, 400) - coilFlux(M, c, z - h, 400))) / (2 * h), 1e-3);
  const one = z => coilFlux(M, { N: 1, r: 0.03, l: 0 }, z, 1); rel(evenCoilVoltage(M, { ...c, l: 1e-4 }, -0.04, v), (-300 * v * (one(-0.04 + h) - one(-0.04 - h))) / (2 * h), 1e-3); rel(endFluxes(M, c, 0)[0], endFluxes(M, c, 0)[1], 1e-9);
});
test('loop between poles: the slope of f is -g, flat poles agree with rotatingLoop, and u = -d(flux)/dt also when the speed changes', () => {
  const c = curvedPoles(), h = 1e-5; for (const a of [0.1, 0.4, 1, 1.9, 2.9, 3.6, 5, 6.2]) for (const p of [uniformPoles, c]) assert.ok(Math.abs(-(p.f(a + h) - p.f(a - h)) / (2 * h) - p.g(a)) < 1e-4, String(a));
  const G = { N: 50, B: 0.2, S: 0.01 }; rel(loopState(G, uniformPoles, 2.1, 3).u, rotatingLoop({ ...G, w: 3 }, 0.7).u, 1e-9);
  const th = t => 5 * (1 - Math.exp(-t)), w = t => 5 * Math.exp(-t), t = 0.8; rel(loopState(G, c, th(t), w(t)).u, -(loopState(G, c, th(t + h), 0).flux - loopState(G, c, th(t - h), 0).flux) / (2 * h), 1e-5);
});
