import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, sparklePattern } from './sparkle.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, 12.5, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('powder: the sparkling grains send light at the Bragg scattering angle (2 theta = 40 or 68 degrees)', () => {
  let seen = 0;
  for (const det of [40, 68]) for (let t = 0; t < 18; t += 1.5) for (const l of frame({ ...base, ...CLIPS.powder, det, t }).counts.litList) { seen++; assert.ok(Math.abs((Math.acos(l.o[0]) * 180) / Math.PI - det) < 9, 'det ' + det); }
  assert.ok(seen > 20);
});
test('powder: sparkle only near the Bragg angles, none between or beyond; snow sparkles at every angle', () => {
  const pw = sparklePattern('powder', 7), at = (a, d) => a.find((q) => q[0] === d)[1];
  assert.ok(at(pw, 40) > 2); assert.ok(at(pw, 68) > 1); assert.ok(at(pw, 20) === 0); assert.ok(at(pw, 100) === 0); assert.ok(at(pw, 40) > 5 * at(pw, 57));
  const sn = sparklePattern('snow', 7); for (const d of [10, 30, 45, 60, 75]) assert.ok(at(sn, d) > 5, 'snow ' + d);
});
test('snow: the glare is strongest around the mirror direction (sun elevation 45)', () => {
  const sn = sparklePattern('snow', 7), at = (d) => sn.find((q) => q[0] === d)[1];
  assert.ok(at(45) > at(80) * 1.5); assert.ok(at(45) > at(5));
});
test('kit font, text off', () => {
  assert.match(frame({ ...base, ...CLIPS.snow, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
});
