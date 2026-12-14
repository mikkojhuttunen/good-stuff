import test from 'node:test';
import assert from 'node:assert/strict';
import { iceIndex, WL, minDeviation, deviation2d, refract, through, orient, angleDeg, sunDir, sundogOffset, skyAzEl } from './halo.mjs';
import { rng } from '../../core.mjs';

const D = Math.PI / 180, nG = iceIndex(WL.green);
test('ice index and the 22 and 46 degree minimum deviations', () => {
  assert.ok(Math.abs(iceIndex(0.589) - 1.3104) < 1.5e-3); assert.ok(iceIndex(0.486) > iceIndex(0.656));
  assert.ok(Math.abs(minDeviation(60 * D, 1.3104) / D - 21.9) < 0.1); assert.ok(Math.abs(minDeviation(90 * D, 1.3104) / D - 45.9) < 0.3);
  assert.ok(minDeviation(60 * D, iceIndex(WL.blue)) > minDeviation(60 * D, iceIndex(WL.red)));   // red inside, blue outside
});
test('deviation2d has its minimum at the symmetric passage and equals minDeviation', () => {
  const n = 1.3104, imin = Math.asin(n * Math.sin(30 * D)); let best = 1e9, at = 0;
  for (let i = 20; i < 90; i += 0.05) { const d = deviation2d(i * D, 60 * D, n); if (d < best) { best = d; at = i; } }
  assert.ok(Math.abs(best - minDeviation(60 * D, n)) < 1e-5); assert.ok(Math.abs(at - imin / D) < 0.06);
  assert.ok(Number.isNaN(deviation2d(89.9 * D, 120 * D, n)) || deviation2d(89.9 * D, 120 * D, n) > 0);
});
test('refract: Snell law, unit length, total reflection', () => {
  const nrm = [0, 1, 0], d = [Math.sin(30 * D), -Math.cos(30 * D), 0], t = refract(d, nrm, 1, 1.31);
  assert.ok(Math.abs(Math.hypot(...t) - 1) < 1e-12); assert.ok(Math.abs(Math.sin(30 * D) - 1.31 * t[0]) < 1e-12);
  assert.equal(refract([Math.sin(80 * D), -Math.cos(80 * D), 0], nrm, 1.31, 1), null);
});
test('3D passage with the c-axis perpendicular to the ray plane equals the 2D formula', () => {
  const n = nG, R = orient([0, 0, 1], 0);   // c along z; rays in the xy plane
  let seen = 0;
  for (let roll = 0; roll < 360; roll += 3) for (const p of through([1, 0, 0], orient([0, 0, 1], roll * D), n, ['60'])) {
    seen++; assert.ok(Math.abs(p.dOut[2]) < 1e-9);
    const dev = angleDeg(p.dOut, [1, 0, 0]) * D, inc = Math.acos(p.w);
    assert.ok(Math.abs(dev - deviation2d(inc, 60 * D, n)) < 1e-9, 'roll ' + roll);
  }
  assert.ok(seen > 40); assert.ok(R);
});
test('random orientations: no light inside 22 degrees, a pile-up just outside it', () => {
  const r = rng(3), dIn = [0, 0, -1], bins = Array(60).fill(0); let min = 99;
  for (let i = 0; i < 60000; i++) {
    const z = 2 * r() - 1, f = 2 * Math.PI * r(), s = Math.sqrt(1 - z * z), R = orient([s * Math.cos(f), s * Math.sin(f), z], 2 * Math.PI * r());
    for (const p of through(dIn, R, nG, ['60'])) { const a = angleDeg(p.dOut, dIn); min = Math.min(min, a); const b = Math.floor(a); if (b < 60) bins[b] += p.w / Math.sin((b + 0.5) * D); }
  }
  assert.ok(min > minDeviation(60 * D, iceIndex(WL.red)) / D - 0.01);
  assert.ok(bins[22] > 2 * bins[30] && bins[22] > 3 * bins[10] + 1);
});
test('sundogs: at 22 degrees for a low sun, farther out as the sun climbs', () => {
  const o0 = sundogOffset(0, nG), o30 = sundogOffset(30 * D, nG), o10 = sundogOffset(10 * D, nG);
  assert.ok(Math.abs(o0 / D - minDeviation(60 * D, nG) / D) < 0.1);
  assert.ok(o10 > o0 && o30 > o10); assert.ok(o30 / D > 24 && o30 / D < 29);
  // at the turning point the ray stays near the sun's elevation
  const dIn = sunDir(20 * D).map((v) => -v); let el = null;
  for (let roll = 0; roll < 360; roll += 0.05) for (const p of through(dIn, orient([0, 1, 0], roll * D), nG, ['60'])) { const [az, e] = skyAzEl(p.dOut); if (az > 0 && Math.abs(az - sundogOffset(20 * D, nG)) < 1e-3) el = e; }
  assert.ok(el != null && Math.abs(el / D - 20) < 1.5);
});
