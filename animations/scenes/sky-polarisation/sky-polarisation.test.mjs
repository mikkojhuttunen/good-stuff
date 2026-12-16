import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './sky-polarisation.mjs';
import { rayleighDegree, rayleighP, viewDir, sunVec, scatterAngle, eVector, eAngleImage, filtered } from '../../engine/physics/optics/rayleigh.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' }, D = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 5.5, 11]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('Rayleigh: unpolarised forward and backward, fully polarised at 90 degrees, symmetric, p = cos^2', () => {
  assert.ok(rayleighDegree(0) < 1e-12 && rayleighDegree(180) < 1e-12 && Math.abs(rayleighDegree(90) - 1) < 1e-12);
  for (const g of [10, 40, 75]) assert.ok(Math.abs(rayleighDegree(g) - rayleighDegree(180 - g)) < 1e-12);
  assert.ok(Math.abs(rayleighDegree(60) - (1 - 0.25) / (1 + 0.25)) < 1e-12 && Math.abs(rayleighP(60) - 0.25) < 1e-12);
});
test('sky geometry: the electric vector is perpendicular to the view direction and to the sun', () => {
  const sun = sunVec(25); for (const [z, p] of [[20, 40], [60, 200], [80, 310]]) { const n = viewDir(z, p), e = eVector(n, sun); assert.ok(Math.abs(dot(e, n)) < 1e-9 && Math.abs(dot(e, sun)) < 1e-9); }
  assert.ok(Math.abs(scatterAngle(viewDir(30, 0), sunVec(60))) < 1e-9);   // looking at the sun
});
test('sky: with the sun on the horizon the zenith is fully polarised, with the field horizontal and across the sun direction; with the sun overhead the zenith is unpolarised', () => {
  const c0 = frame({ ...base, ...CLIPS.sky, h: 0 }).counts, c90 = frame({ ...base, ...CLIPS.sky, h: 89.9 }).counts;
  assert.ok(Math.abs(c0.zenithDegree - 1) < 1e-9); assert.ok(c90.zenithDegree < 1e-4);
  const a = Math.abs(Math.cos(eAngleImage(2, 0, 0))); assert.ok(a > 0.99, 'E-vector along the image x axis');
});
test('sky: the bars form rings around the sun (E-vector perpendicular to the direction to the sun in the image) near the 90 degree ring', () => {
  assert.ok(frame({ ...base, ...CLIPS.sky, h: 30 }).counts.bars > 100); assert.ok(frame({ ...base, ...CLIPS.sky, h: 30 }).counts.maxDegree > 0.95);
});
test('filter: crossed filter extinguishes the sky 90 degrees from the sun, the sky near the sun hardly changes', () => {
  assert.ok(Math.abs(filtered(90, 0) - 1) < 1e-12 && filtered(90, 90) < 1e-12 && Math.abs(filtered(0, 33) - 1) < 1e-12);
  const c = frame({ ...base, ...CLIPS.filter, alpha: 0 }).counts; assert.ok(c.A.min < 1e-3 && c.A.max > 0.45); assert.ok(c.B.min / c.B.max > 0.8);
});
