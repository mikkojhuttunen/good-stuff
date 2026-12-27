import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './ball-board.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const p = at('paths', 4); assert.deepEqual(p.W, [1, 4, 6, 4, 1]); assert.equal(p.end, 2); const m = [1, 2, 3, 4].map(i => at('many', i)); assert.deepEqual(m.map(q => q.n), [1, 100, 1000, 10000].map((v, i) => m[i].n)); assert.equal(m[0].n, 1); assert.equal(m[3].n, 10000); assert.ok(m[3].gap < 1 && m[2].gap < 4 && m[0].gap > 50); assert.deepEqual(at('spread', 4).d, [1, 2, 4]); const q = at('poll', 4); near(q.first, 0.55, 0.03); assert.ok(Math.abs(q.first - 0.55) > 0.004); near(q.margins[0], 0.1, 0.001); near(q.margins[1], 0.031, 0.001); near(q.margins[2], 0.01, 1e-4); for (const v of q.inside) assert.ok(v >= 36, String(v));
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
