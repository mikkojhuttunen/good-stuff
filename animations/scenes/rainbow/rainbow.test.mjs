import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, bowStats, spectrumHex } from './rainbow.mjs';
import { waterIndex, WL, deviation, bowAngle, minDeviationB, rainbowAngle, trace, weight } from '../../engine/physics/optics/raindrop.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' }, D = Math.PI / 180;

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 3.3, 8, 14.9]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('physics: the bow angles are 42 degrees (red outside) and 51 degrees (blue outside)', () => {
  const nr = waterIndex(WL.red), nb = waterIndex(WL.blue), ng = waterIndex(WL.green);
  assert.ok(Math.abs(rainbowAngle(ng, 1) - 42) < 0.5); assert.ok(Math.abs(rainbowAngle(ng, 2) - 51) < 0.5);
  assert.ok(rainbowAngle(nr, 1) > rainbowAngle(nb, 1) + 0.5); assert.ok(rainbowAngle(nb, 2) > rainbowAngle(nr, 2) + 0.5);
});
test('physics: the deviation is stationary at the analytic impact parameter', () => {
  const n = waterIndex(WL.green);
  for (const k of [1, 2]) { const b = minDeviationB(n, k), e = 1e-4; assert.ok(deviation(b, n, k) <= deviation(b - 0.02, n, k) + 1e-9 && deviation(b, n, k) <= deviation(b + 0.02, n, k) + 1e-9); assert.ok(Math.abs(deviation(b + e, n, k) - deviation(b - e, n, k)) < 1e-4); }
});
test('physics: the geometric trace agrees with the formula', () => {
  const n = waterIndex(WL.green);
  for (const k of [1, 2]) for (const b of [0.2, 0.5, 0.86, 0.95]) {
    const tr = trace(b, n, k), a = Math.atan2(tr.dOut[1], tr.dOut[0]) / D, dev = ((-a % 360) + 360) % 360;
    assert.ok(Math.abs(dev - deviation(b, n, k) % 360) < 1e-6 || Math.abs(dev - (360 - (deviation(b, n, k) % 360))) < 1e-6 || Math.abs(((a % 360) + 360) % 360 - deviation(b, n, k) % 360) < 1e-6, 'k ' + k + ' b ' + b);
    assert.equal(tr.pts.length, k + 2);
  }
});
test('physics: the secondary bow is much fainter than the primary', () => { const n = waterIndex(WL.green); assert.ok(weight(minDeviationB(n, 2), n, 2) < 0.5 * weight(minDeviationB(n, 1), n, 1)); });
test('bow: no light between the bows (Alexander\'s band), light inside the primary and outside the secondary', () => {
  const s = bowStats(3);
  assert.ok(Math.max(...s.primary) < rainbowAngle(waterIndex(0.70), 1) + 0.01);   // no primary light beyond the red edge
  assert.ok(Math.min(...s.secondary) > rainbowAngle(waterIndex(0.70), 2) - 0.01);   // no secondary light inside the red edge
  assert.equal([...s.primary, ...s.secondary].filter((a) => a > 42.6 && a < 50.1).length, 0);
  assert.ok(s.primary.filter((a) => a < 40).length > 1000); assert.ok(s.secondary.filter((a) => a > 52).length > 1000);
  const p = s.profile[0], i = (a) => Math.floor(a / 0.25); assert.ok(p[i(42)] > 3 * p[i(46)]); assert.ok(p[i(50.8)] > p[i(46)]);
});
test('bow clip: dots grow with time', () => { assert.equal(frame({ ...base, ...CLIPS.bow, t: 0 }).counts.shown, 0); assert.ok(frame({ ...base, ...CLIPS.bow, t: 12 }).counts.shown > 1500); });
test('sun clip: the top of the bow is 42 degrees minus the sun elevation; gone above 42', () => {
  const a = frame({ ...base, ...CLIPS.sun, h: 10 }).counts, b = frame({ ...base, ...CLIPS.sun, h: 45 }).counts;
  assert.ok(Math.abs(a.topPrimary - (rainbowAngle(waterIndex(WL.red), 1) - 10)) < 1e-9); assert.equal(b.topPrimary, 0); assert.ok(b.topSecondary > 0);
});
test('drop clip: the followed ray moves with b; the minimum-deviation ray gives the bow angle', () => {
  const c = frame({ ...base, ...CLIPS.drop, b: 0.3 }).counts; assert.ok(c.dev > c.dmin);
  assert.ok(Math.abs(180 - c.dmin - c.bow) < 0.01); assert.ok(Math.abs(frame({ ...base, ...CLIPS.drop2, b: 0.9 }).counts.dmin - 231) < 1);
  assert.match(spectrumHex(650), /^#[0-9a-f]{6}$/);
});
