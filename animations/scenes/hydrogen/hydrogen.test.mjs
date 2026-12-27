import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './hydrogen.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  near(at('photon', 3).E, 1.89, 0.005); near(at('photon', 3).nm, 656, 0.5); assert.deepEqual(at('lines', 4).nm.map(v => Math.round(v)), [656, 486, 434, 410]); assert.deepEqual([0, 1, 2, 3].map(i => at('lines', i).shown), [0, 1, 2, 4]);
  assert.deepEqual(at('take', 0).kinds, ['taken', 'passes', 'taken', 'freed']); near(at('take', 4).rest, 1.4, 0.05); assert.deepEqual([1, 2, 3, 4].map(i => at('take', i).i), [0, 1, 2, 3]);
  assert.ok(at('star', 1).dark === 0 && at('star', 2).dark === 1); const q = at('series', 4); assert.ok(q.uv && q.ir); const h = at('helium', 4); assert.deepEqual([h.shared, h.ions], [4, 9]);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 1.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
