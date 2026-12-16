import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, electronEnergy } from './aurora-atoms.mjs';
import { LINES, O_LEVELS, airNm, density, column, range, lambda, deposition, peakHeight, emission, integrate, peak, crossing, effD, effS, fracO, molecularDensity } from '../../engine/physics/aurora.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 7.5, 11, 15.6, 19]) {
      if (t >= duration(c)) continue;
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 1 }).svg, frame({ ...base, ...c, t: 4 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 4, text: false }).svg, /<text/);
  }
});

test('the oxygen lines follow from the level energies: 557.7 nm and 630.0 nm', () => {
  assert.ok(Math.abs(LINES.green - 557.73) < 0.2, 'green ' + LINES.green); assert.ok(Math.abs(LINES.red - 630.03) < 0.2, 'red ' + LINES.red);
  assert.ok(Math.abs(O_LEVELS[2].E - 4.19) < 0.01); assert.ok(Math.abs(O_LEVELS[1].E - 1.968) < 0.01);
  assert.ok(Math.abs(airNm(2.0) - 619.7) < 0.5);
});

test('atmosphere: density falls with height, column mass matches the pressure at 100 km, atomic oxygen takes over', () => {
  for (let z = 90; z < 400; z += 10) assert.ok(density(z + 10) < density(z));
  const p100 = column(100) * 9.5; assert.ok(p100 > 0.02 && p100 < 0.06, 'pressure at 100 km ' + p100 + ' Pa');   // about 0.03 Pa
  assert.ok(fracO(100) < 0.2 && fracO(250) > 0.7);
});

test('electron range and energy deposition: harder electrons go deeper, the deposited fractions sum to one', () => {
  assert.ok(range(10) > range(1)); assert.ok(Math.abs(lambda(0.5) - 12 * 0.5 * 0.25) < 1e-12); assert.equal(lambda(1.2), 0);
  const h = [0.2, 0.5, 1, 3, 10].map(peakHeight); for (let i = 1; i < h.length; i++) assert.ok(h[i] < h[i - 1]);
  assert.ok(h[4] > 95 && h[4] < 120, '10 keV ' + h[4]); assert.ok(peakHeight(1) > 150 && peakHeight(1) < 190, '1 keV ' + peakHeight(1));
  for (const E of [0.3, 3, 10]) { let s = 0; for (let z = 70; z < 600; z += 0.25) s += deposition(z, E) * 0.25e3; assert.ok(Math.abs(s - 1) < 0.03, 'sum ' + s); }
});

test('the colour layers: blue lowest, green above it, red highest; soft electrons are red, hard ones blue-violet', () => {
  const E = 3, pb = peak(E, 'blue'), pg = peak(E, 'green'), pr = peak(E, 'red');
  assert.ok(pb <= pg && pg < pr, [pb, pg, pr].join(' ')); assert.ok(pg > 100 && pg < 150);
  const soft = integrate(0.3), hard = integrate(10), mid = integrate(3);
  assert.ok(soft.red > soft.green, 'soft electrons are red'); assert.ok(mid.green > mid.red * 5, 'medium energy is green'); assert.ok(hard.blue > hard.green, 'hard electrons: blue-violet');
});

test('quenching: the O(1S) light is switched off below about 100 km, the O(1D) light below about 250 km', () => {
  assert.ok(Math.abs(crossing('S') - 103) < 10, 'S ' + crossing('S')); assert.ok(Math.abs(crossing('D') - 254) < 20, 'D ' + crossing('D'));
  assert.ok(effS(90) < 0.15 && effS(150) > 0.9); assert.ok(effD(150) < 0.1 && effD(320) > 0.85);
  for (let z = 90; z < 350; z += 10) { assert.ok(effD(z + 10) >= effD(z)); assert.ok(effS(z + 10) >= effS(z)); }
});

test('the electron energy sweeps 10 keV -> 0.16 keV -> 10 keV and the altitude clip follows it', () => {
  assert.ok(Math.abs(electronEnergy(0) - 10) < 1e-9); assert.ok(Math.abs(electronEnergy(0.5) - 10 ** -0.8) < 1e-9); assert.ok(Math.abs(electronEnergy(1) - 10) < 1e-9);
  const a = frame({ ...base, ...CLIPS.altitude, E: 10 }), b = frame({ ...base, ...CLIPS.altitude, E: 0.2 }); assert.ok(a.counts.peak < b.counts.peak - 100);
  const q = frame({ ...base, ...CLIPS.quenching, t: 6 }); assert.ok(q.counts.zD > q.counts.zS + 100);
});
