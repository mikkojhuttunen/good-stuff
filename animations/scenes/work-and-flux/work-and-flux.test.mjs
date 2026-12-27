import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './work-and-flux.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => { near(at('sled', 2).W, 217, 0.6); near(at('sled', 3).W, 433, 0.1); const s = at('signs', 0); near(s.net, 83, 0.1); near(s.v, 2, 0.05); near(s.rub, -350, 1e-9); assert.deepEqual([0, 1, 2, 3].map(i => at('flux', i).through), [10, 5, 0, 10]); assert.deepEqual([0, 1, 2, 3].map(i => Math.round(at('flux', i).phi) + 0), [20, 10, 0, -20]); const p = at('path', 0); near(p.W[0], p.W[1], 1e-6); near(p.W[0], -1962, 1e-6); assert.ok(p.L[1] > p.L[0] + 1); });
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
