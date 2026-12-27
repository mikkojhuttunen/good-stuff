import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './exponential.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  near(at('factor', 1).left, 4); near(at('factor', 3).left, 0.25); near(at('natural', 0).ratio, Math.LN2, 1e-4); near(at('natural', 1).ratio, Math.log(3), 1e-4); near(at('natural', 2).ratio, 1, 1e-4); near(at('natural', 3).y, Math.E, 1e-6); near(at('natural', 3).ratio, 1, 1e-4);
  [0, 63, 86, 95].forEach((p, k) => near(Math.round(100 * at('approach', k).y), p));
});
test('the same mathematics elsewhere: caffeine', () => { const c = at('caffeine', 4); near(c.y, 54, 0.6); near(c.steps, 1.75); near(c.low, 16, 0.5); near(c.high, 98, 0.5); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, 6.9, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
