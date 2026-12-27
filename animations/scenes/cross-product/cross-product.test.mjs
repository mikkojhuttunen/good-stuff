import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './cross-product.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => { [6, 12, 6, 0, -12].forEach((v, i) => near(at('area', i).A, v)); near(at('normal', 1).n, 10.39, 0.01); near(at('normal', 3).n, -10.39, 0.01); assert.ok(at('normal', 2).z < at('normal', 1).z && at('normal', 3).z < 0); at('normal', 1).zero.forEach(v => near(v, 0)); [36, 36, 18, 0, 0].forEach((v, i) => near(at('volume', i).V, v)); });
test('the same mathematics elsewhere: field', () => { const c = at('field', 3); near(c.a, 1100); near(c.area, 3525); const d = at('field', 4); near(d.area, 1475); near(d.parts[1], -240); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
