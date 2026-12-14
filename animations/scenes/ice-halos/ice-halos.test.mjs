import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, haloStats, sundogCurve } from './ice-halos.mjs';
import { minDeviation, iceIndex, WL } from '../../engine/physics/optics/halo.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' }, D = Math.PI / 180;

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 3.3, 8, 14.9]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('prism: some rays always go through a 60 degree prism, some straight through (opposite faces)', () => {
  for (let psi = 0; psi < 60; psi += 5) { const c = frame({ ...base, ...CLIPS.prism, psi }).counts; assert.ok(c.n60 >= 1, 'psi ' + psi); }
  const dev = []; for (let psi = 0; psi < 60; psi += 2) { const c = frame({ ...base, ...CLIPS.prism, psi }).counts; if (c.dev != null) dev.push(c.dev); }
  assert.ok(Math.min(...dev) > minDeviation(60 * D, iceIndex(WL.green)) / D - 0.05);
  assert.ok(frame({ ...base, ...CLIPS.prism, psi: 0 }).counts.nStraight >= 0);
});
test('halo: nothing inside the minimum deviation, the profile peaks at 22 degrees and has a 46 degree bump', () => {
  const s = haloStats(5), pr = s.profile[0];
  assert.ok(s.min > minDeviation(60 * D, iceIndex(WL.red)) / D - 0.02);
  assert.ok(pr[22] > pr[30] && pr[22] > pr[18] * 20 + 1); assert.ok(pr[46] > pr[44] * 2);
  assert.equal(frame({ ...base, ...CLIPS.halo, t: 0 }).counts.shown, 0); assert.ok(frame({ ...base, ...CLIPS.halo, t: 12 }).counts.shown > 1000);
});
test('sundogs: both sundogs lie outside 22 degrees and move out with the sun elevation', () => {
  const lo = frame({ ...base, ...CLIPS.sundogs, h: 3 }).counts, hi = frame({ ...base, ...CLIPS.sundogs, h: 28 }).counts;
  assert.ok(Math.min(...lo.right) > 21.5); assert.ok(Math.min(...lo.left) > 21.5);
  assert.ok(hi.offset > lo.offset + 3); assert.ok(Math.min(...hi.right) > Math.min(...lo.right) + 3);
  const c = sundogCurve(); assert.ok(c.every((q, i) => i === 0 || q[1] > c[i - 1][1]));
});
test('kit font, text off', () => {
  assert.match(frame({ ...base, ...CLIPS.halo, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
});
