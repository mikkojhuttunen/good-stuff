import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './orbits.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  near(at('string', 3).a / at('string', 2).a, 4, 1e-9); assert.ok(at('string', 4).cut); const m = at('mountain', 4); assert.deepEqual(m.hits, [true, true, false, false]); near(m.round, 92, 0.6); near(m.ground[0], 1947, 5); near(m.ground[1], 5170, 5); const [a, b, c] = at('heights', 4).sats; near(a.v, 7.7, 0.05); near(b.T, 12, 0.05); near(c.h / 1000, 35800, 20); near(c.v, 3.1, 0.05);
  const k = at('areas', 3); assert.equal(k.areas.length, 8); k.areas.forEach(v => near(v, 5.03, 0.03)); near(k.near, 30, 0.3); near(k.far, 7.4, 0.1); at('planets', 4).ratio.forEach(v => near(v, 1, 0.003)); const s = at('steps', 4).miss; near(s[0], 1.16, 0.005); near(s[1], 0.07, 0.006); near(s[2], 0.001, 0.0005);
  assert.ok(at('three', 2).toJupiter < 0.3); assert.ok(at('three', 4).apart > 5);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
