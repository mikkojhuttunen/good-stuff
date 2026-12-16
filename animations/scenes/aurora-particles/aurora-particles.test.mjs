import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, windSpeed } from './aurora-particles.mjs';
import { lineB, footprint, shellOf, lossCone, mirrorLat, gyro, equatorB, bounce, standoff, boris, fieldLine, lineLength, travelDays, streamY, parabola } from '../../engine/physics/magnetosphere.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' }, D = Math.PI / 180;

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 7.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 2 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 2, text: false }).svg, /<text/);
  }
});

test('dipole geometry: foot of the line, loss cone, mirror latitude', () => {
  assert.ok(Math.abs(footprint(4) / D - 60) < 1e-9); assert.ok(Math.abs(shellOf(60) - 4) < 1e-9);
  assert.ok(Math.abs(lineB(0) - 1) < 1e-12);
  assert.ok(Math.abs(lossCone(4) / D - 5.34) < 0.05, 'loss cone ' + lossCone(4) / D);
  assert.ok(lossCone(6) < lossCone(4));                                        // farther lines have a smaller cone
  const m = mirrorLat(30 * D, 4); assert.ok(Math.abs(lineB(m) - 1 / Math.sin(30 * D) ** 2) < 1e-6);                // mirror condition
  assert.equal(mirrorLat(3 * D, 4), footprint(4));                              // inside the loss cone: no mirror point above the atmosphere
});

test('gyroradius of a 10 keV electron and proton at the equator of L = 4', () => {
  const e = gyro('electron', 10, equatorB(4)), p = gyro('proton', 10, equatorB(4));
  assert.ok(e.rg > 500 && e.rg < 900, 'electron ' + e.rg); assert.ok(p.rg > 2.5e4 && p.rg < 3.5e4, 'proton ' + p.rg);
  assert.ok(Math.abs(e.v / 2.998e8 - 0.195) < 0.005);
});

test('guiding-centre bounce path: periodic, mirror points, whole turns of gyration', () => {
  const b = bounce(4, 30 * D, { turnsEq: 40 }); assert.ok(!b.precip);
  assert.ok(Math.abs(b.at(0).lat + b.lm) < 1e-9); assert.ok(Math.abs(b.at(0.5).lat - b.lm) < 1e-6); assert.ok(Math.abs(b.at(0.25).lat) < 1e-3);
  assert.ok(Math.abs(b.at(1).lat - b.at(0).lat) < 1e-9);
  const dpsi = b.at(1 - 1e-9).psi - b.at(0).psi; assert.ok(Math.abs(dpsi / (2 * Math.PI) - Math.round(dpsi / (2 * Math.PI))) < 1e-3, 'turns ' + dpsi / (2 * Math.PI));
  const q = bounce(4, 3.5 * D); assert.ok(q.precip); assert.ok(Math.abs(q.at(0.999999).lat - footprint(4)) < 1e-3);
});

test('Boris pusher: the full motion mirrors where the guiding-centre theory says and keeps its speed', () => {
  const om0 = 2500, L = 4, alpha = 40 * D, v = 1, rg = (v * Math.sin(alpha)) / (om0 / L ** 3);
  const r = boris([L - rg, 0, 0], [0, 0, 0].map((_, i) => [0, v * Math.sin(alpha), v * Math.cos(alpha)][i]), om0, 6);
  assert.ok(Math.abs(Math.hypot(...r.v) - 1) < 1e-6, 'speed ' + Math.hypot(...r.v));
  let zmax = 0, lmax = 0; for (const [x, y, z] of r.path) { const rr = Math.hypot(x, y, z); lmax = Math.max(lmax, Math.abs(Math.atan2(z, Math.hypot(x, y)))); zmax = Math.max(zmax, Math.abs(z)); assert.ok(rr > 1); }
  const lm = mirrorLat(alpha, L); assert.ok(Math.abs(lmax - lm) < 3 * D, 'mirror ' + lmax / D + ' vs ' + lm / D);
});

test('magnetopause: about 10 Earth radii for the usual wind, pushed in by a fast one', () => {
  assert.ok(Math.abs(standoff(5, 400) - 10.2) < 0.3); assert.ok(standoff(10, 1000) < 7.5); assert.ok(standoff(5, 800) < standoff(5, 400));
  assert.ok(Math.abs(travelDays(400) - 4.3) < 0.1);
  assert.equal(parabola(10, 0), 10);
  for (const y0 of [2, 8, 14]) for (const xs of [12, 9, 5, 0, -10]) assert.ok(Math.abs(streamY(10, y0, xs)) >= Math.max(y0, 2 * Math.sqrt(Math.max(0, 10 * (10 - xs))) - 1e-9));
  for (let t = 0; t < 16; t += 0.5) assert.ok(windSpeed(t) >= 399.9 && windSpeed(t) <= 800.1);
});

test('the oval clip shows the activity shifting the ring equatorward', () => {
  const a = frame({ ...base, ...CLIPS.oval, kp: 1 }), b = frame({ ...base, ...CLIPS.oval, kp: 6 });
  assert.ok(b.counts.lat < a.counts.lat);
});
