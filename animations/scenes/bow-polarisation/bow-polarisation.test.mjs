import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, bowPolarisation, transmitted } from './bow-polarisation.mjs';
import { waterIndex, WL, brewster, fresnelSP, polarisedWeight, minDeviationB } from '../../engine/physics/optics/raindrop.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' }, D = Math.PI / 180, NG = waterIndex(WL.green);

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 5.5, 11]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('Fresnel: normal incidence, Brewster angle (p does not reflect), s always reflects more than p', () => {
  const f0 = fresnelSP(1e-6, NG), r0 = Math.pow((NG - 1) / (NG + 1), 2); assert.ok(Math.abs(f0.rs - r0) < 1e-6 && Math.abs(f0.rp - r0) < 1e-6);
  assert.ok(fresnelSP(brewster(NG) * D, NG).rp < 1e-12); assert.ok(Math.abs(brewster(NG) - 53.15) < 0.05);
  for (let i = 5; i < 89; i += 5) assert.ok(fresnelSP(i * D, NG).rs > fresnelSP(i * D, NG).rp);
});
test('the primary bow ray: the back reflection angle is near the internal Brewster angle and the ray model gives about 93 % polarisation', () => {
  const b = minDeviationB(NG, 1), r = Math.asin(b / NG) / D; assert.ok(Math.abs(r - Math.atan(1 / NG) / D) < 5);
  const w = polarisedWeight(b, NG, 1); assert.ok(w.degree > 0.9 && w.degree < 0.96); assert.ok(polarisedWeight(minDeviationB(NG, 2), NG, 2).degree > 0.75);
  assert.ok(polarisedWeight(0.05, NG, 1).degree < 0.05);   // normal incidence: unpolarised
});
test('fresnel clip counts agree with the physics', () => {
  const c = frame({ ...base, ...CLIPS.fresnel, b: 0.86 }).counts; assert.ok(Math.abs(c.i - Math.asin(0.86) / D) < 1e-9); assert.ok(c.degree > 0.9 && c.rp < 0.01 && c.rs > 0.1);
});
test('Mie: tangential (S1) dominates at the bows; high degree of polarisation at the primary peak for several drop sizes', () => {
  for (const a of [100, 30]) { const d = bowPolarisation(a, 36, 46, 0.05, 0), pk = d.reduce((m, p) => (p[1] + p[2] > m[1] + m[2] ? p : m), [0, 0, 0]); assert.ok((pk[1] - pk[2]) / (pk[1] + pk[2]) > 0.85, 'a ' + a); }
  const c = frame({ ...base, ...CLIPS.degree, a: 100 }).counts; assert.ok(c.degreePeak > 0.8 && c.peak > 40.5 && c.peak < 41.5);
});
test('filter: Malus law, crossed filter extinguishes a fully polarised beam, top and foot of the bow are in antiphase', () => {
  assert.ok(Math.abs(transmitted(1, 0, 0) - 1) < 1e-12 && transmitted(1, 0, 90) < 1e-12 && Math.abs(transmitted(1, 0, 45) - 0.5) < 1e-12 && Math.abs(transmitted(0, 0, 33) - 0.5) < 1e-12);
  const a = frame({ ...base, ...CLIPS.polariser, alpha: 0 }).counts, b = frame({ ...base, ...CLIPS.polariser, alpha: 90 }).counts;
  assert.ok(a.top > 0.9 && a.foot < 0.1 && b.top < 0.1 && b.foot > 0.9); assert.ok(Math.abs(a.top + a.foot - 1) < 1e-9);
});
