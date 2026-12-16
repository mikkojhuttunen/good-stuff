import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, phaseOf, separation, realMinutes } from './solar-eclipse.mjs';
import { umbraLength, umbraRadiusAt, penumbraRadiusAt, sizeRatio, isTotal, pathWidth, maxDuration, groundSpeed, fluxFraction, limbProfile, limbPolygon, streamers, ortho } from '../../engine/physics/optics/solar-eclipse.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 3.95, 7.5, 12]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 3 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 3, text: false }).svg, /<text/);
  }
});

test('umbra length, size ratio and total or annular', () => {
  assert.ok(Math.abs(umbraLength(384400) - 374000) < 1500, 'Lu ' + umbraLength(384400));
  assert.ok(Math.abs(sizeRatio(357000) - 1.065) < 0.005); assert.ok(Math.abs(sizeRatio(406000) - 0.935) < 0.005);
  assert.ok(isTotal(357000) && !isTotal(406000) && isTotal(370000));
  assert.ok(umbraRadiusAt(0, 384400) === 1737.4 || Math.abs(umbraRadiusAt(0, 384400) - 1737.4) < 1);
  assert.ok(penumbraRadiusAt(384400, 384400) > 3300 && penumbraRadiusAt(384400, 384400) < 3700);
});

test('path width and longest duration at perigee', () => {
  assert.ok(Math.abs(pathWidth(357000) - 214) < 8, 'width ' + pathWidth(357000));
  assert.ok(maxDuration(357000) > 6 * 60 && maxDuration(357000) < 7 * 60, 'duration ' + maxDuration(357000));
  assert.ok(Math.abs(groundSpeed(0) - 0.5569) < 0.002); assert.ok(groundSpeed(60) > groundSpeed(0));
});

test('flux fraction: zero in totality, monotonic, floor in the annular case', () => {
  assert.equal(fluxFraction(0, 1.065), 0); assert.equal(fluxFraction(0.05, 1.065), 0);
  let prev = -1; for (let d = 0.07; d <= 2.1; d += 0.05) { const f = fluxFraction(d, 1.065); assert.ok(f >= prev - 1e-9, 'd=' + d); prev = f; }
  assert.ok(fluxFraction(2.1, 1.065) > 0.999);
  const a = fluxFraction(0, 0.95); assert.ok(a > 0.04 && a < 0.09, 'annular ' + a);
});

test('Moon limb: rms of one, deterministic polygon; corona and globe helpers', () => {
  let s = 0, n = 4000; for (let i = 0; i < n; i++) s += limbProfile((2 * Math.PI * i) / n) ** 2; assert.ok(Math.abs(Math.sqrt(s / n) - 1) < 0.05);
  assert.equal(JSON.stringify(limbPolygon(0, 0, 1.06)), JSON.stringify(limbPolygon(0, 0, 1.06)));
  assert.equal(streamers(16).length, 16); const [x, y, v] = ortho(0, 0); assert.ok(x === 0 && y === 0 && v);
  assert.ok(!ortho(0, 120)[2]);
});

test('timeline: beads just before totality, corona in totality, the light falls to a millionth', () => {
  assert.equal(phaseOf(0.01, 1.065), 2); assert.equal(phaseOf(2.2, 1.065), 4); assert.equal(phaseOf(0.5, 1.065), 0);
  const phases = new Set(); for (let t = 0; t < 20; t += 0.05) phases.add(frame({ ...base, clip: 'contacts', t }).counts.phase);
  for (const p of [0, 1, 2, 4]) assert.ok(phases.has(p), 'phase ' + p);
  assert.ok(frame({ ...base, clip: 'contacts', t: 5 }).counts.F === 0);
  assert.ok(Math.abs(separation(0, 1.065)) > 2 && Math.abs(separation(0.5, 1.065)) > 2 && Math.abs(separation(0.25, 1.065)) < 1e-6);
  assert.ok(realMinutes(1.065) > 30 && realMinutes(1.065) < 40);
});

test('annular option: no totality, ring of the Sun', () => {
  const ph = new Set(); for (let t = 0; t < 20; t += 0.1) ph.add(frame({ ...base, clip: 'contacts', t, ratio: 0.95 }).counts.phase);
  assert.ok(ph.has(3) && !ph.has(2));
});

test('path clip: width of the dark path from the distance', () => {
  assert.ok(Math.abs(frame({ ...base, clip: 'path', t: 4 }).counts.width - pathWidth(357000)) < 1e-6);
  assert.ok(Math.abs(frame({ ...base, clip: 'path', t: 4, dist: 406000 }).counts.width - pathWidth(406000)) < 1e-6);
});
