import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './dot-product.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the picture', () => { assert.deepEqual([0, 1, 2, 3].map(i => Math.round(at('shadow', i).v) + 0), [10, 20, 0, -10]); const c = at('components', 0); assert.equal(c.ab, 11); assert.equal(c.ac, 0); near(c.angle, 42, 0.5); assert.equal(at('many', 1).sum, -3); const m = at('many', 3), rest = m.angles.filter((_, i) => i !== 2); assert.deepEqual(m.best, [0, 3]); assert.equal(m.sum, 10); near(m.angles[2], 36, 0.5); assert.ok(Math.min(...rest) > 80); });
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
