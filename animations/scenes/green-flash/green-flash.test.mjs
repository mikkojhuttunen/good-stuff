import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, centreAtTopLimbSet } from './green-flash.mjs';
import { refractivity, refractionDeg, trueAlt, apparentAlt, limb, span, areaAbove } from '../../engine/physics/optics/refraction.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 4, 7.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
  }
});

test('refractivity and refraction against the standard values', () => {
  assert.ok(Math.abs(refractivity(550) - 2.78e-4) < 0.03e-4);
  const R = (a) => refractionDeg(a, 550) * 60;
  assert.ok(R(0) > 34 && R(0) < 38, 'horizon ' + R(0)); assert.ok(Math.abs(R(45) - 0.97) < 0.1, '45 deg ' + R(45)); assert.ok(Math.abs(R(10) - 5.3) < 0.3, '10 deg ' + R(10)); assert.ok(Math.abs(R(90)) < 0.01);
  for (let a = 0; a < 30; a += 3) assert.ok(R(a) > R(a + 3));                                   // falls monotonically with altitude
});

test('dispersion: blue is refracted more than green more than red, by about 0.5 arcmin at the horizon', () => {
  const r = (nm) => refractionDeg(0, nm) * 60; assert.ok(r(450) > r(540) && r(540) > r(640)); assert.ok(r(450) - r(640) > 0.4 && r(450) - r(640) < 0.8);
});

test('true and apparent altitude invert each other; the sun is flattened near the horizon', () => {
  for (const a of [0.2, 1, 5, 30]) assert.ok(Math.abs(apparentAlt(trueAlt(a, 550), 550) - a) < 1e-3);
  const h = (hc) => { const p = limb(hc, 550, 16, 360), ys = p.map((q) => q[1]); return Math.max(...ys) - Math.min(...ys); };
  assert.ok(Math.abs(h(30) - 32) < 0.2); assert.ok(h(0.5) < 29 && h(0.5) > 26); assert.ok(h(-0.4) < 27 && h(-0.4) > 23);
  const poly = limb(60, 550, 16, 360); assert.ok(Math.abs(areaAbove(poly, -1000) - Math.PI * 256) < 3); assert.ok(span(poly, poly[0][1]) !== null);
});

test('the green flash: the red image sets first, then green, then blue; the flash lasts about a second', () => {
  const c = frame({ ...base, clip: 'timeline', tt: -2 }).counts; assert.ok(c.redEnds < c.greenEnds && c.greenEnds < c.blueEnds);
  assert.ok(c.flashSeconds > 0.7 && c.flashSeconds < 2.5, String(c.flashSeconds));
  assert.ok(Math.abs(centreAtTopLimbSet(540) + 0.58 + 0.27) < 0.15);                              // the centre is about a semi-diameter below the apparent horizon, in true altitude
});

test('clip counts: the top rim of the exaggerated disc is blue-green, the horizon refraction is about 36 arcmin', () => {
  const d = frame({ ...base, clip: 'dispersion', ac: 20 }).counts; assert.match(d.topHex, /^#00/); assert.ok(d.offset400 > 50 && d.offset400 < 75);
  const r = frame({ ...base, clip: 'refraction', h: 0.3 }).counts; assert.ok(Math.abs(r.R0 - 36.3) < 1); assert.ok(r.height < 29);
  assert.equal(frame({ ...base, clip: 'timeline', tt: 2.5 }).counts.topHex, null);
});
