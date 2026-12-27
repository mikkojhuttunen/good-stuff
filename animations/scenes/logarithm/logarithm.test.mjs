import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './logarithm.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the picture', () => { near(at('scale', 0).x10, 0.01, 1e-9); near(at('scale', 1).x10, 1 / 3, 1e-9); near(at('scale', 3).lg2, 0.3, 0.005); const p = at('product', 2); near(p.end, p.lg6, 1e-12); near(10 ** p.lg8, 8, 1e-9); const c = at('curve', 2); near(c.u, c.inverse, 1e-12); });
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('the same mathematics elsewhere: guess', () => { const c = at('guess', 4); assert.equal(c.Q, 17); assert.equal(c.more, 20); near(c.exact, 16.6, 0.02); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
