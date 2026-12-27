import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './electric-car.mjs';
import { at as steadyAt, TRIPS } from './setup.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  [267, 361, 429].forEach((v, i) => near(at('range', i + 1).km[i], v, 0.5)); [222, 301, 357].forEach((v, i) => near(at('winter', i + 1).km[i], v, 0.5)); near(429 / 267, 1.6, 0.01); near(1 - 222.2 / 266.7, 1 / 6, 1e-3);
  near(at('charge', 1).t, 27.3, 1e-6); near(at('charge', 2).t, 54.6, 1e-6); near(at('charge', 3).t / 60, 4.1, 0.05); near(at('charge', 4).t / 60, 20, 0.3); assert.equal(at('power', 0).n, 0); near(at('power', 2).n, 5.5); near(at('power', 4).n, 50); assert.ok(at('power', 4).km > 500); near(at('power', 1).km, 13, 0.5);
  assert.deepEqual(at('trip', 4).stops, [4, 3, 2]); [129.6, 137.2, 144.7].forEach((v, i) => near(at('trip', 4).min[i], v, 0.1)); at('trip', 4).km.forEach(v => near(v, 800)); assert.deepEqual(at('trip', 1).stops, [1, 0, 0]); near(at('trip', 1).km[0], 200); assert.ok(TRIPS.every(q => q.hours < 12.6));
  near(at('speed', 1).km, 500, 0.5); near(at('speed', 1).drag, at('speed', 1).roll, 7); near(at('speed', 2).drag, 301, 0.5); near(at('speed', 3).c, 21, 0.5); near(at('speed', 3).km, 314, 0.5); near(at('speed', 3).drag / at('speed', 1).drag, 2.25); near(steadyAt(108).total, 18, 0.05);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
