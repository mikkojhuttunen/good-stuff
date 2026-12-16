import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, sunElevation } from './crepuscular-rays.mjs';
import { sunVec, beamDir, azEl, angleBetween, hg, phase, column, beamBrightness, apparentSeparation, gaps } from '../../engine/physics/optics/crepuscular.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 7.5, 12]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 3 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 3, text: false }).svg, /<text/);
  }
});

test('every beam is a great circle from the Sun to the antisolar point', () => {
  for (const es of [5, 15, 30]) for (const phi of [-70, 0, 40, 85]) {
    const s = sunVec(es), d0 = beamDir(phi, 0, es), d1 = beamDir(phi, 180, es);
    assert.ok(angleBetween(d0, s) < 1e-6); assert.ok(Math.abs(angleBetween(d1, s) - 180) < 1e-6);
    const [az, el] = azEl(d1); assert.ok(Math.abs(Math.abs(az) - 180) < 1e-6 && Math.abs(el + es) < 1e-6, 'antisolar point at elevation -es');
    for (const psi of [30, 90, 150]) { const d = beamDir(phi, psi, es); assert.ok(Math.abs(angleBetween(d, s) - psi) < 1e-6); assert.ok(Math.abs(Math.hypot(...d) - 1) < 1e-12); }
  }
});

test('parallel lines converge: apparent separation 2 atan(w/2d)', () => {
  assert.ok(Math.abs(apparentSeparation(1, 1) - 53.13) < 0.01);
  for (let d = 1; d < 50; d += 1) assert.ok(apparentSeparation(1, d + 1) < apparentSeparation(1, d));
  assert.ok(apparentSeparation(1, 1000) < 0.1);
});

test('phase function: normalised, forward lobe, minimum near 100 degrees, weak backscatter', () => {
  let sum = 0, n = 3600; for (let i = 0; i < n; i++) { const th = (Math.PI * (i + 0.5)) / n; sum += hg((th * 180) / Math.PI, 0.7) * 2 * Math.PI * Math.sin(th) * (Math.PI / n); } assert.ok(Math.abs(sum - 1) < 1e-3);
  assert.ok(phase(0) / phase(180) > 10 && phase(180) > phase(100));
  let min = 0, mv = 1e9; for (let a = 0; a <= 180; a += 1) { if (phase(a) < mv) { mv = phase(a); min = a; } } assert.ok(min > 85 && min < 125, 'min at ' + min);
  assert.ok(column(5) > column(40) && column(40) > 0); assert.ok(beamBrightness(5, 20) > beamBrightness(100, 20));
});

test('gaps are seeded and the Sun elevation loops', () => {
  assert.deepEqual(gaps(9), gaps(9)); assert.equal(gaps(9).length, 9);
  assert.ok(Math.abs(sunElevation(0) - sunElevation(1)) < 1e-9 && sunElevation(0.5) < sunElevation(0));
  assert.ok(Math.abs(frame({ ...base, clip: 'sky', t: 0 }).counts.es - 21) < 1e-9);
});
