import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, criticalAngle, roadDT, ductDT, sunAltitude } from './mirage.mjs';
import { ray, nOf, temperature, altitudeMap, apparentFor, gradient } from '../../engine/physics/optics/mirage.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 4, 8]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 4 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('refractivity of air: 2.7e-4 at 288 K, falls with height and with temperature', () => {
  assert.ok(Math.abs(nOf(0) - 1 - 2.73e-4) < 1e-6);
  assert.ok(nOf(1000) < nOf(0) && nOf(0, 10, 'road') < nOf(0));
  assert.ok(gradient(1000) < 0 && gradient(1000) > -6e-8, 'standard gradient ' + gradient(1000));
  assert.ok(Math.abs(temperature(0, 10, 'road') - 298) < 1e-9);
});

test('standard refraction at the horizon: about half a degree', () => {
  const r = ray(10, 0, { ds: -400, hmax: 100000, stay: 3e6 }); assert.equal(r.outcome, 'escaped'); assert.ok(r.alt < -0.4 && r.alt > -0.65, 'alt ' + r.alt);
  const dip = ray(10, -0.15, { ds: -400, hmax: 100000, stay: 3e6 }); assert.equal(dip.outcome, 'ground');
});

test('road mirage: critical angle grows with the heating; rays above it turn, below it hit the road', () => {
  assert.ok(criticalAngle(0) < 1e-6 && criticalAngle(20) > criticalAngle(10) && criticalAngle(10) > 0);
  assert.ok(criticalAngle(40) > 0.35 && criticalAngle(40) < 0.6, 'crit ' + criticalAngle(40));
  const o = { dT: 40, mode: 'road', ds: 1, xmax: 2000, hmax: 4, stay: 2000, record: true };
  const steep = ray(1.7, -0.7, o), shallow = ray(1.7, -0.25, o);
  assert.equal(steep.outcome, 'ground'); assert.ok(shallow.outcome !== 'ground' && shallow.pts.at(-1)[1] > Math.min(...shallow.pts.map((p) => p[1])) + 0.05);
  const noheat = ray(1.7, -0.04, { ...o, dT: 0 }); assert.ok(noheat.pts.at(-1)[1] < 1.7 && noheat.pts.at(-1)[1] >= 0);
  assert.equal(ray(1.7, -0.1, { dT: 0, mode: 'road', ds: 1, xmax: 1500, hmax: 4, stay: 1500 }).outcome, 'ground');
});

test('duct: a strong inversion traps rays over hundreds of kilometres, no inversion does not', () => {
  const o = { ds: 200, hmax: 800, stay: 300000, record: true };
  const t24 = ray(10, 0.02, { ...o, dT: 24 }), t0 = ray(10, 0.02, { ...o, dT: 0 });
  assert.equal(t24.outcome, 'trapped'); assert.ok(Math.max(...t24.pts.map((p) => p[1])) < 120);
  assert.notEqual(t0.outcome, 'trapped');
  assert.ok(ductDT(0.5) > 23.9 && ductDT(0) === 0 && roadDT(0.5) > 39.9);
});

test('Novaya Zemlya: the Sun is seen above the horizon after it has set, squeezed flat', () => {
  const std = altitudeMap(0), inv = altitudeMap(16);
  assert.equal(apparentFor(std, -1.0).length, 0); const a = apparentFor(inv, -1.0); assert.ok(a.length && a[0] > 0, 'apparent ' + a[0]);
  const a1 = apparentFor(inv, -0.5)[0], a2 = apparentFor(inv, -0.9)[0]; assert.ok((a1 - a2) / 0.4 < 0.5, 'compression ' + (a1 - a2) / 0.4);
  assert.equal(apparentFor(inv, -1.6).length, 0);
  const s = frame({ ...base, clip: 'sunl', t: 4 }).counts; assert.ok(s.apparent > 0 && s.htrue < 0);
  assert.equal(frame({ ...base, clip: 'sunl', t: 8 }).counts.nstrips, 0); assert.ok(Math.abs(sunAltitude(0) - sunAltitude(1)) < 1e-9);
});
