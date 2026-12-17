import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, electronEnergy } from './aurora-border.mjs';
import { bandNm, bandOrigin, franckCondon, populationB, bands, mixColour, pinkColour, effB, effS, effD, half, emission, peakOf, crossover, lowerEdge, visibleFraction } from '../../engine/physics/n2bands.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 7.5, 11]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 4 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('band positions from the vibrational constants match the known first positive bands', () => {
  assert.ok(Math.abs(bandNm(0, 0) - 1046.6) < 3, '(0,0) ' + bandNm(0, 0)); assert.ok(Math.abs(bandNm(2, 0) - 773) < 3, '(2,0) ' + bandNm(2, 0));
  assert.ok(Math.abs(bandNm(3, 0) - 686.5) < 3, '(3,0) ' + bandNm(3, 0)); assert.ok(bandNm(4, 1) < bandNm(3, 0) + 0 && bandNm(4, 1) > 660);
  assert.ok(bandOrigin(0, 0) > 9000 && bandOrigin(0, 0) < 10000);
});

test('Franck-Condon factors are normalised and the spectrum lies in the red', () => {
  for (const v of [0, 2, 5]) { let s = 0; for (let w = 0; w < 40; w++) s += franckCondon(v, w, 0.91); assert.ok(Math.abs(s - 1) < 1e-6, 'sum ' + s); }
  let p = 0; for (let v = 0; v < 40; v++) p += populationB(v); assert.ok(Math.abs(p - 1) < 1e-6);
  const b = bands(540, 1100); assert.ok(b.length > 30 && Math.max(...b.map((x) => x.rate)) === 1);
  const vis = b.filter((x) => x.nm >= 600 && x.nm <= 700).reduce((s, x) => s + x.rate, 0); assert.ok(vis > 1.5);
  assert.ok(visibleFraction > 0.2 && visibleFraction < 0.6);
  const c = pinkColour(); assert.ok(c[0] > 0.99 && c[1] < 0.4 && c[2] < 0.2, 'pink ' + c);
  const m = mixColour([{ nm: 427.8, w: 1 }, { nm: 650, w: 1 }]); assert.ok(m[0] > 0.5 && m[2] > 0.3);
});

test('survival against collisions: the B state is spared, O(1S) is quenched below 100 km, O(1D) below 250 km', () => {
  assert.ok(effB(60) > 0.99 && effB(100) > 0.999); assert.ok(half(effB) <= 60);
  assert.ok(Math.abs(half(effS) - 102.5) < 6 && Math.abs(half(effD) - 253) < 10);
  assert.ok(effS(90) < 0.15 && effD(100) < 0.001);
});

test('the pink lower border: the first positive peaks below the green and wins below the crossover', () => {
  for (const E of [3, 5, 8, 10]) { assert.ok(peakOf('pink', E) < peakOf('green', E), 'E=' + E); const cx = crossover(E); assert.ok(cx <= peakOf('green', E) && cx > peakOf('green', E) - 15, 'crossover ' + cx);
    const lo = emission(cx + 1, E), pk = emission(peakOf('green', E), E); assert.ok(lo.pink / lo.green > 1.15 * (pk.pink / pk.green), 'the pink share grows downwards, E=' + E); }
  assert.ok(peakOf('green', 3) > peakOf('green', 10) + 15);   // harder electrons go deeper
  assert.ok(lowerEdge('green', 10) >= lowerEdge('pink', 10) - 1);
});

test('the energy sweep and the frame values', () => {
  assert.ok(Math.abs(electronEnergy(0) - 3) < 1e-9 && Math.abs(electronEnergy(0.5) - 12) < 1e-9 && Math.abs(electronEnergy(1) - 3) < 1e-9);
  const c = frame({ ...base, clip: 'border', t: 4 }).counts; assert.ok(c.pinkPeak < c.greenPeak && c.crossover < c.greenPeak);
  const sv = frame({ ...base, clip: 'survival', t: 0 }).counts; assert.ok(sv.B > 0.99 && sv.S < 0.2 && sv.D < 0.01);
});
