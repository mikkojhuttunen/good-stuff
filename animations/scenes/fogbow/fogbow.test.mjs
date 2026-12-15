import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, bowCurve } from './fogbow.mjs';
import { mieCoefficients, efficiencies, intensity } from '../../engine/physics/optics/mie.mjs';
import { waterIndex, rainbowAngle } from '../../engine/physics/optics/raindrop.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 5.5, 11]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('Mie: Rayleigh limit, known efficiency, energy conservation for a non-absorbing sphere', () => {
  let co = mieCoefficients(1.5, 0.01), e = efficiencies(co, 0.01); assert.ok(Math.abs(e.qsca / ((8 / 3) * 1e-8 * Math.pow((1.5 ** 2 - 1) / (1.5 ** 2 + 2), 2)) - 1) < 1e-3);
  assert.ok(Math.abs(intensity(co, 90) / intensity(co, 0) - 0.5) < 1e-3);
  co = mieCoefficients(1.5, 1); e = efficiencies(co, 1); assert.ok(Math.abs(e.qext - 0.2151) < 1e-4);
  for (const x of [5.213, 57, 228, 1142]) { co = mieCoefficients(1.334, x); e = efficiencies(co, x); assert.ok(Math.abs(e.qsca - e.qext) < 1e-9 * Math.max(1, e.qext), 'x ' + x); }
});
test('Mie: forward intensity is (x^2 Qext / 4)^2 to 1 percent', () => {
  const x = 114.24, co = mieCoefficients(1.334, x), q = efficiencies(co, x).qext; assert.ok(Math.abs(intensity(co, 0) / Math.pow(x * x * q / 4, 2) - 1) < 1e-2);
});
test('Mie and Airy agree on the bow position for large drops; small drops have the bow farther in', () => {
  const peak = (a) => bowCurve(a, 0.55, 30, 46, 0.05).reduce((m, p) => (p[1] > m[1] ? p : m), [0, -1])[0];
  assert.ok(Math.abs(peak(100) - 41) < 0.3); assert.ok(peak(100) > peak(20) && peak(20) > peak(10)); assert.ok(peak(100) < rainbowAngle(waterIndex(0.55), 1));
  const c = frame({ ...base, ...CLIPS.compare, a: 100 }).counts; assert.ok(Math.abs(c.peakMie - c.peakAiry) < 0.3);
  const d = frame({ ...base, ...CLIPS.compare, a: 5 }).counts; assert.ok(Math.abs(d.peakMie - d.peakAiry) > 0.5);
});
test('colors: the bow is whiter for small drops (colour fringes overlap), red outside blue for large drops', () => {
  const big = frame({ ...base, ...CLIPS.colors, a: 100 }).counts, small = frame({ ...base, ...CLIPS.colors, a: 6 }).counts;
  assert.ok(big.peakRed > big.peakBlue + 0.4); assert.ok(small.whiteness > big.whiteness);
});
test('phase: the forward peak is the maximum, bumps at the bow angles, backscatter enhanced', () => {
  const c = frame({ ...base, ...CLIPS.phase, a: 20 }).counts; assert.equal(c.forward, 0); assert.ok(c.back < -2 && c.back > -8); assert.ok(c.bump > 0.2);
  const co = mieCoefficients(waterIndex(0.55), 2 * Math.PI * 20 / 0.55); assert.ok(intensity(co, 180) > intensity(co, 100));
});
