import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './heat-plant.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  assert.deepEqual(at('plant', 4).parts, [41, 49, 10]); const d = at('disorder', 4); near(d.energy, 1, 1e-9); assert.equal(d.n, 36); assert.ok(d.late < 0.1); near(at('disorder', 0).now, 1, 1e-9);
  const c = at('carnot', 4); near(c.L[0], 0.63, 0.005); near(c.L[1], 0.17, 0.005); near(c.REAL, 0.45, 0.005); const q = at('district', 4); assert.deepEqual([q.A, q.B], [[41, 49, 10], [36, 54, 10]]); const p = at('pump', 4); near(p.R[0], 3, 0.4); near(p.R[1], 5, 0.4); near(p.SHARE, 0.075, 0.001);
  const s = at('store', 4); near(s.D, 70, 5); assert.ok(s.HALF[0] < 0.01 && s.HALF[1] > 0.35 && s.HALF[2] > 0.9); const h = at('hurry', 4); near(h.BEST, 0.39, 0.005); near(h.LIMIT, 0.63, 0.005); near(h.REAL, 0.45, 0.005);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
